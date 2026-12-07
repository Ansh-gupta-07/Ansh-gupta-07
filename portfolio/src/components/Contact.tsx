import { useState } from 'react';
import { PROFILE } from '../data/profile';

export function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <footer id="contact" aria-labelledby="contact-heading" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="grid grid-cols-1 items-end gap-8 border-b border-[var(--border)] pb-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">04 / Contact</p>
            <h2
              id="contact-heading"
              data-reveal
              className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-4xl"
            >
              Open to Frontend and Full-Stack roles.
            </h2>
            <p data-reveal className="mt-4 max-w-xl text-base text-[var(--ink-secondary)]">
              Reach out for internships, full-time software engineering roles, or technical discussions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:col-span-4 lg:justify-end">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center border border-[var(--ink)] bg-[var(--ink)] px-5 py-2.5 text-sm font-medium text-[var(--bg)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              Email me
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
            >
              {copied ? 'Copied address' : 'Copy email'}
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 text-sm text-[var(--ink-muted)] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-6">
            <a href={`mailto:${PROFILE.email}`} className="link-underline text-[var(--ink)]">
              {PROFILE.email}
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              LinkedIn
            </a>
          </div>
          <p className="font-mono text-xs">{PROFILE.name} · {PROFILE.location}</p>
        </div>
      </div>
    </footer>
  );
}
