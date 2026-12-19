import { ArrowRight, Eye, Play, Search, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import type { CreatorSiteConfig, VideoItem } from '../types/site';
import { filterVideos } from '../utils/siteLogic';

interface VideosPageProps {
  config: CreatorSiteConfig;
  initialChannelId?: string;
  onSelectVideo: (video: VideoItem) => void;
}

export function VideosPage({
  config,
  initialChannelId = 'all',
  onSelectVideo,
}: VideosPageProps) {
  const [selectedChannel, setSelectedChannel] = useState<string>(initialChannelId);
  const [searchQuery, setSearchQuery] = useState('');
  const [showZonePicker, setShowZonePicker] = useState(initialChannelId === 'all');

  const filtered = filterVideos(config.videos, selectedChannel, searchQuery);

  return (
    <div className="pt-24 pb-16">
      {/* Interactive 3-Card Video Zone Picker matching sarthakgoswami.com/videos */}
      {showZonePicker && (
        <section
          aria-label="Choose your video zone"
          className="mx-auto max-w-7xl px-5 sm:px-10 mb-14"
        >
          <div className="relative rounded-3xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-zinc-950/80 p-6 sm:p-10 shadow-sm">
            <button
              type="button"
              onClick={() => setShowZonePicker(false)}
              aria-label="Dismiss zone selector"
              className="absolute top-5 right-5 h-9 w-9 rounded-full border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-[#101010] dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {(config.videosZoneKicker.trim() ||
              config.videosZoneHeading.trim() ||
              config.videosZoneSubtitle.trim()) && (
              <div className="text-center max-w-2xl mx-auto">
                {config.videosZoneKicker.trim() && (
                  <p className="font-mono-label text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#C68A00] dark:text-[#FFD426]">
                    {config.videosZoneKicker}
                  </p>
                )}
                {config.videosZoneHeading.trim() && (
                  <h1 className="mt-2 text-3xl sm:text-5xl font-black tracking-tight text-[#101010] dark:text-white [text-wrap:balance]">
                    {config.videosZoneHeading}
                  </h1>
                )}
                {config.videosZoneSubtitle.trim() && (
                  <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                    {config.videosZoneSubtitle}
                  </p>
                )}
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              {config.channels.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setSelectedChannel(ch.id);
                    setShowZonePicker(false);
                  }}
                  className="group relative h-[360px] sm:h-[400px] rounded-2xl overflow-hidden border-2 border-[#101010] dark:border-white/25 text-left brutal-shadow-blue hover:-translate-y-1 transition-transform cursor-pointer"
                >
                  <img
                    src={ch.posterImage}
                    alt={ch.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/20"
                  />
                  {ch.zoneTag.trim() && (
                    <span className="absolute top-4 left-4 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 font-mono-label text-[10px] font-bold uppercase tracking-wider text-white">
                      {ch.zoneTag}
                    </span>
                  )}

                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    {ch.zoneSubtitle.trim() && (
                      <p className="font-mono-label text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-300">
                        {ch.zoneSubtitle}
                      </p>
                    )}
                    <h2 className="mt-1 text-2xl font-black text-white">
                      {ch.name}
                    </h2>
                    <span className="mt-3 inline-flex items-center gap-1.5 font-mono-label text-[11px] font-bold uppercase tracking-wider text-[#FFD426]">
                      <span>CLICK TO EXPLORE</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Video Library Header + Filters */}
      <section className="mx-auto max-w-7xl px-5 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            {config.videosLibraryBadge.trim() && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFD426] border-2 border-[#101010] font-mono-label text-[11px] font-extrabold uppercase tracking-wider text-[#101010] mb-3">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>{config.videosLibraryBadge}</span>
              </div>
            )}
            {config.videosLibraryHeading.trim() && (
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#101010] dark:text-white">
                {config.videosLibraryHeading}
              </h2>
            )}
            {config.videosLibrarySubtitle.trim() && (
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {config.videosLibrarySubtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!showZonePicker && (
              <button
                type="button"
                onClick={() => setShowZonePicker(true)}
                className="px-4 py-2 rounded-xl border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white hover:border-[#0038CC] cursor-pointer"
              >
                Open Zone Picker
              </button>
            )}
            <div className="relative">
              <Search
                className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search videos..."
                aria-label="Search videos"
                className="w-60 sm:w-72 pl-10 pr-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-sm text-[#101010] dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#0038CC] dark:focus:border-[#FFD426]"
              />
            </div>
          </div>
        </div>

        {/* Channel Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2.5 mb-8">
          <button
            type="button"
            onClick={() => setSelectedChannel('all')}
            className={`px-4 py-2 rounded-xl font-mono-label text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
              selectedChannel === 'all'
                ? 'bg-[#FFD426] text-[#101010] border-2 border-[#101010] brutal-shadow-blue'
                : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-black/15 dark:border-white/15'
            }`}
          >
            All Channels ({config.videos.length})
          </button>

          {config.channels.map((ch) => {
            const count = config.videos.filter((v) => v.channelId === ch.id).length;
            const active = selectedChannel === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedChannel(ch.id)}
                className={`px-4 py-2 rounded-xl font-mono-label text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? 'bg-[#FFD426] text-[#101010] border-2 border-[#101010] brutal-shadow-blue'
                    : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-black/15 dark:border-white/15'
                }`}
              >
                {ch.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-12 text-center">
            <p className="text-lg font-bold text-[#101010] dark:text-white">
              No videos matched &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedChannel('all');
                setSearchQuery('');
              }}
              className="mt-4 px-5 py-2 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] text-xs font-extrabold brutal-shadow-blue cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => onSelectVideo(video)}
                className="group flex flex-col rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-3 text-left shadow-xs hover:border-[#0038CC] dark:hover:border-[#FFD426] hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-zinc-900">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity h-11 w-11 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] flex items-center justify-center shadow-lg">
                      <Play className="h-5 w-5 fill-[#101010] ml-0.5" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="absolute bottom-2 right-2 rounded-md bg-black/85 px-2 py-0.5 font-mono-label text-[11px] font-bold text-white tabular-nums">
                    {video.duration}
                  </span>
                </div>

                <p className="mt-3 font-mono-label text-[10px] font-bold uppercase tracking-wider text-[#0038CC] dark:text-[#FFD426]">
                  {video.channelName}
                </p>
                <h3 className="mt-1 text-sm font-bold text-[#101010] dark:text-white leading-snug line-clamp-2">
                  {video.title}
                </h3>
                {video.views.trim() && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{video.views} views</span>
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
