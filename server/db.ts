import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { MongoClient, type Db } from 'mongodb';
import type {
  AdminNotification,
  AdminUserRecord,
  Enquiry,
  EnquiryStatus,
  PortfolioItem,
  PricingPackage,
  ServiceItem,
  SiteContent,
} from '../src/types/agency';
import {
  DEFAULT_PACKAGES,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from './seed';

interface LocalDatabaseState {
  siteContent: SiteContent;
  services: ServiceItem[];
  packages: PricingPackage[];
  portfolio: PortfolioItem[];
  enquiries: Enquiry[];
  notifications: AdminNotification[];
  adminUsers: AdminUserRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'agency-db.json');

function createInitialState(): LocalDatabaseState {
  return {
    siteContent: structuredClone(DEFAULT_SITE_CONTENT),
    services: structuredClone(DEFAULT_SERVICES),
    packages: structuredClone(DEFAULT_PACKAGES),
    portfolio: structuredClone(DEFAULT_PORTFOLIO),
    enquiries: [],
    notifications: [],
    adminUsers: [],
  };
}

class AgencyDatabase {
  private mode: 'mongodb' | 'local-file' = 'local-file';
  private mongoClient: MongoClient | null = null;
  private mongoDb: Db | null = null;
  private localState: LocalDatabaseState = createInitialState();
  private initialized = false;

  getStorageMode(): 'mongodb' | 'local-file' {
    return this.mode;
  }

  async init(): Promise<void> {
    if (this.initialized) return;

    const mongoUri = process.env.MONGODB_URI?.trim();
    const dbName = process.env.MONGODB_DB_NAME?.trim() || 'real_estate_agency';

    if (mongoUri) {
      try {
        this.mongoClient = new MongoClient(mongoUri, {
          serverSelectionTimeoutMS: 5000,
        });
        await this.mongoClient.connect();
        this.mongoDb = this.mongoClient.db(dbName);
        this.mode = 'mongodb';
        await this.ensureMongoSeed();
        this.initialized = true;
        console.log(`[DB] Connected to MongoDB database "${dbName}"`);
        return;
      } catch (err) {
        console.warn(
          '[DB] MongoDB connection unavailable, falling back to persistent local database:',
          err instanceof Error ? err.message : String(err)
        );
        this.mongoClient = null;
        this.mongoDb = null;
      }
    }

    this.mode = 'local-file';
    this.loadLocalState();
    this.initialized = true;
  }

  private loadLocalState(): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        const parsed = JSON.parse(raw) as Partial<LocalDatabaseState>;
        this.localState = {
          siteContent: { ...DEFAULT_SITE_CONTENT, ...(parsed.siteContent || {}) },
          services:
            Array.isArray(parsed.services) && parsed.services.length > 0
              ? parsed.services
              : structuredClone(DEFAULT_SERVICES),
          packages:
            Array.isArray(parsed.packages) && parsed.packages.length > 0
              ? parsed.packages
              : structuredClone(DEFAULT_PACKAGES),
          portfolio:
            Array.isArray(parsed.portfolio) && parsed.portfolio.length > 0
              ? parsed.portfolio
              : structuredClone(DEFAULT_PORTFOLIO),
          enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
          adminUsers: Array.isArray(parsed.adminUsers) ? parsed.adminUsers : [],
        };
      } else {
        this.localState = createInitialState();
        this.saveLocalState();
      }
    } catch (err) {
      console.error('[DB] Failed to load local state, re-initializing defaults:', err);
      this.localState = createInitialState();
      this.saveLocalState();
    }
  }

  private saveLocalState(): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpFile = path.resolve(DATA_DIR, `agency-db.${crypto.randomBytes(4).toString('hex')}.tmp`);
    fs.writeFileSync(tmpFile, JSON.stringify(this.localState, null, 2), 'utf8');
    fs.renameSync(tmpFile, DATA_FILE);
  }

  private async ensureMongoSeed(): Promise<void> {
    if (!this.mongoDb) return;
    const siteCol = this.mongoDb.collection('site_content');
    const existingSite = await siteCol.findOne({ _key: 'primary' });
    if (!existingSite) {
      await siteCol.insertOne({ _key: 'primary', ...DEFAULT_SITE_CONTENT });
    }
    const servicesCol = this.mongoDb.collection('services');
    if ((await servicesCol.countDocuments()) === 0) {
      await servicesCol.insertMany(DEFAULT_SERVICES.map((s) => ({ ...s })));
    }
    const packagesCol = this.mongoDb.collection('packages');
    if ((await packagesCol.countDocuments()) === 0) {
      await packagesCol.insertMany(DEFAULT_PACKAGES.map((p) => ({ ...p })));
    }
    const portfolioCol = this.mongoDb.collection('portfolio');
    if ((await portfolioCol.countDocuments()) === 0) {
      await portfolioCol.insertMany(DEFAULT_PORTFOLIO.map((p) => ({ ...p })));
    }
  }

  // --- Site Content ---
  async getSiteContent(): Promise<SiteContent> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      const doc = await this.mongoDb
        .collection('site_content')
        .findOne({ _key: 'primary' }, { projection: { _id: 0, _key: 0 } });
      return { ...DEFAULT_SITE_CONTENT, ...(doc as Partial<SiteContent> | null) };
    }
    return structuredClone(this.localState.siteContent);
  }

  async updateSiteContent(patch: Partial<SiteContent>): Promise<SiteContent> {
    await this.init();
    const current = await this.getSiteContent();
    const updated: SiteContent = {
      ...current,
      ...patch,
      serviceAreas: Array.isArray(patch.serviceAreas) ? patch.serviceAreas : current.serviceAreas,
      testimonials: Array.isArray(patch.testimonials) ? patch.testimonials : current.testimonials,
    };

    if (this.mode === 'mongodb' && this.mongoDb) {
      await this.mongoDb
        .collection('site_content')
        .updateOne({ _key: 'primary' }, { $set: { _key: 'primary', ...updated } }, { upsert: true });
      return updated;
    }

    this.localState.siteContent = updated;
    this.saveLocalState();
    return structuredClone(updated);
  }

  // --- Services ---
  async getServices(): Promise<ServiceItem[]> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      const list = await this.mongoDb
        .collection<ServiceItem>('services')
        .find({}, { projection: { _id: 0 } })
        .sort({ order: 1 })
        .toArray();
      return list;
    }
    return [...this.localState.services].sort((a, b) => a.order - b.order);
  }

  async upsertService(item: ServiceItem): Promise<ServiceItem> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      await this.mongoDb
        .collection('services')
        .updateOne({ id: item.id }, { $set: item }, { upsert: true });
      return item;
    }
    const idx = this.localState.services.findIndex((s) => s.id === item.id);
    if (idx >= 0) this.localState.services[idx] = item;
    else this.localState.services.push(item);
    this.saveLocalState();
    return item;
  }

  async deleteService(id: string): Promise<boolean> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      const res = await this.mongoDb.collection('services').deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = this.localState.services.length;
    this.localState.services = this.localState.services.filter((s) => s.id !== id);
    if (this.localState.services.length !== before) {
      this.saveLocalState();
      return true;
    }
    return false;
  }

  // --- Packages ---
  async getPackages(): Promise<PricingPackage[]> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      return this.mongoDb
        .collection<PricingPackage>('packages')
        .find({}, { projection: { _id: 0 } })
        .sort({ order: 1 })
        .toArray();
    }
    return [...this.localState.packages].sort((a, b) => a.order - b.order);
  }

  async upsertPackage(item: PricingPackage): Promise<PricingPackage> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      await this.mongoDb
        .collection('packages')
        .updateOne({ id: item.id }, { $set: item }, { upsert: true });
      return item;
    }
    const idx = this.localState.packages.findIndex((p) => p.id === item.id);
    if (idx >= 0) this.localState.packages[idx] = item;
    else this.localState.packages.push(item);
    this.saveLocalState();
    return item;
  }

  async deletePackage(id: string): Promise<boolean> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      const res = await this.mongoDb.collection('packages').deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = this.localState.packages.length;
    this.localState.packages = this.localState.packages.filter((p) => p.id !== id);
    if (this.localState.packages.length !== before) {
      this.saveLocalState();
      return true;
    }
    return false;
  }

  // --- Portfolio ---
  async getPortfolio(): Promise<PortfolioItem[]> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      return this.mongoDb
        .collection<PortfolioItem>('portfolio')
        .find({}, { projection: { _id: 0 } })
        .sort({ order: 1 })
        .toArray();
    }
    return [...this.localState.portfolio].sort((a, b) => a.order - b.order);
  }

  async upsertPortfolioItem(item: PortfolioItem): Promise<PortfolioItem> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      await this.mongoDb
        .collection('portfolio')
        .updateOne({ id: item.id }, { $set: item }, { upsert: true });
      return item;
    }
    const idx = this.localState.portfolio.findIndex((p) => p.id === item.id);
    if (idx >= 0) this.localState.portfolio[idx] = item;
    else this.localState.portfolio.push(item);
    this.saveLocalState();
    return item;
  }

  async deletePortfolioItem(id: string): Promise<boolean> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      const res = await this.mongoDb.collection('portfolio').deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = this.localState.portfolio.length;
    this.localState.portfolio = this.localState.portfolio.filter((p) => p.id !== id);
    if (this.localState.portfolio.length !== before) {
      this.saveLocalState();
      return true;
    }
    return false;
  }

  // --- Enquiries ---
  async getEnquiries(): Promise<Enquiry[]> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      return this.mongoDb
        .collection<Enquiry>('enquiries')
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();
    }
    return [...this.localState.enquiries].sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
  }

  async createEnquiry(enquiry: Enquiry): Promise<Enquiry> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      await this.mongoDb.collection('enquiries').insertOne({ ...enquiry });
      return enquiry;
    }
    this.localState.enquiries.unshift(enquiry);
    this.saveLocalState();
    return enquiry;
  }

  async updateEnquiry(
    id: string,
    patch: { status?: EnquiryStatus; internalNotes?: string }
  ): Promise<Enquiry | null> {
    await this.init();
    const updatedAt = new Date().toISOString();
    if (this.mode === 'mongodb' && this.mongoDb) {
      const updateDoc: Record<string, unknown> = { updatedAt };
      if (patch.status) updateDoc.status = patch.status;
      if (typeof patch.internalNotes === 'string') updateDoc.internalNotes = patch.internalNotes;
      const result = await this.mongoDb
        .collection<Enquiry>('enquiries')
        .findOneAndUpdate(
          { id },
          { $set: updateDoc },
          { returnDocument: 'after', projection: { _id: 0 } }
        );
      return result || null;
    }

    const idx = this.localState.enquiries.findIndex((e) => e.id === id);
    if (idx < 0) return null;
    const target = this.localState.enquiries[idx];
    const next: Enquiry = {
      ...target,
      status: patch.status ?? target.status,
      internalNotes:
        typeof patch.internalNotes === 'string' ? patch.internalNotes : target.internalNotes,
      updatedAt,
    };
    this.localState.enquiries[idx] = next;
    this.saveLocalState();
    return next;
  }

  async deleteEnquiry(id: string): Promise<boolean> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      const res = await this.mongoDb.collection('enquiries').deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = this.localState.enquiries.length;
    this.localState.enquiries = this.localState.enquiries.filter((e) => e.id !== id);
    if (this.localState.enquiries.length !== before) {
      this.saveLocalState();
      return true;
    }
    return false;
  }

  // --- Notifications ---
  async getNotifications(): Promise<AdminNotification[]> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      return this.mongoDb
        .collection<AdminNotification>('notifications')
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray();
    }
    return [...this.localState.notifications]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 50);
  }

  async createNotification(note: AdminNotification): Promise<AdminNotification> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      await this.mongoDb.collection('notifications').insertOne({ ...note });
      return note;
    }
    this.localState.notifications.unshift(note);
    if (this.localState.notifications.length > 100) {
      this.localState.notifications = this.localState.notifications.slice(0, 100);
    }
    this.saveLocalState();
    return note;
  }

  async markAllNotificationsRead(): Promise<void> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      await this.mongoDb.collection('notifications').updateMany({ read: false }, { $set: { read: true } });
      return;
    }
    this.localState.notifications = this.localState.notifications.map((n) => ({ ...n, read: true }));
    this.saveLocalState();
  }

  // --- Admin Users ---
  async getAdminUsers(): Promise<AdminUserRecord[]> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      return this.mongoDb
        .collection<AdminUserRecord>('admin_users')
        .find({}, { projection: { _id: 0 } })
        .toArray();
    }
    return [...this.localState.adminUsers];
  }

  async findAdminByEmail(email: string): Promise<AdminUserRecord | null> {
    await this.init();
    const normalized = email.trim().toLowerCase();
    if (this.mode === 'mongodb' && this.mongoDb) {
      const found = await this.mongoDb
        .collection<AdminUserRecord>('admin_users')
        .findOne({ email: normalized }, { projection: { _id: 0 } });
      return found || null;
    }
    return this.localState.adminUsers.find((u) => u.email.toLowerCase() === normalized) || null;
  }

  async createAdminUser(user: AdminUserRecord): Promise<AdminUserRecord> {
    await this.init();
    const record: AdminUserRecord = {
      ...user,
      email: user.email.trim().toLowerCase(),
    };
    if (this.mode === 'mongodb' && this.mongoDb) {
      await this.mongoDb.collection('admin_users').insertOne({ ...record });
      return record;
    }
    this.localState.adminUsers.push(record);
    this.saveLocalState();
    return record;
  }

  async deleteAdminUser(id: string): Promise<boolean> {
    await this.init();
    if (this.mode === 'mongodb' && this.mongoDb) {
      const res = await this.mongoDb.collection('admin_users').deleteOne({ id });
      return res.deletedCount > 0;
    }
    const before = this.localState.adminUsers.length;
    this.localState.adminUsers = this.localState.adminUsers.filter((u) => u.id !== id);
    if (this.localState.adminUsers.length !== before) {
      this.saveLocalState();
      return true;
    }
    return false;
  }
}

export const db = new AgencyDatabase();
