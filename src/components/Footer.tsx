import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteContent } from '../types/agency';
import type { RoutePath } from './Navbar';
import { buildWhatsAppUrl, sanitizeSafeUrl } from '../lib/validation';

interface FooterProps {
  content: SiteContent;
  onNavigate: (path: RoutePath) => void;
}

export function Footer({ content, onNavigate }: FooterProps) {
  const whatsappHref = buildWhatsAppUrl(
    content.whatsappNumber,
    `Hello ${content.brandName}, I would like to discuss real estate marketing services for our project in Hyderabad.`
  );

  const navClick = (e: React.MouseEvent, path: RoutePath) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#0B1B36] text-slate-300 border-t border-[#1D3A66]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-4">
            <a
              href="/"
              onClick={(e) => navClick(e, '/')}
              className="font-display text-2xl font-semibold text-white tracking-tight inline-block"
            >
              {content.brandName}
            </a>
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              Dedicated real estate digital marketing agency in {content.city}, {content.state}.
              Helping builders, developers, and property businesses generate qualified buyer
              enquiries through structured strategy and architectural media.
            </p>
            <p className="text-xs text-slate-400">
              Marketing agency only — not a property brokerage or listing portal.
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wide">Company</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => navClick(e, '/')}
                  className="hover:text-[#CFA556] transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => navClick(e, '/about')}
                  className="hover:text-[#CFA556] transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/services"
                  onClick={(e) => navClick(e, '/services')}
                  className="hover:text-[#CFA556] transition-colors"
                >
                  Services
                </a>
              </li>
              <li>
                <a
                  href="/portfolio"
                  onClick={(e) => navClick(e, '/portfolio')}
                  className="hover:text-[#CFA556] transition-colors"
                >
                  Our Work
                </a>
              </li>
              <li>
                <a
                  href="/packages"
                  onClick={(e) => navClick(e, '/packages')}
                  className="hover:text-[#CFA556] transition-colors"
                >
                  Packages
                </a>
              </li>
            </ul>
          </div>

          {/* Hyderabad Corridors */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wide">
              Hyderabad Service Corridors
            </h3>
            <p className="text-sm leading-relaxed text-slate-300/90">
              {content.serviceAreas.slice(0, 8).join(' · ')}
            </p>
            <div className="pt-2 space-y-2 text-sm">
              <a
                href="/privacy-policy"
                onClick={(e) => navClick(e, '/privacy-policy')}
                className="block hover:text-[#CFA556] transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="/terms"
                onClick={(e) => navClick(e, '/terms')}
                className="block hover:text-[#CFA556] transition-colors"
              >
                Terms &amp; Conditions
              </a>
            </div>
          </div>

          {/* Direct Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white tracking-wide">Speak With Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#CFA556] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{content.officeAddress}</span>
              </li>
              <li>
                <a
                  href={sanitizeSafeUrl(content.phoneHref, 'tel:+919849012345')}
                  className="flex items-center gap-2.5 hover:text-[#CFA556] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#CFA556] shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">{content.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={sanitizeSafeUrl(`mailto:${content.email}`, '#')}
                  className="flex items-center gap-2.5 hover:text-[#CFA556] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#CFA556] shrink-0" aria-hidden="true" />
                  <span>{content.email}</span>
                </a>
              </li>
              <li className="pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1B36] bg-[#CFA556] hover:bg-[#B88A38] hover:text-white rounded-md transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  WhatsApp Consultation
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {content.brandName}. Real Estate Digital Marketing Agency,
            Hyderabad, Telangana, India.
          </p>
          <div className="flex items-center gap-5">
            <span>Advertising spend billed separately from agency fees.</span>
            <a
              href="/admin"
              onClick={(e) => navClick(e, '/admin')}
              className="text-slate-300 hover:text-[#CFA556] transition-colors whitespace-nowrap"
            >
              Admin Portal
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
