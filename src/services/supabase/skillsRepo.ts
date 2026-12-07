import type { Skill } from '../../types/portfolio';
import { FALLBACK_PORTFOLIO_DATA } from '../../data/fallbackData';
import { normalizeError } from '../../utils/sanitize';
import { getSupabaseClient } from './client';

const SKILL_COLUMNS = 'id, group_name, items, accent_tone, is_published, display_order';

let cachedPublishedSkills: Skill[] | null = null;

export const skillsRepository = {
  invalidateCache(): void {
    cachedPublishedSkills = null;
  },

  async getPublishedSkills(): Promise<{ data: Skill[]; fromFallback: boolean }> {
    if (cachedPublishedSkills) {
      return { data: cachedPublishedSkills, fromFallback: false };
    }

    const client = getSupabaseClient();
    if (!client) {
      return { data: FALLBACK_PORTFOLIO_DATA.skills, fromFallback: true };
    }

    try {
      const { data, error } = await client
        .from('skills')
        .select(SKILL_COLUMNS)
        .eq('is_published', true)
        .order('display_order', { ascending: true });

      if (error || !data) {
        return { data: FALLBACK_PORTFOLIO_DATA.skills, fromFallback: true };
      }

      cachedPublishedSkills = data as Skill[];
      return { data: cachedPublishedSkills, fromFallback: false };
    } catch {
      return { data: FALLBACK_PORTFOLIO_DATA.skills, fromFallback: true };
    }
  },

  async getAllSkillsAdmin(): Promise<Skill[]> {
    const client = getSupabaseClient();
    if (!client) return FALLBACK_PORTFOLIO_DATA.skills;

    const { data, error } = await client
      .from('skills')
      .select(SKILL_COLUMNS)
      .order('display_order', { ascending: true });

    if (error) throw new Error(normalizeError(error, 'Failed to fetch skills'));
    return (data as Skill[]) ?? [];
  },

  async upsertSkill(skill: Omit<Skill, 'id'> & { id?: string }): Promise<Skill> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured.');

    const { data, error } = await client
      .from('skills')
      .upsert(skill)
      .select(SKILL_COLUMNS)
      .single();

    if (error) throw new Error(normalizeError(error, 'Failed to save skill group'));
    this.invalidateCache();
    return data as Skill;
  },

  async deleteSkill(id: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured.');

    const { error } = await client.from('skills').delete().eq('id', id);
    if (error) throw new Error(normalizeError(error, 'Failed to delete skill group'));
    this.invalidateCache();
  },
};
