import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

const NAV_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Benefits', href: '#benefits' },
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQs', href: '#faqs' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  return (
    <div className="sticky top-0 z-40 px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-4 pointer-events-none">
      <header className="pointer-events-auto max-w-5xl mx-auto rounded-full bg-white/92 backdrop-blur-md border border-slate-200/90 shadow-[0_6px_24px_-10px_rgba(12,20,36,0.10)] pl-5 sm:pl-6 pr-2 sm:pr-2.5 py-2 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-[-0.02em] text-[#0C1424] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-md"
        >
          TopicPulse
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-[14px] font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 hover:text-[#0C1424] transition-colors duration-150 whitespace-nowrap shrink-0 underline-offset-[6px] hover:underline decoration-blue-700/40 decoration-[1.5px]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#try-generator"
            className="hidden sm:inline-flex tp-btn-primary rounded-full px-5 py-2.5 text-sm leading-none"
          >
            Try Generator
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-slate-700 hover:bg-slate-100 active:scale-95 transition-all duration-150"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Panel */}
      {mobileOpen && (
        <div
          id="mobile-nav-panel"
          className="pointer-events-auto md:hidden max-w-5xl mx-auto mt-2.5 rounded-2xl bg-white border border-slate-200/90 shadow-[0_16px_40px_-16px_rgba(12,20,36,0.16)] p-3"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-0.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3.5 py-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0C1424] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2.5 mt-2 border-t border-slate-100 flex flex-col gap-2">
              <a
                href="#try-generator"
                onClick={() => setMobileOpen(false)}
                className="tp-btn-primary w-full rounded-full px-5 py-3 text-sm"
              >
                Try Generator
              </a>
              <PWAInstallButton className="w-full h-11 rounded-full justify-center" />
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
