import { ArrowDownRight, FileDown, Mail, MapPin } from 'lucide-react';
import { AvatarFrame } from '../../components/PlaceholderVisuals';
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
  const copyParallax = useParallax({ scrollFactor: 0.08, maxOffset: 12 });
  const frameParallax = useParallax({ scrollFactor: 0.12, maxOffset: 16 });
  const monolithTilt = useTilt3D({ maxTilt: 8, perspective: 1100, scale: 1.02 });

  const safeResumeUrl = validateUrl(profile.resume_url);

  return (
    <section id="top" className="relative mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7" style={copyParallax.mid.style}>
          <div
            className="animate-editorial-in mb-5 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/10 bg-surface/90 px-3.5 py-1.5 font-mono text-xs text-ink-secondary backdrop-blur-sm"
            style={{ animationDelay: '0ms' }}
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              {profile.is_available && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  profile.is_available ? 'bg-emerald' : 'bg-ink-muted'
                }`}
              />
            </span>
            <span>{profile.availability_text}</span>
          </div>

          <p
            className="animate-editorial-in mb-3 font-mono text-xs uppercase tracking-widest text-cyan-rim"
            style={{ animationDelay: '70ms' }}
          >
            {profile.specialization_tags.join(' · ')}
          </p>

          <h1
            className="animate-editorial-in font-display text-4xl font-bold tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl"
            style={{ animationDelay: '130ms' }}
          >
            {profile.full_name}
          </h1>
          <p
            className="animate-editorial-in mt-2 font-display text-xl font-medium tracking-[-0.02em] text-emerald sm:text-2xl"
            style={{ animationDelay: '180ms' }}
          >
            {profile.headline}
          </p>

          <p
            className="animate-editorial-in mt-6 max-w-[62ch] text-base leading-relaxed text-ink-secondary sm:text-lg"
            style={{ animationDelay: '230ms' }}
          >
            {profile.bio}
          </p>

          <div
            className="animate-editorial-in mt-4 flex items-center gap-2 font-mono text-xs text-ink-muted"
            style={{ animationDelay: '270ms' }}
          >
            <MapPin className="h-3.5 w-3.5 text-cyan-rim" aria-hidden="true" />
            <span>{profile.location}</span>
          </div>

          <div
            className="animate-editorial-in mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: '320ms' }}
          >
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
                className="inline-flex items-center gap-2 rounded-md border border-cyan-rim/40 bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-cyan-rim hover:bg-surface-hover"
              >
                <FileDown className="h-4 w-4 text-cyan-rim" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            )}

            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-surface px-5 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:border-white/30 hover:text-ink"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Get in Touch</span>
            </a>
          </div>
        </div>

        {/* 3D Rim-Lit Hero Monolith Stage */}
        <div
          className="animate-editorial-in perspective-1200 lg:col-span-5"
          style={{ ...frameParallax.near.style, animationDelay: '180ms' }}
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
