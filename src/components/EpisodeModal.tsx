import { ChevronLeft, ChevronRight, Edit3, X } from 'lucide-react';
import { useEffect } from 'react';
import type { StoryEpisode } from '../types/site';
import { countWords } from '../utils/siteLogic';

interface EpisodeModalProps {
  episode: StoryEpisode | null;
  episodes: StoryEpisode[];
  authorName: string;
  onSelectEpisode: (episode: StoryEpisode) => void;
  onClose: () => void;
  isOwner?: boolean;
  onEditEpisodes?: () => void;
}

export function EpisodeModal({
  episode,
  episodes,
  authorName,
  onSelectEpisode,
  onClose,
  isOwner = false,
  onEditEpisodes,
}: EpisodeModalProps) {
  useEffect(() => {
    if (!episode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [episode, onClose]);

  if (!episode) return null;

  const sorted = [...episodes].sort((a, b) => a.episodeNumber - b.episodeNumber);
  const currentIndex = sorted.findIndex((item) => item.id === episode.id);
  const prevEp = currentIndex > 0 ? sorted[currentIndex - 1] : null;
  const nextEp =
    currentIndex >= 0 && currentIndex < sorted.length - 1
      ? sorted[currentIndex + 1]
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={episode.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col max-h-[90vh] w-full max-w-3xl rounded-3xl border-2 border-[#101010] dark:border-zinc-700 bg-[#FEFAF4] dark:bg-zinc-950 shadow-2xl brutal-shadow-blue overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 shrink-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFD426] border-2 border-[#101010] font-mono-label text-[11px] font-black uppercase tracking-wider text-[#101010]">
              EP {String(episode.episodeNumber).padStart(2, '0')}
            </span>
            {episode.tag.trim() && (
              <span className="font-mono-label text-[11px] font-extrabold uppercase tracking-wider text-[#0038CC] dark:text-[#60A5FA] truncate">
                {episode.tag}
              </span>
            )}
            <span className="font-mono-label text-[11px] text-zinc-500 dark:text-zinc-400">
              · {countWords(episode.content)} words
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOwner && onEditEpisodes && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditEpisodes();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close episode reader"
              className="h-9 w-9 rounded-full border border-black/15 dark:border-white/20 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Full Story Body */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-10 py-7 space-y-6">
          {episode.coverImage && (
            <div className="aspect-video w-full overflow-hidden rounded-2xl border-2 border-[#101010] dark:border-white/20 bg-zinc-900">
              <img
                src={episode.coverImage}
                alt={episode.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>
          )}

          <div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#101010] dark:text-white leading-tight">
              {episode.title}
            </h2>
            {episode.subtitle.trim() && (
              <p className="mt-3 text-base sm:text-lg font-semibold text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {episode.subtitle}
              </p>
            )}
            <p className="mt-2 font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Written by {authorName}
              {episode.publishedDate.trim() ? ` · ${episode.publishedDate}` : ''}
            </p>
          </div>

          <div className="border-t border-black/10 dark:border-white/10 pt-6">
            <div className="text-base sm:text-[17px] text-[#18181B] dark:text-zinc-200 leading-[1.85] whitespace-pre-wrap break-words font-normal">
              {episode.content}
            </div>
          </div>
        </div>

        {/* Bottom Episode Navigation */}
        {(prevEp || nextEp) && (
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-t border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 shrink-0">
            {prevEp ? (
              <button
                type="button"
                onClick={() => onSelectEpisode(prevEp)}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#101010] dark:text-white hover:text-[#0038CC] dark:hover:text-[#FFD426] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>EP {String(prevEp.episodeNumber).padStart(2, '0')}: {prevEp.title}</span>
              </button>
            ) : (
              <span />
            )}

            {nextEp ? (
              <button
                type="button"
                onClick={() => onSelectEpisode(nextEp)}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#101010] dark:text-white hover:text-[#0038CC] dark:hover:text-[#FFD426] cursor-pointer text-right"
              >
                <span>EP {String(nextEp.episodeNumber).padStart(2, '0')}: {nextEp.title}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <span />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
