import { useRef } from 'react';
import { Briefcase, GraduationCap } from 'lucide-react';
import { useAnimeSequence } from '../../hooks/useAnimeSequence';
import { useParallax } from '../../hooks/useParallax';
import type { Experience } from '../../types/portfolio';

interface ExperienceSectionProps {
  experience: Experience[];
}

export function ExperienceSection({ experience }: ExperienceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineParallax = useParallax({ scrollFactor: 0.04, maxOffset: 8 });
  useAnimeSequence(sectionRef, { selector: '[data-anime="exp"]', staggerMs: 80, duration: 540 }, [
    experience.length,
  ]);
  const workItems = experience.filter((e) => e.entry_type === 'work');
  const eduItems = experience.filter((e) => e.entry_type === 'education');

  return (
    <section ref={sectionRef} id="experience" className="mx-auto max-w-6xl border-t border-white/[0.08] px-4 py-20 sm:px-6">
      <div className="mb-12">
        <p className="font-mono text-xs uppercase tracking-widest text-emerald">
          // TIMELINE
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
          Experience &amp; Education
        </h2>
      </div>

      <div className="grid gap-12 lg:grid-cols-12" style={timelineParallax.mid.style}>
        <div className="lg:col-span-7">
          <h3 className="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-ink-secondary">
            <Briefcase className="h-4 w-4 text-emerald" aria-hidden="true" />
            <span>Industry &amp; Leadership</span>
          </h3>
          <div className="relative space-y-6 pl-6">
            <span
              className="pointer-events-none absolute bottom-2 left-0 top-2 w-px bg-gradient-to-b from-emerald via-emerald/35 to-transparent"
              aria-hidden="true"
            />
            {workItems.map((item) => (
              <div
                key={item.id}
                data-anime="exp"
                className="relative rounded-lg border border-white/[0.08] bg-surface/85 p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-rim/45 hover:bg-surface-hover hover:shadow-[0_10px_28px_rgba(112,66,248,0.12)]"
              >
                <span
                  className={`absolute -left-[30px] top-6 h-3 w-3 rounded-full border-2 border-canvas ${
                    item.is_current
                      ? 'bg-emerald shadow-[0_0_12px_rgba(16,185,129,0.85)]'
                      : 'bg-ink-muted'
                  }`}
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-lg font-semibold text-ink">{item.role}</h4>
                  <span className="rounded border border-white/10 bg-canvas px-2.5 py-0.5 font-mono text-xs text-emerald">
                    {item.start_date} – {item.is_current ? 'Present' : item.end_date || ''}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-cyan">
                  {item.organization} &middot; {item.location}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{item.summary}</p>
                {item.highlights.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-white/10 bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <h3 className="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-ink-secondary">
            <GraduationCap className="h-4 w-4 text-cyan" aria-hidden="true" />
            <span>Education</span>
          </h3>
          <div className="relative space-y-6 pl-6">
            <span
              className="pointer-events-none absolute bottom-2 left-0 top-2 w-px bg-gradient-to-b from-cyan via-cyan/35 to-transparent"
              aria-hidden="true"
            />
            {eduItems.map((item) => (
              <div
                key={item.id}
                data-anime="exp"
                className="relative rounded-lg border border-white/[0.08] bg-surface/85 p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-rim/45 hover:bg-surface-hover hover:shadow-[0_10px_28px_rgba(0,229,255,0.1)]"
              >
                <span
                  className="absolute -left-[30px] top-6 h-3 w-3 rounded-full border-2 border-canvas bg-cyan shadow-[0_0_10px_rgba(56,189,248,0.7)]"
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-base font-semibold text-ink">{item.role}</h4>
                  <span className="rounded border border-white/10 bg-canvas px-2.5 py-0.5 font-mono text-xs text-cyan">
                    {item.start_date} – {item.end_date || 'Present'}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-ink-secondary">{item.organization}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{item.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
