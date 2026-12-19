export type PageRoute = 'home' | 'videos' | 'about' | 'careers' | 'collaborate' | 'admin';

export type PlatformKind = 'youtube' | 'instagram' | 'facebook' | 'reddit' | 'x' | 'whatsapp';

export type PlatformFilter = 'all' | 'youtube' | 'instagram' | 'facebook' | 'community';

export interface HeroSlide {
  id: string;
  src: string;
  caption: string;
}

export interface VideoItem {
  id: string;
  title: string;
  duration: string;
  views: string;
  channelId: string;
  channelName: string;
  thumbnail: string;
  youtubeUrl: string;
  featured?: boolean;
  popular?: boolean;
  description?: string;
}

export interface ChannelInfo {
  id: string;
  kicker: string;
  name: string;
  subscribers: string;
  description: string;
  avatar: string;
  zoneTag: string;
  zoneSubtitle: string;
  posterImage: string;
  url: string;
}

export interface SocialPlatformItem {
  id: string;
  platform: PlatformKind;
  name: string;
  handle: string;
  badge: string;
  description: string;
  followers: string;
  actionLabel: string;
  url: string;
  official?: boolean;
}

export interface StoryPrinciple {
  number: string;
  title: string;
  text: string;
}

export interface StoryTimelineStep {
  step: number;
  stage: string;
  title: string;
  description: string;
}

export interface JobRole {
  id: string;
  department: string;
  title: string;
  experience: string;
  type: string;
  location: string;
  applyLabel: string;
  applyUrl: string;
}

export interface CreatorStats {
  subscribersCount: number;
  videosCount: number;
  totalViewsCount: number;
  yearsCreating: number;
  heroSubscribersText: string;
  heroViewsText: string;
  heroSubscribersLabel: string;
  heroViewsLabel: string;
  subscribersLabel: string;
  videosLabel: string;
  totalViewsLabel: string;
  yearsLabel: string;
}

export interface PartnerBrand {
  name: string;
  accent: string;
  tag: string;
}

export interface ReachMetric {
  value: string;
  label: string;
}

export interface BrandValueCard {
  kicker: string;
  title: string;
  body: string;
}

export interface CulturePillar {
  title: string;
  body: string;
}

export interface FooterLinkItem {
  id: string;
  label: string;
  target: string; // 'home' | 'videos' | 'about' | 'careers' | 'collaborate' | 'admin' | mailto: / https://
}

export interface NavLabels {
  home: string;
  videos: string;
  about: string;
  careers: string;
}

export interface StoryEpisode {
  id: string;
  episodeNumber: number;
  tag: string;
  title: string;
  subtitle: string;
  content: string;
  publishedDate: string;
  coverImage?: string;
}

export interface CreatorSiteConfig {
  firstName: string;
  lastName: string;
  avatarUrl: string;
  heroKicker: string;
  heroLine1: string;
  heroLine2: string;
  heroBio: string;
  heroCtaText: string;
  navCtaText: string;
  navLabels: NavLabels;
  email: string;

  // Real-Life Story Episodes
  episodesSectionKicker: string;
  episodesSectionTitle: string;
  episodesSectionSubtitle: string;
  episodes: StoryEpisode[];

  // Channels & Videos Copy
  channelsSectionTitle: string;
  channelsSectionSubtitle: string;
  channelsExploreLabel: string;
  channelsFeaturedBadge: string;
  popularVideosTitle: string;
  popularVideosSubtitle: string;
  allVideosTitle: string;
  allVideosSubtitle: string;
  videosViewAllLabel: string;
  videosLoadMoreLabel: string;
  videosZoneKicker: string;
  videosZoneHeading: string;
  videosZoneSubtitle: string;
  videosLibraryBadge: string;
  videosLibraryHeading: string;
  videosLibrarySubtitle: string;

  // Platforms & Optional WhatsApp Copy
  platformsHeadingLine1: string;
  platformsHeadingLine2: string;
  platformsSubtitle: string;
  showWhatsappBanner?: boolean;
  whatsappKicker: string;
  whatsappBroadcastTitle: string;
  whatsappBroadcastDesc: string;
  whatsappChannelUrl: string;
  whatsappMembersText: string;

  heroSlides: HeroSlide[];
  stats: CreatorStats;
  showStatsStrip: boolean;
  showBrandMarquee: boolean;
  partnerBrands: PartnerBrand[];
  channels: ChannelInfo[];
  videos: VideoItem[];
  socialPlatforms: SocialPlatformItem[];

  // Story / About Page
  storyKicker: string;
  storyHeadlinePrefix: string;
  storyHeadlineAccent: string;
  storyIntro: string;
  storyQuote: string;
  storyQuoteSub: string;
  storyPromiseKicker: string;
  storyPromiseHeadline1: string;
  storyPromiseHeadline2: string;
  storyPromiseSub: string;
  storyPrinciples: StoryPrinciple[];
  storyTimelineKicker: string;
  storyTimelineTitle1: string;
  storyTimelineTitle2: string;
  storyTimeline: StoryTimelineStep[];
  storyMethodKicker: string;
  storyMethodTitle: string;
  storyMethodBody: string;
  storyBelievePoints: { title: string; body: string }[];

  // Careers Page
  careersBadge: string;
  careersTitle1: string;
  careersTitle2: string;
  careersSubtitle: string;
  careersCtaText: string;
  careersOpenBadge: string;
  careersOpenHeading1: string;
  careersOpenHeading2: string;
  careersCultureHeading: string;
  careersCultureSubtitle: string;
  culturePillars: CulturePillar[];
  careersFormBadge: string;
  careersFormTitle1: string;
  careersFormTitle2: string;
  careersFormSubtitle: string;
  jobs: JobRole[];

  // Collaborate Page
  collaborateBadge: string;
  collaborateTitle1: string;
  collaborateTitle2: string;
  collaborateSubtitle: string;
  collaborateCtaText: string;
  collaborateMetrics: ReachMetric[];
  collaborateFormKicker: string;
  collaborateFormHeading: string;
  collaborateFormSub: string;
  collaborateValuesHeading: string;
  collaborateValues: BrandValueCard[];

  // Footer
  footerKicker: string;
  footerHeading: string;
  footerCollabLabel: string;
  footerJoinLabel: string;
  footerExploreTitle: string;
  footerExploreLinks: FooterLinkItem[];
  footerOpportunitiesTitle: string;
  footerOpportunityLinks: FooterLinkItem[];
  footerSocialTitle: string;
  footerConnectLinks?: FooterLinkItem[];
  footerCopyrightText: string;
  footerTagline: string;
}

export interface InquirySubmission {
  id: string;
  kind: 'career' | 'brand';
  name: string;
  email: string;
  message: string;
  brandName?: string;
  subject?: string;
  phone?: string;
  company?: string;
  campaignType?: string;
  createdAt: string;
}
