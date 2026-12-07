import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Skill } from '../../types/portfolio';
import { normalizeError } from '../../utils/sanitize';

interface SkillsManagerProps {
  skills: Skill[];
  onSave: (skill: Omit<Skill, 'id'> & { id?: string }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onReorder: (updated: Skill[]) => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function SkillsManager({
  skills,
  onSave,
  onDelete,
  onReorder,
  onNotify,
}: SkillsManagerProps) {
  const [editing, setEditing] = useState<(Omit<Skill, 'id'> & { id?: string }) | null>(null);
  const [itemsText, setItemsText] = useState('');

  const openNew = () => {
    setEditing({
      group_name: '',
      items: [],
      accent_tone: 'emerald',
      is_published: true,
      display_order: skills.length,
    });
    setItemsText('');
  };

  const openEdit = (skill: Skill) => {
    setEditing({ ...skill });
    setItemsText(skill.items.join(', '));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const items = itemsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await onSave({ ...editing, items });
      setEditing(null);
      onNotify('Skill group saved.');
    } catch (err) {
      onNotify(normalizeError(err, 'Failed to save skill group'), true);
    }
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= skills.length) return;
    const copy = [...skills];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    await onReorder(copy.map((s, i) => ({ ...s, display_order: i })));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-ink-secondary">{skills.length} capability groups</p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-md bg-emerald px-3.5 py-2 text-xs font-semibold text-canvas"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Skill Group</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-emerald/40 bg-canvas p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="skill-group" className="mb-1 block font-mono text-xs text-ink-secondary">
                Group Name
              </label>
              <input
                id="skill-group"
                type="text"
                value={editing.group_name}
                onChange={(e) => setEditing({ ...editing, group_name: e.target.value })}
                className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
                required
              />
            </div>

            <div>
              <label htmlFor="skill-tone" className="mb-1 block font-mono text-xs text-ink-secondary">
                Accent Tone
              </label>
              <select
                id="skill-tone"
                value={editing.accent_tone}
                onChange={(e) =>
                  setEditing({ ...editing, accent_tone: e.target.value as 'emerald' | 'cyan' })
                }
                className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
              >
                <option value="emerald">Emerald</option>
                <option value="cyan">Cyan</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="skill-items" className="mb-1 block font-mono text-xs text-ink-secondary">
              Skills (comma separated)
            </label>
            <textarea
              id="skill-items"
              rows={2}
              value={itemsText}
              onChange={(e) => setItemsText(e.target.value)}
              className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-sm text-ink"
              required
            />
          </div>

          <label className="inline-flex items-center gap-2 font-mono text-xs text-ink">
            <input
              type="checkbox"
              checked={editing.is_published}
              onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              className="h-4 w-4 accent-emerald"
            />
            <span>Published</span>
          </label>

          <div className="flex gap-2">
            <button type="submit" className="rounded-md bg-emerald px-4 py-2 text-xs font-semibold text-canvas">
              Save Group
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
        {skills.map((skill, index) => (
          <div
            key={skill.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-canvas p-4"
          >
            <div>
              <p className="font-mono text-xs font-semibold uppercase text-emerald">{skill.group_name}</p>
              <p className="mt-1 text-xs text-ink-secondary">{skill.items.join(' · ')}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void onSave({ ...skill, is_published: !skill.is_published })}
                className="rounded border border-white/10 px-2.5 py-1 font-mono text-[11px] text-ink-secondary hover:border-emerald"
              >
                {skill.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={() => void moveOrder(index, -1)}
                disabled={index === 0}
                className="rounded border border-white/10 p-1.5 text-ink-secondary disabled:opacity-30"
                aria-label={`Move ${skill.group_name} up`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void moveOrder(index, 1)}
                disabled={index === skills.length - 1}
                className="rounded border border-white/10 p-1.5 text-ink-secondary disabled:opacity-30"
                aria-label={`Move ${skill.group_name} down`}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEdit(skill)}
                className="rounded border border-white/10 p-1.5 text-ink-secondary hover:text-ink"
                aria-label={`Edit ${skill.group_name}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete "${skill.group_name}"?`)) {
                    void onDelete(skill.id);
                  }
                }}
                className="rounded border border-white/10 p-1.5 text-red-400 hover:border-red-400"
                aria-label={`Delete ${skill.group_name}`}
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
