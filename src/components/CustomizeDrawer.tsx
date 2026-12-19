import {
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Feather,
  ImagePlus,
  LayoutTemplate,
  Megaphone,
  Plus,
  RotateCcw,
  Share2,
  Trash2,
  User,
  Video,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type { CreatorSiteConfig, PlatformKind } from '../types/site';
import { countWords } from '../utils/siteLogic';
import { compressImageFile, uploadOwnerPhoto } from '../utils/storage';

export type CustomizeTab =
  | 'identity'
  | 'episodes'
  | 'story'
  | 'handles'
  | 'videos'
  | 'careers'
  | 'collaborate'
  | 'layout';

interface CustomizeDrawerProps {
  open: boolean;
  initialTab?: CustomizeTab;
  config: CreatorSiteConfig;
  authToken: string;
  onSave: (nextConfig: CreatorSiteConfig) => Promise<void>;
  onReset: () => Promise<void>;
  onClose: () => void;
}

export function CustomizeDrawer({
  open,
  initialTab = 'identity',
  config,
  authToken,
  onSave,
  onReset,
  onClose,
}: CustomizeDrawerProps) {
  const [tab, setTab] = useState<CustomizeTab>(initialTab);
  const [draft, setDraft] = useState<CreatorSiteConfig>(config);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [expandedEpisodeId, setExpandedEpisodeId] = useState<string | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setDraft(config);
      setTab(initialTab);
      setSavedNotice(false);
      setUploadError('');
      setSaveError('');
      const eps = config.episodes ?? [];
      setExpandedEpisodeId(eps[eps.length - 1]?.id ?? null);
    }
    wasOpenRef.current = open;
  }, [open, initialTab, config]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadError('');
    setUploading(true);
    try {
      const nextSlides = [...draft.heroSlides];
      for (const file of Array.from(files).slice(0, 10)) {
        const dataUrl = await compressImageFile(file, 900);
        const uploadedUrl = await uploadOwnerPhoto(dataUrl, authToken);
        nextSlides.push({
          id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          src: uploadedUrl,
          caption: file.name.replace(/\.[^.]+$/, ''),
        });
      }
      const nextDraft: CreatorSiteConfig = {
        ...draft,
        avatarUrl: nextSlides[0]?.src ?? draft.avatarUrl,
        heroSlides: nextSlides,
      };
      setDraft(nextDraft);
      await onSave(nextDraft);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Could not upload image. Please try a JPG or PNG under 3MB.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleReplaceSlidePhoto = async (
    idx: number,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 900);
      const uploadedUrl = await uploadOwnerPhoto(dataUrl, authToken);
      const nextSlides = [...draft.heroSlides];
      const existing = nextSlides[idx];
      if (!existing) return;
      nextSlides[idx] = {
        ...existing,
        src: uploadedUrl,
        caption: existing.caption || file.name.replace(/\.[^.]+$/, ''),
      };
      const nextDraft: CreatorSiteConfig = {
        ...draft,
        avatarUrl: idx === 0 ? uploadedUrl : draft.avatarUrl,
        heroSlides: nextSlides,
      };
      setDraft(nextDraft);
      await onSave(nextDraft);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Could not replace image. Please try a JPG or PNG under 3MB.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 400);
      const uploadedUrl = await uploadOwnerPhoto(dataUrl, authToken);
      setDraft({ ...draft, avatarUrl: uploadedUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not upload avatar image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleEpisodeCoverUpload = async (
    epId: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 1000);
      const uploadedUrl = await uploadOwnerPhoto(dataUrl, authToken);
      setDraft((prev) => ({
        ...prev,
        episodes: (prev.episodes ?? []).map((item) =>
          item.id === epId ? { ...item, coverImage: uploadedUrl } : item
        ),
      }));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Could not upload episode cover photo.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddPhotoUrl = () => {
    const trimmed = newPhotoUrl.trim();
    if (!trimmed) return;
    setDraft({
      ...draft,
      heroSlides: [
        ...draft.heroSlides,
        {
          id: `slide-${Date.now()}`,
          src: trimmed,
          caption: 'Custom Portrait',
        },
      ],
    });
    setNewPhotoUrl('');
  };

  const handleApplySave = async () => {
    setSaveError('');
    setSaving(true);
    try {
      await onSave(draft);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleApplyReset = async () => {
    setSaveError('');
    setSaving(true);
    try {
      await onReset();
      onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not reset site configuration.');
    } finally {
      setSaving(false);
    }
  };

  const tabItems: { id: CustomizeTab; label: string; icon: typeof User }[] = [
    { id: 'episodes', label: 'Episodes (Stories)', icon: Feather },
    { id: 'identity', label: 'Photos & Bio', icon: User },
    { id: 'story', label: 'My Story', icon: BookOpen },
    { id: 'handles', label: 'Social Handles', icon: Share2 },
    { id: 'videos', label: 'Channels & Videos', icon: Video },
    { id: 'careers', label: 'Careers', icon: Briefcase },
    { id: 'collaborate', label: 'Collaborate & Brands', icon: Megaphone },
    { id: 'layout', label: 'Nav & Footer', icon: LayoutTemplate },
  ];

  const episodes = draft.episodes ?? [];
  const navLabels = draft.navLabels ?? {
    home: 'Home',
    videos: 'Videos',
    about: 'About',
    careers: 'Careers',
  };
  const partnerBrands = draft.partnerBrands ?? [];
  const culturePillars = draft.culturePillars ?? [];
  const collaborateMetrics = draft.collaborateMetrics ?? [];
  const collaborateValues = draft.collaborateValues ?? [];
  const footerExploreLinks = draft.footerExploreLinks ?? [];
  const footerOpportunityLinks = draft.footerOpportunityLinks ?? [];
  const footerConnectLinks = draft.footerConnectLinks ?? [];
  const storyBelievePoints = draft.storyBelievePoints ?? [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Customize Creator Website"
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative h-full w-full max-w-2xl bg-[#FEFAF4] dark:bg-zinc-950 border-l-2 border-[#101010] dark:border-zinc-700 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900">
          <div>
            <p className="font-mono-label text-[10px] font-extrabold uppercase tracking-widest text-[#0038CC] dark:text-[#FFD426]">
              CREATOR STUDIO EDITOR
            </p>
            <h2 className="text-lg font-black text-[#101010] dark:text-white">
              Edit, Add &amp; Remove Anything Live
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customize panel"
            className="h-9 w-9 rounded-full border border-black/15 dark:border-white/20 flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 px-6 py-3 border-b border-black/10 dark:border-white/10 bg-white/70 dark:bg-zinc-900/70">
          {tabItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#FFD426] text-[#101010] border-2 border-[#101010] brutal-shadow-blue'
                    : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-black/10 dark:border-white/15'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'identity' && (
            <>
              {/* Hero Auto-Changing Photos Manager */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      Hero Auto-Changing Photos ({draft.heroSlides.length})
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Upload, replace, or remove any photos — they automatically loop non-stop on your homepage with zero extra setup.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFD426] text-[#101010] border-2 border-[#101010] text-xs font-extrabold brutal-shadow-blue cursor-pointer">
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploading ? 'Uploading...' : 'Upload Photos'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploading}
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                {uploadError && (
                  <p className="text-xs font-semibold text-red-600">{uploadError}</p>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {draft.heroSlides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="relative rounded-xl overflow-hidden border border-black/15 dark:border-white/15 bg-zinc-100 dark:bg-zinc-800 group"
                    >
                      <img
                        src={slide.src}
                        alt={slide.caption}
                        referrerPolicy="no-referrer"
                        className="h-36 w-full object-cover object-top"
                      />
                      <div className="p-2 bg-white dark:bg-zinc-900 space-y-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono-label text-[10px] font-bold text-zinc-500">
                            Photo {idx + 1}
                          </span>
                          <div className="flex items-center gap-2">
                            <label className="text-[10px] font-extrabold text-[#0038CC] dark:text-[#FFD426] hover:underline cursor-pointer">
                              Replace
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploading}
                                onChange={(e) => handleReplaceSlidePhoto(idx, e)}
                                className="sr-only"
                              />
                            </label>
                            {draft.heroSlides.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    heroSlides: draft.heroSlides.filter(
                                      (s) => s.id !== slide.id
                                    ),
                                  })
                                }
                                aria-label={`Remove photo ${idx + 1}`}
                                className="text-red-500 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                        <input
                          type="text"
                          value={slide.caption}
                          aria-label={`Photo ${idx + 1} caption`}
                          onChange={(e) => {
                            const next = [...draft.heroSlides];
                            next[idx] = { ...slide, caption: e.target.value };
                            setDraft({ ...draft, heroSlides: next });
                          }}
                          placeholder="Photo caption"
                          className="w-full px-2 py-1 rounded border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 text-[11px] text-[#101010] dark:text-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    placeholder="Or paste an image URL..."
                    className="flex-1 px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    className="px-3.5 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-800 text-xs font-bold text-[#101010] dark:text-white cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              {/* Name, Avatar & Hero Copy */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    Name, Headline, Bio &amp; Hero Badges
                  </h3>
                  <label className="text-xs font-bold text-[#0038CC] dark:text-[#FFD426] hover:underline cursor-pointer">
                    Change Nav Avatar
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={handleAvatarUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={draft.firstName}
                      onChange={(e) => setDraft({ ...draft, firstName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={draft.lastName}
                      onChange={(e) => setDraft({ ...draft, lastName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                </div>

                {/* Yellow Badges & Buttons (Edit or Remove) */}
                <div className="rounded-xl border border-[#101010]/15 dark:border-white/15 bg-[#FFFBEB] dark:bg-zinc-950 p-3.5 space-y-3">
                  <div>
                    <p className="font-mono-label text-[10px] font-black uppercase tracking-wider text-[#B45309] dark:text-[#FFD426]">
                      YELLOW BADGES &amp; BUTTONS (EDIT OR HIDE)
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Edit text or click Hide to remove any yellow pill/button from the live site.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="hero-yellow-badge"
                          className="font-mono-label text-[10px] font-bold uppercase text-zinc-600 dark:text-zinc-300"
                        >
                          Hero Yellow Badge
                        </label>
                        <button
                          type="button"
                          aria-label={
                            draft.heroKicker.trim()
                              ? 'Hide Hero Yellow Badge'
                              : 'Restore Hero Yellow Badge'
                          }
                          onClick={() =>
                            setDraft({
                              ...draft,
                              heroKicker: draft.heroKicker.trim()
                                ? ''
                                : 'INDEPENDENT VOICE',
                            })
                          }
                          className="text-[10px] font-extrabold text-[#0038CC] dark:text-[#FFD426] hover:underline cursor-pointer"
                        >
                          {draft.heroKicker.trim() ? 'Hide' : 'Restore'}
                        </button>
                      </div>
                      <input
                        id="hero-yellow-badge"
                        type="text"
                        value={draft.heroKicker}
                        placeholder="Hidden (leave blank)"
                        onChange={(e) => setDraft({ ...draft, heroKicker: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="hero-yellow-button"
                          className="font-mono-label text-[10px] font-bold uppercase text-zinc-600 dark:text-zinc-300"
                        >
                          Hero Yellow Button
                        </label>
                        <button
                          type="button"
                          aria-label={
                            draft.heroCtaText.trim()
                              ? 'Hide Hero Yellow Button'
                              : 'Restore Hero Yellow Button'
                          }
                          onClick={() =>
                            setDraft({
                              ...draft,
                              heroCtaText: draft.heroCtaText.trim()
                                ? ''
                                : 'START WATCHING',
                            })
                          }
                          className="text-[10px] font-extrabold text-[#0038CC] dark:text-[#FFD426] hover:underline cursor-pointer"
                        >
                          {draft.heroCtaText.trim() ? 'Hide' : 'Restore'}
                        </button>
                      </div>
                      <input
                        id="hero-yellow-button"
                        type="text"
                        value={draft.heroCtaText}
                        placeholder="Hidden (leave blank)"
                        onChange={(e) => setDraft({ ...draft, heroCtaText: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="nav-yellow-button"
                          className="font-mono-label text-[10px] font-bold uppercase text-zinc-600 dark:text-zinc-300"
                        >
                          Top Bar Yellow Button
                        </label>
                        <button
                          type="button"
                          aria-label={
                            (draft.navCtaText ?? 'Contact Us').trim()
                              ? 'Hide Top Bar Yellow Button'
                              : 'Restore Top Bar Yellow Button'
                          }
                          onClick={() =>
                            setDraft({
                              ...draft,
                              navCtaText: (draft.navCtaText ?? 'Contact Us').trim()
                                ? ''
                                : 'Contact Us',
                            })
                          }
                          className="text-[10px] font-extrabold text-[#0038CC] dark:text-[#FFD426] hover:underline cursor-pointer"
                        >
                          {(draft.navCtaText ?? 'Contact Us').trim() ? 'Hide' : 'Restore'}
                        </button>
                      </div>
                      <input
                        id="nav-yellow-button"
                        type="text"
                        value={draft.navCtaText ?? 'Contact Us'}
                        placeholder="Hidden (leave blank)"
                        onChange={(e) => setDraft({ ...draft, navCtaText: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Hero Headline Line 1
                    </label>
                    <input
                      type="text"
                      value={draft.heroLine1}
                      onChange={(e) => setDraft({ ...draft, heroLine1: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Hero Headline Line 2 (Gradient)
                    </label>
                    <input
                      type="text"
                      value={draft.heroLine2}
                      onChange={(e) => setDraft({ ...draft, heroLine2: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                    Hero Intro Bio
                  </label>
                  <textarea
                    rows={3}
                    value={draft.heroBio}
                    onChange={(e) => setDraft({ ...draft, heroBio: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Hero Subscribers Number
                    </label>
                    <input
                      type="text"
                      value={draft.stats.heroSubscribersText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          stats: { ...draft.stats, heroSubscribersText: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Hero Subscribers Label
                    </label>
                    <input
                      type="text"
                      value={draft.stats.heroSubscribersLabel ?? 'Subscribers'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          stats: { ...draft.stats, heroSubscribersLabel: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Hero Views Number
                    </label>
                    <input
                      type="text"
                      value={draft.stats.heroViewsText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          stats: { ...draft.stats, heroViewsText: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Hero Views Label
                    </label>
                    <input
                      type="text"
                      value={draft.stats.heroViewsLabel ?? 'Views'}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          stats: { ...draft.stats, heroViewsLabel: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Impact Numbers Strip */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      Impact Numbers Columns (Stats Strip)
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Edit all 4 stat counters and column titles, or toggle the strip on/off.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#101010] dark:text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showStatsStrip ?? true}
                      onChange={(e) =>
                        setDraft({ ...draft, showStatsStrip: e.target.checked })
                      }
                    />
                    <span>Show Stats Strip</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3 space-y-2">
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500">
                      Column 1 — Subscribers
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={0}
                        aria-label="Counter Subs"
                        value={draft.stats.subscribersCount}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stats: {
                              ...draft.stats,
                              subscribersCount: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                      <input
                        type="text"
                        aria-label="Subscribers Column Title"
                        value={draft.stats.subscribersLabel ?? 'SUBSCRIBERS'}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stats: { ...draft.stats, subscribersLabel: e.target.value },
                          })
                        }
                        placeholder="Label"
                        className="px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3 space-y-2">
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500">
                      Column 2 — Videos
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={0}
                        aria-label="Counter Videos"
                        value={draft.stats.videosCount}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stats: {
                              ...draft.stats,
                              videosCount: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                      <input
                        type="text"
                        aria-label="Videos Column Title"
                        value={draft.stats.videosLabel ?? 'VIDEOS'}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stats: { ...draft.stats, videosLabel: e.target.value },
                          })
                        }
                        placeholder="Label"
                        className="px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3 space-y-2">
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500">
                      Column 3 — Total Views
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={0}
                        aria-label="Counter Views"
                        value={draft.stats.totalViewsCount}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stats: {
                              ...draft.stats,
                              totalViewsCount: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                      <input
                        type="text"
                        aria-label="Total Views Column Title"
                        value={draft.stats.totalViewsLabel ?? 'TOTAL VIEWS'}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stats: { ...draft.stats, totalViewsLabel: e.target.value },
                          })
                        }
                        placeholder="Label"
                        className="px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3 space-y-2">
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500">
                      Column 4 — Years Creating
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={1}
                        aria-label="Years Creating"
                        value={draft.stats.yearsCreating}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stats: {
                              ...draft.stats,
                              yearsCreating: Math.max(1, Number(e.target.value) || 1),
                            },
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                      <input
                        type="text"
                        aria-label="Years Column Title"
                        value={draft.stats.yearsLabel ?? 'YEARS CREATING'}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stats: { ...draft.stats, yearsLabel: e.target.value },
                          })
                        }
                        placeholder="Label"
                        className="px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'episodes' && (
            <div className="space-y-5">
              {/* Episodes Section Header + Quick Self-Service Guide */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      Real-Life Story Episodes ({episodes.length})
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Naya episode khud likh kar publish karne ke liye: 1) &ldquo;+ Write New Episode&rdquo; dabayein → 2) Title &amp; Story likhein → 3) &ldquo;Publish Episode Live&rdquo; dabayein.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextNum =
                        episodes.reduce((m, e) => Math.max(m, e.episodeNumber), 0) + 1;
                      const newId = `ep-${Date.now()}`;
                      setDraft({
                        ...draft,
                        episodes: [
                          ...episodes,
                          {
                            id: newId,
                            episodeNumber: nextNum,
                            tag: `EPISODE ${String(nextNum).padStart(2, '0')}`,
                            title: `Episode ${nextNum} — `,
                            subtitle: '',
                            content: '',
                            publishedDate: `Episode ${String(nextNum).padStart(2, '0')}`,
                          },
                        ],
                      });
                      setExpandedEpisodeId(newId);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFD426] text-[#101010] border-2 border-[#101010] text-xs font-black brutal-shadow-blue hover:-translate-y-0.5 transition-transform cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                    <span>Write New Episode</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <input
                    type="text"
                    value={draft.episodesSectionKicker ?? 'REAL-LIFE EPISODES'}
                    onChange={(e) =>
                      setDraft({ ...draft, episodesSectionKicker: e.target.value })
                    }
                    placeholder="Yellow Kicker Badge (blank = hide)"
                    className="px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.episodesSectionTitle ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, episodesSectionTitle: e.target.value })
                    }
                    placeholder="Section Heading"
                    className="px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                </div>
                <input
                  type="text"
                  value={draft.episodesSectionSubtitle ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, episodesSectionSubtitle: e.target.value })
                  }
                  placeholder="Section subtitle..."
                  className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />
              </div>

              {/* Episode Cards (Newest First in Editor so new episode appears immediately on top) */}
              {[...episodes]
                .map((ep, idx) => ({ ep, idx }))
                .sort((a, b) => b.ep.episodeNumber - a.ep.episodeNumber)
                .map(({ ep, idx }) => {
                  const isExpanded = expandedEpisodeId === ep.id;
                  return (
                    <div
                      key={ep.id}
                      className="rounded-2xl border-2 border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 overflow-hidden"
                    >
                      {/* Collapsible Header Bar */}
                      <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-[#FEFAF4] dark:bg-zinc-950/70">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedEpisodeId(isExpanded ? null : ep.id)
                          }
                          className="flex-1 flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                        >
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FFD426] border border-[#101010] font-mono-label text-[10px] font-black uppercase text-[#101010] shrink-0">
                            EP {String(ep.episodeNumber).padStart(2, '0')}
                          </span>
                          <span className="text-xs sm:text-sm font-black text-[#101010] dark:text-white truncate">
                            {ep.title || 'Untitled Episode'}
                          </span>
                          <span className="font-mono-label text-[10px] font-bold text-zinc-500 dark:text-zinc-400 shrink-0">
                            · {countWords(ep.content)} words
                          </span>
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedEpisodeId(isExpanded ? null : ep.id)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-[11px] font-bold text-[#101010] dark:text-white cursor-pointer"
                          >
                            <span>{isExpanded ? 'Hide' : 'Edit'}</span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                episodes: episodes.filter((item) => item.id !== ep.id),
                              })
                            }
                            aria-label={`Delete episode ${ep.episodeNumber}`}
                            className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="p-5 space-y-3 border-t border-black/10 dark:border-white/10">
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                                Ep #
                              </label>
                              <input
                                type="number"
                                min={1}
                                aria-label={`Episode ${idx + 1} number`}
                                value={ep.episodeNumber}
                                onChange={(e) => {
                                  const next = [...episodes];
                                  next[idx] = {
                                    ...ep,
                                    episodeNumber: Math.max(1, Number(e.target.value) || 1),
                                  };
                                  setDraft({ ...draft, episodes: next });
                                }}
                                className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                              />
                            </div>
                            <div>
                              <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                                Tag / Label
                              </label>
                              <input
                                type="text"
                                aria-label={`Episode ${idx + 1} tag`}
                                value={ep.tag}
                                onChange={(e) => {
                                  const next = [...episodes];
                                  next[idx] = { ...ep, tag: e.target.value };
                                  setDraft({ ...draft, episodes: next });
                                }}
                                placeholder="EPISODE 03 · REAL STORY"
                                className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                              />
                            </div>
                            <div>
                              <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                                Date / Note
                              </label>
                              <input
                                type="text"
                                aria-label={`Episode ${idx + 1} date`}
                                value={ep.publishedDate}
                                onChange={(e) => {
                                  const next = [...episodes];
                                  next[idx] = { ...ep, publishedDate: e.target.value };
                                  setDraft({ ...draft, episodes: next });
                                }}
                                placeholder="e.g. Episode 03"
                                className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                              Episode Title
                            </label>
                            <input
                              type="text"
                              aria-label={`Episode ${idx + 1} title`}
                              value={ep.title}
                              onChange={(e) => {
                                const next = [...episodes];
                                next[idx] = { ...ep, title: e.target.value };
                                setDraft({ ...draft, episodes: next });
                              }}
                              placeholder="Episode title likhein..."
                              className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm font-bold text-[#101010] dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                              Short Intro / Hook (Optional)
                            </label>
                            <input
                              type="text"
                              aria-label={`Episode ${idx + 1} subtitle`}
                              value={ep.subtitle}
                              onChange={(e) => {
                                const next = [...episodes];
                                next[idx] = { ...ep, subtitle: e.target.value };
                                setDraft({ ...draft, episodes: next });
                              }}
                              placeholder="1-2 line summary shown on the episode card"
                              className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                            />
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label className="font-mono-label text-[10px] font-bold uppercase text-zinc-500">
                                Full Story Content (No Word Limit)
                              </label>
                              <span className="font-mono-label text-[10px] font-bold text-[#0038CC] dark:text-[#FFD426]">
                                {countWords(ep.content)} words · Unlimited
                              </span>
                            </div>
                            <textarea
                              rows={12}
                              aria-label={`Episode ${idx + 1} full story content`}
                              value={ep.content}
                              onChange={(e) => {
                                const next = [...episodes];
                                next[idx] = { ...ep, content: e.target.value };
                                setDraft({ ...draft, episodes: next });
                              }}
                              placeholder="Apni poori real-life kahani yahan likhein — jitni chahein lambi likhein, koi word limit nahi hai..."
                              className="w-full px-3.5 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white leading-relaxed"
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="url"
                              aria-label={`Episode ${idx + 1} cover image URL`}
                              value={ep.coverImage ?? ''}
                              onChange={(e) => {
                                const next = [...episodes];
                                next[idx] = { ...ep, coverImage: e.target.value };
                                setDraft({ ...draft, episodes: next });
                              }}
                              placeholder="Optional cover photo URL (or click Upload Photo)"
                              className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                            />
                            <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-800 text-[11px] font-bold text-[#0038CC] dark:text-[#FFD426] cursor-pointer">
                              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploading}
                                onChange={(e) => handleEpisodeCoverUpload(ep.id, e)}
                                className="sr-only"
                              />
                            </label>
                            {ep.coverImage && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...episodes];
                                  next[idx] = { ...ep, coverImage: '' };
                                  setDraft({ ...draft, episodes: next });
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-black/15 text-[11px] font-bold text-red-600 cursor-pointer"
                              >
                                Clear
                              </button>
                            )}
                          </div>

                          <div className="pt-2 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                              Seedha publish karne ke liye button dabayein
                            </span>
                            <button
                              type="button"
                              disabled={saving || uploading}
                              onClick={handleApplySave}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] text-xs font-black uppercase tracking-wider brutal-shadow-blue hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                              <span>{saving ? 'Publishing...' : 'Publish Episode Live'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}

          {tab === 'story' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <h3 className="text-sm font-black text-[#101010] dark:text-white">
                  Meri Kahani — Personal Origin Story
                </h3>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="story-yellow-badge"
                      className="font-mono-label text-[10px] font-bold uppercase text-zinc-500"
                    >
                      Story Top Yellow Badge (Edit or Hide)
                    </label>
                    <button
                      type="button"
                      aria-label={
                        (draft.storyKicker ?? 'THE JOURNEY · MERI KAHANI').trim()
                          ? 'Hide Story Yellow Badge'
                          : 'Restore Story Yellow Badge'
                      }
                      onClick={() =>
                        setDraft({
                          ...draft,
                          storyKicker: (
                            draft.storyKicker ?? 'THE JOURNEY · MERI KAHANI'
                          ).trim()
                            ? ''
                            : 'THE JOURNEY · MERI KAHANI',
                        })
                      }
                      className="text-[10px] font-extrabold text-[#0038CC] dark:text-[#FFD426] hover:underline cursor-pointer"
                    >
                      {(draft.storyKicker ?? 'THE JOURNEY · MERI KAHANI').trim()
                        ? 'Hide'
                        : 'Restore'}
                    </button>
                  </div>
                  <input
                    id="story-yellow-badge"
                    type="text"
                    value={draft.storyKicker ?? 'THE JOURNEY · MERI KAHANI'}
                    placeholder="Hidden (leave blank)"
                    onChange={(e) => setDraft({ ...draft, storyKicker: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Story Heading Prefix
                    </label>
                    <input
                      type="text"
                      value={draft.storyHeadlinePrefix}
                      onChange={(e) =>
                        setDraft({ ...draft, storyHeadlinePrefix: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Story Heading Name (Blue)
                    </label>
                    <input
                      type="text"
                      value={draft.storyHeadlineAccent}
                      onChange={(e) =>
                        setDraft({ ...draft, storyHeadlineAccent: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                    Full Story Intro
                  </label>
                  <textarea
                    rows={4}
                    value={draft.storyIntro}
                    onChange={(e) => setDraft({ ...draft, storyIntro: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Signature Quote
                    </label>
                    <input
                      type="text"
                      value={draft.storyQuote}
                      onChange={(e) => setDraft({ ...draft, storyQuote: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Quote Subtext
                    </label>
                    <input
                      type="text"
                      value={draft.storyQuoteSub}
                      onChange={(e) => setDraft({ ...draft, storyQuoteSub: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Section Headings (Promise, Timeline, Method) */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <h3 className="text-sm font-black text-[#101010] dark:text-white">
                  Story Section Titles &amp; Kickers
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Promise Kicker
                    </label>
                    <input
                      type="text"
                      value={draft.storyPromiseKicker ?? 'EDITORIAL PROMISE'}
                      onChange={(e) =>
                        setDraft({ ...draft, storyPromiseKicker: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Promise Headline 1
                    </label>
                    <input
                      type="text"
                      value={draft.storyPromiseHeadline1}
                      onChange={(e) =>
                        setDraft({ ...draft, storyPromiseHeadline1: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Promise Headline 2
                    </label>
                    <input
                      type="text"
                      value={draft.storyPromiseHeadline2}
                      onChange={(e) =>
                        setDraft({ ...draft, storyPromiseHeadline2: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={draft.storyPromiseSub}
                  onChange={(e) => setDraft({ ...draft, storyPromiseSub: e.target.value })}
                  placeholder="Promise subtitle"
                  className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Timeline Kicker
                    </label>
                    <input
                      type="text"
                      value={draft.storyTimelineKicker ?? 'TIMELINE'}
                      onChange={(e) =>
                        setDraft({ ...draft, storyTimelineKicker: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Timeline Title 1
                    </label>
                    <input
                      type="text"
                      value={draft.storyTimelineTitle1}
                      onChange={(e) =>
                        setDraft({ ...draft, storyTimelineTitle1: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Timeline Title 2 (Blue)
                    </label>
                    <input
                      type="text"
                      value={draft.storyTimelineTitle2}
                      onChange={(e) =>
                        setDraft({ ...draft, storyTimelineTitle2: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Story Principles (Add / Edit / Delete) */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    Core Principles ({draft.storyPrinciples.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        storyPrinciples: [
                          ...draft.storyPrinciples,
                          {
                            number: String(draft.storyPrinciples.length + 1).padStart(2, '0'),
                            title: 'New Principle',
                            text: 'Why this matters to my storytelling.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Principle</span>
                  </button>
                </div>

                {draft.storyPrinciples.map((p, idx) => (
                  <div
                    key={`${p.number}-${idx}`}
                    className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-label text-[11px] font-bold text-[#0038CC] dark:text-[#FFD426]">
                        Card #{idx + 1}
                      </span>
                      {draft.storyPrinciples.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              storyPrinciples: draft.storyPrinciples.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label={`Delete principle ${idx + 1}`}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={p.number}
                        aria-label={`Principle ${idx + 1} yellow tag`}
                        onChange={(e) => {
                          const next = [...draft.storyPrinciples];
                          next[idx] = { ...p, number: e.target.value };
                          setDraft({ ...draft, storyPrinciples: next });
                        }}
                        placeholder="Yellow tag (blank = hide)"
                        className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                      <input
                        type="text"
                        value={p.title}
                        onChange={(e) => {
                          const next = [...draft.storyPrinciples];
                          next[idx] = { ...p, title: e.target.value };
                          setDraft({ ...draft, storyPrinciples: next });
                        }}
                        placeholder="Principle title"
                        className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={p.text}
                      onChange={(e) => {
                        const next = [...draft.storyPrinciples];
                        next[idx] = { ...p, text: e.target.value };
                        setDraft({ ...draft, storyPrinciples: next });
                      }}
                      placeholder="Principle description"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                ))}
              </div>

              {/* Timeline Chapters (Add / Edit / Delete) */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    Story Timeline Chapters ({draft.storyTimeline.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        storyTimeline: [
                          ...draft.storyTimeline,
                          {
                            step: draft.storyTimeline.length + 1,
                            stage: 'New Milestone',
                            title: 'Next Chapter',
                            description: 'Write what happened in this phase of your journey.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Chapter</span>
                  </button>
                </div>

                {draft.storyTimeline.map((step, idx) => (
                  <div
                    key={`${step.step}-${idx}`}
                    className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-label text-[11px] font-bold text-zinc-500">
                        Chapter {idx + 1}
                      </span>
                      {draft.storyTimeline.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              storyTimeline: draft.storyTimeline
                                .filter((_, i) => i !== idx)
                                .map((item, i) => ({ ...item, step: i + 1 })),
                            })
                          }
                          aria-label={`Delete chapter ${idx + 1}`}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={step.stage}
                        aria-label={`Chapter ${idx + 1} stage`}
                        onChange={(e) => {
                          const next = [...draft.storyTimeline];
                          next[idx] = { ...step, stage: e.target.value };
                          setDraft({ ...draft, storyTimeline: next });
                        }}
                        placeholder="Stage (e.g. School)"
                        className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                      <input
                        type="text"
                        value={step.title}
                        aria-label={`Chapter ${idx + 1} title`}
                        onChange={(e) => {
                          const next = [...draft.storyTimeline];
                          next[idx] = { ...step, title: e.target.value };
                          setDraft({ ...draft, storyTimeline: next });
                        }}
                        placeholder="Chapter title"
                        className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={step.description}
                      aria-label={`Chapter ${idx + 1} story`}
                      onChange={(e) => {
                        const next = [...draft.storyTimeline];
                        next[idx] = { ...step, description: e.target.value };
                        setDraft({ ...draft, storyTimeline: next });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                ))}
              </div>

              {/* How We Create / What We Believe Points */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    What We Believe &amp; Method ({storyBelievePoints.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        storyBelievePoints: [
                          ...storyBelievePoints,
                          {
                            title: 'New Belief',
                            body: 'Describe this creative rule.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Point</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draft.storyMethodKicker ?? 'WHAT WE BELIEVE'}
                    onChange={(e) =>
                      setDraft({ ...draft, storyMethodKicker: e.target.value })
                    }
                    placeholder="Method Kicker"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.storyMethodTitle}
                    onChange={(e) =>
                      setDraft({ ...draft, storyMethodTitle: e.target.value })
                    }
                    placeholder="Method Heading"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={draft.storyMethodBody}
                  onChange={(e) =>
                    setDraft({ ...draft, storyMethodBody: e.target.value })
                  }
                  placeholder="Method intro text"
                  className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />

                {storyBelievePoints.map((pt, idx) => (
                  <div
                    key={`believe-${idx}`}
                    className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-label text-[11px] font-bold text-[#0038CC] dark:text-[#FFD426]">
                        Belief #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            storyBelievePoints: storyBelievePoints.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={`Delete belief ${idx + 1}`}
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={pt.title}
                      onChange={(e) => {
                        const next = [...storyBelievePoints];
                        next[idx] = { ...pt, title: e.target.value };
                        setDraft({ ...draft, storyBelievePoints: next });
                      }}
                      placeholder="Belief title"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                    />
                    <textarea
                      rows={2}
                      value={pt.body}
                      onChange={(e) => {
                        const next = [...storyBelievePoints];
                        next[idx] = { ...pt, body: e.target.value };
                        setDraft({ ...draft, storyBelievePoints: next });
                      }}
                      placeholder="Belief description"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'handles' && (
            <div className="space-y-4">
              {/* Section Heading & Subtitle */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <h3 className="text-sm font-black text-[#101010] dark:text-white">
                  Social Section Heading &amp; Subtitle
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draft.platformsHeadingLine1 ?? 'CONNECT ACROSS OUR'}
                    onChange={(e) =>
                      setDraft({ ...draft, platformsHeadingLine1: e.target.value })
                    }
                    placeholder="Heading Line 1"
                    className="px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.platformsHeadingLine2 ?? 'OFFICIAL PLATFORMS'}
                    onChange={(e) =>
                      setDraft({ ...draft, platformsHeadingLine2: e.target.value })
                    }
                    placeholder="Heading Line 2 (Blue)"
                    className="px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={draft.platformsSubtitle ?? ''}
                  onChange={(e) => setDraft({ ...draft, platformsSubtitle: e.target.value })}
                  placeholder="Section subtitle..."
                  className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />
              </div>

              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      Your Social Media Handles ({draft.socialPlatforms.length})
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Add new handles, edit links, badges &amp; CTA text, or remove any card.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        socialPlatforms: [
                          {
                            id: `sp-${Date.now()}`,
                            platform: 'instagram',
                            name: 'My Handle',
                            handle: '@myhandle',
                            badge: 'OFFICIAL',
                            description: 'Follow for daily reels and behind-the-scenes stories.',
                            followers: '100K+',
                            actionLabel: 'FOLLOW',
                            url: 'https://www.instagram.com/',
                            official: true,
                          },
                          ...draft.socialPlatforms,
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Handle</span>
                  </button>
                </div>

                <div className="space-y-3 pt-2">
                  {draft.socialPlatforms.map((sp, idx) => (
                    <div
                      key={sp.id}
                      className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <select
                            value={sp.platform}
                            aria-label={`Platform type ${idx + 1}`}
                            onChange={(e) => {
                              const next = [...draft.socialPlatforms];
                              next[idx] = { ...sp, platform: e.target.value as PlatformKind };
                              setDraft({ ...draft, socialPlatforms: next });
                            }}
                            className="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold uppercase text-[#101010] dark:text-white"
                          >
                            <option value="youtube">YouTube</option>
                            <option value="instagram">Instagram</option>
                            <option value="facebook">Facebook</option>
                            <option value="x">X (Twitter)</option>
                            <option value="reddit">Reddit</option>
                          </select>

                          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(sp.official)}
                              onChange={(e) => {
                                const next = [...draft.socialPlatforms];
                                next[idx] = { ...sp, official: e.target.checked };
                                setDraft({ ...draft, socialPlatforms: next });
                              }}
                            />
                            <span>Official Badge</span>
                          </label>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              socialPlatforms: draft.socialPlatforms.filter(
                                (item) => item.id !== sp.id
                              ),
                            })
                          }
                          aria-label={`Delete handle ${sp.name}`}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={sp.name}
                          onChange={(e) => {
                            const next = [...draft.socialPlatforms];
                            next[idx] = { ...sp, name: e.target.value };
                            setDraft({ ...draft, socialPlatforms: next });
                          }}
                          placeholder="Card Title"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={sp.handle}
                          onChange={(e) => {
                            const next = [...draft.socialPlatforms];
                            next[idx] = { ...sp, handle: e.target.value };
                            setDraft({ ...draft, socialPlatforms: next });
                          }}
                          placeholder="@handle"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={sp.followers}
                          onChange={(e) => {
                            const next = [...draft.socialPlatforms];
                            next[idx] = { ...sp, followers: e.target.value };
                            setDraft({ ...draft, socialPlatforms: next });
                          }}
                          placeholder="Followers (e.g. 500K+)"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={sp.badge}
                          onChange={(e) => {
                            const next = [...draft.socialPlatforms];
                            next[idx] = { ...sp, badge: e.target.value };
                            setDraft({ ...draft, socialPlatforms: next });
                          }}
                          placeholder="Card badge (leave blank to hide)"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={sp.actionLabel}
                          onChange={(e) => {
                            const next = [...draft.socialPlatforms];
                            next[idx] = { ...sp, actionLabel: e.target.value };
                            setDraft({ ...draft, socialPlatforms: next });
                          }}
                          placeholder="Button text (e.g. FOLLOW)"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                      </div>

                      <input
                        type="text"
                        value={sp.description}
                        onChange={(e) => {
                          const next = [...draft.socialPlatforms];
                          next[idx] = { ...sp, description: e.target.value };
                          setDraft({ ...draft, socialPlatforms: next });
                        }}
                        placeholder="Short description..."
                        className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />

                      <input
                        type="url"
                        value={sp.url}
                        onChange={(e) => {
                          const next = [...draft.socialPlatforms];
                          next[idx] = { ...sp, url: e.target.value };
                          setDraft({ ...draft, socialPlatforms: next });
                        }}
                        placeholder="https://..."
                        className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      WhatsApp Channel Banner (Optional)
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Turn off to keep the WhatsApp Channel completely hidden.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#101010] dark:text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(draft.showWhatsappBanner)}
                      onChange={(e) =>
                        setDraft({ ...draft, showWhatsappBanner: e.target.checked })
                      }
                    />
                    <span>Show WhatsApp Banner</span>
                  </label>
                </div>

                {draft.showWhatsappBanner && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={draft.whatsappKicker ?? ''}
                        onChange={(e) =>
                          setDraft({ ...draft, whatsappKicker: e.target.value })
                        }
                        placeholder="Kicker label"
                        className="px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                      />
                      <input
                        type="text"
                        value={draft.whatsappMembersText}
                        onChange={(e) =>
                          setDraft({ ...draft, whatsappMembersText: e.target.value })
                        }
                        placeholder="Members text (optional)"
                        className="px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                      />
                    </div>
                    <input
                      type="text"
                      value={draft.whatsappBroadcastTitle}
                      onChange={(e) =>
                        setDraft({ ...draft, whatsappBroadcastTitle: e.target.value })
                      }
                      placeholder="Broadcast headline"
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                    <textarea
                      rows={2}
                      value={draft.whatsappBroadcastDesc}
                      onChange={(e) =>
                        setDraft({ ...draft, whatsappBroadcastDesc: e.target.value })
                      }
                      placeholder="Broadcast description"
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                    <input
                      type="url"
                      value={draft.whatsappChannelUrl}
                      onChange={(e) =>
                        setDraft({ ...draft, whatsappChannelUrl: e.target.value })
                      }
                      placeholder="https://whatsapp.com/channel/..."
                      className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </>
                )}
              </div>
            </div>
          )}

          {tab === 'videos' && (
            <div className="space-y-5">
              {/* Section Headings & Labels */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <h3 className="text-sm font-black text-[#101010] dark:text-white">
                  Section Titles, Subtitles &amp; Button Labels
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Channels Section Title
                    </label>
                    <input
                      type="text"
                      value={draft.channelsSectionTitle ?? 'CHANNELS - EXPLORE THE NETWORK'}
                      onChange={(e) =>
                        setDraft({ ...draft, channelsSectionTitle: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Channels Section Subtitle
                    </label>
                    <input
                      type="text"
                      value={draft.channelsSectionSubtitle ?? ''}
                      onChange={(e) =>
                        setDraft({ ...draft, channelsSectionSubtitle: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Featured Badge Label
                    </label>
                    <input
                      type="text"
                      value={draft.channelsFeaturedBadge ?? 'Featured Video'}
                      onChange={(e) =>
                        setDraft({ ...draft, channelsFeaturedBadge: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Explore Button Label
                    </label>
                    <input
                      type="text"
                      value={draft.channelsExploreLabel ?? 'Explore Channel Videos'}
                      onChange={(e) =>
                        setDraft({ ...draft, channelsExploreLabel: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="popular-videos-heading-input"
                      className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1"
                    >
                      Popular Videos Heading
                    </label>
                    <input
                      id="popular-videos-heading-input"
                      type="text"
                      value={draft.popularVideosTitle ?? 'Popular Videos'}
                      onChange={(e) =>
                        setDraft({ ...draft, popularVideosTitle: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Popular Videos Subtitle
                    </label>
                    <input
                      type="text"
                      value={draft.popularVideosSubtitle ?? ''}
                      onChange={(e) =>
                        setDraft({ ...draft, popularVideosSubtitle: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      All Videos Heading
                    </label>
                    <input
                      type="text"
                      value={draft.allVideosTitle ?? 'All Videos'}
                      onChange={(e) =>
                        setDraft({ ...draft, allVideosTitle: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      All Videos Subtitle
                    </label>
                    <input
                      type="text"
                      value={draft.allVideosSubtitle ?? ''}
                      onChange={(e) =>
                        setDraft({ ...draft, allVideosSubtitle: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      View All Button Label
                    </label>
                    <input
                      type="text"
                      value={draft.videosViewAllLabel ?? 'View all'}
                      onChange={(e) =>
                        setDraft({ ...draft, videosViewAllLabel: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Load More Button Label
                    </label>
                    <input
                      type="text"
                      value={draft.videosLoadMoreLabel ?? 'Load More'}
                      onChange={(e) =>
                        setDraft({ ...draft, videosLoadMoreLabel: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-black/10 dark:border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={draft.videosZoneKicker ?? 'CHOOSE YOUR VIDEO ZONE'}
                    onChange={(e) =>
                      setDraft({ ...draft, videosZoneKicker: e.target.value })
                    }
                    placeholder="Zone Kicker"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.videosZoneHeading ?? 'What are you in the mood for?'}
                    onChange={(e) =>
                      setDraft({ ...draft, videosZoneHeading: e.target.value })
                    }
                    placeholder="Zone Heading"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.videosZoneSubtitle ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, videosZoneSubtitle: e.target.value })
                    }
                    placeholder="Zone Subtitle"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.videosLibraryBadge ?? 'VIDEO LIBRARY'}
                    onChange={(e) =>
                      setDraft({ ...draft, videosLibraryBadge: e.target.value })
                    }
                    placeholder="Library Badge (blank = hide)"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.videosLibraryHeading ?? 'All Episodes & Stories'}
                    onChange={(e) =>
                      setDraft({ ...draft, videosLibraryHeading: e.target.value })
                    }
                    placeholder="Library Heading"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.videosLibrarySubtitle ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, videosLibrarySubtitle: e.target.value })
                    }
                    placeholder="Library Subtitle"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                </div>
              </div>

              {/* Channels Manager */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      Channels ({draft.channels.length})
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Add, edit, or delete your channel categories &amp; zone cards.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        channels: [
                          ...draft.channels,
                          {
                            id: `ch-${Date.now()}`,
                            kicker: 'NEW SERIES',
                            name: 'My New Channel',
                            subscribers: '100K',
                            description: 'Describe what viewers get on this channel.',
                            avatar: draft.avatarUrl,
                            zoneTag: 'NEW',
                            zoneSubtitle: 'STORIES & TALKS',
                            posterImage: draft.channels[0]?.posterImage ?? draft.avatarUrl,
                            url: 'https://www.youtube.com/',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Channel</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.channels.map((ch, idx) => (
                    <div
                      key={ch.id}
                      className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-label text-[11px] font-bold text-[#0038CC] dark:text-[#FFD426]">
                          Channel #{idx + 1}
                        </span>
                        {draft.channels.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                channels: draft.channels.filter((item) => item.id !== ch.id),
                              })
                            }
                            aria-label={`Delete channel ${ch.name}`}
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={ch.name}
                          onChange={(e) => {
                            const next = [...draft.channels];
                            next[idx] = { ...ch, name: e.target.value };
                            setDraft({ ...draft, channels: next });
                          }}
                          placeholder="Channel Name"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={ch.kicker}
                          onChange={(e) => {
                            const next = [...draft.channels];
                            next[idx] = { ...ch, kicker: e.target.value };
                            setDraft({ ...draft, channels: next });
                          }}
                          placeholder="Category Kicker"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={ch.subscribers}
                          onChange={(e) => {
                            const next = [...draft.channels];
                            next[idx] = { ...ch, subscribers: e.target.value };
                            setDraft({ ...draft, channels: next });
                          }}
                          placeholder="Subs (e.g. 2.0M)"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={ch.zoneTag}
                          onChange={(e) => {
                            const next = [...draft.channels];
                            next[idx] = { ...ch, zoneTag: e.target.value };
                            setDraft({ ...draft, channels: next });
                          }}
                          placeholder="Zone Badge (blank = hide)"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={ch.zoneSubtitle}
                          onChange={(e) => {
                            const next = [...draft.channels];
                            next[idx] = { ...ch, zoneSubtitle: e.target.value };
                            setDraft({ ...draft, channels: next });
                          }}
                          placeholder="Zone Subtitle"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="url"
                          value={ch.url}
                          onChange={(e) => {
                            const next = [...draft.channels];
                            next[idx] = { ...ch, url: e.target.value };
                            setDraft({ ...draft, channels: next });
                          }}
                          placeholder="Channel YouTube URL"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={ch.posterImage}
                          onChange={(e) => {
                            const next = [...draft.channels];
                            next[idx] = { ...ch, posterImage: e.target.value };
                            setDraft({ ...draft, channels: next });
                          }}
                          placeholder="Zone Poster Image URL"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={ch.description}
                        onChange={(e) => {
                          const next = [...draft.channels];
                          next[idx] = { ...ch, description: e.target.value };
                          setDraft({ ...draft, channels: next });
                        }}
                        placeholder="Channel description"
                        className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* All Videos Manager (Add / Edit / Delete any video) */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      All Videos ({draft.videos.length})
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Add new episodes, edit YouTube links, or delete any video.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        videos: [
                          {
                            id: `v-${Date.now()}`,
                            title: 'My Latest Episode / Story',
                            duration: '18:30',
                            views: '250K',
                            channelId: draft.channels[0]?.id ?? 'flagship',
                            channelName:
                              draft.channels[0]?.name.toUpperCase() ?? 'MAIN SHOW',
                            thumbnail:
                              draft.channels[0]?.posterImage ??
                              draft.heroSlides[0]?.src ??
                              '',
                            youtubeUrl: 'https://www.youtube.com/',
                            featured: true,
                            popular: true,
                          },
                          ...draft.videos,
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Video</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.videos.map((v, idx) => (
                    <div
                      key={v.id}
                      className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={v.channelId}
                            aria-label={`Video ${idx + 1} channel`}
                            onChange={(e) => {
                              const nextChannel = draft.channels.find(
                                (c) => c.id === e.target.value
                              );
                              const next = [...draft.videos];
                              next[idx] = {
                                ...v,
                                channelId: e.target.value,
                                channelName:
                                  nextChannel?.name.toUpperCase() ?? v.channelName,
                              };
                              setDraft({ ...draft, videos: next });
                            }}
                            className="px-2.5 py-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                          >
                            {draft.channels.map((ch) => (
                              <option key={ch.id} value={ch.id}>
                                {ch.name}
                              </option>
                            ))}
                          </select>

                          <label className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-600 dark:text-zinc-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(v.popular)}
                              onChange={(e) => {
                                const next = [...draft.videos];
                                next[idx] = { ...v, popular: e.target.checked };
                                setDraft({ ...draft, videos: next });
                              }}
                            />
                            <span>Popular</span>
                          </label>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              videos: draft.videos.filter((item) => item.id !== v.id),
                            })
                          }
                          aria-label={`Delete video ${v.title}`}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={v.title}
                        onChange={(e) => {
                          const next = [...draft.videos];
                          next[idx] = { ...v, title: e.target.value };
                          setDraft({ ...draft, videos: next });
                        }}
                        placeholder="Video title"
                        className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          type="url"
                          value={v.youtubeUrl}
                          onChange={(e) => {
                            const next = [...draft.videos];
                            next[idx] = { ...v, youtubeUrl: e.target.value };
                            setDraft({ ...draft, videos: next });
                          }}
                          placeholder="YouTube URL"
                          className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={v.duration}
                          onChange={(e) => {
                            const next = [...draft.videos];
                            next[idx] = { ...v, duration: e.target.value };
                            setDraft({ ...draft, videos: next });
                          }}
                          placeholder="Duration (14:20)"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={v.views}
                          onChange={(e) => {
                            const next = [...draft.videos];
                            next[idx] = { ...v, views: e.target.value };
                            setDraft({ ...draft, videos: next });
                          }}
                          placeholder="Views (1.2M)"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                      </div>
                      <input
                        type="url"
                        value={v.thumbnail}
                        onChange={(e) => {
                          const next = [...draft.videos];
                          next[idx] = { ...v, thumbnail: e.target.value };
                          setDraft({ ...draft, videos: next });
                        }}
                        placeholder="Thumbnail URL (or keep default)"
                        className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'careers' && (
            <div className="space-y-5">
              {/* Careers Hero & Headers */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <h3 className="text-sm font-black text-[#101010] dark:text-white">
                  Careers Page Copy &amp; Badges
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draft.careersBadge ?? 'WE ARE HIRING'}
                    onChange={(e) => setDraft({ ...draft, careersBadge: e.target.value })}
                    placeholder="Top Badge (blank = hide)"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.careersCtaText ?? 'Explore Open Positions'}
                    onChange={(e) => setDraft({ ...draft, careersCtaText: e.target.value })}
                    placeholder="CTA Button Text (blank = hide)"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.careersTitle1 ?? "We're Hiring!"}
                    onChange={(e) => setDraft({ ...draft, careersTitle1: e.target.value })}
                    placeholder="Hero Line 1"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.careersTitle2 ?? ''}
                    onChange={(e) => setDraft({ ...draft, careersTitle2: e.target.value })}
                    placeholder="Hero Line 2"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={draft.careersSubtitle ?? ''}
                  onChange={(e) => setDraft({ ...draft, careersSubtitle: e.target.value })}
                  placeholder="Careers subtitle..."
                  className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                  <input
                    type="text"
                    value={draft.careersOpenBadge ?? 'HIRING NOW'}
                    onChange={(e) => setDraft({ ...draft, careersOpenBadge: e.target.value })}
                    placeholder="Open Badge (blank = hide)"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.careersOpenHeading1 ?? 'Explore Open'}
                    onChange={(e) =>
                      setDraft({ ...draft, careersOpenHeading1: e.target.value })
                    }
                    placeholder="Open Heading 1"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.careersOpenHeading2 ?? 'Positions'}
                    onChange={(e) =>
                      setDraft({ ...draft, careersOpenHeading2: e.target.value })
                    }
                    placeholder="Open Heading 2 (Blue)"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                </div>
              </div>

              {/* Open Career Positions */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      Open Career Positions ({draft.jobs.length})
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Add new team openings, edit role details, or remove filled roles.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        jobs: [
                          {
                            id: `job-${Date.now()}`,
                            department: 'CREATIVE',
                            title: 'New Team Role',
                            experience: '1–2 years experience',
                            type: 'Full-Time',
                            location: 'Remote',
                            applyLabel: 'Apply Now',
                            applyUrl: '#careers-contact-form',
                          },
                          ...draft.jobs,
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Job Role</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.jobs.map((job, idx) => (
                    <div
                      key={job.id}
                      className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-label text-[11px] font-bold text-[#0038CC] dark:text-[#FFD426]">
                          Role #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              jobs: draft.jobs.filter((item) => item.id !== job.id),
                            })
                          }
                          aria-label={`Delete role ${job.title}`}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={job.title}
                          onChange={(e) => {
                            const next = [...draft.jobs];
                            next[idx] = { ...job, title: e.target.value };
                            setDraft({ ...draft, jobs: next });
                          }}
                          placeholder="Job Title"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={job.department}
                          onChange={(e) => {
                            const next = [...draft.jobs];
                            next[idx] = { ...job, department: e.target.value };
                            setDraft({ ...draft, jobs: next });
                          }}
                          placeholder="Department"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          value={job.experience}
                          onChange={(e) => {
                            const next = [...draft.jobs];
                            next[idx] = { ...job, experience: e.target.value };
                            setDraft({ ...draft, jobs: next });
                          }}
                          placeholder="Experience"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={job.type}
                          onChange={(e) => {
                            const next = [...draft.jobs];
                            next[idx] = { ...job, type: e.target.value };
                            setDraft({ ...draft, jobs: next });
                          }}
                          placeholder="Full-Time"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={job.location}
                          onChange={(e) => {
                            const next = [...draft.jobs];
                            next[idx] = { ...job, location: e.target.value };
                            setDraft({ ...draft, jobs: next });
                          }}
                          placeholder="Location"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                        />
                        <input
                          type="text"
                          value={job.applyLabel}
                          onChange={(e) => {
                            const next = [...draft.jobs];
                            next[idx] = { ...job, applyLabel: e.target.value };
                            setDraft({ ...draft, jobs: next });
                          }}
                          placeholder="Apply Label"
                          className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Culture Pillars */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    Work Culture Cards ({culturePillars.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        culturePillars: [
                          ...culturePillars,
                          {
                            title: 'New Perk',
                            body: 'Describe why creators love working on this team.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Culture Card</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draft.careersCultureHeading ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, careersCultureHeading: e.target.value })
                    }
                    placeholder="Culture Section Heading"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.careersCultureSubtitle ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, careersCultureSubtitle: e.target.value })
                    }
                    placeholder="Culture Subtitle"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                </div>

                {culturePillars.map((pillar, idx) => (
                  <div
                    key={`pillar-${idx}`}
                    className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-label text-[11px] font-bold text-[#0038CC] dark:text-[#FFD426]">
                        Pillar #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            culturePillars: culturePillars.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={`Delete culture card ${idx + 1}`}
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={pillar.title}
                      onChange={(e) => {
                        const next = [...culturePillars];
                        next[idx] = { ...pillar, title: e.target.value };
                        setDraft({ ...draft, culturePillars: next });
                      }}
                      placeholder="Card Title"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                    />
                    <textarea
                      rows={2}
                      value={pillar.body}
                      onChange={(e) => {
                        const next = [...culturePillars];
                        next[idx] = { ...pillar, body: e.target.value };
                        setDraft({ ...draft, culturePillars: next });
                      }}
                      placeholder="Card Body"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                ))}
              </div>

              {/* Careers Form Headers */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <h3 className="text-sm font-black text-[#101010] dark:text-white">
                  Careers Application Form Headers
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={draft.careersFormBadge ?? 'GET IN TOUCH'}
                    onChange={(e) =>
                      setDraft({ ...draft, careersFormBadge: e.target.value })
                    }
                    placeholder="Form Badge (blank = hide)"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.careersFormTitle1 ?? "Let's"}
                    onChange={(e) =>
                      setDraft({ ...draft, careersFormTitle1: e.target.value })
                    }
                    placeholder="Form Heading 1"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.careersFormTitle2 ?? 'talk.'}
                    onChange={(e) =>
                      setDraft({ ...draft, careersFormTitle2: e.target.value })
                    }
                    placeholder="Form Heading 2 (Blue)"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                </div>
                <input
                  type="text"
                  value={draft.careersFormSubtitle ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, careersFormSubtitle: e.target.value })
                  }
                  placeholder="Form subtitle"
                  className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />
              </div>
            </div>
          )}

          {tab === 'collaborate' && (
            <div className="space-y-5">
              {/* Collaborate Hero Copy */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <h3 className="text-sm font-black text-[#101010] dark:text-white">
                  Brand Collaborations Hero Copy
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="collab-badge-input"
                        className="font-mono-label text-[10px] font-bold uppercase text-zinc-500"
                      >
                        Top Yellow Badge
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            collaborateBadge: (draft.collaborateBadge ?? '').trim()
                              ? ''
                              : 'BRAND COLLABORATIONS',
                          })
                        }
                        className="text-[10px] font-extrabold text-[#0038CC] dark:text-[#FFD426] hover:underline cursor-pointer"
                      >
                        {(draft.collaborateBadge ?? '').trim() ? 'Hide' : 'Restore'}
                      </button>
                    </div>
                    <input
                      id="collab-badge-input"
                      type="text"
                      value={draft.collaborateBadge ?? 'BRAND COLLABORATIONS'}
                      onChange={(e) =>
                        setDraft({ ...draft, collaborateBadge: e.target.value })
                      }
                      placeholder="Hidden (leave blank)"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Hero CTA Button Text
                    </label>
                    <input
                      type="text"
                      value={draft.collaborateCtaText ?? 'START AN INQUIRY'}
                      onChange={(e) =>
                        setDraft({ ...draft, collaborateCtaText: e.target.value })
                      }
                      placeholder="Hidden (leave blank)"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={draft.collaborateTitle1 ?? 'Reach the'}
                    onChange={(e) =>
                      setDraft({ ...draft, collaborateTitle1: e.target.value })
                    }
                    placeholder="Headline Line 1"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.collaborateTitle2 ?? 'right people.'}
                    onChange={(e) =>
                      setDraft({ ...draft, collaborateTitle2: e.target.value })
                    }
                    placeholder="Headline Line 2 (Blue)"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={draft.collaborateSubtitle ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, collaborateSubtitle: e.target.value })
                  }
                  placeholder="Collaborate subtitle..."
                  className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />
              </div>

              {/* Reach Metrics Strip */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    Reach Metric Columns ({collaborateMetrics.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        collaborateMetrics: [
                          ...collaborateMetrics,
                          { value: '10M+', label: 'AVG CAMPAIGN VIEWS' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Metric</span>
                  </button>
                </div>

                {collaborateMetrics.map((metric, idx) => (
                  <div
                    key={`metric-${idx}`}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3"
                  >
                    <input
                      type="text"
                      aria-label={`Metric ${idx + 1} value`}
                      value={metric.value}
                      onChange={(e) => {
                        const next = [...collaborateMetrics];
                        next[idx] = { ...metric, value: e.target.value };
                        setDraft({ ...draft, collaborateMetrics: next });
                      }}
                      placeholder="Value (e.g. 100M+)"
                      className="w-32 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                    />
                    <input
                      type="text"
                      aria-label={`Metric ${idx + 1} label`}
                      value={metric.label}
                      onChange={(e) => {
                        const next = [...collaborateMetrics];
                        next[idx] = { ...metric, label: e.target.value };
                        setDraft({ ...draft, collaborateMetrics: next });
                      }}
                      placeholder="Column Label"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          collaborateMetrics: collaborateMetrics.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label={`Delete metric ${idx + 1}`}
                      className="text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Brand Inquiry Form Copy & Value Cards */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    Form Copy &amp; Brand Value Cards ({collaborateValues.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        collaborateValues: [
                          ...collaborateValues,
                          {
                            kicker: '',
                            title: 'New Brand Benefit',
                            body: 'Explain what partners get.',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Card</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draft.collaborateFormKicker ?? 'INQUIRY FORM'}
                    onChange={(e) =>
                      setDraft({ ...draft, collaborateFormKicker: e.target.value })
                    }
                    placeholder="Form Kicker"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.collaborateFormHeading ?? 'TELL US ABOUT YOUR BRAND'}
                    onChange={(e) =>
                      setDraft({ ...draft, collaborateFormHeading: e.target.value })
                    }
                    placeholder="Form Heading"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={draft.collaborateFormSub ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, collaborateFormSub: e.target.value })
                    }
                    placeholder="Form Subtitle"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                  />
                  <input
                    type="text"
                    value={draft.collaborateValuesHeading ?? ''}
                    onChange={(e) =>
                      setDraft({ ...draft, collaborateValuesHeading: e.target.value })
                    }
                    placeholder="Values Column Heading"
                    className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                </div>

                {collaborateValues.map((card, idx) => (
                  <div
                    key={`bval-${idx}`}
                    className="rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-label text-[11px] font-bold text-[#0038CC] dark:text-[#FFD426]">
                        Value Card #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            collaborateValues: collaborateValues.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={`Delete value card ${idx + 1}`}
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={card.kicker}
                        onChange={(e) => {
                          const next = [...collaborateValues];
                          next[idx] = { ...card, kicker: e.target.value };
                          setDraft({ ...draft, collaborateValues: next });
                        }}
                        placeholder="Yellow Kicker (blank = none)"
                        className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                      />
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => {
                          const next = [...collaborateValues];
                          next[idx] = { ...card, title: e.target.value };
                          setDraft({ ...draft, collaborateValues: next });
                        }}
                        placeholder="Card Title"
                        className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={card.body}
                      onChange={(e) => {
                        const next = [...collaborateValues];
                        next[idx] = { ...card, body: e.target.value };
                        setDraft({ ...draft, collaborateValues: next });
                      }}
                      placeholder="Card Description"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                ))}
              </div>

              {/* Partner Brands Marquee Strip */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      Partner Brands Marquee ({partnerBrands.length})
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Add, rename, recolor, or remove brands scrolling across Home &amp; About.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#101010] dark:text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.showBrandMarquee ?? true}
                        onChange={(e) =>
                          setDraft({ ...draft, showBrandMarquee: e.target.checked })
                        }
                      />
                      <span>Show Marquee</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          partnerBrands: [
                            ...partnerBrands,
                            { name: 'NewBrand', accent: '#0038CC', tag: 'Partner' },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Brand</span>
                    </button>
                  </div>
                </div>

                {partnerBrands.map((brand, idx) => (
                  <div
                    key={`brand-${idx}`}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-3"
                  >
                    <input
                      type="color"
                      aria-label={`Brand ${idx + 1} color`}
                      value={brand.accent}
                      onChange={(e) => {
                        const next = [...partnerBrands];
                        next[idx] = { ...brand, accent: e.target.value };
                        setDraft({ ...draft, partnerBrands: next });
                      }}
                      className="h-8 w-10 rounded border border-black/15 cursor-pointer"
                    />
                    <input
                      type="text"
                      aria-label={`Brand ${idx + 1} name`}
                      value={brand.name}
                      onChange={(e) => {
                        const next = [...partnerBrands];
                        next[idx] = { ...brand, name: e.target.value };
                        setDraft({ ...draft, partnerBrands: next });
                      }}
                      placeholder="Brand Name"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs font-bold text-[#101010] dark:text-white"
                    />
                    <input
                      type="text"
                      aria-label={`Brand ${idx + 1} category`}
                      value={brand.tag}
                      onChange={(e) => {
                        const next = [...partnerBrands];
                        next[idx] = { ...brand, tag: e.target.value };
                        setDraft({ ...draft, partnerBrands: next });
                      }}
                      placeholder="Tag"
                      className="w-28 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-zinc-900 text-xs text-[#101010] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          partnerBrands: partnerBrands.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label={`Delete brand ${brand.name}`}
                      className="text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'layout' && (
            <div className="space-y-5">
              {/* Top Navigation Menu Labels */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div>
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    Top Navbar Menu Labels
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Rename any top navigation tab, or leave blank to hide that menu item.
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Home Label
                    </label>
                    <input
                      type="text"
                      value={navLabels.home}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          navLabels: { ...navLabels, home: e.target.value },
                        })
                      }
                      placeholder="Hidden"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Videos Label
                    </label>
                    <input
                      type="text"
                      value={navLabels.videos}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          navLabels: { ...navLabels, videos: e.target.value },
                        })
                      }
                      placeholder="Hidden"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      About Label
                    </label>
                    <input
                      type="text"
                      value={navLabels.about}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          navLabels: { ...navLabels, about: e.target.value },
                        })
                      }
                      placeholder="Hidden"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Careers Label
                    </label>
                    <input
                      type="text"
                      value={navLabels.careers}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          navLabels: { ...navLabels, careers: e.target.value },
                        })
                      }
                      placeholder="Hidden"
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Footer Let's Talk & Copyright */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <h3 className="text-sm font-black text-[#101010] dark:text-white">
                  Footer Callout, Copyright Holder &amp; Tagline
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Left Kicker
                    </label>
                    <input
                      type="text"
                      value={draft.footerKicker ?? "LET'S TALK"}
                      onChange={(e) =>
                        setDraft({ ...draft, footerKicker: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Left Headline
                    </label>
                    <input
                      type="text"
                      value={draft.footerHeading ?? ''}
                      onChange={(e) =>
                        setDraft({ ...draft, footerHeading: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Collab Row Label
                    </label>
                    <input
                      type="text"
                      value={draft.footerCollabLabel ?? 'Brand collaborations'}
                      onChange={(e) =>
                        setDraft({ ...draft, footerCollabLabel: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Join Row Label
                    </label>
                    <input
                      type="text"
                      value={draft.footerJoinLabel ?? 'Join the team'}
                      onChange={(e) =>
                        setDraft({ ...draft, footerJoinLabel: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-black/10 dark:border-white/10">
                  <div>
                    <label
                      htmlFor="footer-copyright-input"
                      className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1"
                    >
                      Copyright Notice
                    </label>
                    <input
                      id="footer-copyright-input"
                      type="text"
                      value={
                        draft.footerCopyrightText ??
                        '© 2026 Dushyantchauhanx · All rights reserved'
                      }
                      onChange={(e) =>
                        setDraft({ ...draft, footerCopyrightText: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="footer-tagline-input"
                      className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1"
                    >
                      Bottom Right Tagline
                    </label>
                    <input
                      id="footer-tagline-input"
                      type="text"
                      value={
                        draft.footerTagline ??
                        'Crafted with ❤️ by Dushyantchauhanx, one story at a time'
                      }
                      onChange={(e) =>
                        setDraft({ ...draft, footerTagline: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Footer Column 1 */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    Footer Column 1 ({footerExploreLinks.length} links)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        footerExploreLinks: [
                          ...footerExploreLinks,
                          { id: `fe-${Date.now()}`, label: 'New Link', target: 'home' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Link</span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="footer-col-1-title"
                    className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1"
                  >
                    Column 1 Heading
                  </label>
                  <input
                    id="footer-col-1-title"
                    type="text"
                    value={draft.footerExploreTitle ?? 'EXPLORE'}
                    onChange={(e) =>
                      setDraft({ ...draft, footerExploreTitle: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                  />
                </div>

                {footerExploreLinks.map((lnk, idx) => (
                  <div key={lnk.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Explore link ${idx + 1} label`}
                      value={lnk.label}
                      onChange={(e) => {
                        const next = [...footerExploreLinks];
                        next[idx] = { ...lnk, label: e.target.value };
                        setDraft({ ...draft, footerExploreLinks: next });
                      }}
                      placeholder="Label"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                    <input
                      type="text"
                      aria-label={`Explore link ${idx + 1} target`}
                      value={lnk.target}
                      onChange={(e) => {
                        const next = [...footerExploreLinks];
                        next[idx] = { ...lnk, target: e.target.value };
                        setDraft({ ...draft, footerExploreLinks: next });
                      }}
                      placeholder="home / videos / https://..."
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          footerExploreLinks: footerExploreLinks.filter(
                            (item) => item.id !== lnk.id
                          ),
                        })
                      }
                      aria-label={`Delete explore link ${lnk.label}`}
                      className="text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Footer Column 2 & Column 3 Heading */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#101010] dark:text-white">
                    Footer Column 2 &amp; Column 3 ({footerOpportunityLinks.length} links)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        footerOpportunityLinks: [
                          ...footerOpportunityLinks,
                          { id: `fo-${Date.now()}`, label: 'New Link', target: 'collaborate' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Link</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="footer-col-2-title"
                      className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1"
                    >
                      Column 2 Heading
                    </label>
                    <input
                      id="footer-col-2-title"
                      type="text"
                      value={draft.footerOpportunitiesTitle ?? 'OPPORTUNITIES'}
                      onChange={(e) =>
                        setDraft({ ...draft, footerOpportunitiesTitle: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="footer-col-3-title"
                      className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1"
                    >
                      Column 3 Heading
                    </label>
                    <input
                      id="footer-col-3-title"
                      type="text"
                      value={draft.footerSocialTitle ?? 'SOCIAL HANDLES'}
                      onChange={(e) =>
                        setDraft({ ...draft, footerSocialTitle: e.target.value })
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                  </div>
                </div>

                {footerOpportunityLinks.map((lnk, idx) => (
                  <div key={lnk.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Opportunity link ${idx + 1} label`}
                      value={lnk.label}
                      onChange={(e) => {
                        const next = [...footerOpportunityLinks];
                        next[idx] = { ...lnk, label: e.target.value };
                        setDraft({ ...draft, footerOpportunityLinks: next });
                      }}
                      placeholder="Label"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                    <input
                      type="text"
                      aria-label={`Opportunity link ${idx + 1} target`}
                      value={lnk.target}
                      onChange={(e) => {
                        const next = [...footerOpportunityLinks];
                        next[idx] = { ...lnk, target: e.target.value };
                        setDraft({ ...draft, footerOpportunityLinks: next });
                      }}
                      placeholder="careers / collaborate / mailto:..."
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          footerOpportunityLinks: footerOpportunityLinks.filter(
                            (item) => item.id !== lnk.id
                          ),
                        })
                      }
                      aria-label={`Delete opportunity link ${lnk.label}`}
                      className="text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Footer Website / Portal Links (Next to Instagram in Footer) */}
              <div className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-[#101010] dark:text-white">
                      Footer Links Next to Insta ({footerConnectLinks.length})
                    </h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Shown only in the footer right beside your Instagram handle and bottom icon.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        footerConnectLinks: [
                          ...footerConnectLinks,
                          { id: `fc-${Date.now()}`, label: 'My Website', target: 'https://' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FFD426] text-[#101010] border border-[#101010] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Website</span>
                  </button>
                </div>

                {footerConnectLinks.map((lnk, idx) => (
                  <div key={lnk.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Footer website ${idx + 1} label`}
                      value={lnk.label}
                      onChange={(e) => {
                        const next = [...footerConnectLinks];
                        next[idx] = { ...lnk, label: e.target.value };
                        setDraft({ ...draft, footerConnectLinks: next });
                      }}
                      placeholder="Website Name"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-bold text-[#101010] dark:text-white"
                    />
                    <input
                      type="text"
                      aria-label={`Footer website ${idx + 1} URL`}
                      value={lnk.target}
                      onChange={(e) => {
                        const next = [...footerConnectLinks];
                        next[idx] = { ...lnk, target: e.target.value };
                        setDraft({ ...draft, footerConnectLinks: next });
                      }}
                      placeholder="https://..."
                      className="flex-1 px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          footerConnectLinks: footerConnectLinks.filter(
                            (item) => item.id !== lnk.id
                          ),
                        })
                      }
                      aria-label={`Delete footer website ${lnk.label}`}
                      className="text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 space-y-2.5">
          {saveError && (
            <p className="text-xs font-semibold text-red-600">{saveError}</p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={saving || uploading}
              onClick={handleApplyReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-black/15 dark:border-white/20 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:text-red-600 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Default</span>
            </button>

            <div className="flex items-center gap-3">
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Saved Live!
                </span>
              )}
              <button
                type="button"
                disabled={saving || uploading}
                onClick={handleApplySave}
                className="px-6 py-2.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] text-xs font-black uppercase tracking-wider brutal-shadow-blue hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
