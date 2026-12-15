import { motion } from 'motion/react';
import { ArrowRight, Check, MessageCircle, PhoneCall } from 'lucide-react';
import type { PortfolioItem, ServiceItem, SiteContent } from '../types/agency';
import type { RoutePath } from '../components/Navbar';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppUrl, sanitizeSafeUrl } from '../lib/validation';

interface HomePageProps {
  content: SiteContent;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  onNavigate: (path: RoutePath) => void;
  onRequestConsultation: (serviceName?: string) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_hyderabad_skyline_1797345601334.jpg';

const WHY_CHOOSE_ITEMS = [
  {
    index: '01',
    title: 'Exclusively Focused on Real Estate',
    body: 'Every media buyer, strategist, and creative producer works around buyer psychology for apartments, villas, open plots, and commercial developments—not generic e-commerce playbooks.',
  },
  {
    index: '02',
    title: 'Hyderabad Micro-Market Precision',
    body: 'From Financial District and Kokapet IT buyers to Tellapur townships and NRI investors abroad, campaigns are segmented by actual corridor demand and ticket size.',
  },
  {
    index: '03',
    title: 'Transparent Ad Spend Billing',
    body: 'Your Meta and Google advertising budgets are funded directly inside your own ad accounts. Agency retainers and platform media spend are never blended or hidden.',
  },
  {
    index: '04',
    title: 'Enquiry-to-Site-Visit Alignment',
    body: 'We pair validated landing page capture with instant WhatsApp routing and clear status reporting so your sales team speaks with serious prospects promptly.',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Corridor & Project Audit',
    detail:
      'We study your project configurations, RERA disclosures, nearby competing developments, and ideal buyer profiles across Hyderabad and NRI markets.',
  },
  {
    step: '02',
    title: 'Visual & Funnel Production',
    detail:
      'Architectural photography, drone cinematography, ad creative suites, and dedicated conversion landing pages are built under one cohesive luxury identity.',
  },
  {
    step: '03',
    title: 'Multi-Channel Campaign Launch',
    detail:
      'Targeted Meta Ads, high-intent Google Search campaigns, and YouTube placements launch with strict conversion tracking and mobile-verified enquiry routing.',
  },
  {
    step: '04',
    title: 'Optimization & Honest Reporting',
    detail:
      'We review enquiry quality directly with your sales desk each month, refine targeting and ad creatives, and report real platform performance transparently.',
  },
];

export function HomePage({
  content,
  services,
  portfolio,
  onNavigate,
  onRequestConsultation,
}: HomePageProps) {
  const featuredServices = services.filter((s) => s.featured).slice(0, 6);
  const featuredWork = portfolio.filter((p) => p.featured).slice(0, 3);
  const whatsappHref = buildWhatsAppUrl(
    content.whatsappNumber,
    `Hello ${content.brandName}, I would like a free consultation regarding real estate digital marketing in Hyderabad.`
  );

  return (
    <div>
      {/* 1. Premium Architectural Hero Section */}
      <section className="relative bg-[#0B1B36] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMAGE}
            alt="Luxury contemporary residential towers in Hyderabad Financial District at twilight"
            loading="eager"
            className="w-full h-full object-cover opacity-55"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061022]/95 via-[#0B1B36]/82 to-[#0B1B36]/45"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-6"
          >
            <p className="text-sm font-medium text-[#CFA556] tracking-wide">
              {content.city}, {content.state} · Real Estate Digital Marketing Agency
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold leading-[1.1] tracking-tight text-white">
              {content.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-slate-200 leading-relaxed max-w-2xl">
              {content.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onRequestConsultation()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1B36] bg-[#CFA556] hover:bg-[#B88A38] hover:text-white rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Get Free Consultation
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white border border-white/35 hover:bg-white/10 rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
                WhatsApp Us
              </a>
            </div>

            <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-300">
              <span>Built for Builders &amp; Developers</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>Separate Agency Fee &amp; Ad Spend</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>Serving Greater Hyderabad</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Services Overview */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#E2E7EF]">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-medium text-[#9A712A]">Core Capabilities</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1B36] tracking-tight">
                Marketing Systems Built for Real Estate Launches
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                From architectural drone films and conversion landing pages to Google Search and
                Meta lead generation—every capability operates under one unified strategy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1B36] hover:text-[#9A712A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore All 10 Services
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {featuredServices.map((service, idx) => (
              <article
                key={service.id}
                className={`group flex flex-col justify-between p-7 rounded-lg border border-[#E2E7EF] bg-white hover:border-[#B88A38]/60 transition-colors duration-150 ${
                  idx === 0 ? 'lg:col-span-2 bg-[#F7F8FA]' : ''
                }`}
              >
                <div className="space-y-3">
                  <p className="text-xs font-mono-tabular text-[#9A712A]">
                    {String(service.order).padStart(2, '0')}. Capability
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0B1B36]">
                    {service.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {service.shortDescription}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-[#E2E7EF] flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500 truncate">{service.idealFor}</span>
                  <button
                    type="button"
                    onClick={() => onRequestConsultation(service.title)}
                    className="text-sm font-semibold text-[#0B1B36] hover:text-[#9A712A] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Enquire
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Why Choose Us */}
      <section className="py-20 lg:py-24 bg-[#F7F8FA] border-y border-[#E2E7EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-sm font-medium text-[#9A712A]">Why Developers Partner With Us</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1B36] tracking-tight">
                Clarity Over Hype in Property Marketing
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Real estate buyers make high-consideration financial decisions. We represent your
                developments with the discipline, architectural taste, and data rigor serious
                builders expect.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1B36] hover:text-[#9A712A] transition-colors cursor-pointer"
                >
                  Read Our Agency Philosophy
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {WHY_CHOOSE_ITEMS.map((item) => (
                <div
                  key={item.index}
                  className="bg-white border border-[#E2E7EF] rounded-lg p-7 space-y-3"
                >
                  <p className="text-xs font-mono-tabular text-[#9A712A]">{item.index}</p>
                  <h3 className="font-display text-xl font-semibold text-[#0B1B36]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Marketing Process */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-14">
            <p className="text-sm font-medium text-[#9A712A]">Structured Execution</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1B36] tracking-tight">
              Our Four-Stage Real Estate Marketing Process
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {PROCESS_STEPS.map((item) => (
              <div key={item.step} className="pt-6 border-t border-[#0B1B36]/20 space-y-3">
                <p className="font-mono-tabular text-sm font-medium text-[#9A712A]">
                  Stage {item.step}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#0B1B36]">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Campaign Showcase (Clearly Identified Sample Work) */}
      <section className="py-20 lg:py-24 bg-[#F7F8FA] border-y border-[#E2E7EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-medium text-[#9A712A]">
                Featured Campaign Concepts · Demonstration Showcase
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1B36] tracking-tight">
                How We Position Hyderabad Real Estate Projects
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Every showcase below is clearly labeled as a demonstration campaign concept built to
                illustrate our creative standards and funnel architecture—never fabricated client
                claims.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/portfolio')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1B36] hover:text-[#9A712A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Full Showcase
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {featuredWork.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#E2E7EF] rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-4/3 overflow-hidden bg-[#0B1B36]">
                  <SafeImage
                    src={item.imageUrl}
                    alt={`${item.title} — ${item.microMarket}`}
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-medium text-[#9A712A]">
                        {item.isSample ? 'Sample Concept' : 'Client Project'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.microMarket}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#0B1B36]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                  </div>
                  <div className="pt-4 border-t border-[#E2E7EF] flex items-center justify-between">
                    <span className="text-xs text-slate-500">{item.category}</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('/portfolio')}
                      className="text-sm font-semibold text-[#0B1B36] hover:text-[#9A712A] inline-flex items-center gap-1 cursor-pointer"
                    >
                      Inspect Concept
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Client Testimonials (Strict Genuine-Only Policy) */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-10">
            <p className="text-sm font-medium text-[#9A712A]">Client Voices &amp; Integrity Standard</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1B36] tracking-tight">
              {content.testimonials.length > 0
                ? 'What Real Estate Partners Say'
                : 'Built on Verifiable Trust—Never Fabricated Reviews'}
            </h2>
          </div>

          {content.testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {content.testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="p-7 bg-[#F7F8FA] border border-[#E2E7EF] rounded-lg flex flex-col justify-between space-y-6"
                >
                  <p className="text-base text-[#0B1B36] leading-relaxed">“{t.quote}”</p>
                  <footer className="pt-4 border-t border-[#E2E7EF] space-y-0.5">
                    <p className="text-sm font-semibold text-[#0B1B36]">{t.authorName}</p>
                    <p className="text-xs text-slate-600">
                      {t.role}, {t.company} · {t.projectType}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="bg-[#F7F8FA] border border-[#E2E7EF] rounded-lg p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="font-display text-2xl font-semibold text-[#0B1B36]">
                  Genuine Client Testimonials Only
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  As a newly launched Hyderabad real estate marketing agency, we refuse to publish
                  invented reviews, stock headshots, or unverified sales claims. Verified developer
                  testimonials will appear in this section only after real engagements conclude with
                  written partner permission.
                </p>
                <p className="text-sm text-slate-700 font-medium">
                  Want to evaluate our thinking first? Request a complimentary 30-minute audit of
                  your current project website, ad creative, or Hyderabad micro-market positioning.
                </p>
              </div>
              <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l border-[#E2E7EF] pt-6 lg:pt-0 lg:pl-8">
                <p className="text-sm font-semibold text-[#0B1B36]">Our Founding Commitments</p>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#9A712A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Direct founder &amp; senior strategist involvement on every account</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#9A712A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>100% client ownership of Meta, Google Ads, and website assets</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#9A712A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Honest projections—never misleading “guaranteed sales” promises</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. Bottom Contact CTA */}
      <section className="bg-[#0B1B36] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-medium text-[#CFA556]">Ready to Plan Your Next Launch?</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              Discuss Your Hyderabad Project With Our Strategy Desk
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Share your project location, timeline, and goals. We will prepare a clear, tailored
              marketing roadmap and proposal with transparent retainer and ad-budget guidance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-6 py-3.5 text-sm font-semibold text-[#0B1B36] bg-[#CFA556] hover:bg-[#B88A38] hover:text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              Book Free Consultation
            </button>
            <a
              href={sanitizeSafeUrl(content.phoneHref, 'tel:+919849012345')}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
              <span className="tabular-nums">{content.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
