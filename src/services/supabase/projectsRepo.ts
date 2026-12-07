import type { Project } from '../../types/portfolio';
import { FALLBACK_PORTFOLIO_DATA } from '../../data/fallbackData';
import { validateUrl, normalizeError } from '../../utils/sanitize';
import { getSupabaseClient } from './client';

const PROJECT_COLUMNS =
  'id, title, slug, category, summary, case_study_md, tech_stack, metrics_highlight, thumbnail_url, repo_url, live_url, is_featured, is_published, display_order';

let cachedPublishedProjects: Project[] | null = null;

export const projectsRepository = {
  invalidateCache(): void {
    cachedPublishedProjects = null;
  },

  async getPublishedProjects(): Promise<{ data: Project[]; fromFallback: boolean }> {
    if (cachedPublishedProjects) {
      return { data: cachedPublishedProjects, fromFallback: false };
    }

    const client = getSupabaseClient();
    if (!client) {
      return { data: FALLBACK_PORTFOLIO_DATA.projects, fromFallback: true };
    }

    try {
      const { data, error } = await client
        .from('projects')
        .select(PROJECT_COLUMNS)
        .eq('is_published', true)
        .order('display_order', { ascending: true });

      if (error || !data) {
        return { data: FALLBACK_PORTFOLIO_DATA.projects, fromFallback: true };
      }

      cachedPublishedProjects = data as Project[];
      return { data: cachedPublishedProjects, fromFallback: false };
    } catch {
      return { data: FALLBACK_PORTFOLIO_DATA.projects, fromFallback: true };
    }
  },

  async getAllProjectsAdmin(): Promise<Project[]> {
    const client = getSupabaseClient();
    if (!client) return FALLBACK_PORTFOLIO_DATA.projects;

    const { data, error } = await client
      .from('projects')
      .select(PROJECT_COLUMNS)
      .order('display_order', { ascending: true });

    if (error) throw new Error(normalizeError(error, 'Failed to fetch projects'));
    return (data as Project[]) ?? [];
  },

  async upsertProject(project: Omit<Project, 'id'> & { id?: string }): Promise<Project> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured.');

    const payload = {
      ...project,
      thumbnail_url: project.thumbnail_url ? validateUrl(project.thumbnail_url) : null,
      repo_url: project.repo_url ? validateUrl(project.repo_url) : null,
      live_url: project.live_url ? validateUrl(project.live_url) : null,
    };

    const { data, error } = await client
      .from('projects')
      .upsert(payload)
      .select(PROJECT_COLUMNS)
      .single();

    if (error) throw new Error(normalizeError(error, 'Failed to save project'));
    this.invalidateCache();
    return data as Project;
  },

  async deleteProject(id: string): Promise<void> {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase is not configured.');

    const { error } = await client.from('projects').delete().eq('id', id);
    if (error) throw new Error(normalizeError(error, 'Failed to delete project'));
    this.invalidateCache();
  },
};
