import { useCallback, useEffect, useState } from 'react';
import { FALLBACK_PORTFOLIO_DATA } from '../data/fallbackData';
import {
  experienceRepository,
  profileRepository,
  projectsRepository,
  skillsRepository,
} from '../services/supabase';
import type { PortfolioSnapshot } from '../types/portfolio';

export interface UsePortfolioDataResult {
  data: PortfolioSnapshot;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

export function usePortfolioData(): UsePortfolioDataResult {
  const [data, setData] = useState<PortfolioSnapshot>(FALLBACK_PORTFOLIO_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const [profileRes, projectsRes, expRes, skillsRes] = await Promise.all([
        profileRepository.getPublicProfile(),
        projectsRepository.getPublishedProjects(),
        experienceRepository.getPublishedExperience(),
        skillsRepository.getPublishedSkills(),
      ]);

      const anyLive =
        !profileRes.fromFallback ||
        !projectsRes.fromFallback ||
        !expRes.fromFallback ||
        !skillsRes.fromFallback;

      setData({
        profile: profileRes.data,
        projects: projectsRes.data,
        experience: expRes.data,
        skills: skillsRes.data,
        source: anyLive ? 'supabase' : 'fallback',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { data, isLoading, refresh };
}
