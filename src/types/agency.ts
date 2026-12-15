export type EnquiryStatus = 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost';

export type AdminRole = 'super_admin' | 'manager';

export interface SiteContent {
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubtitle: string;
  city: string;
  state: string;
  country: string;
  officeAddress: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string; // Digits only with country code e.g. 919849012345
  email: string;
  workingHours: string;
  serviceAreas: string[];
  aboutIntro: string;
  mission: string;
  vision: string;
  philosophy: string;
  testimonials: VerifiedTestimonial[];
}

export interface VerifiedTestimonial {
  id: string;
  authorName: string;
  role: string;
  company: string;
  quote: string;
  projectType: string;
  verifiedAt: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  order: number;
  title: string;
  shortDescription: string;
  fullDescription: string;
  benefits: string[];
  deliverables: string[];
  idealFor: string;
  featured: boolean;
}

export interface PricingPackage {
  id: string;
  tier: 'STARTER' | 'GROWTH' | 'PREMIUM' | string;
  subtitle: string;
  targetAudience: string;
  ctaLabel: string;
  highlighted: boolean;
  features: string[];
  adSpendNote: string;
  order: number;
}

export type PortfolioCategory =
  | 'Property Campaigns'
  | 'Sample Advertisements'
  | 'Social Creatives'
  | 'Promotional Videos'
  | 'Website Projects'
  | 'Campaign Case Studies';

export interface PortfolioItem {
  id: string;
  title: string;
  category: PortfolioCategory;
  isSample: boolean;
  microMarket: string;
  propertySegment: string;
  summary: string;
  strategyOverview: string;
  deliverables: string[];
  imageUrl: string;
  featured: boolean;
  order: number;
}

export interface Enquiry {
  id: string;
  name: string;
  company: string;
  mobile: string;
  email: string;
  projectType: string;
  serviceRequired: string;
  monthlyBudget: string;
  description: string;
  marketingConsent: boolean;
  status: EnquiryStatus;
  sourcePage: string;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminNotification {
  id: string;
  enquiryId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  passwordHash: string;
  createdAt: string;
}

export interface AdminUserPublic {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  createdAt: string;
}

export interface DashboardAnalytics {
  totalEnquiries: number;
  byStatus: Record<EnquiryStatus, number>;
  recentLast7Days: number;
  topServices: { service: string; count: number }[];
  topBudgets: { budget: string; count: number }[];
  unreadNotifications: number;
  storageMode: 'mongodb' | 'local-file';
}

export interface PublicSitePayload {
  content: SiteContent;
  services: ServiceItem[];
  packages: PricingPackage[];
  portfolio: PortfolioItem[];
}
