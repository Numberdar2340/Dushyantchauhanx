import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countWords,
  extractYoutubeEmbedUrl,
  filterSocialPlatforms,
  filterVideos,
  formatIndianNumber,
  getPlatformCounts,
  normalizeExternalUrl,
  resolveFooterTarget,
  validateInquiryForm,
} from './siteLogic';
import type { SocialPlatformItem, VideoItem } from '../types/site';

const samplePlatforms: SocialPlatformItem[] = [
  {
    id: 'yt-1',
    platform: 'youtube',
    name: 'Main Channel',
    handle: '@MyMainChannel',
    badge: 'MAIN CHANNEL',
    description: 'Weekly commentary.',
    followers: '1.2M+',
    actionLabel: 'SUBSCRIBE',
    url: 'https://youtube.com/@MyMainChannel',
    official: true,
  },
  {
    id: 'ig-1',
    platform: 'instagram',
    name: 'Reels & Clips',
    handle: '@myhandle',
    badge: 'OFFICIAL PAGE',
    description: 'Daily updates.',
    followers: '500K+',
    actionLabel: 'FOLLOW',
    url: 'https://instagram.com/myhandle',
  },
  {
    id: 'x-1',
    platform: 'x',
    name: 'Updates on X',
    handle: '@myhandle',
    badge: 'OFFICIAL X',
    description: 'Live threads.',
    followers: '110K+',
    actionLabel: 'FOLLOW ON X',
    url: 'https://x.com/myhandle',
  },
  {
    id: 'rd-1',
    platform: 'reddit',
    name: 'r/community',
    handle: 'r/community',
    badge: 'SUBREDDIT',
    description: 'Memes and ideas.',
    followers: '45K+',
    actionLabel: 'JOIN SUBREDDIT',
    url: 'https://reddit.com/r/community',
  },
];

const sampleVideos: VideoItem[] = [
  {
    id: 'v1',
    title: 'Inside My Storeroom Studio Setup',
    duration: '14:20',
    views: '1.1M',
    channelId: 'flagship',
    channelName: 'Main Show',
    thumbnail: '/img1.jpg',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    id: 'v2',
    title: 'Ground Report: Metro Stories',
    duration: '28:15',
    views: '420K',
    channelId: 'docs',
    channelName: 'Documentaries',
    thumbnail: '/img2.jpg',
    youtubeUrl: 'https://youtu.be/abc123XYZ',
  },
];

test('filterSocialPlatforms filters accurately by category', () => {
  assert.equal(filterSocialPlatforms(samplePlatforms, 'all').length, 4);
  assert.equal(filterSocialPlatforms(samplePlatforms, 'youtube').length, 1);
  assert.equal(filterSocialPlatforms(samplePlatforms, 'instagram').length, 1);
  assert.equal(filterSocialPlatforms(samplePlatforms, 'community').length, 2);
});

test('getPlatformCounts returns accurate bucket counts', () => {
  const counts = getPlatformCounts(samplePlatforms);
  assert.deepEqual(counts, {
    all: 4,
    youtube: 1,
    instagram: 1,
    facebook: 0,
    community: 2,
  });
});

test('filterVideos filters by channelId and search query', () => {
  assert.equal(filterVideos(sampleVideos, 'all', '').length, 2);
  assert.equal(filterVideos(sampleVideos, 'docs', '').length, 1);
  assert.equal(filterVideos(sampleVideos, 'all', 'storeroom').length, 1);
  assert.equal(filterVideos(sampleVideos, 'docs', 'storeroom').length, 0);
});

test('formatIndianNumber formats numbers with Indian grouping', () => {
  assert.equal(formatIndianNumber(2669000), '26,69,000');
  assert.equal(formatIndianNumber(1618), '1,618');
});

test('countWords handles empty and multi-whitespace strings', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   hello   world  again '), 3);
});

test('validateInquiryForm catches missing required fields and word limits', () => {
  const invalid = validateInquiryForm({
    name: '',
    email: 'bad-email',
    message: '',
    requireBrand: true,
    brandName: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.brandName);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateInquiryForm({
    name: 'Aarav',
    email: 'aarav@example.com',
    message: 'Looking to collaborate on a campaign.',
    requireBrand: true,
    brandName: 'Acme Labs',
    maxWords: 50,
  });
  assert.equal(valid.valid, true);
});

test('extractYoutubeEmbedUrl parses standard and short YouTube URLs', () => {
  assert.equal(
    extractYoutubeEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1'
  );
  assert.equal(
    extractYoutubeEmbedUrl('https://youtu.be/abc123XYZ'),
    'https://www.youtube-nocookie.com/embed/abc123XYZ?autoplay=1'
  );
  assert.equal(extractYoutubeEmbedUrl('not-a-url'), null);
});

test('normalizeExternalUrl prepends https when missing and blocks unsafe schemes', () => {
  assert.equal(normalizeExternalUrl('instagram.com/user'), 'https://instagram.com/user');
  assert.equal(normalizeExternalUrl('https://x.com/user'), 'https://x.com/user');
  assert.equal(normalizeExternalUrl('mailto:hi@test.com'), 'mailto:hi@test.com');
  assert.equal(normalizeExternalUrl('javascript:alert(1)'), '#');
  assert.equal(normalizeExternalUrl('data:text/html,<script>alert(1)</script>'), '#');
});

test('resolveFooterTarget distinguishes internal page routes from external links', () => {
  assert.deepEqual(resolveFooterTarget('about'), { kind: 'route', route: 'about' });
  assert.deepEqual(resolveFooterTarget('collaborate'), { kind: 'route', route: 'collaborate' });
  assert.deepEqual(resolveFooterTarget('https://youtube.com/@creator'), {
    kind: 'external',
    href: 'https://youtube.com/@creator',
  });
  assert.deepEqual(resolveFooterTarget('javascript:alert(1)'), {
    kind: 'external',
    href: '#',
  });
});

