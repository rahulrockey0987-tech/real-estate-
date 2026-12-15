export interface EnquiryFormInput {
  name: string;
  company: string;
  mobile: string;
  email: string;
  projectType: string;
  serviceRequired: string;
  monthlyBudget: string;
  description: string;
  marketingConsent: boolean;
  website_url?: string; // Honeypot field (must remain empty)
  formLoadedAt?: number;
  sourcePage?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof EnquiryFormInput | 'form', string>>;
  normalizedMobile?: string;
}

export const PROJECT_TYPE_OPTIONS = [
  'High-Rise Residential Apartments',
  'Gated Villa Community',
  'Open Plots / HMDA / DTCP Layouts',
  'Commercial / Retail Development',
  'Luxury Penthouses / Boutique Project',
  'Real Estate Brokerage / Channel Partner',
  'Township / Mixed-Use Development',
] as const;

export const BUDGET_OPTIONS = [
  'Under ₹50,000 / month (excluding ad spend)',
  '₹50,000 – ₹1,00,000 / month (excluding ad spend)',
  '₹1,00,000 – ₹2,50,000 / month (excluding ad spend)',
  '₹2,50,000+ / month (excluding ad spend)',
  'One-Time Project (Website / Video / Drone)',
  'Need Strategy Recommendation First',
] as const;

export const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Converted',
  'Lost',
] as const;

/**
 * Validates and normalizes Indian (+91 / 10-digit starting 6-9) or standard international phone numbers.
 */
export function validateMobileNumber(raw: string): { valid: boolean; normalized: string; error?: string } {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Mobile number is required.' };
  }

  // Strip spaces, hyphens, parentheses
  const cleaned = trimmed.replace(/[\s\-()]/g, '');

  // Reject letters or unexpected characters
  if (!/^\+?\d+$/.test(cleaned)) {
    return { valid: false, normalized: '', error: 'Enter a valid mobile number using digits only.' };
  }

  // Indian 10-digit local number (starts with 6, 7, 8, or 9)
  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return { valid: true, normalized: `+91${cleaned}` };
  }

  // Indian number with leading 0 (11 digits)
  if (/^0[6-9]\d{9}$/.test(cleaned)) {
    return { valid: true, normalized: `+91${cleaned.slice(1)}` };
  }

  // Indian number with 91 or +91 prefix
  if (/^\+?91[6-9]\d{9}$/.test(cleaned)) {
    const digits = cleaned.replace(/^\+?91/, '');
    return { valid: true, normalized: `+91${digits}` };
  }

  // Other valid international E.164 numbers (+countrycode + 8-14 digits, not starting with +91 invalid)
  if (/^\+[1-9]\d{8,14}$/.test(cleaned) && !cleaned.startsWith('+91')) {
    return { valid: true, normalized: cleaned };
  }

  return {
    valid: false,
    normalized: '',
    error: 'Enter a valid 10-digit Indian mobile number (e.g., +91 98490 12345) or international number.',
  };
}

export function validateEmailAddress(raw: string): boolean {
  const email = String(raw || '').trim();
  if (!email || email.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function validateEnquiryInput(input: Partial<EnquiryFormInput>): ValidationResult {
  const errors: ValidationResult['errors'] = {};

  const name = String(input.name || '').trim();
  if (name.length < 2 || name.length > 100) {
    errors.name = 'Please enter your full name (2–100 characters).';
  }

  const company = String(input.company || '').trim();
  if (company.length < 2 || company.length > 120) {
    errors.company = 'Please enter your company, developer, or project name.';
  }

  const mobileCheck = validateMobileNumber(String(input.mobile || ''));
  if (!mobileCheck.valid) {
    errors.mobile = mobileCheck.error;
  }

  const email = String(input.email || '').trim();
  if (!validateEmailAddress(email)) {
    errors.email = 'Please enter a valid business email address.';
  }

  const serviceRequired = String(input.serviceRequired || '').trim();
  if (!serviceRequired || serviceRequired.length > 120) {
    errors.serviceRequired = 'Please select the marketing service you need.';
  }

  const projectType = String(input.projectType || '').trim();
  if (!projectType || projectType.length > 120) {
    errors.projectType = 'Please select your real estate project type.';
  }

  const monthlyBudget = String(input.monthlyBudget || '').trim();
  if (!monthlyBudget || monthlyBudget.length > 120) {
    errors.monthlyBudget = 'Please select an indicative monthly marketing budget.';
  }

  const description = String(input.description || '').trim();
  if (description.length < 10 || description.length > 2000) {
    errors.description = 'Please share a brief overview of your project and goals (at least 10 characters).';
  }

  if (input.marketingConsent !== true) {
    errors.marketingConsent = 'Please confirm consent so our team may contact you regarding this enquiry.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedMobile: mobileCheck.valid ? mobileCheck.normalized : undefined,
  };
}

/**
 * Builds a safe WhatsApp deep link using https://wa.me with encoded text.
 */
export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = String(whatsappNumber || '').replace(/\D/g, '');
  const safeDigits = digits.length >= 10 ? digits : '919059925182';
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${safeDigits}?text=${encoded}`;
}

/**
 * Ensures dynamic href/src URLs only use safe protocols (blocks javascript:, data:, vbscript:).
 */
export function sanitizeSafeUrl(url: string, fallback = '#'): string {
  const trimmed = String(url || '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (['https:', 'http:', 'tel:', 'mailto:'].includes(parsed.protocol)) {
      return trimmed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}
