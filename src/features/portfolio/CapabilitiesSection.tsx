import type { Skill } from '../../types/portfolio';

interface CapabilitiesSectionProps {
  skills: Skill[];
}

export function CapabilitiesSection({ skills }: CapabilitiesSectionProps) {
  return (
    <section id="capabilities" className="mx-auto max-w-6xl border-t border-white/[0.08] px-4 py-20 sm:px-6">
      <div className="mb-12">
        <p className="font-mono text-xs uppercase tracking-widest text-emerald">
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
              className={`rounded-lg border border-white/[0.08] bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:bg-surface-hover ${
                isCyan
                  ? 'hover:border-cyan/45 hover:shadow-[0_12px_30px_rgba(56,189,248,0.08)]'
                  : 'hover:border-emerald/45 hover:shadow-[0_12px_30px_rgba(16,185,129,0.08)]'
              }`}
            >
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3
                  className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                    isCyan ? 'text-cyan' : 'text-emerald'
                  }`}
                >
                  {group.group_name}
                </h3>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isCyan
                      ? 'bg-cyan shadow-[0_0_8px_rgba(56,189,248,0.8)]'
                      : 'bg-emerald shadow-[0_0_8px_rgba(16,185,129,0.8)]'
                  }`}
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded border border-white/10 bg-canvas px-2.5 py-1 font-mono text-xs text-ink-secondary transition-colors hover:border-white/25 hover:text-ink"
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
