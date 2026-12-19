import { ArrowRight, ChevronDown, Eye, Play } from 'lucide-react';
import { useState } from 'react';
import type { CreatorSiteConfig, VideoItem } from '../types/site';

interface VideoSectionsProps {
  config: CreatorSiteConfig;
  onSelectVideo: (video: VideoItem) => void;
  onViewAll: () => void;
}

function VideoCard({
  video,
  onSelect,
}: {
  video: VideoItem;
  onSelect: (v: VideoItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(video)}
      className="group flex flex-col rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-3 text-left shadow-xs hover:border-[#0038CC] dark:hover:border-[#FFD426] hover:-translate-y-0.5 transition-all cursor-pointer"
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-zinc-900">
        <img
          src={video.thumbnail}
          alt={video.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center"
        >
          <span className="opacity-0 group-hover:opacity-100 transition-opacity h-11 w-11 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] flex items-center justify-center shadow-lg">
            <Play className="h-5 w-5 fill-[#101010] ml-0.5" aria-hidden="true" />
          </span>
        </div>
        <span className="absolute bottom-2 right-2 rounded-md bg-black/85 px-2 py-0.5 font-mono-label text-[11px] font-bold text-white tabular-nums">
          {video.duration}
        </span>
      </div>

      <h3 className="mt-3 text-sm sm:text-[15px] font-bold text-[#101010] dark:text-white leading-snug line-clamp-2">
        {video.title}
      </h3>

      {video.views.trim() && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{video.views} views</span>
        </p>
      )}
    </button>
  );
}

export function VideoSections({
  config,
  onSelectVideo,
  onViewAll,
}: VideoSectionsProps) {
  const [visibleCount, setVisibleCount] = useState(8);

  const popularVideos = config.videos.filter((v) => v.popular);
  const allVideosSlice = config.videos.slice(0, visibleCount);
  const hasMore = visibleCount < config.videos.length;
  const viewAllText = config.videosViewAllLabel.trim();

  if (config.videos.length === 0) return null;

  return (
    <div className="py-10 md:py-16 space-y-16">
      {/* Popular Videos Row */}
      {popularVideos.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 sm:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              {config.popularVideosTitle.trim() && (
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#101010] dark:text-white">
                  {config.popularVideosTitle}
                </h2>
              )}
              {config.popularVideosSubtitle.trim() && (
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  {config.popularVideosSubtitle}
                </p>
              )}
            </div>
            {viewAllText && (
              <button
                type="button"
                onClick={onViewAll}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] dark:border-white text-xs font-extrabold brutal-shadow-blue hover:-translate-y-0.5 transition-transform whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{viewAllText}</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex gap-4 overflow-x-auto pb-3 no-scrollbar snap-x snap-mandatory">
            {popularVideos.map((video) => (
              <div key={video.id} className="w-[270px] sm:w-[290px] shrink-0 snap-start">
                <VideoCard video={video} onSelect={onSelectVideo} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* All Videos 4-Column Grid */}
      <section className="mx-auto max-w-7xl px-5 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            {config.allVideosTitle.trim() && (
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#101010] dark:text-white">
                {config.allVideosTitle}
              </h2>
            )}
            {config.allVideosSubtitle.trim() && (
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {config.allVideosSubtitle}
              </p>
            )}
          </div>
          {viewAllText && (
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] dark:border-white text-xs font-extrabold brutal-shadow-blue hover:-translate-y-0.5 transition-transform whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{viewAllText}</span>
              <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {allVideosSlice.map((video) => (
            <VideoCard key={video.id} video={video} onSelect={onSelectVideo} />
          ))}
        </div>

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 4)}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] dark:border-white font-mono-label text-xs font-extrabold uppercase tracking-wider brutal-shadow-blue hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <span>{config.videosLoadMoreLabel || 'Load More'}</span>
              <ChevronDown className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
