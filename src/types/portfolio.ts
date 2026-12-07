export type ProjectCategory =
  | 'Agentic AI'
  | 'Computer Vision'
  | 'ML & Data Science'
  | 'Systems';

export type ExperienceEntryType = 'work' | 'education';

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  is_published: boolean;
  display_order: number;
}

export interface ProfileSettings {
  id: string;
  full_name: string;
  monogram: string;
  headline: string;
  specialization_tags: string[];
  bio: string;
  availability_text: string;
  is_available: boolean;
  location: string;
  email: string;
  avatar_url: string | null;
  resume_url: string | null;
  version_tag: string;
  social_links: SocialLink[];
  updated_at?: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  summary: string;
  case_study_md: string;
  tech_stack: string[];
  metrics_highlight: string;
  thumbnail_url: string | null;
  repo_url: string | null;
  live_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
}

export interface Experience {
  id: string;
  role: string;
  organization: string;
  location: string;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  summary: string;
  highlights: string[];
  entry_type: ExperienceEntryType;
  is_published: boolean;
  display_order: number;
}

export interface Skill {
  id: string;
  group_name: string;
  items: string[];
  accent_tone: 'emerald' | 'cyan';
  is_published: boolean;
  display_order: number;
}

export interface PortfolioSnapshot {
  profile: ProfileSettings;
  projects: Project[];
  experience: Experience[];
  skills: Skill[];
  source: 'supabase' | 'fallback';
}
