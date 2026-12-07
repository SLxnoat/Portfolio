import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Upload } from 'lucide-react';
import { AvatarFrame } from '../../components/PlaceholderVisuals';
import { storageService } from '../../services/supabase';
import type { ProfileSettings } from '../../types/portfolio';
import { normalizeError } from '../../utils/sanitize';

interface ProfileEditorProps {
  profile: ProfileSettings;
  onSave: (updated: ProfileSettings) => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ProfileEditor({ profile, onSave, onNotify }: ProfileEditorProps) {
  const [form, setForm] = useState<ProfileSettings>(profile);
  const [tagsText, setTagsText] = useState(profile.specialization_tags.join(', '));
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const publicUrl = await storageService.uploadFile(file, 'avatars', 'image');
      setForm((prev) => ({ ...prev, avatar_url: publicUrl }));
      onNotify('Avatar uploaded. Click Save Profile to publish.');
    } catch (err) {
      onNotify(normalizeError(err, 'Avatar upload failed'), true);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleResumeUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    try {
      const publicUrl = await storageService.uploadFile(file, 'resumes', 'resume');
      setForm((prev) => ({ ...prev, resume_url: publicUrl }));
      onNotify('Resume PDF uploaded. Click Save Profile to publish.');
    } catch (err) {
      onNotify(normalizeError(err, 'Resume upload failed'), true);
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedTags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await onSave({ ...form, specialization_tags: parsedTags });
      onNotify('Profile saved to database.');
    } catch (err) {
      onNotify(normalizeError(err, 'Failed to save profile'), true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="mb-1 block font-mono text-xs text-ink-secondary">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
              required
            />
          </div>

          <div>
            <label htmlFor="prof-monogram" className="mb-1 block font-mono text-xs text-ink-secondary">
              Monogram
            </label>
            <input
              id="prof-monogram"
              type="text"
              maxLength={4}
              value={form.monogram}
              onChange={(e) => setForm({ ...form, monogram: e.target.value.toUpperCase() })}
              className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-headline" className="mb-1 block font-mono text-xs text-ink-secondary">
            Headline
          </label>
          <input
            id="prof-headline"
            type="text"
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
            required
          />
        </div>

        <div>
          <label htmlFor="prof-tags" className="mb-1 block font-mono text-xs text-ink-secondary">
            Specialization Tags (comma separated)
          </label>
          <input
            id="prof-tags"
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
          />
        </div>

        <div>
          <label htmlFor="prof-bio" className="mb-1 block font-mono text-xs text-ink-secondary">
            Bio Summary
          </label>
          <textarea
            id="prof-bio"
            rows={4}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-location" className="mb-1 block font-mono text-xs text-ink-secondary">
              Location
            </label>
            <input
              id="prof-location"
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="mb-1 block font-mono text-xs text-ink-secondary">
              Contact Email
            </label>
            <input
              id="prof-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-avail-text" className="mb-1 block font-mono text-xs text-ink-secondary">
              Availability Text
            </label>
            <input
              id="prof-avail-text"
              type="text"
              value={form.availability_text}
              onChange={(e) => setForm({ ...form, availability_text: e.target.value })}
              className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
            />
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-ink">
              <input
                type="checkbox"
                checked={form.is_available}
                onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
                className="h-4 w-4 accent-emerald"
              />
              <span>Open to Work (Live Badge)</span>
            </label>
          </div>
        </div>

        <div>
          <label htmlFor="prof-resume-url" className="mb-1 block font-mono text-xs text-ink-secondary">
            Resume PDF URL (or upload below)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="prof-resume-url"
              type="url"
              value={form.resume_url || ''}
              onChange={(e) => setForm({ ...form, resume_url: e.target.value || null })}
              placeholder="https://..."
              className="flex-1 rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/15 bg-surface px-3 py-2 font-mono text-xs text-ink hover:border-emerald">
              <Upload className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
              <span>{uploadingResume ? 'Uploading...' : 'Upload PDF'}</span>
              <input type="file" accept="application/pdf" className="hidden" onChange={handleResumeUpload} />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-emerald px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-emerald/90 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      <div className="space-y-4 lg:col-span-4">
        <AvatarFrame avatarUrl={form.avatar_url} fullName={form.full_name} monogram={form.monogram} />
        <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-white/20 bg-canvas px-4 py-3 font-mono text-xs text-ink-secondary hover:border-emerald hover:text-ink">
          <Upload className="h-4 w-4 text-emerald" aria-hidden="true" />
          <span>{uploadingAvatar ? 'Uploading Avatar...' : 'Upload Avatar (JPG/PNG/WebP)'}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleAvatarUpload} />
        </label>
      </div>
    </form>
  );
}
