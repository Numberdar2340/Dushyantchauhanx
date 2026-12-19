import { ArrowUpRight, Edit3, Globe, Mail, MessageCircle } from 'lucide-react';
import type { CreatorSiteConfig, FooterLinkItem, PageRoute } from '../types/site';
import { normalizeExternalUrl, resolveFooterTarget } from '../utils/siteLogic';

interface FooterProps {
  config: CreatorSiteConfig;
  onNavigate: (page: PageRoute) => void;
  isOwner?: boolean;
  onOpenCustomizeFooter?: () => void;
}

export function Footer({
  config,
  onNavigate,
  isOwner = false,
  onOpenCustomizeFooter,
}: FooterProps) {
  const go = (page: PageRoute) => {
    onNavigate(page);
  };

  const ytLink = config.socialPlatforms.find((p) => p.platform === 'youtube')?.url;
  const igLink = config.socialPlatforms.find((p) => p.platform === 'instagram')?.url;
  const fbLink = config.socialPlatforms.find((p) => p.platform === 'facebook')?.url;
  const xLink = config.socialPlatforms.find((p) => p.platform === 'x')?.url;
  const showWhatsappIcon =
    Boolean(config.showWhatsappBanner) && Boolean(config.whatsappChannelUrl.trim());

  const footerConnectLinks = config.footerConnectLinks ?? [];

  const showExploreCol = config.footerExploreLinks.length > 0;
  const showOppCol = config.footerOpportunityLinks.length > 0 || isOwner;
  const showSocialCol = config.socialPlatforms.length > 0 || footerConnectLinks.length > 0;
  const colCount =
    (showExploreCol ? 1 : 0) + (showOppCol ? 1 : 0) + (showSocialCol ? 1 : 0);

  const renderLinkItem = (item: FooterLinkItem) => {
    const resolved = resolveFooterTarget(item.target);
    if (resolved.kind === 'route') {
      return (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => go(resolved.route)}
            className="hover:text-[#0038CC] dark:hover:text-[#FFD426] cursor-pointer text-left"
          >
            {item.label}
          </button>
        </li>
      );
    }
    return (
      <li key={item.id}>
        <a
          href={resolved.href}
          target={resolved.href.startsWith('mailto:') ? undefined : '_blank'}
          rel={resolved.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
          className="hover:text-[#0038CC] dark:hover:text-[#FFD426]"
        >
          {item.label}
        </a>
      </li>
    );
  };

  return (
    <footer className="mt-16 border-t border-black/10 dark:border-white/10 bg-[#FAF5EC] dark:bg-[#0D0D0D] pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-10">
        {/* Top "Let's Talk" Card */}
        <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-7 sm:p-10 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div>
            {config.footerKicker.trim() && (
              <p className="font-mono-label text-xs font-extrabold uppercase tracking-widest text-[#0038CC] dark:text-[#FFD426]">
                {config.footerKicker}
              </p>
            )}
            {config.footerHeading.trim() && (
              <h2 className="mt-2 text-2xl sm:text-4xl font-black tracking-tight text-[#101010] dark:text-white leading-tight [text-wrap:balance]">
                {config.footerHeading}
              </h2>
            )}
            {isOwner && onOpenCustomizeFooter && (
              <button
                type="button"
                onClick={onOpenCustomizeFooter}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#0038CC] dark:text-[#FFD426] hover:underline cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit Footer, Links &amp; Copyright</span>
              </button>
            )}
          </div>

          <div className="w-full lg:w-[360px] flex flex-col divide-y divide-black/10 dark:divide-white/10 border border-black/10 dark:border-white/10 rounded-2xl overflow-hidden bg-[#FEFAF4] dark:bg-zinc-950">
            <a
              href={`mailto:${config.email}`}
              className="flex items-center justify-between px-5 py-3.5 text-sm font-bold text-[#101010] dark:text-white hover:bg-[#FFD426]/20 transition-colors"
            >
              <span className="inline-flex items-center gap-2.5 truncate">
                <Mail className="h-4 w-4 text-[#0038CC] dark:text-[#FFD426] shrink-0" aria-hidden="true" />
                <span className="truncate">{config.email}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            {config.footerCollabLabel.trim() && (
              <button
                type="button"
                onClick={() => go('collaborate')}
                className="flex items-center justify-between px-5 py-3.5 text-sm font-bold text-[#101010] dark:text-white hover:bg-[#FFD426]/20 transition-colors text-left cursor-pointer"
              >
                <span>{config.footerCollabLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}

            {config.footerJoinLabel.trim() && (
              <button
                type="button"
                onClick={() => go('careers')}
                className="flex items-center justify-between px-5 py-3.5 text-sm font-bold text-[#101010] dark:text-white hover:bg-[#FFD426]/20 transition-colors text-left cursor-pointer"
              >
                <span>{config.footerJoinLabel}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Link Columns (only non-empty columns rendered) */}
        {colCount > 0 && (
          <div
            className={`mt-12 grid gap-8 pb-10 border-b border-black/10 dark:border-white/10 ${
              colCount === 1
                ? 'grid-cols-1'
                : colCount === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-3'
            }`}
          >
            {showExploreCol && (
              <div>
                {config.footerExploreTitle.trim() && (
                  <p className="font-mono-label text-xs font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    {config.footerExploreTitle}
                  </p>
                )}
                <ul className="mt-4 space-y-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  {config.footerExploreLinks.map(renderLinkItem)}
                </ul>
              </div>
            )}

            {showOppCol && (
              <div>
                {config.footerOpportunitiesTitle.trim() && (
                  <p className="font-mono-label text-xs font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    {config.footerOpportunitiesTitle}
                  </p>
                )}
                <ul className="mt-4 space-y-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  {config.footerOpportunityLinks.map(renderLinkItem)}
                  {isOwner && (
                    <li>
                      <button
                        type="button"
                        onClick={() => go('admin')}
                        className="hover:text-[#0038CC] dark:hover:text-[#FFD426] cursor-pointer"
                      >
                        Owner Studio
                      </button>
                    </li>
                  )}
                </ul>
              </div>
            )}

            {showSocialCol && (
              <div>
                {config.footerSocialTitle.trim() && (
                  <p className="font-mono-label text-xs font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    {config.footerSocialTitle}
                  </p>
                )}
                <ul className="mt-4 space-y-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  {config.socialPlatforms.slice(0, 4).map((sp) => (
                    <li key={sp.id}>
                      <a
                        href={normalizeExternalUrl(sp.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#0038CC] dark:hover:text-[#FFD426]"
                      >
                        {sp.name} {sp.handle.trim() ? `(${sp.handle})` : ''}
                      </a>
                    </li>
                  ))}
                  {footerConnectLinks.map(renderLinkItem)}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Bottom Copyright + Real Social Row (empty space click still opens /admin) */}
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) go('admin');
          }}
          className="mt-8 flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="flex items-center gap-3">
            <img
              src={config.avatarUrl}
              alt={`${config.firstName} ${config.lastName} Logo`}
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-lg object-cover object-top border border-black/15 dark:border-white/20"
            />
            <div>
              <p className="text-sm font-extrabold text-[#101010] dark:text-white">
                {config.firstName} {config.lastName}
              </p>
              {config.footerCopyrightText.trim() && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {config.footerCopyrightText}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {ytLink && (
              <a
                href={normalizeExternalUrl(ytLink)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="h-9 w-9 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-[#DC2626] hover:text-[#DC2626] transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
              </a>
            )}

            {igLink && (
              <a
                href={normalizeExternalUrl(igLink)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="h-9 w-9 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-[#DD2A7B] hover:text-[#DD2A7B] transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                </svg>
              </a>
            )}

            {footerConnectLinks.map((lnk) => {
              const resolved = resolveFooterTarget(lnk.target);
              if (resolved.kind === 'route') {
                return (
                  <button
                    key={lnk.id}
                    type="button"
                    onClick={() => go(resolved.route)}
                    aria-label={lnk.label}
                    title={lnk.label}
                    className="h-9 px-3 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:border-[#0038CC] hover:text-[#0038CC] dark:hover:border-[#FFD426] dark:hover:text-[#FFD426] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{lnk.label}</span>
                  </button>
                );
              }
              return (
                <a
                  key={lnk.id}
                  href={resolved.href}
                  target={resolved.href.startsWith('mailto:') ? undefined : '_blank'}
                  rel={resolved.href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                  aria-label={lnk.label}
                  title={lnk.label}
                  className="h-9 px-3 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:border-[#0038CC] hover:text-[#0038CC] dark:hover:border-[#FFD426] dark:hover:text-[#FFD426] transition-colors whitespace-nowrap"
                >
                  <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{lnk.label}</span>
                </a>
              );
            })}

            {fbLink && (
              <a
                href={normalizeExternalUrl(fbLink)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="h-9 w-9 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
                </svg>
              </a>
            )}

            {xLink && (
              <a
                href={normalizeExternalUrl(xLink)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                className="h-9 w-9 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-black dark:hover:border-white transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231Z" />
                </svg>
              </a>
            )}

            {showWhatsappIcon && (
              <a
                href={normalizeExternalUrl(config.whatsappChannelUrl)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="h-9 w-9 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:border-[#25D366] hover:text-[#25D366] transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>

          {config.footerTagline.trim() && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>{config.footerTagline}</span>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
