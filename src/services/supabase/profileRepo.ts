import type { ProfileSettings } from '../../types/portfolio';
import { FALLBACK_PORTFOLIO_DATA } from '../../data/fallbackData';
import { validateUrl, normalizeError } from '../../utils/sanitize';
import { getSupabaseClient } from './client';

const PROFILE_COLUMNS =
  'id, full_name, monogram, headline, specialization_tags, bio, availability_text, is_available, location, email, avatar_url, resume_url, version_tag, social_links, updated_at';

let cachedProfile: ProfileSettings | null = null;

export const profileRepository = {
  invalidateCache(): void {
    cachedProfile = null;
  },

  async getPublicProfile(): Promise<{ data: ProfileSettings; fromFallback: boolean }> {
    if (cachedProfile) {
      return { data: cachedProfile, fromFallback: false };
    }

    const client = getSupabaseClient();
    if (!client) {
      return { data: FALLBACK_PORTFOLIO_DATA.profile, fromFallback: true };
    }

    try {
      const { data, error } = await client
        .from('profile_settings')
        .select(PROFILE_COLUMNS)
        .limit(1)
        .maybeSingle();

      if (error || !data) {
        return { data: FALLBACK_PORTFOLIO_DATA.profile, fromFallback: true };
      }

      const profile = data as ProfileSettings;
      cachedProfile = profile;
      return { data: profile, fromFallback: false };
    } catch {
      return { data: FALLBACK_PORTFOLIO_DATA.profile, fromFallback: true };
    }
  },

  async updateProfile(profile: ProfileSettings): Promise<ProfileSettings> {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
    }

    const sanitizedSocialLinks = (profile.social_links || []).map((link, idx) => ({
      ...link,
      url: validateUrl(link.url) ?? 'https://github.com',
      display_order: idx,
    }));

    const payload: ProfileSettings = {
      ...profile,
      avatar_url: profile.avatar_url ? validateUrl(profile.avatar_url) : null,
      resume_url: profile.resume_url ? validateUrl(profile.resume_url) : null,
      social_links: sanitizedSocialLinks,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await client
      .from('profile_settings')
      .upsert(payload, { onConflict: 'id' })
      .select(PROFILE_COLUMNS)
      .single();

    if (error) {
      throw new Error(normalizeError(error, 'Failed to update profile'));
    }

    cachedProfile = data as ProfileSettings;
    return cachedProfile;
  },
};
