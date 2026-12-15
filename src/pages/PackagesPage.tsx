import { ArrowRight, Check, Info } from 'lucide-react';
import type { PricingPackage, SiteContent } from '../types/agency';

interface PackagesPageProps {
  content: SiteContent;
  packages: PricingPackage[];
  onRequestPackageQuote: (tierName: string) => void;
}

export function PackagesPage({
  content,
  packages,
  onRequestPackageQuote,
}: PackagesPageProps) {
  return (
    <div>
      {/* Header */}
      <section className="bg-[#0B1B36] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#CFA556]">
            Marketing Packages · {content.city}, {content.state}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Structured Retainer Packages Tailored to Your Project Stage
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Every property launch differs in inventory size, ticket value, and micro-market
            competition. Select a scope tier below to request a customized commercial proposal.
          </p>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-16 lg:py-24 bg-[#F7F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
            {packages.map((pkg) => (
              <article
                key={pkg.id}
                className={`rounded-lg p-8 flex flex-col justify-between border ${
                  pkg.highlighted
                    ? 'bg-[#0B1B36] text-white border-[#0B1B36]'
                    : 'bg-white text-[#0B1B36] border-[#E2E7EF]'
                }`}
              >
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <p
                        className={`text-xs font-mono-tabular tracking-wider ${
                          pkg.highlighted ? 'text-[#CFA556]' : 'text-[#9A712A]'
                        }`}
                      >
                        {pkg.tier}
                      </p>
                      {pkg.highlighted && (
                        <span className="text-xs font-medium text-[#CFA556]">
                          Most Requested Scope
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                      {pkg.tier.charAt(0) + pkg.tier.slice(1).toLowerCase()} Retainer
                    </h2>
                    <p
                      className={`text-sm leading-relaxed ${
                        pkg.highlighted ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {pkg.subtitle}
                    </p>
                  </div>

                  <div
                    className={`py-4 border-y text-xs ${
                      pkg.highlighted
                        ? 'border-white/15 text-slate-300'
                        : 'border-[#E2E7EF] text-slate-600'
                    }`}
                  >
                    <span className="font-semibold">Best suited for:</span> {pkg.targetAudience}
                  </div>

                  <ul className="space-y-3 text-sm">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            pkg.highlighted ? 'text-[#CFA556]' : 'text-[#9A712A]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={pkg.highlighted ? 'text-slate-100' : 'text-slate-700'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8 mt-8 space-y-4">
                  <p
                    className={`text-xs leading-relaxed ${
                      pkg.highlighted ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {pkg.adSpendNote}
                  </p>
                  <button
                    type="button"
                    onClick={() => onRequestPackageQuote(`${pkg.tier} Marketing Package`)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                      pkg.highlighted
                        ? 'bg-[#CFA556] text-[#0B1B36] hover:bg-[#B88A38] hover:text-white'
                        : 'bg-[#0B1B36] text-white hover:bg-[#13294B]'
                    }`}
                  >
                    {pkg.ctaLabel || 'Request a Quote'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Explicit Ad Spend & Transparency Policy */}
          <div className="bg-white border border-[#E2E7EF] rounded-lg p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-1">
              <Info className="w-6 h-6 text-[#9A712A]" aria-hidden="true" />
            </div>
            <div className="lg:col-span-11 space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
                Clear Separation of Agency Fees &amp; Advertising Spend
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                All retainer proposals quote strictly for agency strategy, creative production,
                landing page engineering, and campaign management. Paid advertising spend on Meta
                (Instagram/Facebook), Google Ads, or YouTube is always billed directly by the
                advertising platform to the developer’s own ad account—giving you 100% visibility
                over platform invoices, GST compliance, and real cost-per-enquiry metrics.
              </p>
              <p className="text-xs sm:text-sm text-slate-500">
                Commercial note: In alignment with ethical marketing standards, we never promise
                guaranteed property sales or fixed lead volumes prior to project audit.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
