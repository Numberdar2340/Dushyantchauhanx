import { ArrowUpRight, Briefcase, CheckCircle2, Edit3, MapPin } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { CreatorSiteConfig } from '../types/site';
import { countWords, validateInquiryForm } from '../utils/siteLogic';
import { submitPublicInquiry } from '../utils/storage';

interface CareersPageProps {
  config: CreatorSiteConfig;
  isOwner?: boolean;
  onOpenCustomizeCareers?: () => void;
}

export function CareersPage({
  config,
  isOwner = false,
  onOpenCustomizeCareers,
}: CareersPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const words = countWords(message);

  const handleApplyClick = (roleTitle: string) => {
    setSubject(`Application: ${roleTitle}`);
    setSubmitted(false);
    document.getElementById('careers-contact-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = validateInquiryForm({ name, email, message, maxWords: 200 });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setSubmitError('');
    setSubmitting(true);
    try {
      await submitPublicInquiry({
        kind: 'career',
        name,
        email,
        subject,
        message,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not send your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-24 pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden py-14 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-10 h-72 w-72 rounded-full bg-[#3B82F6]/20 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-10 h-72 w-72 rounded-full bg-[#FFD426]/20 blur-[110px]"
        />
        <div className="relative mx-auto max-w-4xl px-5">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
            {config.careersBadge.trim() && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 font-mono-label text-xs font-extrabold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                <Briefcase className="h-3.5 w-3.5 text-[#C68A00] dark:text-[#FFD426]" aria-hidden="true" />
                <span>{config.careersBadge}</span>
              </div>
            )}

            {isOwner && onOpenCustomizeCareers && (
              <button
                type="button"
                onClick={onOpenCustomizeCareers}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-black/15 dark:border-white/20 bg-white dark:bg-zinc-900 text-xs font-bold text-[#0038CC] dark:text-[#FFD426] hover:border-[#0038CC] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit Careers Page</span>
              </button>
            )}
          </div>

          {(config.careersTitle1.trim() || config.careersTitle2.trim()) && (
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.05] text-[#101010] dark:text-white [text-wrap:balance]">
              {config.careersTitle1}
              {config.careersTitle2.trim() && (
                <span className="block text-[#0038CC] dark:text-[#3B82F6]">
                  {config.careersTitle2}
                </span>
              )}
            </h1>
          )}

          {config.careersSubtitle.trim() && (
            <p className="mt-5 text-base sm:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto leading-relaxed">
              {config.careersSubtitle}
            </p>
          )}

          {config.careersCtaText.trim() && (
            <a
              href="#open-positions"
              className="mt-8 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-extrabold text-sm brutal-shadow-blue hover:-translate-y-0.5 transition-transform"
            >
              <span>{config.careersCtaText}</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </a>
          )}
        </div>
      </section>

      {/* Open Positions */}
      <section id="open-positions" className="mx-auto max-w-6xl px-5 sm:px-10 py-10">
        {config.careersOpenBadge.trim() && (
          <div className="inline-flex px-4 py-1 rounded-full bg-[#FFD426] border-2 border-[#101010] font-mono-label text-xs font-black uppercase tracking-wider text-[#101010] brutal-shadow-blue mb-3">
            {config.careersOpenBadge}
          </div>
        )}
        {(config.careersOpenHeading1.trim() || config.careersOpenHeading2.trim()) && (
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#101010] dark:text-white">
            {config.careersOpenHeading1}{' '}
            {config.careersOpenHeading2.trim() && (
              <span className="text-[#0038CC] dark:text-[#3B82F6]">
                {config.careersOpenHeading2}
              </span>
            )}
          </h2>
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          {config.jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-6 shadow-xs flex flex-col justify-between gap-4 hover:border-[#0038CC] dark:hover:border-[#FFD426] transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  {job.department.trim() && (
                    <p className="font-mono-label text-[11px] font-extrabold uppercase tracking-wider text-[#C68A00] dark:text-[#FFD426]">
                      {job.department}
                    </p>
                  )}
                  <h3 className="mt-1 text-xl font-extrabold text-[#101010] dark:text-white">
                    {job.title}
                  </h3>
                  {job.experience.trim() && (
                    <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {job.experience}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyClick(job.title)}
                  aria-label={`Apply for ${job.title}`}
                  className="h-9 w-9 rounded-full border border-black/15 dark:border-white/20 flex items-center justify-center text-[#101010] dark:text-white hover:bg-[#FFD426] hover:text-[#101010] transition-colors shrink-0 cursor-pointer"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  {job.type}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  {job.location}
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => handleApplyClick(job.title)}
                  className="text-[#0038CC] dark:text-[#FFD426] font-bold hover:underline cursor-pointer"
                >
                  {job.applyLabel}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why You'll Like Working With Us */}
      {config.culturePillars.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 sm:px-10 py-12">
          {config.careersCultureHeading.trim() && (
            <h2 className="text-3xl font-black tracking-tight text-[#101010] dark:text-white">
              {config.careersCultureHeading}
            </h2>
          )}
          {config.careersCultureSubtitle.trim() && (
            <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              {config.careersCultureSubtitle}
            </p>
          )}

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {config.culturePillars.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="rounded-2xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-5"
              >
                <h3 className="text-base font-extrabold text-[#101010] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Contact / Application Form */}
      <section id="careers-contact-form" className="mx-auto max-w-6xl px-5 sm:px-10 py-8">
        <div className="rounded-3xl border border-black/10 dark:border-white/15 bg-white dark:bg-zinc-900 p-7 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            {config.careersFormBadge.trim() && (
              <span className="inline-flex px-3.5 py-1 rounded-full bg-[#FFD426] border-2 border-[#101010] font-mono-label text-[11px] font-black uppercase tracking-wider text-[#101010] brutal-shadow-blue">
                {config.careersFormBadge}
              </span>
            )}
            {(config.careersFormTitle1.trim() || config.careersFormTitle2.trim()) && (
              <h2 className="mt-4 text-3xl sm:text-4xl font-black text-[#101010] dark:text-white">
                {config.careersFormTitle1}{' '}
                {config.careersFormTitle2.trim() && (
                  <span className="text-[#0038CC] dark:text-[#3B82F6]">
                    {config.careersFormTitle2}
                  </span>
                )}
              </h2>
            )}
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {config.careersFormSubtitle}{' '}
              <span className="font-bold text-[#101010] dark:text-white">{config.email}</span>.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  YOUR NAME *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  EMAIL ADDRESS *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-semibold text-red-600">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                SUBJECT / ROLE
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Role or topic"
                className="w-full px-4 py-2.5 rounded-xl border border-black/15 dark:border-white/15 bg-[#FEFAF4] dark:bg-zinc-950 text-sm text-[#101010] dark:text-white focus:outline-none focus:border-[#0038CC]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-mono-label text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  MESSAGE *
                </label>
                <span className="font-mono-label text-[11px] text-zinc-400 tabular-nums">
                  {words} / 200 words
                </span>
              </div>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your portfolio links or story..."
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
                <span>Message received! We usually respond within 24 business hours.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFD426] text-[#101010] border-2 border-[#101010] font-extrabold text-sm brutal-shadow-blue hover:-translate-y-0.5 transition-transform cursor-pointer disabled:opacity-60"
            >
              <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
