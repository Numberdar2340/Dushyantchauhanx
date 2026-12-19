import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AdminPage } from './components/AdminPage';
import { CareersPage } from './components/CareersPage';
import { ChannelExplorer } from './components/ChannelExplorer';
import { CollaboratePage } from './components/CollaboratePage';
import { CustomizeDrawer, type CustomizeTab } from './components/CustomizeDrawer';
import { EpisodeModal } from './components/EpisodeModal';
import { EpisodesSection } from './components/EpisodesSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PlatformsSection } from './components/PlatformsSection';
import { StatsAndMarquee } from './components/StatsAndMarquee';
import { VideoModal } from './components/VideoModal';
import { VideoSections } from './components/VideoSections';
import { VideosPage } from './components/VideosPage';
import { DEFAULT_CREATOR_CONFIG } from './config/defaultSiteConfig';
import type { CreatorSiteConfig, PageRoute, StoryEpisode, VideoItem } from './types/site';
import {
  fetchPublicSiteConfig,
  loadThemePreference,
  resetSiteConfigRemote,
  saveSiteConfigRemote,
  saveThemePreference,
} from './utils/storage';

const ROUTE_TO_PATH: Record<PageRoute, string> = {
  home: '/',
  videos: '/videos',
  about: '/about',
  careers: '/careers',
  collaborate: '/collaborate',
  admin: '/admin',
};

function routeFromPathname(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/videos') return 'videos';
  if (clean === '/about') return 'about';
  if (clean === '/careers') return 'careers';
  if (clean === '/collaborate') return 'collaborate';
  if (clean === '/admin') return 'admin';
  return 'home';
}

export default function App() {
  const [config, setConfig] = useState<CreatorSiteConfig>(DEFAULT_CREATOR_CONFIG);
  const [activePage, setActivePage] = useState<PageRoute>(() =>
    routeFromPathname(window.location.pathname)
  );
  const [videosInitialChannel, setVideosInitialChannel] = useState<string>('all');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [selectedEpisode, setSelectedEpisode] = useState<StoryEpisode | null>(null);
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [customizeTab, setCustomizeTab] = useState<CustomizeTab>('identity');

  const isOwner = Boolean(ownerToken);

  useEffect(() => {
    let active = true;
    fetchPublicSiteConfig().then((remote) => {
      if (active && remote) {
        setConfig(remote);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setActivePage(routeFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    const pageTitleMap: Record<PageRoute, string> = {
      home: `Home | ${config.firstName} ${config.lastName}`,
      videos: `Videos | ${config.firstName} ${config.lastName}`,
      about: `My Story | ${config.firstName} ${config.lastName}`,
      careers: `Careers | ${config.firstName} ${config.lastName}`,
      collaborate: `Brand Collaborations | ${config.firstName} ${config.lastName}`,
      admin: `Owner Studio | ${config.firstName} ${config.lastName}`,
    };
    document.title = pageTitleMap[activePage];
  }, [activePage, config.firstName, config.lastName]);

  const openCustomize = (tab: CustomizeTab = 'identity') => {
    if (!ownerToken) return;
    setCustomizeTab(tab);
    setCustomizeOpen(true);
  };

  const handleSaveConfig = async (next: CreatorSiteConfig) => {
    if (!ownerToken) {
      throw new Error('Owner authentication required.');
    }
    const saved = await saveSiteConfigRemote(next, ownerToken);
    setConfig(saved);
  };

  const handleResetConfig = async () => {
    if (!ownerToken) {
      throw new Error('Owner authentication required.');
    }
    const fresh = await resetSiteConfigRemote(ownerToken);
    setConfig(fresh);
  };

  const handleNavigate = (page: PageRoute) => {
    if (page === 'videos') {
      setVideosInitialChannel('all');
    }
    const nextPath = ROUTE_TO_PATH[page];
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setActivePage(page);
    window.scrollTo(0, 0);
  };

  const handleExploreChannel = (channelId: string) => {
    setVideosInitialChannel(channelId);
    if (window.location.pathname !== '/videos') {
      window.history.pushState({}, '', '/videos');
    }
    setActivePage('videos');
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    setOwnerToken(null);
    setCustomizeOpen(false);
    handleNavigate('home');
  };

  return (
    <div className="min-h-screen bg-[#FEFAF4] dark:bg-[#101010] text-[#101010] dark:text-white transition-colors duration-200">
      <Navbar
        config={config}
        activePage={activePage}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        isOwner={isOwner}
      />

      <main>
        {activePage === 'home' && (
          <>
            <HeroSection
              config={config}
              onStartWatching={() => {
                if (config.videos.length > 0) {
                  handleNavigate('videos');
                } else {
                  document
                    .getElementById('episodes')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              isOwner={isOwner}
              onOpenCustomizePhotos={isOwner ? () => openCustomize('identity') : undefined}
            />
            <EpisodesSection
              config={config}
              onSelectEpisode={setSelectedEpisode}
              isOwner={isOwner}
              onOpenCustomizeEpisodes={
                isOwner ? () => openCustomize('episodes') : undefined
              }
            />
            <ChannelExplorer
              config={config}
              onSelectVideo={setSelectedVideo}
              onExploreChannel={handleExploreChannel}
            />
            <StatsAndMarquee
              stats={config.stats}
              brands={config.partnerBrands}
              showStats={config.showStatsStrip}
              showMarquee={config.showBrandMarquee}
            />
            <VideoSections
              config={config}
              onSelectVideo={setSelectedVideo}
              onViewAll={() => handleNavigate('videos')}
            />
            <PlatformsSection
              config={config}
              isOwner={isOwner}
              onOpenCustomizeHandles={isOwner ? () => openCustomize('handles') : undefined}
            />
          </>
        )}

        {activePage === 'videos' && (
          <VideosPage
            config={config}
            initialChannelId={videosInitialChannel}
            onSelectVideo={setSelectedVideo}
          />
        )}

        {activePage === 'about' && (
          <AboutPage
            config={config}
            isOwner={isOwner}
            onOpenCustomizeStory={isOwner ? () => openCustomize('story') : undefined}
            onSelectVideo={setSelectedVideo}
            onSelectEpisode={setSelectedEpisode}
          />
        )}

        {activePage === 'careers' && (
          <CareersPage
            config={config}
            isOwner={isOwner}
            onOpenCustomizeCareers={isOwner ? () => openCustomize('careers') : undefined}
          />
        )}

        {activePage === 'collaborate' && (
          <CollaboratePage
            config={config}
            isOwner={isOwner}
            onOpenCustomizeCollaborate={
              isOwner ? () => openCustomize('collaborate') : undefined
            }
          />
        )}

        {activePage === 'admin' && (
          <AdminPage
            config={config}
            authToken={ownerToken}
            onAuthenticated={(token) => setOwnerToken(token)}
            onLogout={handleLogout}
            onOpenCustomize={(tab) => openCustomize(tab)}
            onBackHome={() => handleNavigate('home')}
          />
        )}
      </main>

      <Footer
        config={config}
        onNavigate={handleNavigate}
        isOwner={isOwner}
        onOpenCustomizeFooter={isOwner ? () => openCustomize('layout') : undefined}
      />

      {/* Owner-Only Floating Studio Pill (hidden from public visitors) */}
      {isOwner && (
        <button
          type="button"
          onClick={() => openCustomize('identity')}
          aria-label="Customize profile, photos, story and handles"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] dark:border-white text-xs font-extrabold brutal-shadow-blue hover:-translate-y-0.5 transition-transform cursor-pointer shadow-lg"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Owner Mode · Customize Site</span>
        </button>
      )}

      <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />

      <EpisodeModal
        episode={selectedEpisode}
        episodes={config.episodes ?? []}
        authorName={`${config.firstName} ${config.lastName}`}
        onSelectEpisode={setSelectedEpisode}
        onClose={() => setSelectedEpisode(null)}
        isOwner={isOwner}
        onEditEpisodes={isOwner ? () => openCustomize('episodes') : undefined}
      />

      {ownerToken && (
        <CustomizeDrawer
          open={customizeOpen}
          initialTab={customizeTab}
          config={config}
          authToken={ownerToken}
          onSave={handleSaveConfig}
          onReset={handleResetConfig}
          onClose={() => setCustomizeOpen(false)}
        />
      )}
    </div>
  );
}
