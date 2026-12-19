import { ArrowRight, Clock, Eye, Play, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import type { CreatorSiteConfig, VideoItem } from '../types/site';

interface ChannelExplorerProps {
  config: CreatorSiteConfig;
  onSelectVideo: (video: VideoItem) => void;
  onExploreChannel: (channelId: string) => void;
}

export function ChannelExplorer({
  config,
  onSelectVideo,
  onExploreChannel,
}: ChannelExplorerProps) {
  const [activeChannelId, setActiveChannelId] = useState<string>(
    config.channels[0]?.id ?? 'flagship'
  );
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);

  const activeChannel =
    config.channels.find((c) => c.id === activeChannelId) ?? config.channels[0];

  const channelVideos = config.videos
    .filter((v) => v.channelId === activeChannel?.id)
    .slice(0, 4);

  const featuredVideo =
    channelVideos.find((v) => v.id === selectedVideoId) ??
    channelVideos[0] ??
    config.videos[0];

  if (!activeChannel || !featuredVideo) return null;

  return (
    <section className="relative py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-10">
        {(config.channelsSectionTitle.trim() || config.channelsSectionSubtitle.trim()) && (
          <div className="mb-10">
            {config.channelsSectionTitle.trim() && (
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-[#101010] dark:text-white">
                {config.channelsSectionTitle}
              </h2>
            )}
            {config.channelsSectionSubtitle.trim() && (
              <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
                {config.channelsSectionSubtitle}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: 3 Interactive Channel Cards */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {config.channels.map((channel) => {
              const isActive = channel.id === activeChannel.id;
              return (
                <div
                  key={channel.id}
                  onMouseEnter={() => {
                    setActiveChannelId(channel.id);
                    setSelectedVideoId(null);
                  }}
                  className={`rounded-2xl transition-all duration-200 ${
                    isActive
                      ? 'bg-white dark:bg-zinc-900 border-2 border-[#0038CC] dark:border-[#3B82F6] brutal-shadow-blue p-6'
                      : 'bg-white/60 dark:bg-zinc-900/50 border border-black/10 dark:border-white/10 p-5 hover:bg-white dark:hover:bg-zinc-900'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChannelId(channel.id);
                      setSelectedVideoId(null);
                    }}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="h-12 w-12 rounded-full overflow-hidden border border-black/15 dark:border-white/20 shrink-0 bg-zinc-900">
                        <img
                          src={channel.avatar}
                          alt={channel.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 truncate">
                          {channel.kicker}
                        </p>
                        <h3 className="text-lg sm:text-xl font-extrabold text-[#101010] dark:text-white truncate">
                          {channel.name}
                        </h3>
                      </div>
                    </div>

                    {channel.subscribers.trim() && (
                      <span className="shrink-0 font-mono-label text-xs font-extrabold text-[#E11D48] dark:text-[#FB7185] border border-[#E11D48]/30 bg-[#E11D48]/5 px-2.5 py-1 rounded-full tabular-nums">
                        {channel.subscribers}
                      </span>
                    )}
                  </button>

                  {isActive && (
                    <div className="mt-4 pt-4 border-t border-black/10 dark:border-white/10">
                      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {channel.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => onExploreChannel(channel.id)}
                        className="mt-4 inline-flex items-center gap-2 font-mono-label text-xs font-extrabold uppercase tracking-wider text-[#C68A00] dark:text-[#FFD426] hover:underline cursor-pointer"
                      >
                        <span>{config.channelsExploreLabel || 'Explore Channel Videos'}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Column: Featured Video Hero + 2x2 Episode Mini-Grid */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Main Featured Video Card */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-[#101010] dark:border-white/80 brutal-shadow-blue bg-zinc-950 aspect-[16/9] group">
              <img
                src={featuredVideo.thumbnail}
                alt={featuredVideo.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/15"
              />

              {/* Top Badges */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                {config.channelsFeaturedBadge.trim() ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 px-3 py-1 font-mono-label text-[11px] font-bold uppercase tracking-wider text-white">
                    <TrendingUp className="h-3 w-3 text-[#FFD426]" aria-hidden="true" />
                    <span>{config.channelsFeaturedBadge}</span>
                  </span>
                ) : (
                  <span />
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E11D48] px-2.5 py-1 font-mono-label text-[11px] font-bold text-white tabular-nums">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  <span>{featuredVideo.duration}</span>
                </span>
              </div>

              {/* Center Play Button */}
              <button
                type="button"
                onClick={() => onSelectVideo(featuredVideo)}
                aria-label={`Play ${featuredVideo.title}`}
                className="absolute inset-0 flex items-center justify-center cursor-pointer"
              >
                <span className="h-16 w-16 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                  <Play className="h-7 w-7 fill-[#101010] ml-1" aria-hidden="true" />
                </span>
              </button>

              {/* Bottom Title & Meta */}
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 pointer-events-none">
                <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug line-clamp-2">
                  {featuredVideo.title}
                </h3>
                <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-zinc-300">
                  {featuredVideo.views.trim() && (
                    <>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Eye className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                        {featuredVideo.views} views
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span className="font-mono-label text-[#FFD426] uppercase tracking-wider">
                    {featuredVideo.channelName}
                  </span>
                </div>
              </div>
            </div>

            {/* 2x2 Episode Selector Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {channelVideos.map((video) => {
                const isSelected = video.id === featuredVideo.id;
                return (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() => setSelectedVideoId(video.id)}
                    className={`flex items-center gap-3 p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white dark:bg-zinc-900 border-2 border-[#0038CC] dark:border-[#3B82F6] shadow-sm'
                        : 'bg-white/80 dark:bg-zinc-900/70 border border-black/10 dark:border-white/10 hover:border-black/25 dark:hover:border-white/25'
                    }`}
                  >
                    <div className="relative h-16 w-28 rounded-lg overflow-hidden shrink-0 bg-zinc-900">
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 font-mono-label text-[10px] font-bold text-white tabular-nums">
                        {video.duration}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-bold text-[#101010] dark:text-white line-clamp-2 leading-snug">
                        {video.title}
                      </p>
                      {video.views.trim() && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>{video.views}</span>
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
