# AGENT.md — Engineering, Security, Testing, Optimization & Coding Contract

> **Scope:** Authoritative engineering specification for the database-driven AI/ML & Systems Engineering Portfolio and its standalone hidden Admin Panel. Every contributor and AI coding agent must adhere to the contracts below.

---

## 1. Project Overview & Tech Stack

- **Product:** A 100% database-driven creative engineering portfolio with a standalone hidden Admin Panel, deployed as a static bundle on GitHub Pages.
- **Zero Legacy Asset Restoration:** Do not restore legacy images, PDFs, or hardcoded Firebase artifacts. Use clean, intentional UI placeholders (geometric/initials monogram avatar, SVG blueprint project thumbnails) that can be replaced at any time via Supabase Storage uploads in the Admin Panel.
- **Core Stack:**
  - **Runtime & UI:** React (latest stable), TypeScript (`strict: true`), Vite
  - **3D & Motion:** Three.js (`three` + `@types/three`) for WebGL cosmic starfield/orbital scenes; Anime.js (`animejs`) for orchestrated UI staggers and transitions
  - **Styling:** Tailwind CSS
  - **Routing:** `react-router-dom` using `HashRouter` (`/#/` public, `/#/admin` admin workspace) for GitHub Pages compatibility
  - **Backend-as-a-Service:** Supabase (PostgreSQL, Supabase Auth, Supabase Storage)
  - **Sanitization:** `DOMPurify` (HTML/Markdown output sanitization)
  - **Testing & Quality:** Vitest, React Testing Library, ESLint, TypeScript `tsc --noEmit`

---

## 2. Architecture & Modular Folder Structure

All code must follow a strict feature-based modular layout with clear separation of concerns:

```text
src/
├── config/                  # App constants, route paths, storage buckets, sudo trigger config
├── types/                   # Strict domain interfaces (ProfileSettings, Project, Experience, Skill, SocialLink)
├── services/
│   └── supabase/            # Isolated Supabase client & typed repository modules
│       ├── client.ts        # Single initialized SupabaseClient instance
│       ├── profileRepo.ts   # ProfileSettings read/update
│       ├── projectRepo.ts   # Project CRUD + ordering
│       ├── experienceRepo.ts# Experience & Education CRUD + ordering
│       ├── skillRepo.ts     # Skill group CRUD + ordering
│       └── storageRepo.ts   # Validated Supabase Storage upload/delete
├── hooks/                   # Custom hooks: useSudoTrigger, usePortfolioData, useAdminAuth, useParallax, useTilt3D, useAnimeSequence
├── utils/                   # Pure utilities: sanitizeHtml, validateUrl, normalizeError
├── data/
│   └── fallbackData.ts      # Graceful offline/paused-DB snapshot with placeholder media
├── components/              # Reusable UI primitives, SafeImage/Placeholder, TerminalAuthModal
├── features/
│   ├── portfolio/           # Public portfolio sections (Hero, Projects, Experience, Capabilities, Contact)
│   └── admin/               # Lazy-loaded standalone Admin Panel CRUD workspace
├── App.tsx                  # HashRouter + Suspense boundary for lazy Admin route
└── main.tsx                 # Entry point
```

### Boundary Rule (Non-Negotiable)
- **UI components (`src/components/`, `src/features/`) MUST NEVER import `supabase` or `src/services/supabase/client.ts` directly.**
- All data fetching, mutations, authentication, and storage operations must flow through typed repository functions in `src/services/` and hooks in `src/hooks/`.

---

## 3. Domain Data Contracts (`src/types/`)

All repositories (live Supabase and `fallbackData.ts`) must satisfy identical TypeScript interfaces:

- **`ProfileSettings`**: `id`, `full_name`, `headline`, `specialization_tags`, `bio`, `availability_text`, `is_available`, `location`, `email`, `avatar_url`, `resume_url`, `version_tag`, `updated_at`
- **`Project`**: `id`, `title`, `slug`, `category`, `summary`, `case_study_md`, `tech_stack`, `metrics_highlight`, `thumbnail_url`, `repo_url`, `live_url`, `is_featured`, `is_published`, `display_order`
- **`Experience`**: `id`, `role`, `organization`, `location`, `start_date`, `end_date`, `is_current`, `summary`, `highlights`, `entry_type` (`'work' | 'education'`), `is_published`, `display_order`
- **`Skill`**: `id`, `group_name`, `items`, `accent_tone`, `is_published`, `display_order`
- **`SocialLink`**: `id`, `platform`, `label`, `url`, `is_published`, `display_order`

---

## 4. Coding Principles (Strictly Enforced)

### SOLID Principles
1. **Single Responsibility (SRP):** Separate authentication (`useAdminAuth`), data fetching (`usePortfolioData`), keystroke/tap detection (`useSudoTrigger`), parallax offset calculation (`useParallax`), sanitization (`src/utils/`), and UI rendering (`src/features/`).
2. **Open/Closed (OCP):** Project categories, skill groups, social links, and admin navigation tabs must be data/config-driven (`src/config/` + database rows), never hardcoded `if/else` chains.
3. **Liskov Substitution (LSP):** Live Supabase repositories and `src/data/fallbackData.ts` must return identical TypeScript shapes so the UI renders seamlessly whether online or in fallback mode.
4. **Interface Segregation (ISP):** Pass narrow, specific props to components (e.g., `ProjectCard` receives `project: Project` and `onSelect`), avoiding monolithic god-props.
5. **Dependency Inversion (DIP):** UI components and hooks depend on typed service abstractions, not concrete Supabase SDK response structures.

### Clean Code Standards
- Enable TypeScript `strict: true` and `noImplicitAny: true`; zero unjustified `any` types.
- Prefer database-driven copy, links, visibility (`is_published`), and ordering (`display_order`) over hardcoded strings.
- Keep functions small, single-purpose, and shallowly nested with early returns and explicit error normalization (`normalizeError`).

---

## 5. Security Rules (Non-Negotiable)

### UI Shortcut vs. Real Authentication
- Typing `"sudo"` anywhere outside form inputs (or 5 rapid taps on the footer version badge on touch devices) is **strictly a UI convenience trigger** to open the terminal authentication modal or navigate to `/#/admin`.
- Real security relies **exclusively** on **Supabase Auth JWT** and **PostgreSQL Row-Level Security (RLS)**.

### Environment & Secret Hygiene
- Never commit `.env` or `.env.local` files (must be listed in `.gitignore`).
- Only `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_ADMIN_EMAIL` are permitted in client environment variables.
- **Never** expose or bundle a Supabase `service_role` key in client code or GitHub Actions artifacts.

### PostgreSQL RLS Policy Contract
- **Public (`anon`):** Permitted only to `SELECT` rows where `is_published = true` (and `profile_settings` public columns). No `INSERT`, `UPDATE`, or `DELETE` permissions.
- **Authenticated Admin (`auth.uid() = '<ADMIN_UID>'`):** Permitted to `SELECT` (including drafts where `is_published = false`), `INSERT`, `UPDATE`, and `DELETE`, and to upload/delete objects in the designated Supabase Storage bucket.

### XSS & URL Protocol Safety
- Sanitize all rendered rich text / Markdown HTML output with `DOMPurify` before mounting into the DOM.
- Validate all user-entered URLs (`repo_url`, `live_url`, `avatar_url`, `resume_url`, `thumbnail_url`, `SocialLink.url`) to permit **only `https:` and `http:` protocols**; reject `javascript:`, `data:`, and `vbscript:` payloads.

### Route Protection
- Unauthenticated users visiting `/#/admin` must never see or trigger admin CRUD state.
- Expired or invalid Supabase sessions must cleanly clear local state and render the login gate.

---

## 6. Performance & Optimization Standards

- **Route-Level Code Splitting:** Lazy-load the entire Admin Panel (`React.lazy(() => import('./features/admin/AdminWorkspace'))` + `Suspense`) so public visitors download zero admin dashboard bundle overhead.
- **Query Discipline:**
  - Always select explicit columns (never `SELECT *`).
  - Order results via indexed `display_order ASC`.
  - Deduplicate and cache read queries in memory for the active session, invalidating on admin mutations.
- **Media & CLS Prevention:**
  - Enforce fixed `aspect-ratio` containers (`1:1` / `4:5` for avatar, `16:9` for project thumbnails) so placeholders and loaded images never cause Cumulative Layout Shift (CLS).
  - Apply `loading="lazy"` on below-the-fold images.
  - Validate file MIME type (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`) and max file size (e.g., `<= 2 MB` for images, `<= 5 MB` for PDFs) before uploading to Supabase Storage.
- **Three.js / WebGL Resource Disposal & Fallback Safety (`SpaceCanvas3D.tsx`):**
  - Always wrap WebGL context creation (`THREE.WebGLRenderer`) in a `try/catch` and feature check so environments without WebGL (e.g., headless CI, jsdom, restricted GPUs) render a static cosmic CSS fallback without throwing.
  - On unmount, explicitly cancel `requestAnimationFrame`, remove `resize` / `pointermove` / `scroll` listeners, and call `.dispose()` on every `BufferGeometry`, `Material`, and `WebGLRenderer`.
  - When `prefers-reduced-motion: reduce` is enabled, render a single static frame (or skip the continuous animation loop) and zero out scroll/pointer parallax offsets.
- **Anime.js Choreography & Cleanup (`useAnimeSequence.ts`):**
  - Centralize `animejs` staggers and entrance timelines inside `src/hooks/useAnimeSequence.ts`; never scatter ad-hoc `anime.remove()` calls across unrelated business logic.
  - Respect `prefers-reduced-motion: reduce` by immediately settling targets at `opacity: 1` and `translateY: 0` without running motion timelines.
  - Clean up active animation instances (`anime.remove(...)`) on component unmount.
  - Centralize scroll and pointer-reactive parallax calculations in a dedicated `src/hooks/useParallax.ts` hook—never duplicate scroll or `mousemove` listeners inside individual UI components.
  - Pass only narrow numeric offset values or `transform` style outputs to UI components (ISP/DIP).
  - Drive parallax **exclusively** with GPU-composited transforms (`transform: translate3d(x, y, 0)`) and `{ passive: true }` scroll/pointer listeners throttled via `requestAnimationFrame`.
  - **Never** animate layout-thrashing properties (`width`, `height`, `top`, `left`, `margin`, `padding`) or trigger forced synchronous reflows (`getBoundingClientRect()` reads interleaved with style writes) inside scroll handlers.
  - Enforce bounded parallax travel ranges and `prefers-reduced-motion: reduce` short-circuiting (returning zeroed `translate3d(0, 0, 0)` offsets and skipping listener attachment when reduced motion is enabled).

---

## 7. Testing & CI Quality Gate

### Required Automated Tests (Vitest + React Testing Library)
1. **`useSudoTrigger` hook:**
   - Detects the `sudo` key sequence anywhere on `window` and fires the callback.
   - Ignores keystrokes when focus is inside `INPUT`, `TEXTAREA`, or `SELECT`.
   - Resets the keystroke buffer after the configured timeout window.
   - Supports the 5-tap touch fallback trigger.
2. **Sanitization & URL Validation (`src/utils/`):**
   - Strips `<script>`, `onerror=`, and unsafe HTML via `DOMPurify`.
   - Blocks `javascript:alert(1)` and `data:text/html,...` URLs while allowing `https://` and `http://`.
3. **Portfolio Rendering & Category Filtering:**
   - Renders public sections from mocked Supabase service data and gracefully falls back to `fallbackData.ts` when Supabase is unavailable.
   - Filters project cards accurately by category pill (`All`, `Agentic AI`, `Computer Vision`, `ML & Data Science`, `Systems`).
4. **Admin Auth & CRUD State Transitions:**
   - Blocks CRUD UI when unauthenticated; authenticates via mocked Supabase Auth.
   - Verifies create, edit, `is_published` toggle, and `display_order` updates against mocked repository calls.
5. **`useParallax` Hook & Reduced-Motion Behavior:**
   - Computes bounded `translate3d` offsets on scroll/pointer updates throttled with `requestAnimationFrame`.
   - Returns `{ x: 0, y: 0 }` and disables motion when `prefers-reduced-motion: reduce` matches.
   - Cleans up scroll, pointer, media-query, and `cancelAnimationFrame` handles on component unmount.

### GitHub Actions CI/CD Workflow (`.github/workflows/deploy.yml`)
Every push to `main` must pass all quality gates before deploying `dist/` to GitHub Pages:
1. `npm ci`
2. `npm run typecheck` (`tsc --noEmit`)
3. `npm run lint` (`eslint .`)
4. `npm run test` (`vitest run`)
5. `npm run build` (`vite build`)
6. `actions/upload-pages-artifact@v3` (`path: dist`) → `actions/deploy-pages@v4`
