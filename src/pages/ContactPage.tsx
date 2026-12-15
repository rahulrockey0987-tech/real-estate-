import { Clock, Mail, MapPin, MessageCircle, PhoneCall } from 'lucide-react';
import type { ServiceItem, SiteContent } from '../types/agency';
import { EnquiryForm } from '../components/EnquiryForm';
import { buildWhatsAppUrl, sanitizeSafeUrl } from '../lib/validation';

interface ContactPageProps {
  content: SiteContent;
  services: ServiceItem[];
  preselectedService?: string;
}

export function ContactPage({ content, services, preselectedService }: ContactPageProps) {
  const whatsappHref = buildWhatsAppUrl(
    content.whatsappNumber,
    `Hello ${content.brandName}, I would like to discuss digital marketing services for our real estate project in Hyderabad.`
  );

  return (
    <div>
      {/* Header */}
      <section className="bg-[#0B1B36] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#CFA556]">
            Contact Our Strategy Desk · {content.city}, {content.state}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-3xl">
            Request Your Real Estate Marketing Consultation
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Share your project details below or connect instantly via WhatsApp or phone. Our
            Hyderabad team responds to every builder and developer enquiry within one business day.
          </p>
        </div>
      </section>

      {/* Main Split Content */}
      <section className="py-16 lg:py-24 bg-[#F7F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Form Column */}
          <div className="lg:col-span-8 bg-white border border-[#E2E7EF] rounded-lg p-6 sm:p-9">
            <div className="mb-7 pb-5 border-b border-[#E2E7EF] space-y-1.5">
              <h2 className="font-display text-2xl font-semibold text-[#0B1B36]">
                Project Enquiry Form
              </h2>
              <p className="text-sm text-slate-600">
                All enquiries are stored securely and reviewed directly by our Hyderabad strategy
                lead.
              </p>
            </div>
            <EnquiryForm
              content={content}
              services={services}
              initialService={preselectedService}
              sourcePage="/contact"
            />
          </div>

          {/* Direct Channels Column */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#0B1B36] text-white rounded-lg p-7 space-y-5">
              <h2 className="font-display text-2xl font-semibold">Direct Contact</h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Prefer a quick conversation before sharing a project brief? Reach our desk directly.
              </p>

              <div className="space-y-3 pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1B36] bg-[#CFA556] hover:bg-[#B88A38] hover:text-white rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  WhatsApp Our Team
                </a>
                <a
                  href={sanitizeSafeUrl(content.phoneHref, 'tel:+919849012345')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-md transition-colors"
                >
                  <PhoneCall className="w-4 h-4 text-[#CFA556]" aria-hidden="true" />
                  <span className="tabular-nums">Call {content.phoneDisplay}</span>
                </a>
              </div>

              <div className="pt-4 border-t border-white/15 space-y-3.5 text-sm text-slate-200">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#CFA556] shrink-0 mt-0.5" aria-hidden="true" />
                  <a
                    href={sanitizeSafeUrl(`mailto:${content.email}`, '#')}
                    className="hover:text-[#CFA556] break-all"
                  >
                    {content.email}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#CFA556] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{content.officeAddress}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#CFA556] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{content.workingHours}</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#E2E7EF] rounded-lg p-7 space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#0B1B36]">
                Hyderabad Service Area
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                On-site architectural photography, drone shoots, and strategy meetings across
                Hyderabad and surrounding Telangana development zones:
              </p>
              <p className="text-xs text-slate-700 leading-relaxed">
                {content.serviceAreas.join(' · ')}
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
