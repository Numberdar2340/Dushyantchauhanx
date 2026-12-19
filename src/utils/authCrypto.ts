import crypto from 'node:crypto';
import type { CreatorSiteConfig } from '../types/site.ts';

export interface StoredAdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

export interface TokenPayload {
  role: 'owner';
  exp: number;
  v?: string;
}

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(
  password: string,
  salt: string,
  expectedHexHash: string
): boolean {
  if (!password || !salt || !expectedHexHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyEnvPasscode(candidate: string, envPasscode: string): boolean {
  if (!candidate || !envPasscode) return false;
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

export function signAdminToken(payload: TokenPayload, secret: Buffer): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(
  token: string,
  secret: Buffer,
  expectedEpoch?: string
): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(encoded)
      .digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (parsed.role !== 'owner' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    if (expectedEpoch && parsed.v !== expectedEpoch) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function sanitizeSafeUrl(raw: unknown, fallback = '#'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed.startsWith('//') ? fallback : trimmed;
  }
  try {
    const parsed = new URL(
      trimmed.includes('://') || trimmed.startsWith('mailto:')
        ? trimmed
        : `https://${trimmed}`
    );
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeImageSrc(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith('/src/assets/images/') ||
    trimmed.startsWith('/api/uploads/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/assets/aistudio/')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function clampStr(val: unknown, fallback: string, maxLen = 500): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function clampOptionalStr(val: unknown, fallback: string, maxLen = 120): string {
  if (val === undefined || val === null) return fallback;
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function clampHexColor(val: unknown, fallback = '#0038CC'): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(trimmed) ? trimmed : fallback;
}

const ROUTE_TARGETS = new Set(['home', 'videos', 'about', 'careers', 'collaborate', 'admin']);

function sanitizeFooterTarget(raw: unknown, fallback = 'home'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (ROUTE_TARGETS.has(trimmed)) return trimmed;
  return sanitizeSafeUrl(trimmed, fallback);
}

export function sanitizeSiteConfig(
  raw: unknown,
  fallback: CreatorSiteConfig
): CreatorSiteConfig {
  if (!raw || typeof raw !== 'object') return fallback;
  const input = raw as Partial<CreatorSiteConfig>;

  const heroSlides =
    Array.isArray(input.heroSlides) && input.heroSlides.length > 0
      ? input.heroSlides.slice(0, 20).map((s, idx) => ({
          id: clampStr(s?.id, `slide-${idx + 1}`, 64),
          src: sanitizeImageSrc(s?.src, fallback.heroSlides[0]?.src ?? ''),
          caption: clampStr(s?.caption, `Portrait ${idx + 1}`, 120),
        }))
      : fallback.heroSlides;

  const channels = Array.isArray(input.channels)
    ? input.channels.slice(0, 8).map((ch, idx) => ({
          id: clampStr(ch?.id, `channel-${idx + 1}`, 40),
          kicker: clampOptionalStr(ch?.kicker, 'SERIES & SHOWS', 60),
          name: clampStr(ch?.name, `Channel ${idx + 1}`, 60),
          subscribers: clampOptionalStr(ch?.subscribers, '', 24),
          description: clampOptionalStr(ch?.description, 'Channel episodes and stories.', 360),
          avatar: sanitizeImageSrc(ch?.avatar, fallback.avatarUrl),
          zoneTag: clampOptionalStr(ch?.zoneTag, 'SERIES', 30),
          zoneSubtitle: clampOptionalStr(ch?.zoneSubtitle, 'STORIES & EPISODES', 60),
          posterImage: sanitizeImageSrc(
            ch?.posterImage,
            fallback.channels[0]?.posterImage ?? fallback.avatarUrl
          ),
          url: sanitizeSafeUrl(ch?.url, 'https://www.youtube.com/'),
        }))
    : fallback.channels;

  const episodes = Array.isArray(input.episodes)
    ? input.episodes.slice(0, 200).map((ep, idx) => ({
        id: clampStr(ep?.id, `ep-${idx + 1}`, 64),
        episodeNumber:
          typeof ep?.episodeNumber === 'number' && Number.isFinite(ep.episodeNumber)
            ? Math.max(1, Math.round(ep.episodeNumber))
            : idx + 1,
        tag: clampOptionalStr(ep?.tag, `EPISODE ${String(idx + 1).padStart(2, '0')}`, 60),
        title: clampStr(ep?.title, `Episode ${idx + 1}`, 240),
        subtitle: typeof ep?.subtitle === 'string' ? ep.subtitle.trim() : '',
        // Intentionally NO word or character limit on real-life story episode content
        content: typeof ep?.content === 'string' ? ep.content.trim() : '',
        publishedDate: clampOptionalStr(ep?.publishedDate, '', 40),
        coverImage:
          typeof ep?.coverImage === 'string' && ep.coverImage.trim()
            ? sanitizeImageSrc(ep.coverImage, '')
            : undefined,
      }))
    : fallback.episodes;

  const socialPlatforms = Array.isArray(input.socialPlatforms)
    ? input.socialPlatforms.slice(0, 30).map((sp, idx) => ({
        id: clampStr(sp?.id, `sp-${idx + 1}`, 64),
        platform:
          sp?.platform === 'youtube' ||
          sp?.platform === 'instagram' ||
          sp?.platform === 'facebook' ||
          sp?.platform === 'reddit' ||
          sp?.platform === 'x' ||
          sp?.platform === 'whatsapp'
            ? sp.platform
            : 'instagram',
        name: clampStr(sp?.name, 'Official Page', 80),
        handle: clampOptionalStr(sp?.handle, '@handle', 80),
        badge: clampOptionalStr(sp?.badge, 'OFFICIAL', 40),
        description: clampOptionalStr(sp?.description, '', 240),
        followers: clampOptionalStr(sp?.followers, '10K+', 30),
        actionLabel: clampOptionalStr(sp?.actionLabel, 'FOLLOW', 30),
        url: sanitizeSafeUrl(sp?.url, 'https://instagram.com'),
        official: Boolean(sp?.official),
      }))
    : fallback.socialPlatforms;

  const videos = Array.isArray(input.videos)
    ? input.videos.slice(0, 60).map((v, idx) => ({
        id: clampStr(v?.id, `v-${idx + 1}`, 64),
        title: clampStr(v?.title, 'Episode', 180),
        duration: clampOptionalStr(v?.duration, '10:00', 16),
        views: clampOptionalStr(v?.views, '100K', 24),
        channelId: clampStr(v?.channelId, channels[0]?.id ?? 'flagship', 40),
        channelName: clampStr(v?.channelName, channels[0]?.name.toUpperCase() ?? 'MAIN SHOW', 60),
        thumbnail: sanitizeImageSrc(
          v?.thumbnail,
          fallback.videos[0]?.thumbnail ?? fallback.avatarUrl
        ),
        youtubeUrl: sanitizeSafeUrl(v?.youtubeUrl, 'https://www.youtube.com/'),
        featured: Boolean(v?.featured),
        popular: Boolean(v?.popular),
        description:
          typeof v?.description === 'string'
            ? v.description.trim().slice(0, 400)
            : undefined,
      }))
    : fallback.videos;

  const storyPrinciples = Array.isArray(input.storyPrinciples)
    ? input.storyPrinciples.slice(0, 8).map((p, idx) => ({
        number: clampOptionalStr(p?.number, String(idx + 1).padStart(2, '0'), 12),
        title: clampStr(p?.title, `Principle ${idx + 1}`, 80),
        text: clampOptionalStr(p?.text, '', 300),
      }))
    : fallback.storyPrinciples;

  const storyTimeline = Array.isArray(input.storyTimeline)
    ? input.storyTimeline.slice(0, 30).map((st, idx) => ({
        step: idx + 1,
        stage: clampOptionalStr(st?.stage, `Chapter ${idx + 1}`, 40),
        title: clampStr(st?.title, 'Milestone', 140),
        description: typeof st?.description === 'string' ? st.description.trim() : '',
      }))
    : fallback.storyTimeline;

  const storyBelievePoints = Array.isArray(input.storyBelievePoints)
    ? input.storyBelievePoints.slice(0, 6).map((pt, idx) => ({
        title: clampStr(pt?.title, `Belief ${idx + 1}`, 80),
        body: clampOptionalStr(pt?.body, '', 300),
      }))
    : fallback.storyBelievePoints;

  const partnerBrands = Array.isArray(input.partnerBrands)
    ? input.partnerBrands.slice(0, 24).map((b, idx) => ({
        name: clampStr(b?.name, `Brand ${idx + 1}`, 50),
        accent: clampHexColor(b?.accent, '#0052CC'),
        tag: clampOptionalStr(b?.tag, 'Partner', 30),
      }))
    : fallback.partnerBrands;

  const culturePillars = Array.isArray(input.culturePillars)
    ? input.culturePillars.slice(0, 8).map((cp, idx) => ({
        title: clampStr(cp?.title, `Pillar ${idx + 1}`, 60),
        body: clampOptionalStr(cp?.body, '', 300),
      }))
    : fallback.culturePillars;

  const collaborateMetrics = Array.isArray(input.collaborateMetrics)
    ? input.collaborateMetrics.slice(0, 8).map((m, idx) => ({
        value: clampStr(m?.value, '10+', 30),
        label: clampStr(m?.label, `METRIC ${idx + 1}`, 50),
      }))
    : fallback.collaborateMetrics;

  const collaborateValues = Array.isArray(input.collaborateValues)
    ? input.collaborateValues.slice(0, 8).map((bv, idx) => ({
        kicker: clampOptionalStr(bv?.kicker, '', 40),
        title: clampStr(bv?.title, `Value ${idx + 1}`, 60),
        body: clampOptionalStr(bv?.body, '', 300),
      }))
    : fallback.collaborateValues;

  const jobs = Array.isArray(input.jobs)
    ? input.jobs.slice(0, 20).map((j, idx) => ({
        id: clampStr(j?.id, `job-${idx + 1}`, 64),
        department: clampOptionalStr(j?.department, 'TEAM', 50),
        title: clampStr(j?.title, 'Open Position', 100),
        experience: clampOptionalStr(j?.experience, '1+ years', 120),
        type: clampOptionalStr(j?.type, 'Full-Time', 40),
        location: clampOptionalStr(j?.location, 'Remote', 60),
        applyLabel: clampStr(j?.applyLabel, 'Apply Now', 30),
        applyUrl: sanitizeSafeUrl(j?.applyUrl, '#careers-contact-form'),
      }))
    : fallback.jobs;

  const footerExploreLinks = Array.isArray(input.footerExploreLinks)
    ? input.footerExploreLinks.slice(0, 10).map((l, idx) => ({
        id: clampStr(l?.id, `fe-${idx + 1}`, 40),
        label: clampStr(l?.label, 'Link', 40),
        target: sanitizeFooterTarget(l?.target, 'home'),
      }))
    : fallback.footerExploreLinks;

  const footerOpportunityLinks = Array.isArray(input.footerOpportunityLinks)
    ? input.footerOpportunityLinks.slice(0, 10).map((l, idx) => ({
        id: clampStr(l?.id, `fo-${idx + 1}`, 40),
        label: clampStr(l?.label, 'Link', 40),
        target: sanitizeFooterTarget(l?.target, 'collaborate'),
      }))
    : fallback.footerOpportunityLinks;

  const footerConnectLinks = Array.isArray(input.footerConnectLinks)
    ? input.footerConnectLinks.slice(0, 10).map((l, idx) => ({
        id: clampStr(l?.id, `fc-${idx + 1}`, 40),
        label: clampStr(l?.label, 'Website', 60),
        target: sanitizeFooterTarget(l?.target, 'https://numberdarresults.onrender.com/'),
      }))
    : fallback.footerConnectLinks ?? [];

  return {
    ...fallback,
    firstName: clampStr(input.firstName, fallback.firstName, 40),
    lastName: clampOptionalStr(input.lastName, fallback.lastName, 40),
    avatarUrl: sanitizeImageSrc(input.avatarUrl, fallback.avatarUrl),
    heroKicker: clampOptionalStr(input.heroKicker, fallback.heroKicker, 60),
    heroLine1: clampOptionalStr(input.heroLine1, fallback.heroLine1, 80),
    heroLine2: clampOptionalStr(input.heroLine2, fallback.heroLine2, 80),
    heroBio: clampOptionalStr(input.heroBio, fallback.heroBio, 400),
    heroCtaText: clampOptionalStr(input.heroCtaText, fallback.heroCtaText, 40),
    navCtaText: clampOptionalStr(input.navCtaText, fallback.navCtaText, 30),
    navLabels: {
      home: clampOptionalStr(input.navLabels?.home, fallback.navLabels.home, 24),
      videos: clampOptionalStr(input.navLabels?.videos, fallback.navLabels.videos, 24),
      about: clampOptionalStr(input.navLabels?.about, fallback.navLabels.about, 24),
      careers: clampOptionalStr(input.navLabels?.careers, fallback.navLabels.careers, 24),
    },
    email: clampStr(input.email, fallback.email, 120),

    episodesSectionKicker: clampOptionalStr(
      input.episodesSectionKicker,
      fallback.episodesSectionKicker,
      60
    ),
    episodesSectionTitle: clampOptionalStr(
      input.episodesSectionTitle,
      fallback.episodesSectionTitle,
      140
    ),
    episodesSectionSubtitle: clampOptionalStr(
      input.episodesSectionSubtitle,
      fallback.episodesSectionSubtitle,
      400
    ),
    episodes,

    channelsSectionTitle: clampOptionalStr(
      input.channelsSectionTitle,
      fallback.channelsSectionTitle,
      100
    ),
    channelsSectionSubtitle: clampOptionalStr(
      input.channelsSectionSubtitle,
      fallback.channelsSectionSubtitle,
      200
    ),
    channelsExploreLabel: clampStr(
      input.channelsExploreLabel,
      fallback.channelsExploreLabel,
      50
    ),
    channelsFeaturedBadge: clampOptionalStr(
      input.channelsFeaturedBadge,
      fallback.channelsFeaturedBadge,
      40
    ),
    popularVideosTitle: clampOptionalStr(
      input.popularVideosTitle,
      fallback.popularVideosTitle,
      80
    ),
    popularVideosSubtitle: clampOptionalStr(
      input.popularVideosSubtitle,
      fallback.popularVideosSubtitle,
      160
    ),
    allVideosTitle: clampOptionalStr(input.allVideosTitle, fallback.allVideosTitle, 80),
    allVideosSubtitle: clampOptionalStr(
      input.allVideosSubtitle,
      fallback.allVideosSubtitle,
      160
    ),
    videosViewAllLabel: clampOptionalStr(
      input.videosViewAllLabel,
      fallback.videosViewAllLabel,
      30
    ),
    videosLoadMoreLabel: clampStr(
      input.videosLoadMoreLabel,
      fallback.videosLoadMoreLabel,
      30
    ),
    videosZoneKicker: clampOptionalStr(
      input.videosZoneKicker,
      fallback.videosZoneKicker,
      60
    ),
    videosZoneHeading: clampOptionalStr(
      input.videosZoneHeading,
      fallback.videosZoneHeading,
      100
    ),
    videosZoneSubtitle: clampOptionalStr(
      input.videosZoneSubtitle,
      fallback.videosZoneSubtitle,
      160
    ),
    videosLibraryBadge: clampOptionalStr(
      input.videosLibraryBadge,
      fallback.videosLibraryBadge,
      50
    ),
    videosLibraryHeading: clampOptionalStr(
      input.videosLibraryHeading,
      fallback.videosLibraryHeading,
      100
    ),
    videosLibrarySubtitle: clampOptionalStr(
      input.videosLibrarySubtitle,
      fallback.videosLibrarySubtitle,
      180
    ),

    platformsHeadingLine1: clampOptionalStr(
      input.platformsHeadingLine1,
      fallback.platformsHeadingLine1,
      80
    ),
    platformsHeadingLine2: clampOptionalStr(
      input.platformsHeadingLine2,
      fallback.platformsHeadingLine2,
      80
    ),
    platformsSubtitle: clampOptionalStr(
      input.platformsSubtitle,
      fallback.platformsSubtitle,
      300
    ),
    showWhatsappBanner:
      typeof input.showWhatsappBanner === 'boolean'
        ? input.showWhatsappBanner
        : fallback.showWhatsappBanner ?? false,
    whatsappKicker: clampOptionalStr(input.whatsappKicker, fallback.whatsappKicker, 60),
    whatsappBroadcastTitle: clampOptionalStr(
      input.whatsappBroadcastTitle,
      fallback.whatsappBroadcastTitle,
      140
    ),
    whatsappBroadcastDesc: clampOptionalStr(
      input.whatsappBroadcastDesc,
      fallback.whatsappBroadcastDesc,
      300
    ),
    whatsappChannelUrl: clampOptionalStr(input.whatsappChannelUrl, fallback.whatsappChannelUrl, 300)
      ? sanitizeSafeUrl(input.whatsappChannelUrl, '')
      : '',
    whatsappMembersText: clampOptionalStr(
      input.whatsappMembersText,
      fallback.whatsappMembersText,
      30
    ),
    heroSlides,
    stats: {
      subscribersCount:
        typeof input.stats?.subscribersCount === 'number' &&
        Number.isFinite(input.stats.subscribersCount)
          ? Math.max(0, input.stats.subscribersCount)
          : fallback.stats.subscribersCount,
      videosCount:
        typeof input.stats?.videosCount === 'number' &&
        Number.isFinite(input.stats.videosCount)
          ? Math.max(0, input.stats.videosCount)
          : fallback.stats.videosCount,
      totalViewsCount:
        typeof input.stats?.totalViewsCount === 'number' &&
        Number.isFinite(input.stats.totalViewsCount)
          ? Math.max(0, input.stats.totalViewsCount)
          : fallback.stats.totalViewsCount,
      yearsCreating:
        typeof input.stats?.yearsCreating === 'number' &&
        Number.isFinite(input.stats.yearsCreating)
          ? Math.max(1, input.stats.yearsCreating)
          : fallback.stats.yearsCreating,
      heroSubscribersText: clampOptionalStr(
        input.stats?.heroSubscribersText,
        fallback.stats.heroSubscribersText,
        20
      ),
      heroViewsText: clampOptionalStr(
        input.stats?.heroViewsText,
        fallback.stats.heroViewsText,
        20
      ),
      heroSubscribersLabel: clampOptionalStr(
        input.stats?.heroSubscribersLabel,
        fallback.stats.heroSubscribersLabel,
        30
      ),
      heroViewsLabel: clampOptionalStr(
        input.stats?.heroViewsLabel,
        fallback.stats.heroViewsLabel,
        30
      ),
      subscribersLabel: clampOptionalStr(
        input.stats?.subscribersLabel,
        fallback.stats.subscribersLabel,
        30
      ),
      videosLabel: clampOptionalStr(input.stats?.videosLabel, fallback.stats.videosLabel, 30),
      totalViewsLabel: clampOptionalStr(
        input.stats?.totalViewsLabel,
        fallback.stats.totalViewsLabel,
        30
      ),
      yearsLabel: clampOptionalStr(input.stats?.yearsLabel, fallback.stats.yearsLabel, 30),
    },
    showStatsStrip:
      typeof input.showStatsStrip === 'boolean'
        ? input.showStatsStrip
        : fallback.showStatsStrip,
    showBrandMarquee:
      typeof input.showBrandMarquee === 'boolean'
        ? input.showBrandMarquee
        : fallback.showBrandMarquee,
    partnerBrands,
    channels,
    videos,
    socialPlatforms,

    storyKicker: clampOptionalStr(input.storyKicker, fallback.storyKicker, 60),
    storyHeadlinePrefix: clampOptionalStr(
      input.storyHeadlinePrefix,
      fallback.storyHeadlinePrefix,
      80
    ),
    storyHeadlineAccent: clampOptionalStr(
      input.storyHeadlineAccent,
      fallback.storyHeadlineAccent,
      80
    ),
    storyIntro: typeof input.storyIntro === 'string' ? input.storyIntro.trim() : fallback.storyIntro,
    storyQuote: clampOptionalStr(input.storyQuote, fallback.storyQuote, 300),
    storyQuoteSub: clampOptionalStr(input.storyQuoteSub, fallback.storyQuoteSub, 200),
    storyPromiseKicker: clampOptionalStr(
      input.storyPromiseKicker,
      fallback.storyPromiseKicker,
      60
    ),
    storyPromiseHeadline1: clampOptionalStr(
      input.storyPromiseHeadline1,
      fallback.storyPromiseHeadline1,
      80
    ),
    storyPromiseHeadline2: clampOptionalStr(
      input.storyPromiseHeadline2,
      fallback.storyPromiseHeadline2,
      80
    ),
    storyPromiseSub: clampOptionalStr(input.storyPromiseSub, fallback.storyPromiseSub, 300),
    storyPrinciples,
    storyTimelineKicker: clampOptionalStr(
      input.storyTimelineKicker,
      fallback.storyTimelineKicker,
      60
    ),
    storyTimelineTitle1: clampOptionalStr(
      input.storyTimelineTitle1,
      fallback.storyTimelineTitle1,
      80
    ),
    storyTimelineTitle2: clampOptionalStr(
      input.storyTimelineTitle2,
      fallback.storyTimelineTitle2,
      80
    ),
    storyTimeline,
    storyMethodKicker: clampOptionalStr(
      input.storyMethodKicker,
      fallback.storyMethodKicker,
      60
    ),
    storyMethodTitle: clampOptionalStr(input.storyMethodTitle, fallback.storyMethodTitle, 100),
    storyMethodBody: clampOptionalStr(input.storyMethodBody, fallback.storyMethodBody, 400),
    storyBelievePoints,

    careersBadge: clampOptionalStr(input.careersBadge, fallback.careersBadge, 60),
    careersTitle1: clampOptionalStr(input.careersTitle1, fallback.careersTitle1, 80),
    careersTitle2: clampOptionalStr(input.careersTitle2, fallback.careersTitle2, 100),
    careersSubtitle: clampOptionalStr(input.careersSubtitle, fallback.careersSubtitle, 400),
    careersCtaText: clampOptionalStr(input.careersCtaText, fallback.careersCtaText, 40),
    careersOpenBadge: clampOptionalStr(
      input.careersOpenBadge,
      fallback.careersOpenBadge,
      40
    ),
    careersOpenHeading1: clampOptionalStr(
      input.careersOpenHeading1,
      fallback.careersOpenHeading1,
      60
    ),
    careersOpenHeading2: clampOptionalStr(
      input.careersOpenHeading2,
      fallback.careersOpenHeading2,
      60
    ),
    careersCultureHeading: clampOptionalStr(
      input.careersCultureHeading,
      fallback.careersCultureHeading,
      100
    ),
    careersCultureSubtitle: clampOptionalStr(
      input.careersCultureSubtitle,
      fallback.careersCultureSubtitle,
      300
    ),
    culturePillars,
    careersFormBadge: clampOptionalStr(
      input.careersFormBadge,
      fallback.careersFormBadge,
      40
    ),
    careersFormTitle1: clampOptionalStr(
      input.careersFormTitle1,
      fallback.careersFormTitle1,
      60
    ),
    careersFormTitle2: clampOptionalStr(
      input.careersFormTitle2,
      fallback.careersFormTitle2,
      60
    ),
    careersFormSubtitle: clampOptionalStr(
      input.careersFormSubtitle,
      fallback.careersFormSubtitle,
      300
    ),
    jobs,

    collaborateBadge: clampOptionalStr(
      input.collaborateBadge,
      fallback.collaborateBadge,
      60
    ),
    collaborateTitle1: clampOptionalStr(
      input.collaborateTitle1,
      fallback.collaborateTitle1,
      80
    ),
    collaborateTitle2: clampOptionalStr(
      input.collaborateTitle2,
      fallback.collaborateTitle2,
      80
    ),
    collaborateSubtitle: clampOptionalStr(
      input.collaborateSubtitle,
      fallback.collaborateSubtitle,
      400
    ),
    collaborateCtaText: clampOptionalStr(
      input.collaborateCtaText,
      fallback.collaborateCtaText,
      40
    ),
    collaborateMetrics,
    collaborateFormKicker: clampOptionalStr(
      input.collaborateFormKicker,
      fallback.collaborateFormKicker,
      50
    ),
    collaborateFormHeading: clampOptionalStr(
      input.collaborateFormHeading,
      fallback.collaborateFormHeading,
      100
    ),
    collaborateFormSub: clampOptionalStr(
      input.collaborateFormSub,
      fallback.collaborateFormSub,
      240
    ),
    collaborateValuesHeading: clampOptionalStr(
      input.collaborateValuesHeading,
      fallback.collaborateValuesHeading,
      100
    ),
    collaborateValues,

    footerKicker: clampOptionalStr(input.footerKicker, fallback.footerKicker, 50),
    footerHeading: clampOptionalStr(input.footerHeading, fallback.footerHeading, 160),
    footerCollabLabel: clampOptionalStr(
      input.footerCollabLabel,
      fallback.footerCollabLabel,
      50
    ),
    footerJoinLabel: clampOptionalStr(input.footerJoinLabel, fallback.footerJoinLabel, 50),
    footerExploreTitle: clampOptionalStr(
      input.footerExploreTitle,
      fallback.footerExploreTitle,
      40
    ),
    footerExploreLinks,
    footerOpportunitiesTitle: clampOptionalStr(
      input.footerOpportunitiesTitle,
      fallback.footerOpportunitiesTitle,
      40
    ),
    footerOpportunityLinks,
    footerSocialTitle: clampOptionalStr(
      input.footerSocialTitle,
      fallback.footerSocialTitle,
      40
    ),
    footerConnectLinks,
    footerCopyrightText: clampOptionalStr(
      input.footerCopyrightText,
      fallback.footerCopyrightText,
      120
    ),
    footerTagline: clampOptionalStr(input.footerTagline, fallback.footerTagline, 120),
  };
}
