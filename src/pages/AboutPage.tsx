import { ArrowRight, Check } from 'lucide-react';
import type { SiteContent } from '../types/agency';
import type { RoutePath } from '../components/Navbar';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  content: SiteContent;
  onNavigate: (path: RoutePath) => void;
  onRequestConsultation: () => void;
}

const STUDIO_IMAGE = '/src/assets/images/about_agency_studio_1797345603652.jpg';

const REAL_ESTATE_REASONS = [
  {
    title: 'Domain Fluency in Property Sales Cycles',
    detail:
      'Selling a ₹1.5 Cr apartment or an HMDA-approved villa plot takes structured buyer education, site-visit scheduling, and retargeting—not impulse-buy ad copy.',
  },
  {
    title: 'Compliance-Aware Creative Execution',
    detail:
      'We structure ad disclosures, landing page disclaimers, and RERA reference placements carefully so your brand reputation stays protected across digital channels.',
  },
  {
    title: 'Full Creative + Performance Integration',
    detail:
      'Instead of splitting photography, website development, and paid ads across three disconnected vendors, your visual story and lead capture work together seamlessly.',
  },
  {
    title: 'Clear Reporting Built for Promoters & Sales Heads',
    detail:
      'Monthly reports focus on enquiry volume, cost per enquiry, channel efficiency, and sales-desk qualification feedback rather than vanity social impressions.',
  },
];

export function AboutPage({ content, onNavigate, onRequestConsultation }: AboutPageProps) {
  return (
    <div>
      {/* Page Header */}
      <section className="bg-[#0B1B36] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#CFA556]">
            About {content.brandName} · {content.city}, {content.state}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            A Dedicated Marketing Partner for Hyderabad Real Estate Developers
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Built exclusively to help builders, developers, property owners, and real estate
            enterprises command market attention and convert digital interest into serious buyer
            enquiries.
          </p>
        </div>
      </section>

      {/* Introduction + Studio Visual */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-[#9A712A]">Who We Are</p>
            <h2 className="font-display text-3xl font-semibold text-[#0B1B36] tracking-tight">
              Bridging Architectural Ambition and Digital Buyer Demand
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">{content.aboutIntro}</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              We operate strictly as a real estate digital marketing agency—not a property listing
              portal or brokerage. Our sole mandate is strengthening your brand equity and building
              dependable enquiry pipelines directly for your sales team.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onRequestConsultation}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md transition-colors cursor-pointer"
              >
                Schedule a Strategy Call
                <ArrowRight className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="px-5 py-3 text-sm font-semibold text-[#0B1B36] border border-[#CBD5E1] hover:bg-[#F7F8FA] rounded-md transition-colors cursor-pointer"
              >
                View Our Services
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] rounded-lg overflow-hidden border border-[#E2E7EF]">
              <SafeImage
                src={STUDIO_IMAGE}
                alt="Executive real estate marketing strategy boardroom with architectural tower model"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Philosophy */}
      <section className="py-16 lg:py-24 bg-[#F7F8FA] border-y border-[#E2E7EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-[#E2E7EF] rounded-lg p-8 space-y-3">
              <p className="text-xs font-mono-tabular text-[#9A712A]">01. Mission</p>
              <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">Our Mission</h2>
              <p className="text-base text-slate-600 leading-relaxed">{content.mission}</p>
            </div>
            <div className="bg-white border border-[#E2E7EF] rounded-lg p-8 space-y-3">
              <p className="text-xs font-mono-tabular text-[#9A712A]">02. Vision</p>
              <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">Our Vision</h2>
              <p className="text-base text-slate-600 leading-relaxed">{content.vision}</p>
            </div>
          </div>

          <div className="bg-[#0B1B36] text-white rounded-lg p-8 lg:p-12 space-y-4">
            <p className="text-xs font-mono-tabular text-[#CFA556]">03. Marketing Philosophy</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">
              Discipline in Strategy, Honesty in Reporting
            </h2>
            <p className="text-base text-slate-200 leading-relaxed max-w-4xl">
              {content.philosophy}
            </p>
          </div>
        </div>
      </section>

      {/* Why Real Estate Businesses Work With Us + Hyderabad Corridors */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-medium text-[#9A712A]">The Agency Advantage</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B1B36]">
              Why Real Estate Businesses Choose a Specialist Partner
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {REAL_ESTATE_REASONS.map((item) => (
              <div key={item.title} className="p-7 border border-[#E2E7EF] rounded-lg space-y-2.5">
                <h3 className="font-display text-xl font-semibold text-[#0B1B36]">{item.title}</h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="pt-10 border-t border-[#E2E7EF] space-y-5">
            <h3 className="font-display text-2xl font-semibold text-[#0B1B36]">
              Hyderabad &amp; Telangana Growth Corridors We Serve
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 text-sm text-slate-700">
              {content.serviceAreas.map((area) => (
                <li key={area} className="flex items-center gap-2 py-2 border-b border-[#E2E7EF]">
                  <Check className="w-4 h-4 text-[#9A712A] shrink-0" aria-hidden="true" />
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
