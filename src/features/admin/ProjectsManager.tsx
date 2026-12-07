import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { ProjectThumbnail } from '../../components/PlaceholderVisuals';
import { storageService } from '../../services/supabase';
import type { Project, ProjectCategory } from '../../types/portfolio';
import { normalizeError } from '../../utils/sanitize';

interface ProjectsManagerProps {
  projects: Project[];
  onSave: (project: Omit<Project, 'id'> & { id?: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onReorder: (updated: Project[]) => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const CATEGORIES: ProjectCategory[] = [
  'Agentic AI',
  'Computer Vision',
  'ML & Data Science',
  'Systems',
];

function createEmptyProject(order: number): Omit<Project, 'id'> {
  return {
    title: '',
    slug: '',
    category: 'Agentic AI',
    summary: '',
    case_study_md: '',
    tech_stack: [],
    metrics_highlight: '',
    thumbnail_url: null,
    repo_url: null,
    live_url: null,
    is_featured: false,
    is_published: true,
    display_order: order,
  };
}

export function ProjectsManager({
  projects,
  onSave,
  onDelete,
  onReorder,
  onNotify,
}: ProjectsManagerProps) {
  const [editing, setEditing] = useState<(Omit<Project, 'id'> & { id?: string }) | null>(null);
  const [techInput, setTechInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadingThumb, setUploadingThumb] = useState(false);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tech_stack.some((t) => t.toLowerCase().includes(q)),
    );
  }, [projects, searchQuery]);

  const openNew = () => {
    setEditing(createEmptyProject(projects.length));
    setTechInput('');
  };

  const openEdit = (proj: Project) => {
    setEditing({ ...proj });
    setTechInput(proj.tech_stack.join(', '));
  };

  const handleThumbUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingThumb(true);
    try {
      const url = await storageService.uploadFile(file, 'thumbnails', 'image');
      setEditing({ ...editing, thumbnail_url: url });
      onNotify('Thumbnail uploaded.');
    } catch (err) {
      onNotify(normalizeError(err, 'Thumbnail upload failed'), true);
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const techStack = techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const slug =
        editing.slug.trim() ||
        editing.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      await onSave({ ...editing, slug, tech_stack: techStack });
      setEditing(null);
      onNotify('Project saved.');
    } catch (err) {
      onNotify(normalizeError(err, 'Failed to save project'), true);
    }
  };

  const handleDeleteClick = (proj: Project) => {
    if (window.confirm(`Delete "${proj.title}"? This action cannot be undone.`)) {
      void onDelete(proj.id);
    }
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    await onReorder(copy.map((p, i) => ({ ...p, display_order: i })));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects or tech..."
            aria-label="Search projects"
            className="w-full rounded-md border border-white/10 bg-surface py-2 pl-9 pr-3 text-xs text-ink outline-none focus:border-emerald"
          />
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-md bg-emerald px-4 py-2 text-xs font-semibold text-canvas hover:bg-emerald/90"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Project</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-emerald/40 bg-surface p-6">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald">
              {editing.id ? `Editing: ${editing.title || 'Project'}` : 'Create New Project'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="font-mono text-xs text-ink-muted hover:text-ink"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-title" className="mb-1 block font-mono text-xs text-ink-secondary">
                    Title
                  </label>
                  <input
                    id="proj-title"
                    type="text"
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="proj-cat" className="mb-1 block font-mono text-xs text-ink-secondary">
                    Category
                  </label>
                  <select
                    id="proj-cat"
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value as ProjectCategory })}
                    className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="proj-summary" className="mb-1 block font-mono text-xs text-ink-secondary">
                  Summary
                </label>
                <textarea
                  id="proj-summary"
                  rows={2}
                  value={editing.summary}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
                  required
                />
              </div>

              <div>
                <label htmlFor="proj-case" className="mb-1 block font-mono text-xs text-ink-secondary">
                  Case Study (HTML/Markdown)
                </label>
                <textarea
                  id="proj-case"
                  rows={3}
                  value={editing.case_study_md}
                  onChange={(e) => setEditing({ ...editing, case_study_md: e.target.value })}
                  className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-tech" className="mb-1 block font-mono text-xs text-ink-secondary">
                    Tech Stack (comma separated)
                  </label>
                  <input
                    id="proj-tech"
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    placeholder="Python, LangGraph, React"
                    className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
                  />
                </div>

                <div>
                  <label htmlFor="proj-metrics" className="mb-1 block font-mono text-xs text-ink-secondary">
                    Metrics Highlight
                  </label>
                  <input
                    id="proj-metrics"
                    type="text"
                    value={editing.metrics_highlight}
                    onChange={(e) => setEditing({ ...editing, metrics_highlight: e.target.value })}
                    placeholder="96% accuracy · 0.94 R²"
                    className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="proj-repo" className="mb-1 block font-mono text-xs text-ink-secondary">
                    Repo URL
                  </label>
                  <input
                    id="proj-repo"
                    type="url"
                    value={editing.repo_url || ''}
                    onChange={(e) => setEditing({ ...editing, repo_url: e.target.value || null })}
                    placeholder="https://github.com/..."
                    className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
                  />
                </div>

                <div>
                  <label htmlFor="proj-live" className="mb-1 block font-mono text-xs text-ink-secondary">
                    Live Demo URL
                  </label>
                  <input
                    id="proj-live"
                    type="url"
                    value={editing.live_url || ''}
                    onChange={(e) => setEditing({ ...editing, live_url: e.target.value || null })}
                    placeholder="https://..."
                    className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={editing.is_published}
                    onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                    className="h-4 w-4 accent-emerald"
                  />
                  <span>Published</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={editing.is_featured}
                    onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                    className="h-4 w-4 accent-emerald"
                  />
                  <span>Featured</span>
                </label>
              </div>
            </div>

            {/* Thumbnail Preview & Upload */}
            <div className="space-y-3 lg:col-span-4">
              <p className="font-mono text-xs text-ink-secondary">Thumbnail Preview (16:9)</p>
              <div className="overflow-hidden rounded-lg border border-white/10">
                <ProjectThumbnail
                  thumbnailUrl={editing.thumbnail_url}
                  title={editing.title || 'Preview'}
                  category={editing.category}
                />
              </div>
              <input
                id="proj-thumb"
                type="url"
                value={editing.thumbnail_url || ''}
                onChange={(e) => setEditing({ ...editing, thumbnail_url: e.target.value || null })}
                placeholder="Thumbnail URL (optional)"
                aria-label="Thumbnail URL"
                className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-xs text-ink"
              />
              <label className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded border border-dashed border-white/20 bg-canvas px-3 py-2.5 font-mono text-xs text-ink-secondary hover:border-emerald hover:text-ink">
                <Upload className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                <span>{uploadingThumb ? 'Uploading...' : 'Upload Thumbnail'}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleThumbUpload} />
              </label>
            </div>
          </div>

          <div className="flex gap-2 border-t border-white/[0.08] pt-4">
            <button type="submit" className="rounded-md bg-emerald px-5 py-2 text-xs font-semibold text-canvas hover:bg-emerald/90">
              Save Project
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-md border border-white/15 px-4 py-2 text-xs text-ink-secondary hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {filteredProjects.map((proj, index) => (
          <div
            key={proj.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-surface p-4 transition-colors hover:border-white/20"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-semibold text-ink">{proj.title}</span>
                <span className="rounded border border-white/10 px-2 py-0.5 font-mono text-[10px] text-cyan">
                  {proj.category}
                </span>
                {proj.is_featured && (
                  <span className="rounded border border-emerald/30 bg-emerald/10 px-2 py-0.5 font-mono text-[10px] text-emerald">
                    FEATURED
                  </span>
                )}
                {!proj.is_published && (
                  <span className="rounded border border-amber-500/40 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                    DRAFT
                  </span>
                )}
              </div>
              <p className="mt-1 truncate font-mono text-xs text-ink-muted">{proj.metrics_highlight}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void onSave({ ...proj, is_published: !proj.is_published })}
                className="rounded border border-white/10 px-2.5 py-1 font-mono text-[11px] text-ink-secondary hover:border-emerald hover:text-ink"
              >
                {proj.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={() => void moveOrder(index, -1)}
                disabled={index === 0 || Boolean(searchQuery)}
                className="rounded border border-white/10 p-1.5 text-ink-secondary disabled:opacity-30"
                aria-label={`Move ${proj.title} up`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void moveOrder(index, 1)}
                disabled={index === filteredProjects.length - 1 || Boolean(searchQuery)}
                className="rounded border border-white/10 p-1.5 text-ink-secondary disabled:opacity-30"
                aria-label={`Move ${proj.title} down`}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(proj)}
                className="rounded border border-white/10 p-1.5 text-ink-secondary hover:text-ink"
                aria-label={`Edit ${proj.title}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDeleteClick(proj)}
                className="rounded border border-white/10 p-1.5 text-red-400 hover:border-red-400"
                aria-label={`Delete ${proj.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
