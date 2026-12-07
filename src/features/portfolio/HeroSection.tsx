import { useRef } from 'react';
import { ArrowDownRight, FileDown, Mail, MapPin, Sparkles } from 'lucide-react';
import { AvatarFrame } from '../../components/PlaceholderVisuals';
import { useAnimeSequence } from '../../hooks/useAnimeSequence';
import { useParallax } from '../../hooks/useParallax';
import { useTilt3D } from '../../hooks/useTilt3D';
import type { ProfileSettings } from '../../types/portfolio';
import { validateUrl } from '../../utils/sanitize';

interface HeroSectionProps {
  profile: ProfileSettings;
  projectCount?: number;
  skillGroupCount?: number;
}

export function HeroSection({ profile, projectCount, skillGroupCount }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const copyParallax = useParallax({ scrollFactor: 0.08, maxOffset: 12 });
  const frameParallax = useParallax({ scrollFactor: 0.12, maxOffset: 16 });
  const monolithTilt = useTilt3D({ maxTilt: 8, perspective: 1100, scale: 1.02 });

  useAnimeSequence(heroRef, { selector: '[data-anime="hero"]', staggerMs: 85, duration: 640 });

  const safeResumeUrl = validateUrl(profile.resume_url);

  return (
    <section ref={heroRef} id="top" className="relative mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 md:pt-24">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7" style={copyParallax.mid.style}>
          <div
            data-anime="hero"
            className="mb-5 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-cosmic/45 bg-surface/85 px-3.5 py-1.5 font-mono text-xs text-ink-secondary shadow-[0_0_20px_rgba(112,66,248,0.2)] backdrop-blur-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-rim" aria-hidden="true" />
            <span>{profile.availability_text}</span>
          </div>

          <p
            data-anime="hero"
            className="mb-3 font-mono text-xs uppercase tracking-widest text-cyan-rim"
          >
            {profile.specialization_tags.join(' · ')}
          </p>

          <h1
            data-anime="hero"
            className="font-display text-4xl font-bold tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl"
          >
            {profile.full_name}
          </h1>
          <p
            data-anime="hero"
            className="mt-2 bg-gradient-to-r from-cyan-rim via-emerald to-cosmic bg-clip-text font-display text-xl font-semibold tracking-[-0.02em] text-transparent sm:text-2xl"
          >
            {profile.headline}
          </p>

          <p
            data-anime="hero"
            className="mt-6 max-w-[62ch] text-base leading-relaxed text-ink-secondary sm:text-lg"
          >
            {profile.bio}
          </p>

          <div
            data-anime="hero"
            className="mt-4 flex items-center gap-2 font-mono text-xs text-ink-muted"
          >
            <MapPin className="h-3.5 w-3.5 text-cyan-rim" aria-hidden="true" />
            <span>{profile.location}</span>
          </div>

          <div data-anime="hero" className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-cosmic to-cyan-rim px-5 py-2.5 text-sm font-semibold text-canvas shadow-[0_0_24px_rgba(0,229,255,0.25)] transition-opacity hover:opacity-90"
            >
              <span>Explore Projects</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            {safeResumeUrl && (
              <a
                href={safeResumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-cyan-rim/40 bg-surface/90 px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-cyan-rim hover:bg-surface-hover"
              >
                <FileDown className="h-4 w-4 text-cyan-rim" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            )}

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-surface/90 px-5 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:border-cosmic/60 hover:text-ink"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Get in Touch</span>
            </a>
          </div>
        </div>

        {/* 3D Cosmic Hero Monolith Stage */}
        <div
          data-anime="hero"
          className="perspective-1200 lg:col-span-5"
          style={frameParallax.near.style}
        >
          <div style={monolithTilt.style} {...monolithTilt.handlers}>
            <AvatarFrame
              avatarUrl={profile.avatar_url}
              fullName={profile.full_name}
              monogram={profile.monogram}
              locationLabel={profile.location}
              isAvailable={profile.is_available}
              projectCount={projectCount}
              skillGroupCount={skillGroupCount}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
