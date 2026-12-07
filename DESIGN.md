# DESIGN.md — Visual System, Layout & Interactive UX Specification

> **Aesthetic Direction:** *"Precision Dark Editorial + Subtle Terminal Telemetry"* — engineered for an AI/ML, Agentic AI, Computer Vision, and Data Science engineer. Clean typography, sharp hairline geometry, and purposeful restraint.

---

## 1. Color System & Surface Tokens

Strictly avoid generic neon-purple gradients, heavy multi-layer drop shadows, and distracting background particle canvases.

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#09090B` | Primary obsidian page canvas |
| `--bg-surface` | `#111114` | Elevated cards, drawers, modals, and timeline nodes |
| `--bg-surface-hover` | `#18181B` | Subtle interactive card hover state |
| `--ink-primary` | `#F4F4F5` | Primary headings and body copy |
| `--ink-secondary` | `#A1A1AA` | Supporting descriptions, metadata, and labels |
| `--ink-muted` | `#71717A` | Timestamps, secondary captions, version badge |
| `--border-hairline` | `rgba(255, 255, 255, 0.08)` | Crisp `1px` structural borders |
| `--border-active` | `rgba(16, 185, 129, 0.45)` | Active filter, focus ring, or selected card border |
| `--accent-emerald` | `#10B981` | Live status indicator, terminal prompt, primary telemetry |
| `--accent-cyan` | `#38BDF8` | Technical links, active category badges, secondary highlight |
| `--accent-danger` | `#EF4444` | Auth error feedback, destructive admin actions |

---

## 2. Typography & Visual Hierarchy

- **Display & Headings (`Space Grotesk`):**
  - Tight tracking (`letter-spacing: -0.03em`), weights `600`–`700`.
  - Clear scale jump between Hero `h1` (`clamp(2.5rem, 5vw, 4.25rem)`), Section `h2` (`clamp(1.75rem, 3vw, 2.5rem)`), and Card `h3` (`1.25rem`).
- **Body Copy (`Inter`):**
  - `1rem` (`16px`) base size, `1.6` line-height, max readable measure `65ch` for paragraphs.
- **Technical Metadata & Terminal UI (`JetBrains Mono`):**
  - Used exclusively for availability telemetry, category filter pills, tech stack tags, timeline date ranges, footer version badge, and the `"sudo"` terminal modal.

---

## 3. DB-Driven Public Layout & Placeholder Design

### Top Navigation Bar
- Sticky minimal bar (`backdrop-blur-md`, `1px` bottom hairline border).
- **Left:** Geometric monogram / brand mark (`CMB` or DB-driven name).
- **Center/Right:** Smooth section links (`Projects`, `Experience`, `Capabilities`, `Contact`).
- **Status Pill:** Live DB-driven availability indicator (`is_available` + `availability_text`, with a subtle emerald pulse dot when available).
- **Strictly NO visible "Admin" link or button.**

### Hero Section
- Asymmetric 2-column editorial layout (`7 cols` copy / `5 cols` portrait frame on desktop).
- **Copy Column:**
  - Monospace specialization line (e.g., `AI/ML · Agentic AI · Computer Vision · Data Science`).
  - DB-driven `headline` and concise `bio` summary.
  - Primary CTAs: `Explore Work` (smooth scroll to `#projects`) and `Download Resume` (rendered **only** when `resume_url` is present in `profile_settings`).
- **Portrait Column:**
  - Fixed `4:5` aspect-ratio frame with `1px` hairline border and subtle corner reticle ticks.
  - When `avatar_url` is empty/null, renders a refined geometric monogram SVG placeholder (`CMB`) on `#111114`—replaced seamlessly once an image is uploaded in the Admin Panel.

### Projects Showcase (`#projects`)
- **Category Filter Pills:** `All`, `Agentic AI`, `Computer Vision`, `ML & Data Science`, `Systems` (data-driven from project categories).
- **Bento / Grid Cards:**
  - Fixed `16:9` aspect-ratio thumbnail container (`overflow-hidden`, `border-b` hairline). When `thumbnail_url` is null/empty, renders a clean architectural SVG grid/blueprint placeholder with the project category badge.
  - Concise problem/impact summary (`metrics_highlight` callout), compact tech stack pills (`JetBrains Mono`), and validated `GitHub` / `Live Demo` links.
  - Clicking a card opens a **Case Study Drawer / Modal** rendering the sanitized `case_study_md` narrative.

### Experience & Education Timeline (`#experience`)
- Clean vertical timeline with hairline spine and crisp status markers (`is_current` highlighted in emerald).
- Driven entirely by `experience` rows (`entry_type`: `'work'` and `'education'`), ordered by `display_order`.

### Technical Capabilities Matrix (`#capabilities`)
- Balanced multi-column grid of grouped skill clusters driven by the `skills` table (`group_name` + `items`).
- Restrained monospace pills with subtle hover border illumination—no skill percentage bars.

### Contact & Footer
- Clean contact block with direct email link and social links driven by `social_links`.
- Minimal footer with copyright and a subtle monospace version badge (e.g., `v2.0.0`) on the right—acting as the **hidden 5-tap mobile/touch trigger** for the Admin Panel.

---

## 4. Hidden `"sudo"` Trigger & Standalone Admin Panel UX

### Terminal Authentication Modal (`> sudo su admin`)
- **Activation:**
  - **Desktop:** Typing `sudo` anywhere outside `INPUT`, `TEXTAREA`, or `SELECT` elements.
  - **Mobile / Touch:** 5 rapid taps (within `1.5s`) on the footer version badge (`v2.0.0`).
- **Visual Design:**
  - Centered crisp terminal overlay (`#09090B` background, `1px` `#10B981` border, `JetBrains Mono` typography).
  - Header bar: `> sudo su admin` with close hint `[ESC]`.
  - Displays pre-configured admin identity (`VITE_ADMIN_EMAIL`) and auto-focuses a masked password input.
  - Submits on `Enter`, displays clear terminal-style status (`[AUTH_VERIFYING...]`, `[ACCESS_DENIED]`, `[SESSION_GRANTED]`), and redirects to `/#/admin` on success.
  - Closes cleanly on `Esc` or backdrop click.

### Standalone Admin Workspace (`/#/admin`)
- Full-screen, distraction-free dark workspace (lazy-loaded).
- **Left Sidebar Navigation:**
  - `Profile & Hero`
  - `Projects`
  - `Experience`
  - `Skills`
  - `Storage / Media`
- **Top Bar:**
  - Active section title, `"View Live Site"` link (`/#/`), and `"Logout"` button (calls Supabase `signOut()`).
- **CRUD & Media Experience:**
  - Inline `is_published` toggle switches and `display_order` up/down or numeric ordering controls.
  - Drag-and-drop image/PDF uploaders connected to Supabase Storage with client-side type/size validation and instant preview—immediately updating avatar and project thumbnail placeholders on the live site.
  - Optimistic/synced feedback toasts on save, delete, or validation error.

---

## 5. Parallax UI & Depth Motion System

### Multi-Layer Parallax Depth Architecture
The public portfolio uses subtle, hardware-accelerated parallax depth to reinforce the *"Precision Dark Editorial + Subtle Terminal Telemetry"* aesthetic without sacrificing legibility, alignment, or visual restraint:

- **Layer 0 — Background Telemetry Grid & Coordinate Layer (`0.12x–0.2x` scroll factor):**
  - Faint architectural grid lines and subtle coordinate markers drift slowly behind the `#09090B` canvas, creating quiet spatial depth without distracting noise.
- **Layer 1 — Hero Section Framing (Gentle Differential Offset):**
  - The `4:5` monogram/avatar frame and the headline/status telemetry block move with a subtle differential vertical & pointer-reactive offset (`<= 12px`–`18px` bounded travel), keeping CTAs crisp and anchored.
- **Layer 2 — Project Showcase Cards & Feature Highlights:**
  - Subtle vertical depth shift on scroll and gentle pointer-tilt/offset on featured `16:9` thumbnails (`<= 8px` bounded travel) without distorting card grid alignment, hit targets, or text legibility.
- **Zero Motion in Admin & Terminal Modal:**
  - The standalone Admin Panel (`/#/admin`) and the `"sudo"` terminal auth modal remain completely static and distraction-free.

### Motion Restraint & Accessibility (`prefers-reduced-motion`)
- **Strict Reduced-Motion Compliance:** When `prefers-reduced-motion: reduce` is enabled at the OS/browser level, all scroll and pointer parallax offsets are disabled immediately so every layer remains anchored at `translate3d(0, 0, 0)`.
- **Bounded Travel:** All parallax amplitudes are clamped to tight pixel bounds so content never overlaps neighboring sections, triggers horizontal scrollbars, or clips at viewport edges.

---

## 6. Accessibility & Motion Discipline

- **Reduced Motion:** Honor `@media (prefers-reduced-motion: reduce)` across all transitions, scroll reveals, parallax layers, and status indicators.
- **Keyboard & Screen Readers:**
  - Proper `<label for>` / `id` associations on every input.
  - `aria-label` on all icon-only links/buttons, `role="dialog"` + `aria-modal="true"` on the terminal auth modal and case-study drawer, and `rel="noopener noreferrer"` on all external links.
  - Maintain WCAG AA contrast (`>= 4.5:1`) for primary and secondary text against `#09090B` and `#111114`.
