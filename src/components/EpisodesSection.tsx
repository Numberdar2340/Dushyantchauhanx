import { ArrowUpRight, BookOpen, Edit3, Feather } from 'lucide-react';
import type { CreatorSiteConfig, StoryEpisode } from '../types/site';
import { countWords } from '../utils/siteLogic';

interface EpisodesSectionProps {
  config: CreatorSiteConfig;
  onSelectEpisode: (episode: StoryEpisode) => void;
  isOwner?: boolean;
  onOpenCustomizeEpisodes?: () => void;
}

export function EpisodesSection({
  config,
  onSelectEpisode,
  isOwner = false,
  onOpenCustomizeEpisodes,
}: EpisodesSectionProps) {
  const episodes = [...(config.episodes ?? [])].sort(
    (a, b) => a.episodeNumber - b.episodeNumber
  );

  if (episodes.length === 0 && !isOwner) return null;

  const isSingleFeatured = episodes.length === 1;

  return (
    <section id="episodes" className="relative py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            {(config.episodesSectionKicker ?? '').trim() && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFD426] border-2 border-[#101010] font-mono-label text-[11px] font-extrabold uppercase tracking-wider text-[#101010] brutal-shadow-blue mb-4">
                <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{config.episodesSectionKicker}</span>
              </div>
            )}
            {(config.episodesSectionTitle ?? '').trim() && (
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight leading-[1.08] text-[#101010] dark:text-white [text-wrap:balance]">
                {config.episodesSectionTitle}
              </h2>
            )}
            {(config.episodesSectionSubtitle ?? '').trim() && (
              <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {config.episodesSectionSubtitle}
              </p>
            )}
          </div>

          {isOwner && onOpenCustomizeEpisodes && (
            <button
              type="button"
              onClick={onOpenCustomizeEpisodes}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] text-xs font-extrabold uppercase tracking-wider brutal-shadow-blue hover:-translate-y-0.5 transition-transform whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>+ Add / Edit Episodes</span>
            </button>
          )}
        </div>

        {episodes.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-black/20 dark:border-white/20 bg-white/70 dark:bg-zinc-900/70 p-10 text-center">
            <p className="text-base font-bold text-[#101010] dark:text-white">
              No episodes published yet.
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Click &ldquo;Write / Edit Episodes&rdquo; above to write Episode 1 about yourself.
            </p>
          </div>
        ) : isSingleFeatured ? (
          /* Spotlight Single Episode Card (Episode 1: About Me) */
          <article
            onClick={() => onSelectEpisode(episodes[0]!)}
            className="group rounded-3xl border-2 border-[#101010] dark:border-zinc-200 bg-white dark:bg-zinc-900 p-7 sm:p-10 brutal-shadow-blue hover:-translate-y-1 transition-transform cursor-pointer"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className={episodes[0]!.coverImage ? 'lg:col-span-8' : 'lg:col-span-12'}>
                <div className="flex flex-wrap items-center gap-2.5 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFD426] border-2 border-[#101010] font-mono-label text-xs font-black uppercase tracking-wider text-[#101010]">
                    EP {String(episodes[0]!.episodeNumber).padStart(2, '0')}
                  </span>
                  {episodes[0]!.tag.trim() && (
                    <span className="font-mono-label text-xs font-extrabold uppercase tracking-wider text-[#0038CC] dark:text-[#60A5FA]">
                      {episodes[0]!.tag}
                    </span>
                  )}
                  <span className="font-mono-label text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    · {countWords(episodes[0]!.content)} words
                  </span>
                </div>

                <h3 className="text-2xl sm:text-4xl font-black tracking-tight text-[#101010] dark:text-white leading-tight group-hover:text-[#0038CC] dark:group-hover:text-[#FFD426] transition-colors">
                  {episodes[0]!.title}
                </h3>

                {episodes[0]!.subtitle.trim() && (
                  <p className="mt-3 text-base font-semibold text-zinc-700 dark:text-zinc-200 leading-relaxed max-w-3xl">
                    {episodes[0]!.subtitle}
                  </p>
                )}

                <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-4 whitespace-pre-line max-w-3xl">
                  {episodes[0]!.content}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectEpisode(episodes[0]!);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-mono-label text-xs font-black uppercase tracking-wider brutal-shadow-blue group-hover:-translate-y-0.5 transition-transform cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Read Full Episode</span>
                    <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {episodes[0]!.coverImage && (
                <div className="lg:col-span-4">
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#101010] dark:border-white/25 bg-zinc-900">
                    <img
                      src={episodes[0]!.coverImage}
                      alt={episodes[0]!.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
              )}
            </div>
          </article>
        ) : (
          /* Multi-Episode Grid (2-col when 2 episodes, 3-col when 3+) */
          <div
            className={`grid gap-6 ${
              episodes.length === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {episodes.map((ep) => (
              <article
                key={ep.id}
                onClick={() => onSelectEpisode(ep)}
                className="group flex flex-col justify-between rounded-2xl border-2 border-[#101010] dark:border-zinc-200 bg-white dark:bg-zinc-900 p-6 brutal-shadow-blue hover:-translate-y-1 transition-transform cursor-pointer"
              >
                <div>
                  {ep.coverImage && (
                    <div className="mb-4 aspect-video w-full overflow-hidden rounded-xl border border-black/15 dark:border-white/15 bg-zinc-900">
                      <img
                        src={ep.coverImage}
                        alt={ep.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFD426] border-2 border-[#101010] font-mono-label text-[11px] font-black uppercase tracking-wider text-[#101010]">
                      EP {String(ep.episodeNumber).padStart(2, '0')}
                    </span>
                    {ep.tag.trim() && (
                      <span className="font-mono-label text-[11px] font-extrabold uppercase tracking-wider text-[#0038CC] dark:text-[#60A5FA] truncate">
                        {ep.tag}
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-black text-[#101010] dark:text-white leading-snug group-hover:text-[#0038CC] dark:group-hover:text-[#FFD426] transition-colors">
                    {ep.title}
                  </h3>

                  {ep.subtitle.trim() && (
                    <p className="mt-2 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-200 leading-relaxed line-clamp-2">
                      {ep.subtitle}
                    </p>
                  )}

                  <p className="mt-2.5 text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-4 whitespace-pre-line">
                    {ep.content}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2">
                  <span className="font-mono-label text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                    {countWords(ep.content)} words
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-label text-[11px] font-black uppercase tracking-wider text-[#101010] dark:text-white group-hover:text-[#0038CC] dark:group-hover:text-[#FFD426]">
                    <span>READ STORY</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
