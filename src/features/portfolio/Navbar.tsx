import type { MouseEvent } from 'react';
import type { ProfileSettings } from '../../types/portfolio';
import { validateUrl } from '../../utils/sanitize';

interface NavbarProps {
  profile: ProfileSettings;
}

const NAV_LINKS = [
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'contact', label: 'Contact' },
] as const;

export function Navbar({ profile }: NavbarProps) {
  const safeResumeUrl = validateUrl(profile.resume_url);

  const scrollToSection = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-canvas/75 shadow-[0_4px_24px_rgba(42,14,97,0.35)] backdrop-blur-md">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6"
        aria-label="Primary Navigation"
      >
        <a
          href="#top"
          onClick={(e) => scrollToSection(e, 'top')}
          className="flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-ink transition-colors hover:text-cyan-rim"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded border border-cosmic/60 bg-surface font-mono text-xs text-cyan-rim shadow-[0_0_12px_rgba(112,66,248,0.4)]">
            {profile.monogram || 'CMB'}
          </span>
          <span className="hidden sm:inline">{profile.full_name}</span>
        </a>

        <div className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => scrollToSection(e, item.id)}
              className="text-sm text-ink-secondary transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
          {safeResumeUrl && (
            <a
              href={safeResumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-cyan-rim/40 bg-cyan-rim/10 px-2.5 py-0.5 font-mono text-xs text-cyan-rim transition-colors hover:bg-cyan-rim/20"
            >
              CV
            </a>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-full border border-cosmic/40 bg-surface/90 px-3 py-1">
          <span
            className={`h-2 w-2 rounded-full ${
              profile.is_available ? 'bg-emerald shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-ink-muted'
            }`}
            aria-hidden="true"
          />
          <span className="max-w-[200px] truncate font-mono text-[11px] text-ink-secondary">
            {profile.is_available ? 'Available for Roles' : 'Currently Unavailable'}
          </span>
        </div>
      </nav>
    </header>
  );
}
