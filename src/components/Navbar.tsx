import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type RoutePath =
  | '/'
  | '/about'
  | '/services'
  | '/portfolio'
  | '/packages'
  | '/contact'
  | '/privacy-policy'
  | '/terms'
  | '/admin';

interface NavbarProps {
  brandName: string;
  currentPath: string;
  onNavigate: (path: RoutePath) => void;
  onOpenConsultation: () => void;
}

const NAV_LINKS: { label: string; path: RoutePath }[] = [
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Packages', path: '/packages' },
  { label: 'Contact', path: '/contact' },
];

export function Navbar({
  brandName,
  currentPath,
  onNavigate,
  onOpenConsultation,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent, path: RoutePath) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E7EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#0B1B36] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B88A38]"
        >
          {brandName}
        </a>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => {
            const active = currentPath === link.path;
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => handleLinkClick(e, link.path)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B88A38] ${
                  active
                    ? 'text-[#0B1B36] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[2px] after:bg-[#B88A38]'
                    : 'hover:text-[#0B1B36]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenConsultation}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A38]"
          >
            Free Consultation
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#0B1B36] hover:bg-[#F7F8FA] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E7EF] bg-white px-4 py-4 space-y-1">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className={`block px-3 py-3 text-base font-medium rounded-md ${
              currentPath === '/' ? 'bg-[#F7F8FA] text-[#0B1B36] font-semibold' : 'text-slate-700'
            }`}
          >
            Home
          </a>
          {NAV_LINKS.map((link) => (
            <a
              key={link.path}
              href={link.path}
              onClick={(e) => handleLinkClick(e, link.path)}
              className={`block px-3 py-3 text-base font-medium rounded-md ${
                currentPath === link.path
                  ? 'bg-[#F7F8FA] text-[#0B1B36] font-semibold'
                  : 'text-slate-700'
              }`}
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-[#E2E7EF]">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenConsultation();
              }}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0B1B36] hover:bg-[#13294B] rounded-md transition-colors cursor-pointer"
            >
              Get Free Consultation
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
