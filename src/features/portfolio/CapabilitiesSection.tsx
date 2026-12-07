import { useRef } from 'react';
import { useAnimeSequence } from '../../hooks/useAnimeSequence';
import type { Skill } from '../../types/portfolio';

interface CapabilitiesSectionProps {
  skills: Skill[];
}

export function CapabilitiesSection({ skills }: CapabilitiesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useAnimeSequence(sectionRef, { selector: '[data-anime="skill"]', staggerMs: 80, duration: 540 }, [
    skills.length,
  ]);

  return (
    <section ref={sectionRef} id="capabilities" className="mx-auto max-w-6xl border-t border-white/[0.08] px-4 py-20 sm:px-6">
      <div className="mb-12">
        <p className="font-mono text-xs uppercase tracking-widest text-cyan-rim">
          // TECHNICAL_CAPABILITIES
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
          Core Engineering Stack
        </h2>
      </div>

      <div className="perspective-1200 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {skills.map((group) => {
          const isCyan = group.accent_tone === 'cyan';
          return (
            <div
              key={group.id}
              data-anime="skill"
              className={`rounded-lg border border-white/[0.08] bg-surface/85 p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-surface-hover ${
                isCyan
                  ? 'hover:border-cyan-rim/50 hover:shadow-[0_12px_30px_rgba(0,229,255,0.12)]'
                  : 'hover:border-cosmic/60 hover:shadow-[0_12px_30px_rgba(112,66,248,0.15)]'
              }`}
            >
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3
                  className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                    isCyan ? 'text-cyan-rim' : 'text-emerald'
                  }`}
                >
                  {group.group_name}
                </h3>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isCyan
                      ? 'bg-cyan-rim shadow-[0_0_8px_rgba(0,229,255,0.85)]'
                      : 'bg-emerald shadow-[0_0_8px_rgba(16,185,129,0.85)]'
                  }`}
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded border border-white/10 bg-canvas/80 px-2.5 py-1 font-mono text-xs text-ink-secondary transition-colors hover:border-cyan-rim/40 hover:text-ink"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
