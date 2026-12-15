import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Briefcase,
  ExternalLink,
  FileText,
  Inbox,
  Layers,
  LogOut,
  Package,
  Shield,
} from 'lucide-react';
import type {
  AdminNotification,
  AdminUserPublic,
  DashboardAnalytics,
  Enquiry,
  PublicSitePayload,
} from '../../types/agency';
import {
  fetchAdminDashboard,
  fetchEnquiries,
  markNotificationsRead,
} from '../../lib/api';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminEnquiriesTab } from './AdminEnquiriesTab';
import {
  AdminContentTab,
  AdminPackagesTab,
  AdminPortfolioTab,
  AdminServicesTab,
  AdminTeamTab,
} from './AdminCmsTabs';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'services'
  | 'packages'
  | 'portfolio'
  | 'content'
  | 'team';

interface AdminDashboardPageProps {
  siteData: PublicSitePayload;
  authSession: { token: string; user: AdminUserPublic } | null;
  onSetAuthSession: (session: { token: string; user: AdminUserPublic } | null) => void;
  onRefreshPublicSite: () => Promise<void>;
  onBackToSite: () => void;
}

export function AdminDashboardPage({
  siteData,
  authSession,
  onSetAuthSession,
  onRefreshPublicSite,
  onBackToSite,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!authSession) return;
    setLoading(true);
    try {
      const [dash, enq] = await Promise.all([
        fetchAdminDashboard(authSession.token),
        fetchEnquiries(authSession.token),
      ]);
      setAnalytics(dash.analytics);
      setNotifications(dash.notifications);
      setEnquiries(enq.enquiries);
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      if (status === 401) {
        onSetAuthSession(null);
      }
    } finally {
      setLoading(false);
    }
  }, [authSession, onSetAuthSession]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  if (!authSession) {
    return (
      <AdminAuthGate
        brandName={siteData.content.brandName}
        onAuthenticated={(token, user) => onSetAuthSession({ token, user })}
        onBackToSite={onBackToSite}
      />
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof BarChart3; superOnly?: boolean }[] = [
    { id: 'overview', label: 'Analytics Overview', icon: BarChart3 },
    { id: 'enquiries', label: 'Enquiries CRM', icon: Inbox },
    { id: 'services', label: 'Services', icon: Briefcase },
    { id: 'packages', label: 'Pricing Packages', icon: Package },
    { id: 'portfolio', label: 'Portfolio Showcase', icon: Layers },
    { id: 'content', label: 'Website Content', icon: FileText },
    { id: 'team', label: 'Team & Roles', icon: Shield, superOnly: true },
  ];

  const handleMarkNotificationsRead = async () => {
    await markNotificationsRead(authSession.token);
    await loadAdminData();
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col lg:flex-row">
      {/* Sidebar (256px) */}
      <aside className="lg:w-64 bg-[#0B1B36] text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-5 border-b border-white/10">
            <p className="font-display text-lg font-semibold truncate">
              {siteData.content.brandName}
            </p>
            <p className="text-xs text-[#CFA556] mt-0.5">Agency Control Panel</p>
          </div>

          <nav aria-label="Admin navigation" className="p-3 space-y-1">
            {navItems
              .filter((item) => !item.superOnly || authSession.user.role === 'super_admin')
              .map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1D3A66] text-white'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
                      <span className="whitespace-nowrap">{item.label}</span>
                    </span>
                    {item.id === 'enquiries' && analytics && (
                      <span className="font-mono-tabular text-xs text-slate-300">
                        {analytics.totalEnquiries}
                      </span>
                    )}
                  </button>
                );
              })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <div className="px-2 pb-2">
            <p className="font-semibold text-white truncate">{authSession.user.name}</p>
            <p className="text-slate-400 truncate">
              {authSession.user.role === 'super_admin' ? 'Super Admin' : 'Manager'} ·{' '}
              {authSession.user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full flex items-center gap-2 px-3 py-2 text-slate-200 hover:bg-white/10 rounded-md transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#CFA556]" aria-hidden="true" />
            View Live Website
          </button>
          <button
            type="button"
            onClick={() => onSetAuthSession(null)}
            className="w-full flex items-center gap-2 px-3 py-2 text-slate-300 hover:bg-white/10 rounded-md transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract */}
        <header className="bg-white border-b border-[#E2E7EF] px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-sm text-slate-500">
            <span>Admin</span>
            <span className="mx-2">/</span>
            <span className="font-semibold text-[#0B1B36] capitalize">{activeTab}</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600">
            {analytics && (
              <span className="hidden sm:inline font-mono-tabular">
                Unread Alerts: {analytics.unreadNotifications}
              </span>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('enquiries')}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md whitespace-nowrap cursor-pointer"
            >
              Manage Enquiries
            </button>
          </div>
        </header>

        <main className="p-6 lg:p-8 max-w-6xl w-full space-y-8">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1B36]">
                  Agency Performance &amp; Lead Overview
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Real-time summary of incoming real estate enquiries, conversion stages, and
                  recent admin notifications.
                </p>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Enquiries', value: analytics?.totalEnquiries ?? 0 },
                  { label: 'New Leads', value: analytics?.byStatus.New ?? 0 },
                  { label: 'Qualified', value: analytics?.byStatus.Qualified ?? 0 },
                  { label: 'Converted', value: analytics?.byStatus.Converted ?? 0 },
                  { label: 'Last 7 Days', value: analytics?.recentLast7Days ?? 0 },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white border border-[#E2E7EF] rounded-lg p-5 space-y-1.5"
                  >
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#0B1B36]">
                      {loading && !analytics ? '—' : stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Breakdown & Notifications */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-6 bg-white border border-[#E2E7EF] rounded-lg p-6 space-y-4">
                  <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
                    Most Requested Services
                  </h2>
                  {!analytics || analytics.topServices.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Service demand breakdown will populate as client enquiries are submitted.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#E2E7EF] text-sm">
                      {analytics.topServices.map((row) => (
                        <li
                          key={row.service}
                          className="py-2.5 flex items-center justify-between gap-4"
                        >
                          <span className="text-slate-700 truncate">{row.service}</span>
                          <span className="font-mono-tabular font-semibold text-[#0B1B36]">
                            {row.count}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="lg:col-span-6 bg-white border border-[#E2E7EF] rounded-lg p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-xl font-semibold text-[#0B1B36] flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#9A712A]" aria-hidden="true" />
                      Admin Notifications
                    </h2>
                    {notifications.some((n) => !n.read) && (
                      <button
                        type="button"
                        onClick={handleMarkNotificationsRead}
                        className="text-xs font-semibold text-[#0B1B36] hover:text-[#9A712A] cursor-pointer"
                      >
                        Mark All Read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No enquiry alerts yet. New form submissions create immediate notifications
                      here.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#E2E7EF] text-sm">
                      {notifications.slice(0, 6).map((note) => (
                        <li key={note.id} className="py-3 space-y-0.5">
                          <div className="flex items-center justify-between gap-3">
                            <p
                              className={`text-sm ${
                                note.read
                                  ? 'text-slate-700 font-medium'
                                  : 'text-[#0B1B36] font-semibold'
                              }`}
                            >
                              {note.title}
                            </p>
                            <span className="text-xs font-mono-tabular text-slate-400">
                              {new Date(note.createdAt).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                              })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">{note.message}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          )}

          {activeTab === 'enquiries' && (
            <AdminEnquiriesTab
              token={authSession.token}
              role={authSession.user.role}
              brandName={siteData.content.brandName}
              enquiries={enquiries}
              onChanged={loadAdminData}
            />
          )}

          {activeTab === 'services' && (
            <AdminServicesTab
              token={authSession.token}
              services={siteData.services}
              onSaved={onRefreshPublicSite}
            />
          )}

          {activeTab === 'packages' && (
            <AdminPackagesTab
              token={authSession.token}
              packages={siteData.packages}
              onSaved={onRefreshPublicSite}
            />
          )}

          {activeTab === 'portfolio' && (
            <AdminPortfolioTab
              token={authSession.token}
              portfolio={siteData.portfolio}
              onSaved={onRefreshPublicSite}
            />
          )}

          {activeTab === 'content' && (
            <AdminContentTab
              token={authSession.token}
              content={siteData.content}
              onSaved={onRefreshPublicSite}
            />
          )}

          {activeTab === 'team' && authSession.user.role === 'super_admin' && (
            <AdminTeamTab token={authSession.token} />
          )}
        </main>
      </div>
    </div>
  );
}
