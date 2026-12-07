import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { FALLBACK_PORTFOLIO_DATA } from '../data/fallbackData';
import { AdminWorkspace } from '../features/admin/AdminWorkspace';

const mockSignIn = vi.fn().mockResolvedValue({ user: { email: 'admin@test.com' } });
const mockSignOut = vi.fn().mockResolvedValue(undefined);
const mockGetSession = vi.fn();
const mockUpsertProject = vi.fn().mockImplementation(async (p) => ({ ...p, id: p.id || 'new-1' }));

vi.mock('../services/supabase', () => ({
  authService: {
    isConfigured: () => true,
    getSession: () => mockGetSession(),
    signIn: (...args: unknown[]) => mockSignIn(...args),
    signOut: () => mockSignOut(),
    onAuthStateChange: vi.fn(() => () => {}),
  },
  profileRepository: {
    getPublicProfile: vi.fn().mockResolvedValue({
      data: FALLBACK_PORTFOLIO_DATA.profile,
      fromFallback: true,
    }),
    updateProfile: vi.fn().mockResolvedValue(FALLBACK_PORTFOLIO_DATA.profile),
  },
  projectsRepository: {
    getAllProjectsAdmin: vi.fn().mockResolvedValue(FALLBACK_PORTFOLIO_DATA.projects),
    upsertProject: (p: unknown) => mockUpsertProject(p),
    deleteProject: vi.fn().mockResolvedValue(undefined),
  },
  experienceRepository: {
    getAllExperienceAdmin: vi.fn().mockResolvedValue(FALLBACK_PORTFOLIO_DATA.experience),
    upsertExperience: vi.fn(),
    deleteExperience: vi.fn(),
  },
  skillsRepository: {
    getAllSkillsAdmin: vi.fn().mockResolvedValue(FALLBACK_PORTFOLIO_DATA.skills),
    upsertSkill: vi.fn(),
    deleteSkill: vi.fn(),
  },
  storageService: {
    uploadFile: vi.fn().mockResolvedValue('https://example.com/file.png'),
  },
}));

describe('AdminWorkspace', () => {
  it('shows login gate when unauthenticated and hides CRUD workspace', async () => {
    mockGetSession.mockResolvedValueOnce(null);

    render(
      <MemoryRouter>
        <AdminWorkspace />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Supabase Auth Required')).toBeInTheDocument();
    });
    expect(screen.queryByText('ADMIN_CONSOLE')).not.toBeInTheDocument();
  });

  it('renders CRUD workspace when authenticated and allows project publish toggle', async () => {
    const user = userEvent.setup();
    mockGetSession.mockResolvedValueOnce({ user: { email: 'admin@test.com' } });

    render(
      <MemoryRouter>
        <AdminWorkspace />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('ADMIN_CONSOLE')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Projects' }));

    await waitFor(() => {
      expect(screen.getByText('DocuAgent AI v2')).toBeInTheDocument();
    });

    const unpublishButtons = screen.getAllByRole('button', { name: 'Unpublish' });
    await user.click(unpublishButtons[0]);

    expect(mockUpsertProject).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'DocuAgent AI v2', is_published: false }),
    );
  });
});
