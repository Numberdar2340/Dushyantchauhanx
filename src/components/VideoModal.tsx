import { ArrowUpRight, Clock, Eye, Play, X } from 'lucide-react';
import { useEffect } from 'react';
import type { VideoItem } from '../types/site';
import { extractYoutubeEmbedUrl, normalizeExternalUrl } from '../utils/siteLogic';

interface VideoModalProps {
  video: VideoItem | null;
  onClose: () => void;
}

export function VideoModal({ video, onClose }: VideoModalProps) {
  useEffect(() => {
    if (!video) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const embedUrl = extractYoutubeEmbedUrl(video.youtubeUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-3xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-hidden brutal-shadow-blue-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-video w-full bg-zinc-950">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={video.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="relative h-full w-full">
              <img
                src={video.thumbnail}
                alt={video.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex flex-col items-center justify-center p-6 text-center">
                <a
                  href={normalizeExternalUrl(video.youtubeUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-extrabold text-sm brutal-shadow-blue hover:scale-105 transition-transform"
                >
                  <Play className="h-4 w-4 fill-[#101010]" aria-hidden="true" />
                  <span>Watch on YouTube</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <p className="mt-3 text-xs text-zinc-300 max-w-md">
                  Add a specific YouTube video link inside Customize Studio to stream directly inside this player.
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close video preview"
            className="absolute top-3 right-3 h-10 w-10 rounded-full bg-black/80 text-white border border-white/25 flex items-center justify-center hover:bg-black cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center gap-3 font-mono-label text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <span className="text-[#0038CC] dark:text-[#FFD426]">{video.channelName}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {video.duration}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {video.views} views
            </span>
          </div>

          <h3 className="mt-2 text-xl font-black text-[#101010] dark:text-white leading-snug">
            {video.title}
          </h3>

          {video.description && (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {video.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
