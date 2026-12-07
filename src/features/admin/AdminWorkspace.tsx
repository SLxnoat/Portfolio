import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, LogOut } from 'lucide-react';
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
    window.setTimeout(() => setToast(null), 3500);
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

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink md:flex-row">
      {/* Static Sidebar */}
      <aside className="w-full border-b border-white/[0.08] bg-surface p-5 md:w-64 md:border-b-0 md:border-r">
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-widest text-emerald">ADMIN_CONSOLE</p>
          <p className="mt-1 truncate font-mono text-xs text-ink-muted">{session.user.email}</p>
        </div>

        <nav className="flex flex-wrap gap-1.5 md:flex-col" aria-label="Admin Sections">
          {ADMIN_SECTIONS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`rounded-md px-3 py-2 text-left font-mono text-xs transition-colors ${
                  active
                    ? 'border border-emerald/40 bg-emerald/15 text-emerald'
                    : 'text-ink-secondary hover:bg-surface-hover hover:text-ink'
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-surface/60 px-6 py-4">
          <h1 className="font-display text-lg font-bold text-ink">
            {ADMIN_SECTIONS.find((s) => s.id === activeSection)?.label}
          </h1>

          <div className="flex items-center gap-3">
            <Link
              to={ROUTES.HOME}
              className="inline-flex items-center gap-1.5 rounded border border-white/15 px-3 py-1.5 font-mono text-xs text-ink-secondary hover:border-emerald/50 hover:text-ink"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Live Site</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded border border-red-500/40 px-3 py-1.5 font-mono text-xs text-red-400 hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6">
          {toast && (
            <div
              role="status"
              className={`mb-6 rounded border px-4 py-2.5 font-mono text-xs ${
                toast.isError
                  ? 'border-red-500/50 bg-red-500/10 text-red-300'
                  : 'border-emerald/50 bg-emerald/10 text-emerald'
              }`}
            >
              {toast.msg}
            </div>
          )}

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
    </div>
  );
}
