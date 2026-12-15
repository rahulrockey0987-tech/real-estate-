import { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import type { PortfolioCategory, PortfolioItem, SiteContent } from '../types/agency';
import { SafeImage } from '../components/SafeImage';

interface PortfolioPageProps {
  content: SiteContent;
  portfolio: PortfolioItem[];
  onRequestConsultation: (serviceName?: string) => void;
}

const CATEGORIES: ('All' | PortfolioCategory)[] = [
  'All',
  'Property Campaigns',
  'Sample Advertisements',
  'Social Creatives',
  'Promotional Videos',
  'Website Projects',
  'Campaign Case Studies',
];

export function PortfolioPage({
  content,
  portfolio,
  onRequestConsultation,
}: PortfolioPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | PortfolioCategory>('All');
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);

  const filtered =
    selectedCategory === 'All'
      ? portfolio
      : portfolio.filter((item) => item.category === selectedCategory);

  return (
    <div>
      {/* Header */}
      <section className="bg-[#0B1B36] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#CFA556]">
            Our Work &amp; Demonstration Showcase · {content.city}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Campaign Blueprints, Creative Systems &amp; Sample Concepts
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            To maintain complete honesty with prospective partners, every demonstration piece below
            is clearly marked as sample concept work illustrating our creative craft, media
            architecture, and Hyderabad market strategy.
          </p>
        </div>
      </section>

      {/* Filter Bar + Grid */}
      <section className="py-14 lg:py-20 bg-[#F7F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Interactive Filter Controls */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-[#E2E7EF] rounded-lg w-fit">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0B1B36] text-white'
                      : 'text-slate-600 hover:text-[#0B1B36] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E2E7EF] rounded-lg p-12 text-center space-y-3">
              <p className="font-display text-xl font-semibold text-[#0B1B36]">
                No items in “{selectedCategory}” yet
              </p>
              <p className="text-sm text-slate-600">
                Select another category or request a custom sample presentation for your project
                segment.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1B36] rounded-md cursor-pointer"
              >
                Show All Concepts
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-[#E2E7EF] rounded-lg overflow-hidden flex flex-col"
                >
                  <div className="aspect-4/3 overflow-hidden bg-[#0B1B36]">
                    <SafeImage
                      src={item.imageUrl}
                      alt={`${item.title} (${item.isSample ? 'Sample Concept' : 'Project'})`}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="font-semibold text-[#9A712A]">
                          {item.isSample ? 'Sample Work · Demonstration' : 'Verified Client Work'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.category}</span>
                      </div>
                      <h2 className="font-display text-xl font-semibold text-[#0B1B36]">
                        {item.title}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {item.propertySegment} · {item.microMarket}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                    </div>

                    <div className="pt-4 border-t border-[#E2E7EF] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveItem(item)}
                        className="text-sm font-semibold text-[#0B1B36] hover:text-[#9A712A] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        View Strategy Blueprint
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Portfolio Concept Detail Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061022]/75 p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveItem(null);
          }}
        >
          <div className="bg-white border border-[#E2E7EF] rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="relative aspect-16/9 bg-[#0B1B36]">
              <SafeImage
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close project blueprint"
                className="absolute top-4 right-4 w-10 h-10 rounded-md bg-[#0B1B36]/85 text-white hover:bg-[#0B1B36] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#9A712A]">
                  {activeItem.isSample
                    ? 'Demonstration Sample Concept (No Fabricated Metrics)'
                    : 'Verified Client Engagement'}{' '}
                  · {activeItem.category} · {activeItem.microMarket}
                </p>
                <h2
                  id="portfolio-detail-title"
                  className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1B36]"
                >
                  {activeItem.title}
                </h2>
                <p className="text-sm text-slate-500">{activeItem.propertySegment}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#0B1B36]">Campaign Architecture</h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {activeItem.strategyOverview}
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-[#0B1B36]">Included Deliverables</h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {activeItem.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 text-[#9A712A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E2E7EF] flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-slate-500">
                  Want a customized campaign structure for your upcoming project?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const title = activeItem.title;
                    setActiveItem(null);
                    onRequestConsultation(`Strategy Inquiry: ${title}`);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md transition-colors cursor-pointer"
                >
                  Request Similar Strategy
                  <ArrowRight className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
