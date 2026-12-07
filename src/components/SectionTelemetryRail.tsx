import { useEffect, useState } from 'react';

const SECTIONS = [
  { id: 'top', label: '01 // HERO' },
  { id: 'projects', label: '02 // WORK' },
  { id: 'experience', label: '03 // TIMELINE' },
  { id: 'capabilities', label: '04 // STACK' },
] as const;

export function SectionTelemetryRail() {
  const [activeId, setActiveId] = useState<string>('top');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <aside
      className="fixed right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      aria-label="Section telemetry navigation"
    >
      <div className="rounded-lg border border-white/[0.08] bg-surface/80 p-3 backdrop-blur-md">
        <div className="mb-2 border-b border-white/[0.08] pb-1.5 text-right font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          TELEMETRY
        </div>
        <ul className="space-y-2">
          {SECTIONS.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <li key={sec.id}>
                <a
                  href={`#${sec.id}`}
                  className={`flex items-center justify-end gap-2 font-mono text-[11px] transition-colors ${
                    isActive ? 'text-emerald' : 'text-ink-muted hover:text-ink-secondary'
                  }`}
                >
                  <span>{sec.label}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                      isActive ? 'bg-emerald shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-white/15'
                    }`}
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
