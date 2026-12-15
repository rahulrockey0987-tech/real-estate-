import type {
  AdminNotification,
  AdminRole,
  AdminUserPublic,
  DashboardAnalytics,
  Enquiry,
  EnquiryStatus,
  PortfolioItem,
  PricingPackage,
  PublicSitePayload,
  ServiceItem,
  SiteContent,
} from '../types/agency';
import type { EnquiryFormInput } from './validation';

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      typeof data.error === 'string' ? data.error : `Request failed (${res.status})`
    ) as Error & { fieldErrors?: Record<string, string>; status?: number };
    err.fieldErrors = data.fieldErrors;
    err.status = res.status;
    throw err;
  }
  return data as T;
}

function authHeaders(token: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchPublicSite(): Promise<PublicSitePayload> {
  const res = await fetch('/api/public/site');
  return parseJson<PublicSitePayload>(res);
}

export async function submitEnquiry(payload: EnquiryFormInput): Promise<{
  success: boolean;
  enquiryId: string;
  message: string;
}> {
  const res = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

// --- Admin API ---
export async function fetchBootstrapStatus(): Promise<{
  envAdminConfigured: boolean;
  needsSetup: boolean;
}> {
  const res = await fetch('/api/admin/bootstrap-status');
  return parseJson(res);
}

export async function bootstrapAdmin(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: AdminUserPublic }> {
  const res = await fetch('/api/admin/bootstrap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function loginAdmin(payload: {
  email: string;
  password: string;
}): Promise<{ token: string; user: AdminUserPublic }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function fetchAdminDashboard(token: string): Promise<{
  analytics: DashboardAnalytics;
  notifications: AdminNotification[];
}> {
  const res = await fetch('/api/admin/dashboard', { headers: authHeaders(token) });
  return parseJson(res);
}

export async function markNotificationsRead(token: string): Promise<void> {
  const res = await fetch('/api/admin/notifications/mark-read', {
    method: 'POST',
    headers: authHeaders(token),
  });
  await parseJson(res);
}

export async function fetchEnquiries(token: string): Promise<{ enquiries: Enquiry[] }> {
  const res = await fetch('/api/admin/enquiries', { headers: authHeaders(token) });
  return parseJson(res);
}

export async function updateEnquiryStatus(
  token: string,
  id: string,
  patch: { status?: EnquiryStatus; internalNotes?: string }
): Promise<{ enquiry: Enquiry }> {
  const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
  });
  return parseJson(res);
}

export async function deleteEnquiry(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJson(res);
}

export async function downloadEnquiriesCsv(token: string): Promise<string> {
  const res = await fetch('/api/admin/enquiries/export.csv', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Failed to export enquiries CSV.');
  }
  return res.text();
}

export async function saveService(
  token: string,
  service: Partial<ServiceItem>
): Promise<{ service: ServiceItem }> {
  const res = await fetch('/api/admin/services', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(service),
  });
  return parseJson(res);
}

export async function deleteService(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJson(res);
}

export async function savePackage(
  token: string,
  pkg: Partial<PricingPackage>
): Promise<{ package: PricingPackage }> {
  const res = await fetch('/api/admin/packages', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(pkg),
  });
  return parseJson(res);
}

export async function deletePackage(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/packages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJson(res);
}

export async function savePortfolioItem(
  token: string,
  item: Partial<PortfolioItem>
): Promise<{ item: PortfolioItem }> {
  const res = await fetch('/api/admin/portfolio', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(item),
  });
  return parseJson(res);
}

export async function deletePortfolioItem(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/portfolio/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJson(res);
}

export async function updateSiteContent(
  token: string,
  content: Partial<SiteContent>
): Promise<{ content: SiteContent }> {
  const res = await fetch('/api/admin/content', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(content),
  });
  return parseJson(res);
}

export async function fetchAdminUsers(token: string): Promise<{ users: AdminUserPublic[] }> {
  const res = await fetch('/api/admin/users', { headers: authHeaders(token) });
  return parseJson(res);
}

export async function createAdminUser(
  token: string,
  payload: { name: string; email: string; password: string; role: AdminRole }
): Promise<{ user: AdminUserPublic }> {
  const res = await fetch('/api/admin/users', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function deleteAdminUser(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  await parseJson(res);
}
