import type { Experience } from '../../types/portfolio';
import { FALLBACK_PORTFOLIO_DATA } from '../../data/fallbackData';
import { normalizeError } from '../../utils/sanitize';
import { getSupabaseClient } from './client';

const EXPERIENCE_COLUMNS =
  'id, role, organization, location, start_date, end_date, is_current, summary, highlights, entry_type, is_published, display_order';

let cachedPublishedExperience: Experience[] | null = null;

export const experienceRepository = {
  invalidateCache(): void {
    cachedPublishedExperience = null;
  },

  async getPublishedExperience(): Promise<{ data: Experience[]; fromFallback: boolean }> {
    if (cachedPublishedExperience) {
      return { data: cachedPublishedExperience, fromFallback: false };
    }

    const client = getSupabaseClient();
    if (!client) {
      return { data: FALLBACK_PORTFOLIO_DATA.experience, fromFallback: true };
    }

    try {
      const { data, error } = await client
        .from('experience')
        .select(EXPERIENCE_COLUMNS)
        .eq('is_published', true)
        .order('display_order', { ascending: true });

      if (error || !data) {
        return { data: FALLBACK_PORTFOLIO_DATA.experience, fromFallback: true };
      }

      cachedPublishedExperience = data as Experience[];
      return { data: cachedPublishedExperience, fromFallback: false };
    } catch {
      return { data: FALLBACK_PORTFOLIO_DATA.experience, fromFallback: true };
    }
  },

  async getAllExperienceAdmin(): Promise<Experience[]> {
    const client = getSupabaseClient();
    if (!client) return FALLBACK_PORTFOLIO_DATA.experience;

    const { data, error } = await client
      .from('experience')
      .select(EXPERIENCE_COLUMNS)
      .order('display_order', { ascending: true });

    if (error) throw new Error(normalizeError(error, 'Failed to fetch experience'));
    return (data as Experience[]) ?? [];
  },

  async upsertExperience(entry: Omit<Experience, 'id'> & { id?: string }): Promise<Experience> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured.');

    const { data, error } = await client
      .from('experience')
      .upsert(entry)
      .select(EXPERIENCE_COLUMNS)
      .single();

    if (error) throw new Error(normalizeError(error, 'Failed to save experience entry'));
    this.invalidateCache();
    return data as Experience;
  },

  async deleteExperience(id: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured.');

    const { error } = await client.from('experience').delete().eq('id', id);
    if (error) throw new Error(normalizeError(error, 'Failed to delete experience entry'));
    this.invalidateCache();
  },
};
