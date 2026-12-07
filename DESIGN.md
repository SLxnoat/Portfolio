# DESIGN.md — Visual System, Layout & Interactive UX Specification

> **Aesthetic Direction:** *"Deep-Space Mission Control + Cosmic 3D Telemetry"* — inspired by cosmic space portfolios, pairing an obsidian deep-space canvas (`#030014` / `#05070A`) with a real-time Three.js WebGL starfield & orbital wireframe rings, Anime.js choreographed entrances, and directional cyan (`#00E5FF`) & cosmic violet/emerald accents (`#7042F8` / `#10B981`).

---

## 1. Color System & Rim-Lighting Tokens

Strictly avoid generic multi-color neon-purple gradients, cluttered particle noise, or heavy blurred drop shadows.

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#05070A` | Primary deep obsidian studio canvas |
| `--bg-canvas-alt` | `#09090B` | Secondary deep backdrop & recessed inputs |
| `--bg-surface` | `#111114` | Elevated cards, floating capsule nav, drawers, modals |
| `--bg-surface-hover` | `#18181B` | Interactive card hover state |
| `--ink-primary` | `#F4F4F5` | Primary headings and body copy |
| `--ink-secondary` | `#A1A1AA` | Supporting descriptions, metadata, and labels |
| `--ink-muted` | `#71717A` | Timestamps, secondary captions, version badge |
| `--border-hairline` | `rgba(255, 255, 255, 0.08)` | Crisp `1px` structural borders |
| `--border-active` | `rgba(0, 229, 255, 0.45)` | Active filter, focus ring, or rim-lit card border |
| `--accent-emerald` | `#10B981` | Live status indicator, terminal prompt, primary telemetry |
| `--accent-cyan` | `#00E5FF` / `#38BDF8` | Directional rim-light flare, technical links, category accents |
| `--accent-danger` | `#EF4444` | Auth error feedback, destructive admin actions |

---

## 2. Typography & Visual Hierarchy

- **Display & Headings (`Space Grotesk`):**
  - Tight tracking (`letter-spacing: -0.03em`), weights `600`–`700`.
  - Bold stacked Hero `h1` (`clamp(2.5rem, 5vw, 4.25rem)`), Section `h2` (`clamp(1.75rem, 3vw, 2.5rem)`), and Card `h3` (`1.25rem`).
- **Body Copy (`Inter`):**
  - `1rem` (`16px`) base size, `1.6` line-height, max readable measure `62ch`–`65ch`.
- **Technical Metadata & Terminal UI (`JetBrains Mono`):**
  - Used for availability telemetry, floating hero callout chips, category filter pills, tech stack tags, timeline dates, footer version badge, and the `"sudo"` terminal modal.

---

## 3. Floating Capsule Navigation & DB-Driven Public Layout

### Floating Capsule Navbar
- Centered floating glass/obsidian capsule pill bar (`rounded-full`, `bg-surface/80`, `backdrop-blur-md`, `1px` hairline border) anchored cleanly near the top of the viewport.
- **Left:** Monogram badge (`profile.monogram`) + `profile.full_name`.
- **Center Links:** `Overview` (`#top`), `Work` (`#projects`), `Capabilities` (`#capabilities`), `Experience` (`#experience`), `Contact` (`#contact`), plus an optional `CV` link rendered **only** when `profile.resume_url` is set in the database.
- **Right:** Compact live DB-driven availability pill (`is_available`).
- **Strictly NO visible "Admin" link or button.**

### Cinematic Hero Stage (`#top`)
- Asymmetric 2-column editorial stage (`7 cols` copy / `5 cols` 3D monolith stage on desktop).
- **Copy Column:**
  - Live pulsing DB-driven availability pill (`profile.availability_text`).
  - Monospace specialization line (`profile.specialization_tags`).
  - Bold stacked display `h1` (`profile.full_name`) + `profile.headline`, concise `profile.bio`, and `profile.location`.
  - Action buttons: `Explore Work` (`#projects`), conditional `Download CV` (`profile.resume_url`), and `Get in Touch` (`#contact`).
- **3D Focal Visual Stage:**
  - True CSS `perspective(1100px)` + `preserve-3d` stage driven by `useTilt3D` and `useParallax`.
  - Directional cyan (`#00E5FF`) & emerald (`#10B981`) rim-light glow behind the `4:5` frame.
  - Renders `profile.avatar_url` when uploaded, or an architectural geometric monogram monolith placeholder (`CMB`) with curved depth rings and `+` corner reticles when null.
  - **Floating Telemetry Depth Callouts (`z-plane-55`):** Subtle parallax-offset status/metric chips derived **strictly** from live DB/fallback data (e.g., published project count, active role/availability, location)—never fabricated stats.

### Projects Showcase (`#projects`)
- **Category Filter Pills:** `All`, `Agentic AI`, `Computer Vision`, `ML & Data Science`, `Systems`.
- **3D Bento Grid:** Lead featured card spans 2 columns on `lg` in `All` view; every card uses bounded `useTilt3D`, specular pointer sheen, fixed `16:9` CLS-free thumbnail (or SVG blueprint placeholder), `metrics_highlight`, tech stack pills, and validated `Repo` / `Demo` links.
- **Case Study Modal:** Glassmorphic `scale3d` + `translate3d` depth-of-field modal rendering `DOMPurify`-sanitized `case_study_md`, dismissible via `Esc` or backdrop click.

### Experience Timeline (`#experience`), Capabilities Matrix (`#capabilities`) & Footer
- **Timeline:** Vertical illuminated gradient spine (`#10B981` for work, `#38BDF8` for education) driven by `experience` rows.
- **Capabilities:** 4-column structured clusters driven by `skills` rows with layered hover elevation.
- **Contact & Footer:** Direct email, validated `social_links`, and subtle monospace version badge (`v2.0.0`) acting as the hidden 5-tap touch trigger.

---

## 4. Hidden `"sudo"` Trigger & Standalone Admin Panel UX

- **Terminal Auth Modal (`bash — sudo su admin`):** Triggered globally by typing `sudo` outside form inputs (or 5 rapid taps on the footer version badge). Features terminal window chrome, blinking cursor prompt, pre-filled `VITE_ADMIN_EMAIL`, masked password input, horizontal shake on auth failure, and `Esc` dismissal.
- **Standalone Admin Workspace (`/#/admin`):** Static, distraction-free, lazy-loaded workspace with left navigation (`Profile & Hero`, `Projects`, `Experience`, `Skills`, `Storage / Media`), `"View Live Site"`, `"Logout"`, `is_published` toggles, `display_order` controls, and Supabase Storage uploaders.

---

## 5. Multi-Layer Parallax & Accessibility Discipline

- **Three.js 3D Space Scene (`SpaceCanvas3D.tsx`):** Fixed full-viewport WebGL canvas rendering a multi-depth starfield particle cloud, subtle orbital wireframe/node rings, and deep-space rim lighting with smooth scroll + pointer parallax. Gracefully falls back when WebGL is unavailable and pauses/anchors under `prefers-reduced-motion: reduce`.
- **Anime.js Motion Choreography (`useAnimeSequence.ts`):** Orchestrated hero staggered entrances, project card grid staggers, and capability cluster reveals—all automatically bypassed when `prefers-reduced-motion: reduce` is active.
- **3D Z-Space Backdrop:** Deep `#030014` / `#05070A` canvas with `far` (`0.5x`) coordinate grid + cyan rim flare, `mid` (`1.0x`) curved orbital arcs + emerald/cosmic rim flare, pointer spotlight, and subtle vignette—driven exclusively by GPU-composited `translate3d`, `rotateX`, `rotateY`, and `scale3d` transforms.
- **Strict Reduced-Motion Compliance:** Under `prefers-reduced-motion: reduce`, all scroll/pointer parallax, 3D tilt angles, Z-plane offsets, and CSS animations are disabled (`translate3d(0, 0, 0)`).
- **Accessibility:** Proper `<label for>` / `id` associations, `aria-label` on icon-only controls, `role="dialog"` + `aria-modal="true"` on modals, `rel="noopener noreferrer"` on external links, and WCAG AA contrast.
