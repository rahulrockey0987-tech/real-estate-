import { ArrowRight, Check } from 'lucide-react';
import type { ServiceItem, SiteContent } from '../types/agency';

interface ServicesPageProps {
  content: SiteContent;
  services: ServiceItem[];
  onEnquireService: (serviceTitle: string) => void;
}

export function ServicesPage({ content, services, onEnquireService }: ServicesPageProps) {
  return (
    <div>
      {/* Header */}
      <section className="bg-[#0B1B36] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#CFA556]">
            Real Estate Marketing Services · {content.city}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Ten Specialized Services Engineered for Property Growth
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Engage us for an integrated launch system or select individual capabilities—from Google
            Search and Meta lead generation to architectural drone films and conversion websites.
          </p>
        </div>
      </section>

      {/* Services List */}
      <section className="py-16 lg:py-24 bg-[#F7F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {services.map((service) => (
            <article
              key={service.id}
              id={service.slug}
              className="bg-white border border-[#E2E7EF] rounded-lg p-7 sm:p-9 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-mono-tabular text-[#9A712A]">
                  {String(service.order).padStart(2, '0')}. Real Estate Service
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1B36] tracking-tight">
                  {service.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {service.fullDescription}
                </p>
                <p className="text-xs text-slate-500 pt-1">
                  Ideal for: <span className="text-slate-700 font-medium">{service.idealFor}</span>
                </p>
                <div className="pt-3">
                  <button
                    type="button"
                    aria-label={`Enquire about ${service.title}`}
                    onClick={() => onEnquireService(service.title)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Enquire About This Service
                    <ArrowRight className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:border-l lg:border-[#E2E7EF] lg:pl-8">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#0B1B36]">Key Benefits for Builders</h3>
                  <ul className="space-y-2.5 text-sm text-slate-600">
                    {service.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#9A712A] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-[#0B1B36]">Typical Deliverables</h3>
                  <ul className="space-y-2.5 text-sm text-slate-600">
                    {service.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="text-[#9A712A] font-mono-tabular text-xs mt-0.5"
                        >
                          —
                        </span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
