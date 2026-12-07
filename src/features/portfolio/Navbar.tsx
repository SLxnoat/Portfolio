import type { ProfileSettings } from '../../types/portfolio';
import { validateUrl } from '../../utils/sanitize';

interface NavbarProps {
  profile: ProfileSettings;
}

const NAV_LINKS = [
  { href: '#projects', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#contact', label: 'Contact' },
] as const;

export function Navbar({ profile }: NavbarProps) {
  const safeResumeUrl = validateUrl(profile.resume_url);

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-canvas/85 backdrop-blur-md">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6"
        aria-label="Primary Navigation"
      >
        <a
          href="#top"
          className="flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-ink transition-colors hover:text-emerald"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded border border-emerald/40 bg-surface font-mono text-xs text-emerald">
            {profile.monogram || 'CMB'}
          </span>
          <span className="hidden sm:inline">{profile.full_name}</span>
        </a>

        <div className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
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
              className="rounded border border-emerald/35 bg-emerald/10 px-2.5 py-0.5 font-mono text-xs text-emerald transition-colors hover:bg-emerald/20"
            >
              CV
            </a>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-surface px-3 py-1">
          <span
            className={`h-2 w-2 rounded-full ${
              profile.is_available ? 'bg-emerald' : 'bg-ink-muted'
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
