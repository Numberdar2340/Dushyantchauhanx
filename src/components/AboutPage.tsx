import { ArrowUpRight, BookOpen, Edit3, Play, PlayCircle } from 'lucide-react';
import type { CreatorSiteConfig, StoryEpisode, VideoItem } from '../types/site';
import { countWords } from '../utils/siteLogic';
import { BrandMarquee, StatsStrip } from './StatsAndMarquee';

interface AboutPageProps {
  config: CreatorSiteConfig;
  isOwner?: boolean;
  onOpenCustomizeStory?: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onSelectEpisode?: (episode: StoryEpisode) => void;
}

export function AboutPage({
  config,
  isOwner = false,
  onOpenCustomizeStory,
  onSelectVideo,
  onSelectEpisode,
}: AboutPageProps) {
  const originVideo =
    config.videos.find((v) => v.id === 'v8') ?? config.videos[0];
  const firstEpisode = [...(config.episodes ?? [])].sort(
    (a, b) => a.episodeNumber - b.episodeNumber
  )[0];
  const storyKickerLabel = (config.storyKicker ?? 'THE JOURNEY · MERI KAHANI').trim();

  return (
    <div className="pt-24 pb-12">
      {/* Hero Split: Origin Story ("Apni Kahani") matching sarthakgoswami.com/about */}
      <section className="relative overflow-hidden py-10 md:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 right-0 h-80 w-80 rounded-full bg-[#FFD426]/20 blur-[110px]"
        />
        <div className="mx-auto max-w-7xl px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              {(storyKickerLabel || (isOwner && onOpenCustomizeStory)) && (
                <div className="flex flex-wrap items-center gap-3 mb-5">
                  {storyKickerLabel && (
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFD426] border-2 border-[#101010] brutal-shadow-blue">
                      <PlayCircle className="h-3.5 w-3.5 text-[#101010]" aria-hidden="true" />
                      <span className="font-mono-label text-xs font-extrabold uppercase tracking-wider text-[#101010]">
                        {storyKickerLabel}
                      </span>
                    </div>
                  )}

                  {isOwner && onOpenCustomizeStory && (
                    <button
                      type="button"
                      onClick={onOpenCustomizeStory}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 text-xs font-bold text-[#0038CC] dark:text-[#FFD426] hover:border-[#0038CC] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Write / Edit My Story</span>
                    </button>
                  )}
                </div>
              )}

              <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.08] text-[#101010] dark:text-white [text-wrap:balance]">
                {config.storyHeadlinePrefix}{' '}
                <span className="text-[#0038CC] dark:text-[#3B82F6]">
                  {config.storyHeadlineAccent}
                </span>
              </h1>

              <p className="mt-5 text-base text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                {config.storyIntro}
              </p>

              {/* Signature Quote Card */}
              <div className="mt-7 rounded-2xl border-2 border-[#101010] dark:border-zinc-200 bg-[#FEFAF4] dark:bg-zinc-900 p-6 brutal-shadow-blue">
                <p className="text-base sm:text-lg font-extrabold text-[#101010] dark:text-white leading-snug">
                  {config.storyQuote}
                </p>
                <p className="mt-2 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                  {config.storyQuoteSub}
                </p>
              </div>
            </div>

            {/* Right Framed Origin Video OR Episode 01 Story Spotlight */}
            <div className="lg:col-span-6">
              {originVideo ? (
                <button
                  type="button"
                  onClick={() => onSelectVideo(originVideo)}
                  className="group relative w-full aspect-video rounded-3xl border-4 border-[#101010] dark:border-white/80 overflow-hidden brutal-shadow-dark bg-zinc-950 cursor-pointer text-left"
                >
                  <img
                    src={config.heroSlides[0]?.src ?? originVideo.thumbnail}
                    alt={`${config.firstName} ${config.lastName} Origin Story`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30"
                  />
                  <div className="absolute top-4 left-4 right-4 flex items-center gap-3">
                    <img
                      src={config.avatarUrl}
                      alt={config.firstName}
                      referrerPolicy="no-referrer"
                      className="h-8 w-8 rounded-full object-cover border border-white/50"
                    />
                    <span className="text-sm font-bold text-white truncate">
                      {originVideo.title}
                    </span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="h-16 w-16 rounded-2xl bg-[#DC2626] text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                      <Play className="h-7 w-7 fill-white ml-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ) : firstEpisode && onSelectEpisode ? (
                <div
                  onClick={() => onSelectEpisode(firstEpisode)}
                  className="group rounded-3xl border-2 border-[#101010] dark:border-zinc-200 bg-white dark:bg-zinc-900 p-7 sm:p-8 brutal-shadow-blue cursor-pointer hover:-translate-y-1 transition-transform"
                >
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFD426] border-2 border-[#101010] font-mono-label text-xs font-black uppercase tracking-wider text-[#101010]">
                      EP {String(firstEpisode.episodeNumber).padStart(2, '0')}
                    </span>
                    {firstEpisode.tag.trim() && (
                      <span className="font-mono-label text-xs font-extrabold uppercase tracking-wider text-[#0038CC] dark:text-[#60A5FA]">
                        {firstEpisode.tag}
                      </span>
                    )}
                    <span className="font-mono-label text-xs text-zinc-500 dark:text-zinc-400">
                      · {countWords(firstEpisode.content)} words
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-[#101010] dark:text-white leading-tight group-hover:text-[#0038CC] dark:group-hover:text-[#FFD426] transition-colors">
                    {firstEpisode.title}
                  </h2>

                  {firstEpisode.subtitle.trim() && (
                    <p className="mt-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-200 leading-relaxed">
                      {firstEpisode.subtitle}
                    </p>
                  )}

                  <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-5 whitespace-pre-line">
                    {firstEpisode.content}
                  </p>

                  <span className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-mono-label text-xs font-black uppercase tracking-wider brutal-shadow-blue">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Read Episode {firstEpisode.episodeNumber}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {config.showBrandMarquee && <BrandMarquee brands={config.partnerBrands} />}
      {config.showStatsStrip && <StatsStrip stats={config.stats} />}

      {/* Editorial Promise */}
      <section className="mx-auto max-w-7xl px-5 sm:px-10 py-14">
        <div className="max-w-2xl">
          {config.storyPromiseKicker.trim() && (
            <p className="font-mono-label text-xs font-extrabold uppercase tracking-widest text-[#0038CC] dark:text-[#FFD426]">
              {config.storyPromiseKicker}
            </p>
          )}
          <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-[#101010] dark:text-white leading-tight">
            {config.storyPromiseHeadline1}
            <span className="block text-[#0038CC] dark:text-[#3B82F6]">
              {config.storyPromiseHeadline2}
            </span>
          </h2>
          <p className="mt-3 text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {config.storyPromiseSub}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {config.storyPrinciples.map((item, idx) => (
            <div
              key={`${item.number}-${idx}`}
              className="rounded-2xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 brutal-shadow-blue"
            >
              {item.number.trim() && (
                <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#FFD426] border border-[#101010] font-mono-label text-xs font-black text-[#101010]">
                  {item.number}
                </span>
              )}
              <h3
                className={`${
                  item.number.trim() ? 'mt-4' : ''
                } text-lg font-extrabold text-[#101010] dark:text-white`}
              >
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Personal Timeline */}
      <section className="mx-auto max-w-7xl px-5 sm:px-10 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            {config.storyTimelineKicker.trim() && (
              <p className="font-mono-label text-xs font-extrabold uppercase tracking-widest text-[#0038CC] dark:text-[#FFD426]">
                {config.storyTimelineKicker}
              </p>
            )}
            <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-[#101010] dark:text-white leading-tight">
              {config.storyTimelineTitle1}{' '}
              <span className="text-[#0038CC] dark:text-[#3B82F6]">
                {config.storyTimelineTitle2}
              </span>
            </h2>
          </div>

          {isOwner && onOpenCustomizeStory && (
            <button
              type="button"
              onClick={onOpenCustomizeStory}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] text-xs font-extrabold brutal-shadow-blue cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit Timeline Chapters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {config.storyTimeline.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="h-8 w-8 rounded-full bg-[#0038CC] dark:bg-[#FFD426] text-white dark:text-[#101010] font-mono-label text-xs font-black flex items-center justify-center">
                    {item.step}
                  </span>
                  <span className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {item.stage}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#101010] dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* What We Believe */}
      <section className="mx-auto max-w-7xl px-5 sm:px-10 py-10">
        <div className="rounded-3xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 p-7 sm:p-10 brutal-shadow-blue">
          {config.storyMethodKicker.trim() && (
            <p className="font-mono-label text-xs font-extrabold uppercase tracking-widest text-[#0038CC] dark:text-[#FFD426]">
              {config.storyMethodKicker}
            </p>
          )}
          <h2 className="mt-2 text-2xl sm:text-3xl font-black text-[#101010] dark:text-white">
            {config.storyMethodTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
            {config.storyMethodBody}
          </p>

          {config.storyBelievePoints.length > 0 && (
            <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
              {config.storyBelievePoints.map((pt) => (
                <div
                  key={pt.title}
                  className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-5"
                >
                  <h3 className="text-base font-extrabold text-[#101010] dark:text-white">
                    {pt.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {pt.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
