import type { PlatformFilter, SocialPlatformItem, VideoItem } from '../types/site';

/**
 * Filter social platform handles by selected category tab.
 */
export function filterSocialPlatforms(
  items: SocialPlatformItem[],
  filter: PlatformFilter
): SocialPlatformItem[] {
  if (filter === 'all') return items;
  if (filter === 'community') {
    return items.filter(
      (item) =>
        item.platform === 'reddit' ||
        item.platform === 'x' ||
        item.platform === 'whatsapp'
    );
  }
  return items.filter((item) => item.platform === filter);
}

/**
 * Count platforms per filter bucket for tab labels.
 */
export function getPlatformCounts(items: SocialPlatformItem[]): Record<PlatformFilter, number> {
  return {
    all: items.length,
    youtube: items.filter((i) => i.platform === 'youtube').length,
    instagram: items.filter((i) => i.platform === 'instagram').length,
    facebook: items.filter((i) => i.platform === 'facebook').length,
    community: items.filter(
      (i) => i.platform === 'reddit' || i.platform === 'x' || i.platform === 'whatsapp'
    ).length,
  };
}

/**
 * Filter videos by channel ID and search query.
 */
export function filterVideos(
  videos: VideoItem[],
  channelId: string,
  searchQuery: string
): VideoItem[] {
  const q = searchQuery.trim().toLowerCase();
  return videos.filter((v) => {
    const matchesChannel = channelId === 'all' || v.channelId === channelId;
    const matchesSearch =
      !q ||
      v.title.toLowerCase().includes(q) ||
      v.channelName.toLowerCase().includes(q);
    return matchesChannel && matchesSearch;
  });
}

/**
 * Format large numbers in Indian numbering system (e.g., 26,69,000 or 1,77,25,82,846).
 */
export function formatIndianNumber(value: number): string {
  const rounded = Math.max(0, Math.round(value));
  return rounded.toLocaleString('en-IN');
}

/**
 * Count words in a text field for form word limits.
 */
export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Validate contact or brand collaboration form input.
 */
export interface InquiryValidationInput {
  name: string;
  email: string;
  message: string;
  brandName?: string;
  requireBrand?: boolean;
  maxWords?: number;
}

export function validateInquiryForm(input: InquiryValidationInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  if (input.requireBrand && !input.brandName?.trim()) {
    errors.brandName = 'Brand name is required.';
  }
  if (!input.name.trim()) {
    errors.name = 'Your name is required.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!input.email.trim() || !emailRegex.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!input.message.trim()) {
    errors.message = 'Please enter a short message.';
  } else if (input.maxWords && countWords(input.message) > input.maxWords) {
    errors.message = `Message exceeds the ${input.maxWords} word limit.`;
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Extract a safe YouTube embed URL if the user provides a YouTube link.
 */
export function extractYoutubeEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    let videoId: string | null = null;
    if (url.hostname.includes('youtube.com')) {
      videoId = url.searchParams.get('v');
      if (!videoId && url.pathname.startsWith('/embed/')) {
        videoId = url.pathname.split('/embed/')[1]?.split('/')[0] ?? null;
      }
      if (!videoId && url.pathname.startsWith('/shorts/')) {
        videoId = url.pathname.split('/shorts/')[1]?.split('/')[0] ?? null;
      }
    } else if (url.hostname === 'youtu.be') {
      videoId = url.pathname.slice(1).split('/')[0] ?? null;
    }
    if (videoId && /^[a-zA-Z0-9_-]{6,15}$/.test(videoId)) {
      return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Normalize an external link so missing https:// still works cleanly.
 */
export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return '#';
  }
  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('mailto:')
  ) {
    return trimmed;
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return '#';
  }
  return `https://${trimmed}`;
}

const VALID_PAGE_ROUTES = new Set<string>([
  'home',
  'videos',
  'about',
  'careers',
  'collaborate',
  'admin',
]);

export function resolveFooterTarget(
  target: string
): { kind: 'route'; route: 'home' | 'videos' | 'about' | 'careers' | 'collaborate' | 'admin' } | { kind: 'external'; href: string } {
  const trimmed = target.trim();
  if (VALID_PAGE_ROUTES.has(trimmed)) {
    return {
      kind: 'route',
      route: trimmed as 'home' | 'videos' | 'about' | 'careers' | 'collaborate' | 'admin',
    };
  }
  return { kind: 'external', href: normalizeExternalUrl(trimmed) };
}

