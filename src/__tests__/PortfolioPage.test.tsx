import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { FALLBACK_PORTFOLIO_DATA } from '../data/fallbackData';
import { PublicPortfolioPage } from '../features/portfolio/PublicPortfolioPage';

vi.mock('../components/SpaceCanvas3D', () => ({
  SpaceCanvas3D: () => <div data-testid="space-canvas-mock" />,
}));

vi.mock('animejs', () => ({
  animate: vi.fn(() => ({ cancel: vi.fn() })),
  stagger: vi.fn(() => 0),
}));

vi.mock('../services/supabase', () => ({
  authService: {
    isConfigured: () => false,
    getSession: vi.fn().mockResolvedValue(null),
    signIn: vi.fn(),
    signOut: vi.fn(),
    onAuthStateChange: vi.fn(() => () => {}),
  },
  profileRepository: {
    getPublicProfile: vi.fn().mockResolvedValue({
      data: FALLBACK_PORTFOLIO_DATA.profile,
      fromFallback: true,
    }),
  },
  projectsRepository: {
    getPublishedProjects: vi.fn().mockResolvedValue({
      data: FALLBACK_PORTFOLIO_DATA.projects,
      fromFallback: true,
    }),
  },
  experienceRepository: {
    getPublishedExperience: vi.fn().mockResolvedValue({
      data: FALLBACK_PORTFOLIO_DATA.experience,
      fromFallback: true,
    }),
  },
  skillsRepository: {
    getPublishedSkills: vi.fn().mockResolvedValue({
      data: FALLBACK_PORTFOLIO_DATA.skills,
      fromFallback: true,
    }),
  },
}));

describe('PublicPortfolioPage', () => {
  it('renders portfolio sections from fallback data and filters projects by category', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <PublicPortfolioPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Charuka Mayura Bandara' })).toBeInTheDocument();
    });

    expect(screen.getByText('DocuAgent AI v2')).toBeInTheDocument();
    expect(screen.getByText('Lanka Microfinance AI')).toBeInTheDocument();

    const mlTab = screen.getByRole('tab', { name: 'ML & Data Science' });
    await user.click(mlTab);

    expect(screen.getByText('Lanka Microfinance AI')).toBeInTheDocument();
    expect(screen.queryByText('DocuAgent AI v2')).not.toBeInTheDocument();
  });
});
