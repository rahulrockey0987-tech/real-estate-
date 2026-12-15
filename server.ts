import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db';
import {
  computeDashboardAnalytics,
  createRateLimiter,
  enquiriesToCsv,
  hashPassword,
  isSafeWebhookUrl,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type SessionPayload,
} from './server/security';
import {
  ENQUIRY_STATUSES,
  sanitizeSafeUrl,
  validateEmailAddress,
  validateEnquiryInput,
} from './src/lib/validation';
import type {
  AdminRole,
  Enquiry,
  EnquiryStatus,
  PortfolioCategory,
  PortfolioItem,
  PricingPackage,
  ServiceItem,
} from './src/types/agency';

interface AuthenticatedRequest extends Request {
  admin?: SessionPayload;
}

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const enquiryRateLimiter = createRateLimiter(12, 15 * 60 * 1000); // 12 enquiries / 15 min per IP
const loginRateLimiter = createRateLimiter(15, 15 * 60 * 1000); // 15 attempts / 15 min per IP

function asCleanString(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function asStringArray(val: unknown, maxItems = 25, maxLen = 240): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((v) => asCleanString(v, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function requireAuth(allowedRoles?: AdminRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = verifySessionToken(token);
    if (!session) {
      res.status(401).json({ error: 'Authentication required. Please sign in again.' });
      return;
    }
    if (allowedRoles && !allowedRoles.includes(session.role)) {
      res.status(403).json({ error: 'Insufficient role permissions for this action.' });
      return;
    }
    req.admin = session;
    next();
  };
}

async function notifyAdminWebhook(enquiry: Enquiry): Promise<void> {
  const webhookUrl = process.env.NOTIFY_WEBHOOK_URL?.trim();
  if (!webhookUrl || !isSafeWebhookUrl(webhookUrl)) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'new_real_estate_enquiry',
        enquiry: {
          id: enquiry.id,
          name: enquiry.name,
          company: enquiry.company,
          mobile: enquiry.mobile,
          email: enquiry.email,
          projectType: enquiry.projectType,
          serviceRequired: enquiry.serviceRequired,
          monthlyBudget: enquiry.monthlyBudget,
          createdAt: enquiry.createdAt,
        },
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.warn('[Notify] Webhook delivery failed:', err instanceof Error ? err.message : String(err));
  }
}

async function startServer() {
  await db.init();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    next();
  });

  app.use(express.json({ limit: '256kb' }));

  // --- SEO: robots.txt & sitemap.xml ---
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env.APP_URL?.trim()?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      process.env.APP_URL?.trim()?.replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
    const routes = [
      { path: '/', priority: '1.0', freq: 'weekly' },
      { path: '/about', priority: '0.8', freq: 'monthly' },
      { path: '/services', priority: '0.9', freq: 'weekly' },
      { path: '/portfolio', priority: '0.8', freq: 'weekly' },
      { path: '/packages', priority: '0.9', freq: 'monthly' },
      { path: '/contact', priority: '0.9', freq: 'monthly' },
      { path: '/privacy-policy', priority: '0.3', freq: 'yearly' },
      { path: '/terms', priority: '0.3', freq: 'yearly' },
    ];
    const today = new Date().toISOString().split('T')[0];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${baseUrl}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.freq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // --- Public API ---
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, storageMode: db.getStorageMode() });
  });

  app.get('/api/public/site', async (_req, res) => {
    try {
      const [content, services, packages, portfolio] = await Promise.all([
        db.getSiteContent(),
        db.getServices(),
        db.getPackages(),
        db.getPortfolio(),
      ]);
      res.json({ content, services, packages, portfolio });
    } catch (err) {
      console.error('[API] Failed loading public site payload:', err);
      res.status(500).json({ error: 'Unable to load website content.' });
    }
  });

  // --- Lead Generation / Enquiry Submission ---
  app.post('/api/enquiries', async (req, res) => {
    try {
      const ip = getClientIp(req);
      const rateCheck = enquiryRateLimiter.check(ip);
      if (!rateCheck.allowed) {
        res.status(429).json({
          error: `Too many enquiry submissions. Please try again in ${Math.ceil(rateCheck.retryAfterSec / 60)} minute(s) or contact us via WhatsApp.`,
        });
        return;
      }

      const body = req.body && typeof req.body === 'object' ? req.body : {};

      // Anti-spam check 1: Honeypot field must remain empty
      if (typeof body.website_url === 'string' && body.website_url.trim().length > 0) {
        res.status(400).json({ error: 'Submission could not be verified.' });
        return;
      }

      // Anti-spam check 2: Reject impossibly fast automated submissions (< 800ms)
      if (typeof body.formLoadedAt === 'number' && Date.now() - body.formLoadedAt < 800) {
        res.status(400).json({ error: 'Please take a moment to review your details before submitting.' });
        return;
      }

      const validation = validateEnquiryInput({
        name: asCleanString(body.name, 100),
        company: asCleanString(body.company, 120),
        mobile: asCleanString(body.mobile, 30),
        email: asCleanString(body.email, 160),
        projectType: asCleanString(body.projectType, 120),
        serviceRequired: asCleanString(body.serviceRequired, 120),
        monthlyBudget: asCleanString(body.monthlyBudget, 120),
        description: asCleanString(body.description, 2000),
        marketingConsent: body.marketingConsent === true,
      });

      if (!validation.valid) {
        res.status(400).json({
          error: 'Please correct the highlighted fields.',
          fieldErrors: validation.errors,
        });
        return;
      }

      const nowIso = new Date().toISOString();
      const enquiry: Enquiry = {
        id: `ENQ-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        name: asCleanString(body.name, 100),
        company: asCleanString(body.company, 120),
        mobile: validation.normalizedMobile || asCleanString(body.mobile, 30),
        email: asCleanString(body.email, 160).toLowerCase(),
        projectType: asCleanString(body.projectType, 120),
        serviceRequired: asCleanString(body.serviceRequired, 120),
        monthlyBudget: asCleanString(body.monthlyBudget, 120),
        description: asCleanString(body.description, 2000),
        marketingConsent: true,
        status: 'New',
        sourcePage: asCleanString(body.sourcePage, 100) || '/contact',
        internalNotes: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      await db.createEnquiry(enquiry);
      await db.createNotification({
        id: `NTF-${crypto.randomBytes(6).toString('hex')}`,
        enquiryId: enquiry.id,
        title: `New Enquiry: ${enquiry.company}`,
        message: `${enquiry.name} requested ${enquiry.serviceRequired} (${enquiry.monthlyBudget}).`,
        read: false,
        createdAt: nowIso,
      });

      // Non-blocking optional webhook notification
      void notifyAdminWebhook(enquiry);

      res.status(201).json({
        success: true,
        enquiryId: enquiry.id,
        message:
          'Thank you. Your consultation enquiry has been recorded and our Hyderabad strategy team has been notified.',
      });
    } catch (err) {
      console.error('[API] Enquiry submission error:', err);
      res.status(500).json({ error: 'Unable to submit enquiry right now. Please contact us on WhatsApp.' });
    }
  });

  // --- Admin Auth & First-Run Bootstrap ---
  app.get('/api/admin/bootstrap-status', async (_req, res) => {
    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    const users = await db.getAdminUsers();
    res.json({
      envAdminConfigured: Boolean(envPassword),
      needsSetup: !envPassword && users.length === 0,
    });
  });

  app.post('/api/admin/bootstrap', async (req, res) => {
    try {
      const envPassword = process.env.ADMIN_PASSWORD?.trim();
      const users = await db.getAdminUsers();
      if (envPassword || users.length > 0) {
        res.status(403).json({ error: 'Administrator setup is already complete.' });
        return;
      }

      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const name = asCleanString(body.name, 80);
      const email = asCleanString(body.email, 160).toLowerCase();
      const password = typeof body.password === 'string' ? body.password : '';

      if (name.length < 2) {
        res.status(400).json({ error: 'Enter administrator full name.' });
        return;
      }
      if (!validateEmailAddress(email)) {
        res.status(400).json({ error: 'Enter a valid administrator email address.' });
        return;
      }
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Password must be at least 8 characters long.' });
        return;
      }

      const newUser = await db.createAdminUser({
        id: `ADM-${crypto.randomBytes(6).toString('hex')}`,
        name,
        email,
        role: 'super_admin',
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      });

      const token = signSessionToken({
        sub: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      });

      res.status(201).json({
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          createdAt: newUser.createdAt,
        },
      });
    } catch (err) {
      console.error('[API] Admin bootstrap error:', err);
      res.status(500).json({ error: 'Failed to initialize administrator account.' });
    }
  });

  app.post('/api/admin/login', async (req, res) => {
    try {
      const ip = getClientIp(req);
      const rate = loginRateLimiter.check(ip);
      if (!rate.allowed) {
        res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
        return;
      }

      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const email = asCleanString(body.email, 160).toLowerCase();
      const password = typeof body.password === 'string' ? body.password : '';

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      // Priority 1: Environment-configured Super Admin credentials always override
      const envPassword = process.env.ADMIN_PASSWORD?.trim();
      const envEmail = (process.env.ADMIN_EMAIL?.trim() || 'admin@rmventures.in').toLowerCase();
      if (envPassword && email === envEmail && timingSafeStringMatch(password, envPassword)) {
        const token = signSessionToken({
          sub: 'env-super-admin',
          email: envEmail,
          name: 'Agency Super Admin',
          role: 'super_admin',
        });
        res.json({
          token,
          user: {
            id: 'env-super-admin',
            name: 'Agency Super Admin',
            email: envEmail,
            role: 'super_admin' as AdminRole,
            createdAt: new Date().toISOString(),
          },
        });
        return;
      }

      // Priority 2: Stored database admin/manager accounts with scrypt hash
      const account = await db.findAdminByEmail(email);
      if (!account || !verifyPassword(password, account.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = signSessionToken({
        sub: account.id,
        email: account.email,
        name: account.name,
        role: account.role,
      });

      res.json({
        token,
        user: {
          id: account.id,
          name: account.name,
          email: account.email,
          role: account.role,
          createdAt: account.createdAt,
        },
      });
    } catch (err) {
      console.error('[API] Admin login error:', err);
      res.status(500).json({ error: 'Sign-in failed. Please try again.' });
    }
  });

  app.get('/api/admin/me', requireAuth(), (req: AuthenticatedRequest, res) => {
    res.json({ user: req.admin });
  });

  // --- Protected Admin Dashboard & Analytics ---
  app.get('/api/admin/dashboard', requireAuth(['super_admin', 'manager']), async (_req, res) => {
    try {
      const [enquiries, notifications] = await Promise.all([
        db.getEnquiries(),
        db.getNotifications(),
      ]);
      const unread = notifications.filter((n) => !n.read).length;
      const analytics = computeDashboardAnalytics(enquiries, unread, db.getStorageMode());
      res.json({ analytics, notifications });
    } catch (err) {
      console.error('[API] Dashboard fetch error:', err);
      res.status(500).json({ error: 'Unable to load dashboard analytics.' });
    }
  });

  app.post(
    '/api/admin/notifications/mark-read',
    requireAuth(['super_admin', 'manager']),
    async (_req, res) => {
      await db.markAllNotificationsRead();
      res.json({ ok: true });
    }
  );

  // --- Enquiries Management ---
  app.get('/api/admin/enquiries', requireAuth(['super_admin', 'manager']), async (_req, res) => {
    const enquiries = await db.getEnquiries();
    res.json({ enquiries });
  });

  app.get(
    '/api/admin/enquiries/export.csv',
    requireAuth(['super_admin', 'manager']),
    async (_req, res) => {
      const enquiries = await db.getEnquiries();
      const csv = enquiriesToCsv(enquiries);
      const stamp = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="real-estate-enquiries-${stamp}.csv"`
      );
      res.send(csv);
    }
  );

  app.patch(
    '/api/admin/enquiries/:id',
    requireAuth(['super_admin', 'manager']),
    async (req, res) => {
      const id = asCleanString(req.params.id, 64);
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const status = body.status as EnquiryStatus | undefined;
      const internalNotes =
        typeof body.internalNotes === 'string' ? body.internalNotes.slice(0, 2000) : undefined;

      if (status && !(ENQUIRY_STATUSES as readonly string[]).includes(status)) {
        res.status(400).json({ error: 'Invalid enquiry status.' });
        return;
      }

      const updated = await db.updateEnquiry(id, { status, internalNotes });
      if (!updated) {
        res.status(404).json({ error: 'Enquiry not found.' });
        return;
      }
      res.json({ enquiry: updated });
    }
  );

  app.delete('/api/admin/enquiries/:id', requireAuth(['super_admin']), async (req, res) => {
    const id = asCleanString(req.params.id, 64);
    const removed = await db.deleteEnquiry(id);
    if (!removed) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Services CMS ---
  app.post('/api/admin/services', requireAuth(['super_admin', 'manager']), async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const title = asCleanString(body.title, 120);
    if (title.length < 3) {
      res.status(400).json({ error: 'Service title is required.' });
      return;
    }
    const existing = await db.getServices();
    const id = asCleanString(body.id, 64) || `srv-${crypto.randomBytes(4).toString('hex')}`;
    const slug =
      asCleanString(body.slug, 120) ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const service: ServiceItem = {
      id,
      slug,
      order: typeof body.order === 'number' ? body.order : existing.length + 1,
      title,
      shortDescription: asCleanString(body.shortDescription, 320),
      fullDescription: asCleanString(body.fullDescription, 1400),
      benefits: asStringArray(body.benefits, 10, 220),
      deliverables: asStringArray(body.deliverables, 10, 220),
      idealFor: asCleanString(body.idealFor, 200),
      featured: Boolean(body.featured),
    };
    const saved = await db.upsertService(service);
    res.json({ service: saved });
  });

  app.delete('/api/admin/services/:id', requireAuth(['super_admin', 'manager']), async (req, res) => {
    const ok = await db.deleteService(asCleanString(req.params.id, 64));
    if (!ok) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Packages CMS ---
  app.post('/api/admin/packages', requireAuth(['super_admin', 'manager']), async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const tier = asCleanString(body.tier, 60);
    if (tier.length < 2) {
      res.status(400).json({ error: 'Package tier name is required.' });
      return;
    }
    const existing = await db.getPackages();
    const pkg: PricingPackage = {
      id: asCleanString(body.id, 64) || `pkg-${crypto.randomBytes(4).toString('hex')}`,
      tier,
      subtitle: asCleanString(body.subtitle, 240),
      targetAudience: asCleanString(body.targetAudience, 200),
      ctaLabel: asCleanString(body.ctaLabel, 60) || 'Request a Quote',
      highlighted: Boolean(body.highlighted),
      features: asStringArray(body.features, 15, 220),
      adSpendNote:
        asCleanString(body.adSpendNote, 300) ||
        'Advertising spend is billed separately directly to Meta/Google.',
      order: typeof body.order === 'number' ? body.order : existing.length + 1,
    };
    const saved = await db.upsertPackage(pkg);
    res.json({ package: saved });
  });

  app.delete('/api/admin/packages/:id', requireAuth(['super_admin', 'manager']), async (req, res) => {
    const ok = await db.deletePackage(asCleanString(req.params.id, 64));
    if (!ok) {
      res.status(404).json({ error: 'Package not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Portfolio CMS ---
  const validCategories: PortfolioCategory[] = [
    'Property Campaigns',
    'Sample Advertisements',
    'Social Creatives',
    'Promotional Videos',
    'Website Projects',
    'Campaign Case Studies',
  ];

  app.post('/api/admin/portfolio', requireAuth(['super_admin', 'manager']), async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const title = asCleanString(body.title, 140);
    if (title.length < 3) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }
    const existing = await db.getPortfolio();
    const category = validCategories.includes(body.category)
      ? (body.category as PortfolioCategory)
      : 'Property Campaigns';
    const imageUrl = sanitizeSafeUrl(
      asCleanString(body.imageUrl, 400),
      '/src/assets/images/hero_hyderabad_skyline_1797345601334.jpg'
    );
    const item: PortfolioItem = {
      id: asCleanString(body.id, 64) || `pf-${crypto.randomBytes(4).toString('hex')}`,
      title,
      category,
      isSample: body.isSample !== false,
      microMarket: asCleanString(body.microMarket, 120) || 'Hyderabad, Telangana',
      propertySegment: asCleanString(body.propertySegment, 120) || 'Residential Development',
      summary: asCleanString(body.summary, 400),
      strategyOverview: asCleanString(body.strategyOverview, 1200),
      deliverables: asStringArray(body.deliverables, 10, 200),
      imageUrl,
      featured: Boolean(body.featured),
      order: typeof body.order === 'number' ? body.order : existing.length + 1,
    };
    const saved = await db.upsertPortfolioItem(item);
    res.json({ item: saved });
  });

  app.delete('/api/admin/portfolio/:id', requireAuth(['super_admin', 'manager']), async (req, res) => {
    const ok = await db.deletePortfolioItem(asCleanString(req.params.id, 64));
    if (!ok) {
      res.status(404).json({ error: 'Portfolio item not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Website Content CMS ---
  app.put('/api/admin/content', requireAuth(['super_admin', 'manager']), async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const patch: Record<string, unknown> = {};
    const stringFields = [
      'brandName',
      'tagline',
      'heroHeadline',
      'heroSubtitle',
      'city',
      'state',
      'country',
      'officeAddress',
      'phoneDisplay',
      'phoneHref',
      'whatsappNumber',
      'email',
      'workingHours',
      'aboutIntro',
      'mission',
      'vision',
      'philosophy',
    ] as const;

    for (const key of stringFields) {
      if (typeof body[key] === 'string') {
        patch[key] = asCleanString(body[key], 1500);
      }
    }

    if (Array.isArray(body.serviceAreas)) {
      patch.serviceAreas = asStringArray(body.serviceAreas, 25, 100);
    }

    if (Array.isArray(body.testimonials)) {
      patch.testimonials = body.testimonials
        .filter((t: unknown) => t && typeof t === 'object')
        .slice(0, 20)
        .map((t: Record<string, unknown>) => ({
          id: asCleanString(t.id, 64) || `tst-${crypto.randomBytes(4).toString('hex')}`,
          authorName: asCleanString(t.authorName, 100),
          role: asCleanString(t.role, 100),
          company: asCleanString(t.company, 120),
          quote: asCleanString(t.quote, 800),
          projectType: asCleanString(t.projectType, 100),
          verifiedAt: asCleanString(t.verifiedAt, 40) || new Date().toISOString().split('T')[0],
        }))
        .filter((t: { authorName: string; quote: string }) => t.authorName && t.quote);
    }

    const updated = await db.updateSiteContent(patch);
    res.json({ content: updated });
  });

  // --- Admin Team RBAC Management (Super Admin only) ---
  app.get('/api/admin/users', requireAuth(['super_admin']), async (_req, res) => {
    const users = await db.getAdminUsers();
    res.json({
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
      })),
    });
  });

  app.post('/api/admin/users', requireAuth(['super_admin']), async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const name = asCleanString(body.name, 80);
    const email = asCleanString(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const role: AdminRole = body.role === 'super_admin' ? 'super_admin' : 'manager';

    if (name.length < 2 || !validateEmailAddress(email) || password.length < 8) {
      res.status(400).json({ error: 'Provide a valid name, email, and password (8+ characters).' });
      return;
    }

    const existing = await db.findAdminByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'An administrator account with this email already exists.' });
      return;
    }

    const created = await db.createAdminUser({
      id: `ADM-${crypto.randomBytes(6).toString('hex')}`,
      name,
      email,
      role,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    });

    res.status(201).json({
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role,
        createdAt: created.createdAt,
      },
    });
  });

  app.delete('/api/admin/users/:id', requireAuth(['super_admin']), async (req: AuthenticatedRequest, res) => {
    const id = asCleanString(req.params.id, 64);
    if (req.admin?.sub === id) {
      res.status(400).json({ error: 'You cannot delete your own active session account.' });
      return;
    }
    const ok = await db.deleteAdminUser(id);
    if (!ok) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Frontend Serving (Vite Dev Middleware vs Production Dist) ---
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexHtml = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Real Estate Marketing Agency running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
