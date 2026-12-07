import { ExternalLink, Mail } from 'lucide-react';
import type { ProfileSettings } from '../../types/portfolio';
import { validateUrl } from '../../utils/sanitize';

interface ContactFooterProps {
  profile: ProfileSettings;
  onVersionTap: () => void;
}

export function ContactFooter({ profile, onVersionTap }: ContactFooterProps) {
  const visibleLinks = (profile.social_links || []).filter((l) => l.is_published);

  return (
    <>
      <section id="contact" className="mx-auto max-w-6xl border-t border-white/[0.08] px-4 py-20 sm:px-6">
        <div className="rounded-lg border border-cosmic/30 bg-surface/85 p-8 backdrop-blur-md sm:p-12">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-emerald">
                // OPEN_CHANNEL
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink">
                Let&apos;s build something reliable.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
                {profile.availability_text}. Reach out directly via email or connect through GitHub and LinkedIn.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 rounded-md bg-emerald px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-emerald/90"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{profile.email}</span>
              </a>

              {visibleLinks.map((link) => {
                const safeHref = validateUrl(link.url);
                if (!safeHref) return null;
                return (
                  <a
                    key={link.id}
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-canvas px-4 py-2.5 font-mono text-xs text-ink-secondary transition-colors hover:border-emerald/50 hover:text-ink"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.08] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <p className="font-mono text-xs text-ink-muted">
            &copy; {new Date().getFullYear()} {profile.full_name}. Precision Dark Editorial.
          </p>

          <button
            type="button"
            onClick={onVersionTap}
            className="select-none rounded border border-white/[0.06] bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-muted transition-colors hover:border-white/15 hover:text-ink-secondary"
            aria-label="Build version"
          >
            {profile.version_tag || 'v2.0.0'}
          </button>
        </div>
      </footer>
    </>
  );
}
