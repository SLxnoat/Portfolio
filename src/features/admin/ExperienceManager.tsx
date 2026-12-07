import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Experience, ExperienceEntryType } from '../../types/portfolio';
import { normalizeError } from '../../utils/sanitize';

interface ExperienceManagerProps {
  experience: Experience[];
  onSave: (entry: Omit<Experience, 'id'> & { id?: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onReorder: (updated: Experience[]) => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ExperienceManager({
  experience,
  onSave,
  onDelete,
  onReorder,
  onNotify,
}: ExperienceManagerProps) {
  const [editing, setEditing] = useState<(Omit<Experience, 'id'> & { id?: string }) | null>(null);
  const [highlightsText, setHighlightsText] = useState('');

  const openNew = () => {
    setEditing({
      role: '',
      organization: '',
      location: 'Sri Lanka',
      start_date: '',
      end_date: null,
      is_current: false,
      summary: '',
      highlights: [],
      entry_type: 'work',
      is_published: true,
      display_order: experience.length,
    });
    setHighlightsText('');
  };

  const openEdit = (item: Experience) => {
    setEditing({ ...item });
    setHighlightsText(item.highlights.join(', '));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const highlights = highlightsText
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean);
      await onSave({ ...editing, highlights });
      setEditing(null);
      onNotify('Experience entry saved.');
    } catch (err) {
      onNotify(normalizeError(err, 'Failed to save experience'), true);
    }
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= experience.length) return;
    const copy = [...experience];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    await onReorder(copy.map((e, i) => ({ ...e, display_order: i })));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-ink-secondary">{experience.length} timeline entries</p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-md bg-emerald px-3.5 py-2 text-xs font-semibold text-canvas"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Entry</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-emerald/40 bg-canvas p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="exp-role" className="mb-1 block font-mono text-xs text-ink-secondary">
                Role / Degree
              </label>
              <input
                id="exp-role"
                type="text"
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
                required
              />
            </div>

            <div>
              <label htmlFor="exp-org" className="mb-1 block font-mono text-xs text-ink-secondary">
                Organization / Institution
              </label>
              <input
                id="exp-org"
                type="text"
                value={editing.organization}
                onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="exp-type" className="mb-1 block font-mono text-xs text-ink-secondary">
                Entry Type
              </label>
              <select
                id="exp-type"
                value={editing.entry_type}
                onChange={(e) => setEditing({ ...editing, entry_type: e.target.value as ExperienceEntryType })}
                className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
              >
                <option value="work">Work</option>
                <option value="education">Education</option>
              </select>
            </div>

            <div>
              <label htmlFor="exp-start" className="mb-1 block font-mono text-xs text-ink-secondary">
                Start Date
              </label>
              <input
                id="exp-start"
                type="text"
                value={editing.start_date}
                onChange={(e) => setEditing({ ...editing, start_date: e.target.value })}
                className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
                required
              />
            </div>

            <div>
              <label htmlFor="exp-end" className="mb-1 block font-mono text-xs text-ink-secondary">
                End Date
              </label>
              <input
                id="exp-end"
                type="text"
                value={editing.end_date || ''}
                onChange={(e) => setEditing({ ...editing, end_date: e.target.value || null })}
                className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
              />
            </div>
          </div>

          <div>
            <label htmlFor="exp-summary" className="mb-1 block font-mono text-xs text-ink-secondary">
              Summary
            </label>
            <textarea
              id="exp-summary"
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
              required
            />
          </div>

          <div>
            <label htmlFor="exp-highlights" className="mb-1 block font-mono text-xs text-ink-secondary">
              Highlights (comma separated)
            </label>
            <input
              id="exp-highlights"
              type="text"
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 font-mono text-xs text-ink">
              <input
                type="checkbox"
                checked={editing.is_current}
                onChange={(e) => setEditing({ ...editing, is_current: e.target.checked })}
                className="h-4 w-4 accent-emerald"
              />
              <span>Current Role</span>
            </label>
            <label className="inline-flex items-center gap-2 font-mono text-xs text-ink">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="h-4 w-4 accent-emerald"
              />
              <span>Published</span>
            </label>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="rounded-md bg-emerald px-4 py-2 text-xs font-semibold text-canvas">
              Save Entry
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-md border border-white/15 px-4 py-2 text-xs text-ink-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {experience.map((item, index) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-canvas p-4"
          >
            <div>
              <p className="font-display text-sm font-semibold text-ink">
                {item.role} <span className="font-mono text-xs text-cyan">@ {item.organization}</span>
              </p>
              <p className="font-mono text-xs text-ink-muted">
                {item.entry_type} · {item.start_date} – {item.is_current ? 'Present' : item.end_date || ''}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void onSave({ ...item, is_published: !item.is_published })}
                className="rounded border border-white/10 px-2.5 py-1 font-mono text-[11px] text-ink-secondary hover:border-emerald hover:text-ink"
              >
                {item.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={() => void moveOrder(index, -1)}
                disabled={index === 0}
                className="rounded border border-white/10 p-1.5 text-ink-secondary disabled:opacity-30"
                aria-label={`Move ${item.role} up`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void moveOrder(index, 1)}
                disabled={index === experience.length - 1}
                className="rounded border border-white/10 p-1.5 text-ink-secondary disabled:opacity-30"
                aria-label={`Move ${item.role} down`}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="rounded border border-white/10 p-1.5 text-ink-secondary hover:text-ink"
                aria-label={`Edit ${item.role}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete "${item.role}"?`)) {
                    void onDelete(item.id);
                  }
                }}
                className="rounded border border-white/10 p-1.5 text-red-400 hover:border-red-400"
                aria-label={`Delete ${item.role}`}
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
