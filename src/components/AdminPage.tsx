import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Camera,
  Eye,
  EyeOff,
  Feather,
  Inbox,
  KeyRound,
  LayoutTemplate,
  Lock,
  LogOut,
  Megaphone,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Video,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { CreatorSiteConfig, InquirySubmission } from '../types/site';
import {
  changeOwnerPassword,
  claimOwnerPassword,
  fetchAuthStatus,
  fetchOwnerInquiries,
  loginOwner,
  revokeOtherOwnerSessions,
} from '../utils/storage';
import type { CustomizeTab } from './CustomizeDrawer';

interface AdminPageProps {
  config: CreatorSiteConfig;
  authToken: string | null;
  onAuthenticated: (token: string) => void;
  onLogout: () => void;
  onOpenCustomize: (tab: CustomizeTab) => void;
  onBackHome: () => void;
}

export function AdminPage({
  config,
  authToken,
  onAuthenticated,
  onLogout,
  onOpenCustomize,
  onBackHome,
}: AdminPageProps) {
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envLocked, setEnvLocked] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [inquiries, setInquiries] = useState<InquirySubmission[]>([]);
  const [loadingInbox, setLoadingInbox] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');
  const [securityMsg, setSecurityMsg] = useState('');
  const [securityErr, setSecurityErr] = useState('');
  const [securityBusy, setSecurityBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setCheckingStatus(!authToken);
    fetchAuthStatus()
      .then((status) => {
        if (!active) return;
        setNeedsSetup(status.needsSetup);
        setEnvLocked(status.envLocked);
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Could not connect to server to verify owner status.');
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, [authToken]);

  useEffect(() => {
    if (!authToken) {
      setInquiries([]);
      return;
    }
    let active = true;
    setLoadingInbox(true);
    fetchOwnerInquiries(authToken)
      .then((items) => {
        if (active) setInquiries(items);
      })
      .catch(() => {
        // Session may have expired
      })
      .finally(() => {
        if (active) setLoadingInbox(false);
      });
    return () => {
      active = false;
    };
  }, [authToken]);

  const handleClaim = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Please choose a password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const token = await claimOwnerPassword(password);
      setPassword('');
      setConfirmPassword('');
      onAuthenticated(token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not set owner password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!password) {
      setAuthError('Please enter your owner password.');
      return;
    }
    setSubmitting(true);
    try {
      const token = await loginOwner(password);
      setPassword('');
      onAuthenticated(token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Incorrect password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setSecurityErr('');
    setSecurityMsg('');
    if (newPw.length < 8) {
      setSecurityErr('New password must be at least 8 characters.');
      return;
    }
    if (newPw !== confirmNewPw) {
      setSecurityErr('New passwords do not match.');
      return;
    }
    setSecurityBusy(true);
    try {
      const freshToken = await changeOwnerPassword(currentPw, newPw, authToken);
      setCurrentPw('');
      setNewPw('');
      setConfirmNewPw('');
      onAuthenticated(freshToken);
      setSecurityMsg('Password updated & all other sessions signed out.');
    } catch (err) {
      setSecurityErr(err instanceof Error ? err.message : 'Could not change password.');
    } finally {
      setSecurityBusy(false);
    }
  };

  const handleRevokeSessions = async () => {
    if (!authToken) return;
    setSecurityErr('');
    setSecurityMsg('');
    setSecurityBusy(true);
    try {
      const freshToken = await revokeOtherOwnerSessions(authToken);
      onAuthenticated(freshToken);
      setSecurityMsg('All other logged-in browsers/devices were signed out immediately.');
    } catch (err) {
      setSecurityErr(err instanceof Error ? err.message : 'Could not revoke sessions.');
    } finally {
      setSecurityBusy(false);
    }
  };

  if (!authToken) {
    return (
      <div className="pt-28 pb-20 px-5 sm:px-10">
        <div className="mx-auto max-w-lg rounded-3xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 p-7 sm:p-10 brutal-shadow-blue">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFD426] border-2 border-[#101010] font-mono-label text-[11px] font-black uppercase tracking-wider text-[#101010]">
            {needsSetup ? (
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{needsSetup ? 'FIRST-TIME OWNER SETUP' : 'OWNER ACCESS ONLY'}</span>
          </div>

          <h1 className="mt-4 text-3xl font-black tracking-tight text-[#101010] dark:text-white">
            {needsSetup ? 'Claim Your Owner Password' : 'Owner Studio Sign In'}
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {needsSetup
              ? 'Set a private password once to lock editing strictly to yourself. Public visitors will never see edit buttons or modify your site.'
              : `Enter the owner password for ${config.firstName} ${config.lastName}'s creator website to edit, add, or remove photos, story, social handles, channels, videos, and jobs.`}
          </p>

          {checkingStatus ? (
            <p className="mt-6 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
              Checking owner security status...
            </p>
          ) : needsSetup ? (
            <form onSubmit={handleClaim} className="mt-6 space-y-4">
              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  CHOOSE OWNER PASSWORD (MIN 8 CHARS)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Enter a strong password"
                    className="w-full pl-4 pr-11 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-500 hover:text-[#101010] dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  CONFIRM OWNER PASSWORD
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                />
              </div>

              {authError && (
                <p className="text-xs font-semibold text-red-600">{authError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-black text-xs uppercase tracking-wider brutal-shadow-blue hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Setting Up...' : 'Lock Site & Enter Owner Studio'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  OWNER PASSWORD
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder="Enter your owner password"
                    className="w-full pl-4 pr-11 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    data-testid="toggle-password-visibility"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-500 hover:text-[#101010] dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {envLocked && (
                <div
                  data-testid="env-locked-help"
                  className="rounded-xl border border-black/10 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 p-3.5 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed"
                >
                  Login is currently locked to the server{' '}
                  <code className="font-mono-label font-bold">ADMIN_PASSCODE</code> secret. To reset or set your own password, update or remove{' '}
                  <code className="font-mono-label font-bold">ADMIN_PASSCODE</code> in{' '}
                  <strong>Settings &rarr; Secrets</strong> and refresh this page.
                </div>
              )}

              {authError && (
                <p className="text-xs font-semibold text-red-600">{authError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-black text-xs uppercase tracking-wider brutal-shadow-blue hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Verifying...' : 'Sign In as Owner'}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={onBackHome}
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 dark:text-zinc-400 hover:text-[#0038CC] dark:hover:text-[#FFD426] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Public Website</span>
          </button>
        </div>
      </div>
    );
  }

  const studioCards: {
    tab: CustomizeTab;
    title: string;
    desc: string;
    icon: typeof Camera;
  }[] = [
    {
      tab: 'episodes',
      title: 'Real-Life Episodes',
      desc: `Write & publish Episode 1 (About Me) and unlimited-length story episodes (${(config.episodes ?? []).length} live).`,
      icon: Feather,
    },
    {
      tab: 'identity',
      title: 'My Photos & Bio',
      desc: `Add, edit or delete cycling photos (${config.heroSlides.length} active), name & headline.`,
      icon: Camera,
    },
    {
      tab: 'story',
      title: 'Meri Kahani (Story)',
      desc: `Add, edit or delete your story, principles (${config.storyPrinciples.length}) & timeline chapters.`,
      icon: BookOpen,
    },
    {
      tab: 'handles',
      title: 'Social Media Handles',
      desc: `Add, edit or delete ${config.socialPlatforms.length} official social handles & WhatsApp.`,
      icon: Share2,
    },
    {
      tab: 'videos',
      title: 'Channels & Videos',
      desc: `Add, edit or delete ${config.channels.length} channels & ${config.videos.length} videos.`,
      icon: Video,
    },
    {
      tab: 'careers',
      title: 'Careers & Jobs',
      desc: `Edit hiring copy, culture cards & open roles (${config.jobs.length} active).`,
      icon: Briefcase,
    },
    {
      tab: 'collaborate',
      title: 'Collaborate & Brands',
      desc: `Edit reach stats, partner marquee (${(config.partnerBrands ?? []).length} brands) & collab page.`,
      icon: Megaphone,
    },
    {
      tab: 'layout',
      title: 'Nav, Columns & Footer',
      desc: 'Edit top menu, footer columns, custom links & copyright tagline.',
      icon: LayoutTemplate,
    },
  ];

  return (
    <div className="pt-28 pb-20 px-5 sm:px-10">
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Owner Header */}
        <div className="rounded-3xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 p-7 sm:p-9 brutal-shadow-blue flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-600/30 font-mono-label text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>OWNER SESSION ACTIVE</span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight text-[#101010] dark:text-white">
              {config.firstName} {config.lastName} — Owner Studio
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300">
              Changes you save here publish live to all visitors. Public visitors cannot access this panel without your password.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="px-4 py-2.5 rounded-full border border-black/15 dark:border-white/20 text-xs font-extrabold text-[#101010] dark:text-white hover:border-[#0038CC] cursor-pointer"
            >
              View Live Site
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#101010] dark:bg-white text-white dark:text-[#101010] text-xs font-extrabold cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Studio Quick-Edit Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {studioCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.tab}
                type="button"
                onClick={() => onOpenCustomize(card.tab)}
                className="flex flex-col h-full text-left rounded-2xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 p-6 brutal-shadow-blue hover:-translate-y-1 transition-transform cursor-pointer"
              >
                <div className="h-10 w-10 rounded-xl bg-[#FFD426] border border-[#101010] flex items-center justify-center text-[#101010]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-lg font-extrabold text-[#101010] dark:text-white">
                  {card.title}
                </h2>
                <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {card.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Brand & Career Inquiries Inbox */}
        <div className="rounded-3xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 p-7 sm:p-9 brutal-shadow-blue">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2.5">
              <Inbox className="h-5 w-5 text-[#0038CC] dark:text-[#FFD426]" aria-hidden="true" />
              <h2 className="text-xl font-black text-[#101010] dark:text-white">
                Brand &amp; Career Messages ({inquiries.length})
              </h2>
            </div>
          </div>

          {loadingInbox ? (
            <p className="text-sm text-zinc-500">Loading inbox...</p>
          ) : inquiries.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No messages yet. Brand collaboration and career inquiries submitted by visitors will appear here privately.
            </p>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFD426] border border-[#101010] font-mono-label text-[10px] font-black uppercase text-[#101010]">
                        {inq.kind === 'brand' ? 'BRAND' : 'CAREER'}
                      </span>
                      <span className="text-sm font-extrabold text-[#101010] dark:text-white">
                        {inq.brandName ? `${inq.brandName} · ${inq.name}` : inq.name}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        ({inq.email})
                      </span>
                    </div>
                    <span className="font-mono-label text-[11px] text-zinc-400">
                      {new Date(inq.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  {(inq.subject || inq.campaignType) && (
                    <p className="text-xs font-bold text-[#0038CC] dark:text-[#FFD426]">
                      {inq.subject || inq.campaignType}
                    </p>
                  )}
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {inq.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Account Security & Session Controls */}
        <div className="rounded-3xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 p-7 sm:p-9 brutal-shadow-blue space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="h-5 w-5 text-[#0038CC] dark:text-[#FFD426]" aria-hidden="true" />
              <div>
                <h2 className="text-xl font-black text-[#101010] dark:text-white">
                  Account Security &amp; Session Lock
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Protected with brute-force lockout (5 attempts / 15 min) and server-verified session tokens.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={securityBusy}
              onClick={handleRevokeSessions}
              className="px-4 py-2 rounded-full border-2 border-[#101010] dark:border-white/30 bg-[#FEFAF4] dark:bg-zinc-950 text-xs font-extrabold text-[#101010] dark:text-white hover:bg-[#FFD426] hover:text-[#101010] transition-colors cursor-pointer disabled:opacity-50"
            >
              Sign Out All Other Devices
            </button>
          </div>

          {envLocked ? (
            <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-[#FEFAF4] dark:bg-zinc-950 p-4 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Your site is currently locked by the server{' '}
              <code className="font-mono-label font-bold">ADMIN_PASSCODE</code> secret. If you suspect someone knows it, update{' '}
              <code className="font-mono-label font-bold">ADMIN_PASSCODE</code> in Settings &rarr; Secrets and click{' '}
              <strong>Sign Out All Other Devices</strong> above.
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Current password"
                  className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />
              </div>
              <div>
                <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                  New Password (8+ chars)
                </label>
                <input
                  type="password"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  autoComplete="new-password"
                  placeholder="New strong password"
                  className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />
              </div>
              <div>
                <label className="block font-mono-label text-[10px] font-bold uppercase text-zinc-500 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmNewPw}
                  onChange={(e) => setConfirmNewPw(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  className="w-full px-3 py-2 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-xs text-[#101010] dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={securityBusy}
                className="px-4 py-2 rounded-xl bg-[#FFD426] text-[#101010] border-2 border-[#101010] text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
              >
                {securityBusy ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          )}

          {securityErr && <p className="text-xs font-semibold text-red-600">{securityErr}</p>}
          {securityMsg && (
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {securityMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
