import {
  ArrowUpRight,
  CheckCircle2,
  Edit3,
  MessageCircle,
  Star,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import type { CreatorSiteConfig, PlatformFilter, PlatformKind } from '../types/site';
import {
  filterSocialPlatforms,
  getPlatformCounts,
  normalizeExternalUrl,
} from '../utils/siteLogic';

interface PlatformsSectionProps {
  config: CreatorSiteConfig;
  isOwner?: boolean;
  onOpenCustomizeHandles?: () => void;
}

function PlatformIconBox({ kind }: { kind: PlatformKind }) {
  if (kind === 'youtube') {
    return (
      <div className="h-11 w-11 rounded-xl bg-[#DC2626] border-2 border-[#101010] flex items-center justify-center text-white shrink-0">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      </div>
    );
  }
  if (kind === 'instagram') {
    return (
      <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] border-2 border-[#101010] flex items-center justify-center text-white shrink-0">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      </div>
    );
  }
  if (kind === 'facebook') {
    return (
      <div className="h-11 w-11 rounded-xl bg-[#2563EB] border-2 border-[#101010] flex items-center justify-center text-white shrink-0">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
        </svg>
      </div>
    );
  }
  if (kind === 'reddit') {
    return (
      <div className="h-11 w-11 rounded-xl bg-[#EA580C] border-2 border-[#101010] flex items-center justify-center text-white shrink-0">
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.8 11.4a1.6 1.6 0 0 1-.6 2.8c-.3 1.8-2.4 3.2-5.2 3.2s-4.9-1.4-5.2-3.2a1.6 1.6 0 0 1-.6-2.8 1.5 1.5 0 0 1 1.7-.3 6.9 6.9 0 0 1 3.7-1.1l.7-3.3a.4.4 0 0 1 .5-.3l2.3.5a1.1 1.1 0 1 1-.1.9l-1.9-.4-.6 2.6a6.9 6.9 0 0 1 3.6 1.1 1.5 1.5 0 0 1 1.7.3ZM9.6 13.6a1.1 1.1 0 1 0 1.1 1.1 1.1 1.1 0 0 0-1.1-1.1Zm4.8 0a1.1 1.1 0 1 0 1.1 1.1 1.1 1.1 0 0 0-1.1-1.1Zm-4.3 3.1a3.4 3.4 0 0 0 3.8 0 .35.35 0 1 0-.4-.58 2.8 2.8 0 0 1-3 0 .35.35 0 1 0-.4.58Z" />
        </svg>
      </div>
    );
  }
  return (
    <div className="h-11 w-11 rounded-xl bg-[#111827] border-2 border-[#101010] flex items-center justify-center text-white shrink-0">
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117Z" />
      </svg>
    </div>
  );
}

export function PlatformsSection({
  config,
  isOwner = false,
  onOpenCustomizeHandles,
}: PlatformsSectionProps) {
  const [filter, setFilter] = useState<PlatformFilter>('all');

  const counts = getPlatformCounts(config.socialPlatforms);
  const filtered = filterSocialPlatforms(config.socialPlatforms, filter);

  const showWhatsapp =
    Boolean(config.showWhatsappBanner) &&
    Boolean(config.whatsappBroadcastTitle.trim()) &&
    Boolean(config.whatsappChannelUrl.trim());

  const categoryTabs: { id: PlatformFilter; label: string }[] = [
    ...(counts.youtube > 0
      ? [{ id: 'youtube' as PlatformFilter, label: `YOUTUBE (${counts.youtube})` }]
      : []),
    ...(counts.instagram > 0
      ? [{ id: 'instagram' as PlatformFilter, label: `INSTAGRAM (${counts.instagram})` }]
      : []),
    ...(counts.facebook > 0
      ? [{ id: 'facebook' as PlatformFilter, label: `FACEBOOK (${counts.facebook})` }]
      : []),
    ...(counts.community > 0
      ? [
          {
            id: 'community' as PlatformFilter,
            label: showWhatsapp
              ? `REDDIT, X & WHATSAPP (${counts.community})`
              : `REDDIT & X (${counts.community})`,
          },
        ]
      : []),
  ];

  const tabs: { id: PlatformFilter; label: string }[] =
    categoryTabs.length > 1
      ? [{ id: 'all', label: 'ALL PLATFORMS' }, ...categoryTabs]
      : [];

  if (config.socialPlatforms.length === 0 && !showWhatsapp && !isOwner) {
    return null;
  }

  return (
    <section id="platforms" className="py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-10">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto">
          {(config.platformsHeadingLine1.trim() || config.platformsHeadingLine2.trim()) && (
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black uppercase tracking-tight leading-[1.08] text-[#101010] dark:text-white [text-wrap:balance]">
              {config.platformsHeadingLine1.trim()}{' '}
              {config.platformsHeadingLine2.trim() && (
                <span className="block text-[#0038CC] dark:text-[#3B82F6]">
                  {config.platformsHeadingLine2}
                </span>
              )}
            </h2>
          )}
          {config.platformsSubtitle.trim() && (
            <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {config.platformsSubtitle}
            </p>
          )}
          {isOwner && onOpenCustomizeHandles && (
            <div className="mt-4">
              <button
                type="button"
                onClick={onOpenCustomizeHandles}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0038CC] dark:text-[#FFD426] hover:underline cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit My Social Media Handles</span>
              </button>
            </div>
          )}
        </div>

        {/* Category Filter Tabs (only shown when 2+ categories exist) */}
        {tabs.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-2 rounded-xl font-mono-label text-xs font-extrabold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FFD426] text-[#101010] border-2 border-[#101010] dark:border-white brutal-shadow-blue'
                      : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-black/15 dark:border-white/15 hover:border-[#0038CC] dark:hover:border-[#FFD426]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Neo-Brutalist Platform Cards Grid */}
        {filtered.length > 0 && (
          <div
            className={`mt-10 grid gap-6 ${
              filtered.length === 1
                ? 'grid-cols-1 max-w-md mx-auto'
                : filtered.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {filtered.map((item) => (
              <a
                key={item.id}
                href={normalizeExternalUrl(item.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="relative flex flex-col justify-between rounded-2xl border-2 border-[#101010] dark:border-zinc-200 bg-white dark:bg-zinc-900 p-5 brutal-shadow-blue hover:-translate-y-1 transition-transform group"
              >
                {item.official && (
                  <div className="absolute -top-3.5 right-4 inline-flex items-center gap-1 rounded-full bg-[#FFD426] border-2 border-[#101010] px-2.5 py-0.5 font-mono-label text-[10px] font-black uppercase tracking-wider text-[#101010]">
                    <Star className="h-2.5 w-2.5 fill-[#101010]" aria-hidden="true" />
                    <span>OFFICIAL</span>
                  </div>
                )}

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <PlatformIconBox kind={item.platform} />
                    {item.badge.trim() && (
                      <span className="rounded-full border border-black/10 dark:border-white/15 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 font-mono-label text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                        {item.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-lg font-extrabold text-[#101010] dark:text-white leading-snug">
                    {item.name}
                  </h3>
                  {item.handle.trim() && (
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 truncate">
                      {item.handle}
                    </p>
                  )}

                  {item.description.trim() && (
                    <p className="mt-3 text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-3.5 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
                  {item.followers.trim() ? (
                    <span className="inline-flex items-center gap-1.5 font-mono-label text-xs font-bold text-zinc-700 dark:text-zinc-300 tabular-nums">
                      <Users className="h-3.5 w-3.5 text-[#C68A00] dark:text-[#FFD426]" aria-hidden="true" />
                      <span>{item.followers}</span>
                    </span>
                  ) : (
                    <span className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      {item.platform}
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1 font-mono-label text-[11px] font-black uppercase tracking-wider text-[#101010] dark:text-white group-hover:text-[#0038CC] dark:group-hover:text-[#FFD426] transition-colors">
                    <span>{item.actionLabel || 'OPEN'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Optional Official WhatsApp Broadcast Banner (hidden unless enabled) */}
        {showWhatsapp && (
          <div className="mt-10 rounded-3xl border-2 border-[#101010] dark:border-white/25 bg-[#0C0F0D] p-7 sm:p-10 brutal-shadow-yellow flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              {config.whatsappKicker.trim() && (
                <div className="inline-flex items-center gap-1.5 font-mono-label text-xs font-extrabold uppercase tracking-wider text-[#FFD426]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{config.whatsappKicker}</span>
                </div>
              )}
              <h3 className="mt-2.5 text-2xl sm:text-3xl font-black uppercase tracking-tight text-white leading-tight [text-wrap:balance]">
                {config.whatsappBroadcastTitle}
              </h3>
              {config.whatsappBroadcastDesc.trim() && (
                <p className="mt-2.5 text-sm text-zinc-300 leading-relaxed">
                  {config.whatsappBroadcastDesc}
                </p>
              )}
            </div>

            <a
              href={normalizeExternalUrl(config.whatsappChannelUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#25D366] text-[#0C0F0D] border-2 border-white font-mono-label text-xs sm:text-sm font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_#ffffff] hover:-translate-y-0.5 transition-transform whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              <span>JOIN WHATSAPP CHANNEL</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
