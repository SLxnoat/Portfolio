import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Cpu,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  LogOut,
  User,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ADMIN_SECTIONS, ROUTES, type AdminSectionId } from '../../config/constants';
import { FALLBACK_PORTFOLIO_DATA } from '../../data/fallbackData';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import {
  experienceRepository,
  profileRepository,
  projectsRepository,
  skillsRepository,
} from '../../services/supabase';
import type { Experience, ProfileSettings, Project, Skill } from '../../types/portfolio';
import { AdminLoginGate } from './AdminLoginGate';
import { ExperienceManager } from './ExperienceManager';
import { MediaManager } from './MediaManager';
import { ProfileEditor } from './ProfileEditor';
import { ProjectsManager } from './ProjectsManager';
import { SkillsManager } from './SkillsManager';

const SECTION_META: Record<
  AdminSectionId,
  { icon: typeof User; description: string }
> = {
  profile: {
    icon: User,
    description: 'Manage your hero headline, bio, availability status, avatar, resume, and social links.',
  },
  projects: {
    icon: FolderKanban,
    description: 'Create, edit, publish, reorder, and upload thumbnails for your portfolio projects.',
  },
  experience: {
    icon: Briefcase,
    description: 'Update your work experience and academic timeline entries.',
  },
  skills: {
    icon: Cpu,
    description: 'Organize your technical capability clusters and skill tags.',
  },
  media: {
    icon: ImageIcon,
    description: 'Upload avatars, project thumbnails, and resume PDFs to Supabase Storage.',
  },
};

export function AdminWorkspace() {
  const { session, isLoading: authLoading, isConfigured, signIn, signOut } = useAdminAuth();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState<AdminSectionId>('profile');
  const [profile, setProfile] = useState<ProfileSettings>(FALLBACK_PORTFOLIO_DATA.profile);
  const [projects, setProjects] = useState<Project[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    const [profRes, projList, expList, skillList] = await Promise.all([
      profileRepository.getPublicProfile(),
      projectsRepository.getAllProjectsAdmin(),
      experienceRepository.getAllExperienceAdmin(),
      skillsRepository.getAllSkillsAdmin(),
    ]);
    setProfile(profRes.data);
    setProjects(projList);
    setExperience(expList);
    setSkills(skillList);
  }, []);

  useEffect(() => {
    if (session) {
      void loadAll();
    }
  }, [session, loadAll]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas font-mono text-sm text-ink-secondary">
        Verifying session...
      </div>
    );
  }

  if (!session) {
    return (
      <AdminLoginGate
        isConfigured={isConfigured}
        onSignIn={async (email, password) => {
          await signIn(email, password);
        }}
      />
    );
  }

  const handleLogout = async () => {
    await signOut();
    navigate(ROUTES.HOME);
  };

  const publishedProjectsCount = projects.filter((p) => p.is_published).length;
  const activeSectionMeta = SECTION_META[activeSection];

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink md:flex-row">
      {/* Sidebar */}
      <aside className="w-full border-b border-white/[0.08] bg-surface p-5 md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="mb-6 border-b border-white/[0.08] pb-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald">
              ADMIN_CONSOLE
            </p>
            <span className="rounded-full border border-emerald/40 bg-emerald/10 px-2 py-0.5 font-mono text-[10px] text-emerald">
              {isConfigured ? 'LIVE DB' : 'LOCAL'}
            </span>
          </div>
          <p className="mt-1.5 truncate font-mono text-xs text-ink-muted">{session.user.email}</p>
        </div>

        <nav className="flex flex-wrap gap-1.5 md:flex-col" aria-label="Admin Sections">
          {ADMIN_SECTIONS.map((sec) => {
            const active = activeSection === sec.id;
            const Icon = SECTION_META[sec.id].icon;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`inline-flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left font-mono text-xs transition-colors ${
                  active
                    ? 'border border-emerald/40 bg-emerald/15 text-emerald'
                    : 'border border-transparent text-ink-secondary hover:bg-surface-hover hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-surface/60 px-6 py-4">
          <div>
            <h1 className="font-display text-xl font-bold text-ink">
              {ADMIN_SECTIONS.find((s) => s.id === activeSection)?.label}
            </h1>
            <p className="mt-0.5 text-xs text-ink-secondary">{activeSectionMeta.description}</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.HOME}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-canvas px-3.5 py-2 font-mono text-xs text-ink-secondary transition-colors hover:border-emerald/50 hover:text-ink"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Live Site</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/5 px-3.5 py-2 font-mono text-xs text-red-400 transition-colors hover:bg-red-500/15"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 space-y-6 p-6">
          {/* Quick Overview Stats */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-white/[0.08] bg-surface px-4 py-3">
              <p className="font-mono text-[11px] uppercase text-ink-muted">Projects</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">
                {publishedProjectsCount}{' '}
                <span className="font-mono text-xs font-normal text-ink-secondary">
                  published / {projects.length} total
                </span>
              </p>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-surface px-4 py-3">
              <p className="font-mono text-[11px] uppercase text-ink-muted">Timeline</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">
                {experience.length}{' '}
                <span className="font-mono text-xs font-normal text-ink-secondary">entries</span>
              </p>
            </div>
            <div className="rounded-lg border border-white/[0.08] bg-surface px-4 py-3">
              <p className="font-mono text-[11px] uppercase text-ink-muted">Capabilities</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">
                {skills.length}{' '}
                <span className="font-mono text-xs font-normal text-ink-secondary">skill groups</span>
              </p>
            </div>
          </div>

          {activeSection === 'profile' && (
            <ProfileEditor
              profile={profile}
              onSave={async (updated) => {
                const saved = await profileRepository.updateProfile(updated);
                setProfile(saved);
              }}
              onNotify={notify}
            />
          )}

          {activeSection === 'projects' && (
            <ProjectsManager
              projects={projects}
              onSave={async (proj) => {
                await projectsRepository.upsertProject(proj);
                await loadAll();
              }}
              onDelete={async (id) => {
                await projectsRepository.deleteProject(id);
                await loadAll();
                notify('Project deleted.');
              }}
              onReorder={async (reordered) => {
                setProjects(reordered);
                await Promise.all(reordered.map((p) => projectsRepository.upsertProject(p)));
                notify('Project order updated.');
              }}
              onNotify={notify}
            />
          )}

          {activeSection === 'experience' && (
            <ExperienceManager
              experience={experience}
              onSave={async (entry) => {
                await experienceRepository.upsertExperience(entry);
                await loadAll();
              }}
              onDelete={async (id) => {
                await experienceRepository.deleteExperience(id);
                await loadAll();
                notify('Experience entry deleted.');
              }}
              onReorder={async (reordered) => {
                setExperience(reordered);
                await Promise.all(reordered.map((e) => experienceRepository.upsertExperience(e)));
                notify('Timeline order updated.');
              }}
              onNotify={notify}
            />
          )}

          {activeSection === 'skills' && (
            <SkillsManager
              skills={skills}
              onSave={async (skill) => {
                await skillsRepository.upsertSkill(skill);
                await loadAll();
              }}
              onDelete={async (id) => {
                await skillsRepository.deleteSkill(id);
                await loadAll();
                notify('Skill group deleted.');
              }}
              onReorder={async (reordered) => {
                setSkills(reordered);
                await Promise.all(reordered.map((s) => skillsRepository.upsertSkill(s)));
                notify('Skill order updated.');
              }}
              onNotify={notify}
            />
          )}

          {activeSection === 'media' && <MediaManager onNotify={notify} />}
        </main>
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg border px-4 py-3 font-mono text-xs shadow-xl backdrop-blur-md ${
            toast.isError
              ? 'border-red-500/60 bg-surface/95 text-red-300'
              : 'border-emerald/60 bg-surface/95 text-emerald'
          }`}
        >
          <span>{toast.msg}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-ink-muted hover:text-ink"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
