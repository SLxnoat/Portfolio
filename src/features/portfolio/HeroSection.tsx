import { ArrowDownRight, FileDown, MapPin } from 'lucide-react';
import { AvatarFrame } from '../../components/PlaceholderVisuals';
import { useParallax } from '../../hooks/useParallax';
import type { ProfileSettings } from '../../types/portfolio';
import { validateUrl } from '../../utils/sanitize';

interface HeroSectionProps {
  profile: ProfileSettings;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const copyParallax = useParallax({ scrollFactor: 0.08, maxOffset: 10 });
  const frameParallax = useParallax({
    scrollFactor: 0.14,
    pointerStrength: 6,
    maxOffset: 16,
    enablePointer: true,
  });

  const safeResumeUrl = validateUrl(profile.resume_url);

  return (
    <section id="top" className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 md:pt-24">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7" style={copyParallax.style}>
          <div className="mb-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-white/10 bg-surface px-3.5 py-1.5 font-mono text-xs text-ink-secondary">
            <span className="text-emerald">●</span>
            <span>{profile.availability_text}</span>
          </div>

          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-cyan">
            {profile.specialization_tags.join(' · ')}
          </p>

          <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">
            {profile.full_name}
          </h1>
          <p className="mt-2 font-display text-xl font-medium text-emerald sm:text-2xl">
            {profile.headline}
          </p>

          <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-ink-secondary sm:text-lg">
            {profile.bio}
          </p>

          <div className="mt-4 flex items-center gap-2 font-mono text-xs text-ink-muted">
            <MapPin className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
            <span>{profile.location}</span>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-md bg-emerald px-5 py-2.5 text-sm font-semibold text-canvas transition-colors hover:bg-emerald/90"
            >
              <span>Explore Work</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            {safeResumeUrl && (
              <a
                href={safeResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-emerald/50 hover:bg-surface-hover"
              >
                <FileDown className="h-4 w-4 text-emerald" aria-hidden="true" />
                <span>Download Resume</span>
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-5" style={frameParallax.style}>
          <AvatarFrame
            avatarUrl={profile.avatar_url}
            fullName={profile.full_name}
            monogram={profile.monogram}
          />
        </div>
      </div>
    </section>
  );
}
