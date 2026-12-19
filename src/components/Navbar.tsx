import { Menu, Moon, Sun, ArrowUpRight, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CreatorSiteConfig, PageRoute } from '../types/site';

interface NavbarProps {
  config: CreatorSiteConfig;
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isOwner?: boolean;
}

export function Navbar({
  config,
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
  isOwner = false,
}: NavbarProps) {
  const navItems = (
    [
      { id: 'home' as PageRoute, label: (config.navLabels?.home ?? 'Home').trim() },
      { id: 'videos' as PageRoute, label: (config.navLabels?.videos ?? 'Videos').trim() },
      { id: 'about' as PageRoute, label: (config.navLabels?.about ?? 'About').trim() },
      { id: 'careers' as PageRoute, label: (config.navLabels?.careers ?? 'Careers').trim() },
    ] as { id: PageRoute; label: string }[]
  ).filter((item) => item.label.length > 0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const ctaLabel = (config.navCtaText ?? 'Contact Us').trim();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'px-4 pt-3' : 'px-0 pt-0'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleNavClick('admin');
        }}
        className={`mx-auto flex items-center justify-between gap-4 transition-all duration-300 ${
          scrolled
            ? 'max-w-5xl rounded-full border border-black/10 dark:border-white/15 bg-white/95 dark:bg-zinc-900/95 px-4 sm:px-6 py-2.5 shadow-xl backdrop-blur-md'
            : 'max-w-[1440px] border-b border-black/5 dark:border-white/10 bg-[#FEFAF4]/85 dark:bg-[#101010]/85 px-5 sm:px-10 py-3.5 backdrop-blur-md'
        }`}
      >
        {/* Zone 1: Brand Wordmark + Avatar */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#0038CC] rounded-lg"
        >
          <div className="h-9 w-9 rounded-lg overflow-hidden border border-black/15 dark:border-white/20 bg-zinc-900 shrink-0">
            <img
              src={config.avatarUrl}
              alt={`${config.firstName} ${config.lastName}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#101010] dark:text-white">
            {config.firstName}{' '}
            <span className="text-[#0038CC] dark:text-[#FFD426]">{config.lastName}</span>
          </span>
        </button>

        {/* Zone 2: Desktop Nav Links */}
        <ul className="hidden md:flex items-center gap-2 lg:gap-4">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FFD426] text-[#101010] shadow-xs'
                      : 'text-zinc-700 dark:text-zinc-300 hover:text-[#101010] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Zone 3: Theme Toggle + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="h-9 w-9 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-[#0038CC] dark:hover:border-[#FFD426] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-[#FFD426]" aria-hidden="true" />
            )}
          </button>

          {isOwner ? (
            <button
              type="button"
              onClick={() => handleNavClick('admin')}
              aria-label="Owner Studio"
              title="Owner Studio"
              className="h-9 w-9 rounded-full border border-[#101010] dark:border-white bg-[#FFD426] text-[#101010] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              data-testid="owner-empty-trigger"
              onClick={() => handleNavClick('admin')}
              className="h-9 w-9 rounded-full bg-transparent opacity-0 cursor-default shrink-0 select-none"
            />
          )}

          {ctaLabel && (
            <button
              type="button"
              onClick={() => handleNavClick('collaborate')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] dark:border-white text-xs sm:text-sm font-extrabold brutal-shadow-blue hover:-translate-y-0.5 transition-transform whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden h-9 w-9 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 flex items-center justify-center text-[#101010] dark:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden mx-4 mt-2 rounded-2xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 p-4 shadow-2xl brutal-shadow-blue">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FFD426] text-[#101010]'
                      : 'text-zinc-800 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {isOwner && (
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold text-[#0038CC] dark:text-[#FFD426] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer flex items-center gap-2"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Owner Studio</span>
              </button>
            )}
            {ctaLabel && (
              <button
                type="button"
                onClick={() => handleNavClick('collaborate')}
                className="mt-2 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-extrabold text-sm brutal-shadow-blue cursor-pointer"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
