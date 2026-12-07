import type { ProfileSettings } from '../../types/portfolio';
import { validateUrl } from '../../utils/sanitize';

interface NavbarProps {
  profile: ProfileSettings;
}

const NAV_LINKS = [
  { href: '#top', label: 'Overview' },
  { href: '#projects', label: 'Work' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
] as const;

export function Navbar({ profile }: NavbarProps) {
  const safeResumeUrl = validateUrl(profile.resume_url);

  return (
    <header className="sticky top-4 z-30 mx-auto max-w-6xl px-4 sm:px-6">
      <nav
        className="flex items-center justify-between gap-4 rounded-full border border-white/[0.1] bg-surface/80 px-4 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:px-5"
        aria-label="Primary Navigation"
      >
        <a
          href="#top"
          className="flex items-center gap-2.5 font-display text-sm font-bold tracking-tight text-ink transition-colors hover:text-cyan-rim"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cyan-rim/40 bg-canvas font-mono text-xs text-cyan-rim">
            {profile.monogram || 'CMB'}
          </span>
          <span className="hidden sm:inline">{profile.full_name}</span>
        </a>

        <div className="hidden items-center gap-5 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-medium tracking-wide text-ink-secondary transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
          {safeResumeUrl && (
            <a
              href={safeResumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-cyan-rim/35 bg-cyan-rim/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-rim transition-colors hover:bg-cyan-rim/20"
            >
              CV
            </a>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-canvas/85 px-3 py-1">
          <span
            className={`h-2 w-2 rounded-full ${
              profile.is_available
                ? 'bg-emerald shadow-[0_0_8px_rgba(16,185,129,0.8)]'
                : 'bg-ink-muted'
            }`}
            aria-hidden="true"
          />
          <span className="max-w-[160px] truncate font-mono text-[11px] text-ink-secondary">
            {profile.is_available ? 'Available' : 'Standby'}
          </span>
        </div>
      </nav>
    </header>
  );
}
