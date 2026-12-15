import { useEffect, useState } from 'react';
import type { RoutePath } from './Navbar';

interface CookieBannerProps {
  onNavigate: (path: RoutePath) => void;
}

const STORAGE_KEY = 'dcm_cookie_consent_v1';

export function CookieBanner({ onNavigate }: CookieBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  if (!visible) return null;

  const choose = (choice: 'essential' | 'all') => {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // ignore storage failure
    }
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed bottom-0 inset-x-0 z-30 bg-[#0B1B36] text-white border-t border-white/15 px-4 py-3 shadow-lg"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-200 leading-snug">
          We use essential cookies to keep forms secure and optional analytics to improve site
          experience. Review our{' '}
          <a
            href="/privacy-policy"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/privacy-policy');
            }}
            className="underline text-[#CFA556] hover:text-white"
          >
            Privacy Policy
          </a>
          .
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => choose('essential')}
            className="px-3 py-1.5 text-xs font-medium text-slate-200 border border-white/25 hover:bg-white/10 rounded transition-colors whitespace-nowrap cursor-pointer"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => choose('all')}
            className="px-3.5 py-1.5 text-xs font-semibold text-[#0B1B36] bg-[#CFA556] hover:bg-[#B88A38] hover:text-white rounded transition-colors whitespace-nowrap cursor-pointer"
          >
            Accept
          </button>
        </div>
      </div>
    </aside>
  );
}
