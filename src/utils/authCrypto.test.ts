import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  hashPassword,
  sanitizeImageSrc,
  sanitizeSafeUrl,
  sanitizeSiteConfig,
  signAdminToken,
  verifyAdminToken,
  verifyEnvPasscode,
  verifyPassword,
} from './authCrypto.ts';
import { DEFAULT_CREATOR_CONFIG } from '../config/defaultSiteConfig.ts';

test('hashPassword and verifyPassword authenticate correct passwords and reject wrong ones', () => {
  const { salt, hash } = hashPassword('MyStrongPass#2026');
  assert.equal(verifyPassword('MyStrongPass#2026', salt, hash), true);
  assert.equal(verifyPassword('WrongPass', salt, hash), false);
});

test('verifyEnvPasscode uses constant-time comparison', () => {
  assert.equal(verifyEnvPasscode('secret-pass', 'secret-pass'), true);
  assert.equal(verifyEnvPasscode('secret-pas', 'secret-pass'), false);
  assert.equal(verifyEnvPasscode('', 'secret-pass'), false);
});

test('signAdminToken and verifyAdminToken reject tampered, expired, or revoked-epoch tokens', () => {
  const secret = crypto.randomBytes(32);
  const token = signAdminToken({ role: 'owner', exp: Date.now() + 60_000, v: 'ep-1' }, secret);
  const verified = verifyAdminToken(token, secret, 'ep-1');
  assert.equal(verified?.role, 'owner');

  assert.equal(verifyAdminToken(token, secret, 'ep-2'), null);

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifyAdminToken(tampered, secret), null);

  const expired = signAdminToken({ role: 'owner', exp: Date.now() - 1000, v: 'ep-1' }, secret);
  assert.equal(verifyAdminToken(expired, secret, 'ep-1'), null);
});

test('sanitizeSafeUrl blocks javascript and data URIs', () => {
  assert.equal(sanitizeSafeUrl('javascript:alert(1)', '#'), '#');
  assert.equal(sanitizeSafeUrl('data:text/html,<script>', '#'), '#');
  assert.equal(sanitizeSafeUrl('instagram.com/creator', '#'), 'https://instagram.com/creator');
});

test('sanitizeImageSrc permits local assets, uploads, and https URLs only', () => {
  assert.equal(sanitizeImageSrc('/api/uploads/photo1.jpg', '/fallback.jpg'), '/api/uploads/photo1.jpg');
  assert.equal(sanitizeImageSrc('/uploads/test.jpg', '/fallback.jpg'), '/uploads/test.jpg');
  assert.equal(
    sanitizeImageSrc('/assets/aistudio/IMG-20260809-WA0000_18b72739.jpg', '/fallback.jpg'),
    '/assets/aistudio/IMG-20260809-WA0000_18b72739.jpg'
  );
  assert.equal(sanitizeImageSrc('javascript:alert(1)', '/fallback.jpg'), '/fallback.jpg');
});

test('sanitizeSiteConfig strips unsafe URLs and preserves structure', () => {
  const sanitized = sanitizeSiteConfig(
    {
      firstName: '  Dushyant  ',
      socialPlatforms: [
        {
          id: 'p1',
          platform: 'instagram',
          name: 'IG',
          handle: '@dushyant',
          badge: 'OFFICIAL',
          description: 'Bio',
          followers: '100K+',
          actionLabel: 'FOLLOW',
          url: 'javascript:alert(1)',
        },
      ],
    },
    DEFAULT_CREATOR_CONFIG
  );
  assert.equal(sanitized.firstName, 'Dushyant');
  assert.equal(sanitized.socialPlatforms[0]?.url, 'https://instagram.com');
});

test('sanitizeSiteConfig persists edited channels, storyPrinciples, jobs, and deletions', () => {
  const sanitized = sanitizeSiteConfig(
    {
      channels: [
        {
          id: 'my-ch',
          kicker: 'NEW SHOW',
          name: 'Dushyant Live',
          subscribers: '50K',
          description: 'My custom show.',
          avatar: '/src/assets/images/hero_creator_1_1797262651729.jpg',
          zoneTag: 'LIVE',
          zoneSubtitle: 'TALKS',
          posterImage: '/src/assets/images/thumb_flagship_show_1797262653255.jpg',
          url: 'youtube.com/@dushyant',
        },
      ],
      videos: [],
      jobs: [
        {
          id: 'j-custom',
          department: 'EDITING',
          title: 'Reels Editor',
          experience: '1 year',
          type: 'Remote',
          location: 'India',
          applyLabel: 'Apply',
          applyUrl: 'javascript:alert(1)',
        },
      ],
      storyPrinciples: [
        { number: '01', title: 'Honesty', text: 'Real stories only.' },
      ],
    },
    DEFAULT_CREATOR_CONFIG
  );

  assert.equal(sanitized.channels.length, 1);
  assert.equal(sanitized.channels[0]?.name, 'Dushyant Live');
  assert.equal(sanitized.channels[0]?.url, 'https://youtube.com/@dushyant');
  assert.equal(sanitized.videos.length, 0);
  assert.equal(sanitized.jobs.length, 1);
  assert.equal(sanitized.jobs[0]?.title, 'Reels Editor');
  assert.equal(sanitized.jobs[0]?.applyUrl, '#careers-contact-form');
  assert.equal(sanitized.storyPrinciples.length, 1);
});

test('sanitizeSiteConfig allows clearing and editing yellow badges and CTA buttons', () => {
  const hidden = sanitizeSiteConfig(
    {
      heroKicker: '   ',
      heroCtaText: '',
      navCtaText: '',
      storyKicker: '',
      storyPrinciples: [{ number: '', title: 'Honesty', text: 'Real talk.' }],
    },
    DEFAULT_CREATOR_CONFIG
  );

  assert.equal(hidden.heroKicker, '');
  assert.equal(hidden.heroCtaText, '');
  assert.equal(hidden.navCtaText, '');
  assert.equal(hidden.storyKicker, '');
  assert.equal(hidden.storyPrinciples[0]?.number, '');

  const edited = sanitizeSiteConfig(
    {
      heroKicker: 'CREATOR EDITION',
      heroCtaText: 'WATCH NOW',
      navCtaText: 'Hire Me',
      storyKicker: 'MY STORY',
    },
    DEFAULT_CREATOR_CONFIG
  );

  assert.equal(edited.heroKicker, 'CREATOR EDITION');
  assert.equal(edited.heroCtaText, 'WATCH NOW');
  assert.equal(edited.navCtaText, 'Hire Me');
  assert.equal(edited.storyKicker, 'MY STORY');
});

test('sanitizeSiteConfig persists nav labels, marquee brands, collaborate metrics, footer columns, and Dushyantchauhanx credit', () => {
  assert.ok(DEFAULT_CREATOR_CONFIG.footerCopyrightText.includes('Dushyantchauhanx'));
  assert.ok(DEFAULT_CREATOR_CONFIG.footerTagline.includes('Dushyantchauhanx'));

  const sanitized = sanitizeSiteConfig(
    {
      navLabels: { home: 'Start', videos: '', about: 'Story', careers: 'Team' },
      showBrandMarquee: false,
      partnerBrands: [{ name: 'MySponsor', accent: '#123456', tag: 'Tech' }],
      collaborateMetrics: [{ value: '200M+', label: 'REACH' }],
      culturePillars: [{ title: 'Remote', body: 'Work anywhere.' }],
      footerExploreTitle: 'QUICK LINKS',
      footerExploreLinks: [{ id: 'f1', label: 'Channel', target: 'youtube.com/@test' }],
      footerCopyrightText: '© 2026 Dushyantchauhanx',
      footerTagline: 'Built by Dushyantchauhanx',
      careersOpenBadge: '',
      collaborateBadge: '',
    },
    DEFAULT_CREATOR_CONFIG
  );

  assert.equal(sanitized.navLabels.home, 'Start');
  assert.equal(sanitized.navLabels.videos, '');
  assert.equal(sanitized.showBrandMarquee, false);
  assert.equal(sanitized.partnerBrands.length, 1);
  assert.equal(sanitized.partnerBrands[0]?.name, 'MySponsor');
  assert.equal(sanitized.collaborateMetrics.length, 1);
  assert.equal(sanitized.culturePillars.length, 1);
  assert.equal(sanitized.footerExploreTitle, 'QUICK LINKS');
  assert.equal(sanitized.footerExploreLinks[0]?.target, 'https://youtube.com/@test');
  assert.equal(sanitized.footerCopyrightText, '© 2026 Dushyantchauhanx');
  assert.equal(sanitized.careersOpenBadge, '');
  assert.equal(sanitized.collaborateBadge, '');
});

test('sanitizeSiteConfig preserves unlimited-length StoryEpisode content and cleared subscribers/views/WhatsApp', () => {
  const longStory = Array.from({ length: 5500 }, (_, i) => `word${i + 1}`).join(' ');

  const sanitized = sanitizeSiteConfig(
    {
      showWhatsappBanner: false,
      whatsappChannelUrl: '',
      channels: [],
      stats: {
        subscribersCount: 0,
        videosCount: 0,
        totalViewsCount: 0,
        yearsCreating: 1,
        heroSubscribersText: '',
        heroViewsText: '',
        heroSubscribersLabel: '',
        heroViewsLabel: '',
        subscribersLabel: '',
        videosLabel: '',
        totalViewsLabel: '',
        yearsLabel: '',
      },
      episodes: [
        {
          id: 'ep-1',
          episodeNumber: 1,
          tag: 'EPISODE 01 · ABOUT ME',
          title: 'My Real Life Journey',
          subtitle: 'No word limits at all.',
          content: longStory,
          publishedDate: 'Episode 01',
        },
      ],
    },
    DEFAULT_CREATOR_CONFIG
  );

  assert.equal(sanitized.showWhatsappBanner, false);
  assert.equal(sanitized.whatsappChannelUrl, '');
  assert.equal(sanitized.channels.length, 0);
  assert.equal(sanitized.stats.heroSubscribersText, '');
  assert.equal(sanitized.stats.heroViewsText, '');
  assert.equal(sanitized.episodes.length, 1);
  assert.equal(sanitized.episodes[0]?.content, longStory);
  assert.equal(sanitized.episodes[0]?.content.split(/\s+/).length, 5500);
});

test('sanitizeSiteConfig preserves footerConnectLinks and blocks unsafe schemes', () => {
  const sanitized = sanitizeSiteConfig(
    {
      footerConnectLinks: [
        { id: 'fc-1', label: 'Numberdar Results™', target: 'https://numberdarresults.onrender.com/' },
        { id: 'fc-bad', label: 'Bad', target: 'javascript:alert(1)' },
      ],
    },
    DEFAULT_CREATOR_CONFIG
  );

  assert.equal(sanitized.footerConnectLinks?.length, 2);
  assert.equal(sanitized.footerConnectLinks?.[0]?.label, 'Numberdar Results™');
  assert.equal(sanitized.footerConnectLinks?.[0]?.target, 'https://numberdarresults.onrender.com/');
  assert.equal(sanitized.footerConnectLinks?.[1]?.target, 'https://numberdarresults.onrender.com/');

  const cleared = sanitizeSiteConfig({ footerConnectLinks: [] }, DEFAULT_CREATOR_CONFIG);
  assert.equal(cleared.footerConnectLinks?.length, 0);
});
