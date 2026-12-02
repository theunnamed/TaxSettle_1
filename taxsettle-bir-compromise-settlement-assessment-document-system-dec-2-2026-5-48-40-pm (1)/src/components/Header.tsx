import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types/taxsettle';
import { TaxSettleLogo } from './TaxSettleLogo';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  isAuthenticated: boolean;
  onStartAssessment: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  isAuthenticated,
  onStartAssessment,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { view: AppView; label: string }[] = [
    { view: 'home', label: 'Tahanan' },
    ...(isAuthenticated ? [{ view: 'dashboard' as AppView, label: 'Dashboard' }] : []),
    { view: 'forms', label: 'Mga BIR Form' },
    { view: 'contact', label: 'Makipag-ugnayan' },
    { view: 'faq', label: 'FAQ' },
  ];

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="TaxSettle Pangunahing Pahina"
        >
          <TaxSettleLogo size={32} />
          <span className="font-display text-xl tracking-wide text-[#0B2D5B]">TAXSETTLE</span>
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Pangunahing Nabigasyon">
          {navItems.map((item) => {
            const active = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  active
                    ? 'border-[#0B2D5B] text-[#0B2D5B]'
                    : 'border-transparent text-slate-600 hover:text-[#0B2D5B] hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartAssessment();
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#0B2D5B] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#133C73] cursor-pointer min-h-[40px]"
          >
            Simulan ang Pagsusuri
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 min-h-[44px] min-w-[44px]"
            aria-label={mobileOpen ? 'Isara ang menu' : 'Buksan ang menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const active = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`block w-full rounded-lg px-3 py-3 text-left text-sm font-medium min-h-[44px] ${
                  active
                    ? 'bg-slate-100 text-[#0B2D5B]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartAssessment();
            }}
            className="mt-2 block w-full rounded-lg bg-[#0B2D5B] px-4 py-3 text-center text-sm font-semibold text-white min-h-[44px]"
          >
            Simulan ang Pagsusuri
          </button>
        </div>
      )}
    </header>
  );
};
