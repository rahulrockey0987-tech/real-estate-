import crypto from 'node:crypto';
import type { AdminRole, DashboardAnalytics, Enquiry, EnquiryStatus } from '../src/types/agency';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : EPHEMERAL_FALLBACK_SECRET;
}

/**
 * Hash a password using Node's native crypto.scrypt with a random 16-byte salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

/**
 * Constant-time verification of a password against a stored scrypt hash.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = String(storedHash || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>, ttlMs = SESSION_TTL_MS): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.sub || !parsed.email || !parsed.role || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Prevents CSV formula injection (Excel/Sheets evaluating cells starting with =, +, -, @, tab, CR)
 * and safely escapes commas, quotes, and newlines.
 */
export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function enquiriesToCsv(enquiries: Enquiry[]): string {
  const headers = [
    'ID',
    'Submitted At',
    'Status',
    'Name',
    'Company',
    'Mobile',
    'Email',
    'Project Type',
    'Service Required',
    'Monthly Budget',
    'Description',
    'Marketing Consent',
    'Source Page',
    'Internal Notes',
  ];

  const rows = enquiries.map((e) =>
    [
      e.id,
      e.createdAt,
      e.status,
      e.name,
      e.company,
      e.mobile,
      e.email,
      e.projectType,
      e.serviceRequired,
      e.monthlyBudget,
      e.description,
      e.marketingConsent ? 'Yes' : 'No',
      e.sourcePage,
      e.internalNotes,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\r\n');
}

/**
 * Simple sliding-window in-memory rate limiter for anti-spam & brute-force protection.
 */
export function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return {
    check(key: string, now = Date.now()): { allowed: boolean; retryAfterSec: number } {
      const timestamps = (hits.get(key) || []).filter((t) => now - t < windowMs);
      if (timestamps.length >= maxRequests) {
        const oldest = timestamps[0];
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
        hits.set(key, timestamps);
        return { allowed: false, retryAfterSec };
      }
      timestamps.push(now);
      hits.set(key, timestamps);
      return { allowed: true, retryAfterSec: 0 };
    },
    reset(key?: string) {
      if (key) hits.delete(key);
      else hits.clear();
    },
  };
}

/**
 * Validates optional admin notification webhook URLs to prevent SSRF into internal/private networks.
 */
export function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function computeDashboardAnalytics(
  enquiries: Enquiry[],
  unreadNotifications: number,
  storageMode: 'mongodb' | 'local-file',
  now = Date.now()
): DashboardAnalytics {
  const byStatus: Record<EnquiryStatus, number> = {
    New: 0,
    Contacted: 0,
    Qualified: 0,
    Converted: 0,
    Lost: 0,
  };

  const serviceCounts = new Map<string, number>();
  const budgetCounts = new Map<string, number>();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  let recentLast7Days = 0;

  for (const e of enquiries) {
    if (e.status in byStatus) {
      byStatus[e.status] += 1;
    }
    const createdMs = Date.parse(e.createdAt);
    if (!Number.isNaN(createdMs) && createdMs >= sevenDaysAgo) {
      recentLast7Days += 1;
    }
    serviceCounts.set(e.serviceRequired, (serviceCounts.get(e.serviceRequired) || 0) + 1);
    budgetCounts.set(e.monthlyBudget, (budgetCounts.get(e.monthlyBudget) || 0) + 1);
  }

  const topServices = Array.from(serviceCounts.entries())
    .map(([service, count]) => ({ service, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topBudgets = Array.from(budgetCounts.entries())
    .map(([budget, count]) => ({ budget, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    totalEnquiries: enquiries.length,
    byStatus,
    recentLast7Days,
    topServices,
    topBudgets,
    unreadNotifications,
    storageMode,
  };
}
