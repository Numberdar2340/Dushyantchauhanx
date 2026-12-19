import { Award, Eye, Users, Video } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CreatorStats, PartnerBrand } from '../types/site';
import { formatIndianNumber } from '../utils/siteLogic';

interface StatsAndMarqueeProps {
  stats: CreatorStats;
  brands?: PartnerBrand[];
  showStats?: boolean;
  showMarquee?: boolean;
}

export function StatsStrip({ stats }: { stats: CreatorStats }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 900;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setProgress(eased);
          if (t < 1) {
            rafId = requestAnimationFrame(tick);
          }
        };
        rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [stats]);

  const items = [
    {
      label: stats.subscribersLabel || 'SUBSCRIBERS',
      value: formatIndianNumber(stats.subscribersCount * progress),
      icon: Users,
    },
    {
      label: stats.videosLabel || 'VIDEOS',
      value: formatIndianNumber(stats.videosCount * progress),
      icon: Video,
    },
    {
      label: stats.totalViewsLabel || 'TOTAL VIEWS',
      value: formatIndianNumber(stats.totalViewsCount * progress),
      icon: Eye,
    },
    {
      label: stats.yearsLabel || 'YEARS CREATING',
      value: `${Math.max(1, Math.round(stats.yearsCreating * progress))}+`,
      icon: Award,
    },
  ];

  return (
    <div ref={containerRef} className="mx-auto max-w-6xl px-5 sm:px-10 py-8">
      <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/95 dark:bg-zinc-900/95 shadow-sm grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-black/10 dark:divide-white/10">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.label}-${idx}`}
              className="flex flex-col items-center justify-center px-4 py-8 text-center"
            >
              <div className="mb-3 h-10 w-10 rounded-xl bg-[#0038CC]/10 dark:bg-[#2563EB]/20 text-[#0038CC] dark:text-[#60A5FA] flex items-center justify-center">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-2xl sm:text-3xl font-black tracking-tight text-[#101010] dark:text-white tabular-nums">
                {item.value}
              </p>
              <p className="mt-1.5 font-mono-label text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                {item.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BrandMarquee({ brands = [] }: { brands?: PartnerBrand[] }) {
  if (brands.length === 0) return null;
  return (
    <div className="w-full overflow-hidden border-y border-black/10 dark:border-white/10 bg-[#FAF6EE] dark:bg-zinc-950 py-6 my-4">
      <div className="animate-marquee flex items-center gap-16 sm:gap-24 px-8">
        {[...brands, ...brands].map((brand, idx) => (
          <div
            key={`${brand.name}-${idx}`}
            className="flex items-center gap-2.5 shrink-0 select-none opacity-85 hover:opacity-100 transition-opacity"
          >
            <span
              className="h-3 w-3 rounded-sm shrink-0"
              style={{ backgroundColor: brand.accent }}
              aria-hidden="true"
            />
            <span className="text-lg sm:text-xl font-black tracking-tight text-zinc-800 dark:text-zinc-200">
              {brand.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatsAndMarquee({
  stats,
  brands = [],
  showStats = true,
  showMarquee = true,
}: StatsAndMarqueeProps) {
  if (!showStats && (!showMarquee || brands.length === 0)) return null;
  return (
    <section aria-label="Creator impact metrics and brand partners">
      {showStats && <StatsStrip stats={stats} />}
      {showMarquee && <BrandMarquee brands={brands} />}
    </section>
  );
}
