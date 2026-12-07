import { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, FolderGit2, X } from 'lucide-react';
import { ProjectThumbnail } from '../../components/PlaceholderVisuals';
import { PROJECT_CATEGORIES, type ProjectCategoryFilter } from '../../config/constants';
import { useAnimeSequence } from '../../hooks/useAnimeSequence';
import { useParallax } from '../../hooks/useParallax';
import { useTilt3D } from '../../hooks/useTilt3D';
import type { Project } from '../../types/portfolio';
import { sanitizeHtml, validateUrl } from '../../utils/sanitize';

interface ProjectsSectionProps {
  projects: Project[];
}

interface TiltProjectCardProps {
  project: Project;
  isHeroBento: boolean;
  onSelect: (project: Project) => void;
}

function TiltProjectCard({ project, isHeroBento, onSelect }: TiltProjectCardProps) {
  const cardTilt = useTilt3D({ maxTilt: 4.5, perspective: 1000, scale: 1.015 });
  const safeRepo = validateUrl(project.repo_url);
  const safeLive = validateUrl(project.live_url);

  return (
    <article
      data-anime="project"
      style={cardTilt.style}
      {...cardTilt.handlers}
      className={`group relative flex flex-col overflow-hidden rounded-lg border bg-surface/85 backdrop-blur-md transition-colors duration-300 hover:border-cyan-rim/50 hover:bg-surface-hover hover:shadow-[0_12px_32px_rgba(112,66,248,0.16)] ${
        isHeroBento ? 'border-cosmic/45 lg:col-span-2' : 'border-white/[0.08]'
      }`}
    >
      {/* Subtle Specular Glare Overlay */}
      {!cardTilt.isReducedMotion && cardTilt.tilt.isHovered && (
        <div
          className="pointer-events-none absolute inset-0 z-20 opacity-40"
          style={{
            background:
              'radial-gradient(circle 220px at var(--glare-x) var(--glare-y), rgba(56,189,248,0.14), transparent 70%)',
          }}
          aria-hidden="true"
        />
      )}

      <button
        type="button"
        onClick={() => onSelect(project)}
        className="text-left focus:outline-none"
        aria-label={`Open case study for ${project.title}`}
      >
        <ProjectThumbnail
          thumbnailUrl={project.thumbnail_url}
          title={project.title}
          category={project.category}
        />
      </button>

      <div className="relative z-10 flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-cyan">
            {project.category}
          </span>
          {project.is_featured && (
            <span className="rounded border border-emerald/30 bg-emerald/10 px-2 py-0.5 font-mono text-[10px] text-emerald">
              FEATURED
            </span>
          )}
        </div>

        <h3 className="font-display text-lg font-semibold tracking-tight text-ink">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="text-left transition-colors hover:text-emerald"
          >
            {project.title}
          </button>
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-secondary">{project.summary}</p>

        {project.metrics_highlight && (
          <div className="mt-4 rounded border-l-2 border-emerald bg-canvas/70 px-3 py-2 font-mono text-xs text-ink">
            {project.metrics_highlight}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tech_stack.slice(0, isHeroBento ? 7 : 5).map((tech) => (
            <span
              key={tech}
              className="rounded border border-white/10 bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-muted"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-xs">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="text-emerald hover:underline"
          >
            Case Study &rarr;
          </button>

          <div className="flex items-center gap-3">
            {safeRepo && (
              <a
                href={safeRepo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ink-secondary hover:text-ink"
                aria-label={`${project.title} GitHub repository`}
              >
                <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Repo</span>
              </a>
            )}
            {safeLive && (
              <a
                href={safeLive}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-cyan hover:underline"
                aria-label={`${project.title} live demo`}
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Demo</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState<ProjectCategoryFilter>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const gridParallax = useParallax({ scrollFactor: 0.04, maxOffset: 8 });

  useAnimeSequence(
    sectionRef,
    { selector: '[data-anime="project"]', staggerMs: 65, duration: 520 },
    [activeCategory, projects.length],
  );

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [activeCategory, projects]);

  return (
    <section ref={sectionRef} id="projects" className="mx-auto max-w-6xl border-t border-white/[0.08] px-4 py-20 sm:px-6">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-emerald">
            // SELECTED_SYSTEMS
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Projects &amp; Case Studies
          </h2>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
          {PROJECT_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
                  isActive
                    ? 'border-emerald/60 bg-emerald/15 text-emerald'
                    : 'border-white/10 bg-surface text-ink-secondary hover:border-white/25 hover:text-ink'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="rounded-lg border border-white/[0.08] bg-surface p-10 text-center font-mono text-sm text-ink-muted">
          No published projects in {activeCategory} yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" style={gridParallax.mid.style}>
          {filteredProjects.map((project, index) => (
            <TiltProjectCard
              key={project.id}
              project={project}
              isHeroBento={activeCategory === 'All' && project.is_featured && index === 0}
              onSelect={setSelectedProject}
            />
          ))}
        </div>
      )}

      {/* Glassmorphic 3D Depth-of-Field Case Study Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="animate-cinematic-modal max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-emerald/35 bg-surface/95 p-6 shadow-2xl backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-wider text-cyan">
                  {selectedProject.category}
                </span>
                <h3 id="case-study-title" className="mt-1 font-display text-2xl font-bold text-ink">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-1 font-mono text-xs text-ink-secondary hover:text-ink"
                aria-label="Close case study"
              >
                <span>[ESC]</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div
              className="space-y-3 text-sm leading-relaxed text-ink-secondary [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink"
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(selectedProject.case_study_md || `<p>${selectedProject.summary}</p>`),
              }}
            />

            <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-4">
              {selectedProject.tech_stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-white/10 bg-canvas px-2.5 py-1 font-mono text-xs text-ink-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
