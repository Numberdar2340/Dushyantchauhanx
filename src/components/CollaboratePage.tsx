import { ArrowDown, Briefcase, CheckCircle2, Edit3, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { CreatorSiteConfig } from '../types/site';
import { countWords, validateInquiryForm } from '../utils/siteLogic';
import { submitPublicInquiry } from '../utils/storage';
import { StatsStrip } from './StatsAndMarquee';

interface CollaboratePageProps {
  config: CreatorSiteConfig;
  isOwner?: boolean;
  onOpenCustomizeCollaborate?: () => void;
}

export function CollaboratePage({
  config,
  isOwner = false,
  onOpenCustomizeCollaborate,
}: CollaboratePageProps) {
  const [brandName, setBrandName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [campaignType, setCampaignType] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const words = countWords(message);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = validateInquiryForm({
      brandName,
      name,
      email,
      message,
      requireBrand: true,
      maxWords: 300,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setSubmitError('');
    setSubmitting(true);
    try {
      await submitPublicInquiry({
        kind: 'brand',
        brandName,
        name,
        email,
        phone,
        company,
        campaignType,
        message,
      });
      setSubmitted(true);
      setBrandName('');
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setCampaignType('');
      setMessage('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not send your inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-24 pb-16">
      {/* Hero Split */}
      <section className="relative overflow-hidden py-12 md:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-[#FFD426]/20 blur-[120px]"
        />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              {(config.collaborateBadge.trim() || (isOwner && onOpenCustomizeCollaborate)) && (
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  {config.collaborateBadge.trim() && (
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFD426] border-2 border-[#101010] brutal-shadow-blue">
                      <Briefcase className="h-3.5 w-3.5 text-[#101010]" aria-hidden="true" />
                      <span className="font-mono-label text-xs font-extrabold uppercase tracking-wider text-[#101010]">
                        {config.collaborateBadge}
                      </span>
                    </div>
                  )}

                  {isOwner && onOpenCustomizeCollaborate && (
                    <button
                      type="button"
                      onClick={onOpenCustomizeCollaborate}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 text-xs font-bold text-[#0038CC] dark:text-[#FFD426] hover:border-[#0038CC] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit Brand Metrics &amp; Copy</span>
                    </button>
                  )}
                </div>
              )}

              {(config.collaborateTitle1.trim() || config.collaborateTitle2.trim()) && (
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06] text-[#101010] dark:text-white">
                  {config.collaborateTitle1}
                  {config.collaborateTitle2.trim() && (
                    <span className="block text-[#0038CC] dark:text-[#3B82F6]">
                      {config.collaborateTitle2}
                    </span>
                  )}
                </h1>
              )}

              {config.collaborateSubtitle.trim() && (
                <p className="mt-5 text-base text-zinc-600 dark:text-zinc-300 max-w-lg leading-relaxed">
                  {config.collaborateSubtitle}
                </p>
              )}

              {config.collaborateCtaText.trim() && (
                <a
                  href="#brand-inquiry-form"
                  className="mt-8 inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-mono-label text-xs font-black uppercase tracking-wider brutal-shadow-blue hover:-translate-y-0.5 transition-transform"
                >
                  <span>{config.collaborateCtaText}</span>
                  <span className="h-5 w-5 rounded-full bg-[#101010] text-[#FFD426] inline-flex items-center justify-center">
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  </span>
                </a>
              )}
            </div>

            {config.collaborateMetrics.length > 0 && (
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {config.collaborateMetrics.map((m, idx) => (
                  <div
                    key={`${m.label}-${idx}`}
                    className="rounded-2xl border-2 border-[#101010] dark:border-zinc-200 bg-white dark:bg-zinc-900 p-6 brutal-shadow-blue"
                  >
                    <p className="text-2xl sm:text-3xl font-black text-[#101010] dark:text-white tabular-nums">
                      {m.value}
                    </p>
                    <p className="mt-1 font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {m.label}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {config.showStatsStrip && <StatsStrip stats={config.stats} />}

      {/* Brand Inquiry Form */}
      <section id="brand-inquiry-form" className="mx-auto max-w-4xl px-5 sm:px-10 py-12">
        <div className="rounded-3xl border-2 border-[#101010] dark:border-zinc-700 bg-white dark:bg-zinc-900 p-7 sm:p-10 brutal-shadow-blue">
          {config.collaborateFormKicker.trim() && (
            <p className="font-mono-label text-xs font-extrabold uppercase tracking-widest text-[#0038CC] dark:text-[#FFD426]">
              {config.collaborateFormKicker}
            </p>
          )}
          {config.collaborateFormHeading.trim() && (
            <h2 className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#101010] dark:text-white">
              {config.collaborateFormHeading}
            </h2>
          )}
          {config.collaborateFormSub.trim() && (
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {config.collaborateFormSub}
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  BRAND NAME *
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Acme Corp"
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                />
                {errors.brandName && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{errors.brandName}</p>
                )}
              </div>

              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  YOUR NAME *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{errors.name}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  WORK EMAIL *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@brand.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  PHONE NUMBER
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  COMPANY / AGENCY
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                />
              </div>

              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  CAMPAIGN TYPE
                </label>
                <select
                  value={campaignType}
                  onChange={(e) => setCampaignType(e.target.value)}
                  aria-label="Campaign type"
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                >
                  <option value="">Select a type</option>
                  <option value="Dedicated video">Dedicated video</option>
                  <option value="Product integration">Product integration</option>
                  <option value="Podcast / long-form">Podcast / long-form</option>
                  <option value="Social-only campaign">Social-only campaign</option>
                  <option value="Long-term partnership">Long-term partnership</option>
                  <option value="Something else">Something else</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  CAMPAIGN BRIEF / MESSAGE *
                </label>
                <span className="font-mono-label text-[11px] text-zinc-400 tabular-nums">
                  {words} / 300 words
                </span>
              </div>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your product, target timeline, and campaign goals..."
                className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
              />
              {errors.message && (
                <p className="mt-1 text-xs font-semibold text-red-600">{errors.message}</p>
              )}
            </div>

            {submitError && (
              <p className="text-xs font-semibold text-red-600">{submitError}</p>
            )}

            {submitted && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Inquiry sent! Our partnerships team will reply within 48 hours.</span>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-mono-label text-xs font-black uppercase tracking-wider brutal-shadow-blue hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{submitting ? 'SENDING...' : 'SEND INQUIRY'}</span>
              </button>

              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                We reply within 48 hours · your details are kept strictly private.
              </p>
            </div>
          </form>
        </div>

        {/* Built for brands */}
        {config.collaborateValues.length > 0 && (
          <div className="mt-14">
            {config.collaborateValuesHeading.trim() && (
              <h3 className="font-mono-label text-xs font-extrabold uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-5">
                {config.collaborateValuesHeading}
              </h3>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {config.collaborateValues.map((bv, idx) => (
                <div
                  key={`${bv.title}-${idx}`}
                  className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5"
                >
                  {bv.kicker.trim() && (
                    <p className="font-mono-label text-[10px] font-extrabold uppercase tracking-wider text-[#0038CC] dark:text-[#FFD426] mb-1">
                      {bv.kicker}
                    </p>
                  )}
                  <h4 className="text-base font-extrabold text-[#101010] dark:text-white">
                    {bv.title}
                  </h4>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {bv.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
