import { STORAGE_CONFIG } from '../../config/constants';
import { normalizeError } from '../../utils/sanitize';
import { getSupabaseClient } from './client';

export type MediaKind = 'image' | 'resume';

export function validateMediaFile(file: File, kind: MediaKind): string | null {
  if (kind === 'image') {
    const allowed: readonly string[] = STORAGE_CONFIG.ALLOWED_IMAGE_TYPES;
    if (!allowed.includes(file.type)) {
      return 'Unsupported image format. Use JPEG, PNG, or WebP.';
    }
    if (file.size > STORAGE_CONFIG.MAX_IMAGE_BYTES) {
      return 'Image exceeds 2 MB limit.';
    }
    return null;
  }

  const allowedResume: readonly string[] = STORAGE_CONFIG.ALLOWED_RESUME_TYPES;
  if (!allowedResume.includes(file.type)) {
    return 'Resume must be a PDF file.';
  }
  if (file.size > STORAGE_CONFIG.MAX_RESUME_BYTES) {
    return 'Resume exceeds 5 MB limit.';
  }
  return null;
}

export const storageService = {
  async uploadFile(file: File, folder: 'avatars' | 'thumbnails' | 'resumes', kind: MediaKind): Promise<string> {
    const validationError = validateMediaFile(file, kind);
    if (validationError) {
      throw new Error(validationError);
    }

    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase Storage is unavailable without environment configuration.');
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || (kind === 'resume' ? 'pdf' : 'png');
    const safeName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await client.storage
      .from(STORAGE_CONFIG.BUCKET)
      .upload(safeName, file, { upsert: true, contentType: file.type });

    if (uploadError) {
      throw new Error(normalizeError(uploadError, 'Storage upload failed'));
    }

    const { data } = client.storage.from(STORAGE_CONFIG.BUCKET).getPublicUrl(safeName);
    return data.publicUrl;
  },

  async deleteFileByPath(path: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase Storage is unavailable.');

    const { error } = await client.storage.from(STORAGE_CONFIG.BUCKET).remove([path]);
    if (error) throw new Error(normalizeError(error, 'Failed to delete storage object'));
  },
};
