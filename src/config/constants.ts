export const ROUTES = {
  HOME: '/',
  ADMIN: '/admin',
} as const;

export const STORAGE_CONFIG = {
  BUCKET: 'portfolio-media',
  MAX_IMAGE_BYTES: 2 * 1024 * 1024, // 2 MB
  MAX_RESUME_BYTES: 5 * 1024 * 1024, // 5 MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'] as const,
  ALLOWED_RESUME_TYPES: ['application/pdf'] as const,
} as const;

export const SUDO_CONFIG = {
  SEQUENCE: 'sudo',
  BUFFER_TIMEOUT_MS: 2000,
  TAP_TARGET_COUNT: 5,
  TAP_WINDOW_MS: 1800,
} as const;

export const PROJECT_CATEGORIES = [
  'All',
  'Agentic AI',
  'Computer Vision',
  'ML & Data Science',
  'Systems',
] as const;

export type ProjectCategoryFilter = (typeof PROJECT_CATEGORIES)[number];

export const ADMIN_SECTIONS = [
  { id: 'profile', label: 'Profile & Hero' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'media', label: 'Storage / Media' },
] as const;

export type AdminSectionId = (typeof ADMIN_SECTIONS)[number]['id'];
