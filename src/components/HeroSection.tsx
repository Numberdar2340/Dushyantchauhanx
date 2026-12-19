import { ArrowUpRight, Camera, Eye, Users, Radio } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CreatorSiteConfig } from '../types/site';

interface HeroSectionProps {
  config: CreatorSiteConfig;
  onStartWatching: () => void;
  isOwner?: boolean;
  onOpenCustomizePhotos?: () => void;
}

export function HeroSection({
  config,
  onStartWatching,
  isOwner = false,
  onOpenCustomizePhotos,
}: HeroSectionProps) {
  const [slideIndex, setSlideIndex] = useState(0);

  const slides =
    config.heroSlides.length > 0
      ? config.heroSlides
      : [
          {
            id: 'avatar-fallback',
            src: config.avatarUrl,
            caption: `${config.firstName} ${config.lastName}`.trim() || 'Portrait',
          },
        ];
  const slidesKey = slides.map((s) => `${s.id}:${s.src}`).join('|');
  const safeIndex = slides.length > 0 ? slideIndex % slides.length : 0;

  useEffect(() => {
    setSlideIndex(0);
  }, [slidesKey]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setTimeout(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [slides.length, slidesKey, safeIndex]);

  return (
    <section className="relative overflow-hidden pt-24 pb-8 md:pt-28 md:pb-12">
      {/* Ambient Radial Glows matching sarthakgoswami.com */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-24 h-[480px] w-[480px] rounded-full bg-[#3B82F6]/25 dark:bg-[#1D4ED8]/35 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-0 h-[460px] w-[460px] rounded-full bg-[#FFD426]/25 dark:bg-[#0038CC]/30 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
          {/* Left Column: Kicker, 2-Line Headline, Bio, CTA + Stats */}
          <div className="lg:col-span-6 z-10 py-4 lg:py-10">
            {/* Kicker Badge */}
            {config.heroKicker.trim() && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFD426] border-2 border-[#101010] dark:border-white brutal-shadow-blue mb-6">
                <Radio className="h-3.5 w-3.5 text-[#101010]" aria-hidden="true" />
                <span className="font-mono-label text-xs font-extrabold uppercase tracking-wider text-[#101010]">
                  {config.heroKicker}
                </span>
              </div>
            )}

            {/* Oversized 2-Line Display Headline */}
            {(config.heroLine1.trim() || config.heroLine2.trim()) && (
              <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-black tracking-tight leading-[1.06] text-[#101010] dark:text-white [text-wrap:balance]">
                {config.heroLine1.trim() && <span className="block">{config.heroLine1}</span>}
                {config.heroLine2.trim() && (
                  <span className="block mt-1 bg-gradient-to-r from-[#0A40D6] via-[#1D4ED8] to-[#B45309] dark:from-[#3B82F6] dark:via-[#60A5FA] dark:to-[#FFD426] bg-clip-text text-transparent">
                    {config.heroLine2}
                  </span>
                )}
              </h1>
            )}

            {/* Bio / Hook */}
            {config.heroBio.trim() && (
              <p className="mt-5 text-base sm:text-lg text-zinc-600 dark:text-zinc-300 max-w-xl leading-relaxed font-medium">
                {config.heroBio}
              </p>
            )}

            {/* Primary CTA + Optional Mini Stats */}
            {(config.heroCtaText.trim() ||
              (config.stats.heroSubscribersText ?? '').trim() ||
              (config.stats.heroViewsText ?? '').trim()) && (
              <div className="mt-8 flex flex-wrap items-center gap-6 sm:gap-8">
                {config.heroCtaText.trim() && (
                  <button
                    type="button"
                    onClick={onStartWatching}
                    className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] dark:border-white font-extrabold text-sm tracking-wide uppercase brutal-shadow-blue hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>{config.heroCtaText}</span>
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#101010] text-[#FFD426]">
                      <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                    </span>
                  </button>
                )}

                {((config.stats.heroSubscribersText ?? '').trim() ||
                  (config.stats.heroViewsText ?? '').trim()) && (
                  <div className="flex items-center gap-6">
                    {(config.stats.heroSubscribersText ?? '').trim() && (
                      <div
                        className={
                          (config.stats.heroViewsText ?? '').trim()
                            ? 'pr-6 border-r border-black/15 dark:border-white/15'
                            : ''
                        }
                      >
                        <div className="flex items-center gap-1.5 text-lg sm:text-xl font-black text-[#101010] dark:text-white tabular-nums">
                          <Users
                            className="h-4 w-4 text-[#C68A00] dark:text-[#FFD426]"
                            aria-hidden="true"
                          />
                          <span>{config.stats.heroSubscribersText}</span>
                        </div>
                        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          {config.stats.heroSubscribersLabel || 'Subscribers'}
                        </p>
                      </div>
                    )}

                    {(config.stats.heroViewsText ?? '').trim() && (
                      <div>
                        <div className="flex items-center gap-1.5 text-lg sm:text-xl font-black text-[#101010] dark:text-white tabular-nums">
                          <Eye
                            className="h-4 w-4 text-[#C68A00] dark:text-[#FFD426]"
                            aria-hidden="true"
                          />
                          <span>{config.stats.heroViewsText}</span>
                        </div>
                        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          {config.stats.heroViewsLabel || 'Views'}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Continuous Non-Stop Auto-Cycling Creator Portrait Showcase */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[460px] h-[440px] sm:h-[520px] lg:h-[560px] flex items-end justify-center group">
              {/* Soft glow behind portrait */}
              <div
                aria-hidden="true"
                className="absolute inset-x-10 bottom-10 top-8 rounded-full bg-gradient-to-tr from-[#0038CC]/20 via-transparent to-[#FFD426]/25 dark:from-[#2563EB]/30 dark:to-[#FFD426]/15 blur-3xl"
              />

              {/* Auto-changing portrait frames */}
              <div
                data-active-slide-index={safeIndex}
                className="relative w-full h-full overflow-hidden rounded-3xl hero-portrait-mask"
              >
                {slides.map((slide, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <div
                      key={slide.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-all duration-700 ease-out ${
                        isActive
                          ? 'opacity-100 scale-100 translate-y-0 z-10'
                          : 'opacity-0 scale-[1.03] translate-y-2 z-0 pointer-events-none'
                      }`}
                    >
                      <img
                        src={slide.src}
                        alt={`${config.firstName} ${config.lastName} — ${slide.caption}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Owner-only Quick Photo Trigger (indicator bar hidden so photo count stays private) */}
              {isOwner && onOpenCustomizePhotos && (
                <div className="absolute bottom-4 right-4 flex items-center justify-end z-20">
                  <button
                    type="button"
                    onClick={onOpenCustomizePhotos}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-black/15 dark:border-white/20 text-xs font-bold text-[#101010] dark:text-white hover:border-[#0038CC] dark:hover:border-[#FFD426] transition-colors shadow-sm cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5 text-[#0038CC] dark:text-[#FFD426]" aria-hidden="true" />
                    <span>My Photos</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
