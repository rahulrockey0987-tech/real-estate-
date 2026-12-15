import { useCallback, useEffect, useState } from 'react';
import type { AdminUserPublic, PublicSitePayload } from './types/agency';
import { fetchPublicSite } from './lib/api';
import { applyPageSeo } from './lib/seo';
import { Navbar, type RoutePath } from './components/Navbar';
import { Footer } from './components/Footer';
import { ConsultationModal } from './components/ConsultationModal';
import { CookieBanner } from './components/CookieBanner';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { PackagesPage } from './pages/PackagesPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/about',
  '/services',
  '/portfolio',
  '/packages',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/admin',
];

function normalizeRoute(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return (VALID_ROUTES.includes(clean as RoutePath) ? clean : '/') as RoutePath;
}

const SEO_BY_ROUTE: Record<RoutePath, { title: string; description: string }> = {
  '/': {
    title: 'Real Estate Digital Marketing Agency in Hyderabad',
    description:
      'Strategic real estate digital marketing in Hyderabad, Telangana. Google Ads, Meta lead generation, drone videography, and websites for builders and developers.',
  },
  '/about': {
    title: 'About Our Real Estate Marketing Agency in Hyderabad',
    description:
      'Meet the dedicated real estate digital marketing specialists helping Hyderabad builders, developers, and property businesses generate qualified buyer enquiries.',
  },
  '/services': {
    title: 'Real Estate Marketing Services in Hyderabad',
    description:
      'Explore 10 specialized builder marketing services in Hyderabad: Meta Ads, Google Ads, property lead generation, drone videography, photography, and landing pages.',
  },
  '/portfolio': {
    title: 'Our Work & Sample Real Estate Campaign Concepts',
    description:
      'Explore demonstration real estate campaign architectures, architectural creatives, drone concepts, and project microsite layouts crafted for Hyderabad developments.',
  },
  '/packages': {
    title: 'Real Estate Marketing Packages & Retainers in Hyderabad',
    description:
      'Compare Starter, Growth, and Premium real estate marketing packages with transparent separation between agency fees and direct advertising spend.',
  },
  '/contact': {
    title: 'Contact & Free Real Estate Marketing Consultation in Hyderabad',
    description:
      'Book a free real estate digital marketing consultation in Hyderabad. Submit an enquiry, connect on WhatsApp, or call our strategy desk directly.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy',
    description:
      'Learn how we handle business contact enquiries and data protection in alignment with Indian data privacy standards.',
  },
  '/terms': {
    title: 'Terms & Conditions',
    description:
      'Commercial terms covering agency scope, separate advertising spend billing, and ethical real estate advertising disclosures.',
  },
  '/admin': {
    title: 'Admin Dashboard',
    description: 'Secure administrator portal for managing enquiries and agency website content.',
  },
};

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() => normalizeRoute(window.location.pathname));
  const [siteData, setSiteData] = useState<PublicSitePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');

  // In-memory admin auth session (never persisted in localStorage/sessionStorage)
  const [authSession, setAuthSession] = useState<{
    token: string;
    user: AdminUserPublic;
  } | null>(null);

  const loadSite = useCallback(async () => {
    try {
      const data = await fetchPublicSite();
      setSiteData(data);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load website content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSite();
  }, [loadSite]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!siteData) return;
    const seo = SEO_BY_ROUTE[route];
    applyPageSeo(
      {
        title: seo.title,
        description: seo.description,
        path: route,
      },
      siteData.content.brandName
    );
  }, [route, siteData]);

  const navigate = useCallback((nextPath: RoutePath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openConsultation = useCallback((serviceName?: string) => {
    setPreselectedService(serviceName || '');
    setModalOpen(true);
  }, []);

  const enquireViaContactPage = useCallback(
    (serviceName: string) => {
      setPreselectedService(serviceName);
      navigate('/contact');
    },
    [navigate]
  );

  if (loading && !siteData) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <div className="h-[72px] border-b border-[#E2E7EF] px-8 flex items-center justify-between">
          <div className="h-5 w-44 bg-slate-200 rounded animate-pulse" />
          <div className="h-9 w-36 bg-slate-200 rounded animate-pulse" />
        </div>
        <div className="flex-1 bg-[#0B1B36] flex items-center justify-center p-8">
          <div className="max-w-xl w-full space-y-4">
            <div className="h-4 w-56 bg-white/15 rounded animate-pulse" />
            <div className="h-12 w-full bg-white/15 rounded animate-pulse" />
            <div className="h-5 w-3/4 bg-white/10 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!siteData) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E2E7EF] rounded-lg p-8 max-w-md text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#0B1B36]">
            Unable to Load Agency Site
          </h1>
          <p className="text-sm text-slate-600">{loadError || 'Please check your connection.'}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadSite();
            }}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] rounded-md cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (route === '/admin') {
    return (
      <AdminDashboardPage
        siteData={siteData}
        authSession={authSession}
        onSetAuthSession={setAuthSession}
        onRefreshPublicSite={loadSite}
        onBackToSite={() => navigate('/')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1B36]">
      <Navbar
        brandName={siteData.content.brandName}
        currentPath={route}
        onNavigate={navigate}
        onOpenConsultation={() => openConsultation()}
      />

      <main className="flex-1">
        {route === '/' && (
          <HomePage
            content={siteData.content}
            services={siteData.services}
            portfolio={siteData.portfolio}
            onNavigate={navigate}
            onRequestConsultation={openConsultation}
          />
        )}
        {route === '/about' && (
          <AboutPage
            content={siteData.content}
            onNavigate={navigate}
            onRequestConsultation={() => openConsultation()}
          />
        )}
        {route === '/services' && (
          <ServicesPage
            content={siteData.content}
            services={siteData.services}
            onEnquireService={enquireViaContactPage}
          />
        )}
        {route === '/portfolio' && (
          <PortfolioPage
            content={siteData.content}
            portfolio={siteData.portfolio}
            onRequestConsultation={openConsultation}
          />
        )}
        {route === '/packages' && (
          <PackagesPage
            content={siteData.content}
            packages={siteData.packages}
            onRequestPackageQuote={enquireViaContactPage}
          />
        )}
        {route === '/contact' && (
          <ContactPage
            content={siteData.content}
            services={siteData.services}
            preselectedService={preselectedService}
          />
        )}
        {route === '/privacy-policy' && <PrivacyPolicyPage content={siteData.content} />}
        {route === '/terms' && <TermsPage content={siteData.content} />}
      </main>

      <Footer content={siteData.content} onNavigate={navigate} />

      <ConsultationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        content={siteData.content}
        services={siteData.services}
        preselectedService={preselectedService}
      />

      <CookieBanner onNavigate={navigate} />
    </div>
  );
}
