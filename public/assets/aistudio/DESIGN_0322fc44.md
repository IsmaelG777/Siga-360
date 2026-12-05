---
name: SIGA 360
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#444651'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#757682'
  outline-variant: '#c5c5d3'
  surface-tint: '#4059aa'
  primary: '#00236f'
  on-primary: '#ffffff'
  primary-container: '#1e3a8a'
  on-primary-container: '#90a8ff'
  inverse-primary: '#b6c4ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#3e2400'
  on-tertiary: '#ffffff'
  tertiary-container: '#5c3800'
  on-tertiary-container: '#ef9900'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b6c4ff'
  on-primary-fixed: '#00164e'
  on-primary-fixed-variant: '#264191'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  title-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system establishes a calm, authoritative, and highly structured visual language for **SIGA 360** at Universidad Politécnica del Sur. Built for students, faculty, and academic administrators, the interface prioritizes clarity, speed, and cognitive ease during high-stakes academic workflows such as course registration, schedule planning, and grade review.

The aesthetic blends **Minimalism** with **Corporate / Modern** precision: generous whitespace, crisp 1px structural borders, restrained color usage, and high-legibility sans-serif typography. Every element serves a functional purpose, eliminating decorative clutter so dense academic data—course codes, credit hours, seat counts, and time slots—remains effortless to scan.

## Colors

The design system operates exclusively in **light mode**, anchored by an institutional navy blue (`#1E3A8A`) for primary actions, active navigation states, and key academic headers, with a deeper navy (`#0F294A`) reserved for hover states and high-emphasis institutional banners.

- **Canvas & Surfaces:** The application background uses a very light cool gray (`#F8FAFC`) to reduce eye strain, while content cards, tables, and modals sit on pure white (`#FFFFFF`) framed by subtle cool-gray borders (`#E2E8F0`).
- **Typography & Neutrals:** Primary text uses deep slate (`#0F172A`) for maximum contrast, while secondary metadata, captions, and inactive icons use muted slate (`#64748B`).
- **Semantic Accents:** Color is used sparingly and purposefully to communicate academic status:
  - **Emerald Green (`#10B981`):** Available seats, successful enrollment, and passed prerequisites.
  - **Amber Yellow (`#F59E0B`):** Waitlist warnings, approaching deadlines, and pending approvals.
  - **Crimson Red (`#EF4444`):** Schedule conflicts, full sections, and validation errors.

## Typography

**Inter** is used across all typographic roles to ensure crisp legibility at every scale, from dense data tables to page headers.

- **Tabular Figures:** Apply `font-variant-numeric: tabular-nums` to all course codes (e.g., `ING-204`), time slots (`08:00 – 10:00`), credit counts, grades, and seat availability counters (`18/25`). This guarantees vertical alignment across table columns and prevents layout shift during live updates.
- **Hierarchy:** Use weight (`600`–`700`) and subtle negative letter spacing on headlines, while keeping body copy at `14px` (`body-md`) for optimal density in academic dashboards.

## Layout & Spacing

The layout uses a **12-column fluid grid** constrained within a maximum container width of `1440px` on desktop, ensuring comfortable reading line lengths and balanced dashboard proportions.

- **Desktop (`> 1024px`):** 12-column grid with `1.5rem` (`24px`) gutters and `1.5rem` outer margins. Sidebars (navigation or schedule summaries) occupy 3–4 columns, while primary course tables and calendars occupy 8–9 columns.
- **Tablet (`640px – 1024px`):** Reflows to an 8-column grid with `1.5rem` gutters. Persistent sidebars collapse into slide-over drawers or top-level tabs.
- **Mobile (`< 640px`):** Reflows to a 4-column grid with `1rem` (`16px`) gutters and margins. Multi-column course cards stack vertically, and data tables transform into structured summary cards.

## Elevation & Depth

Visual hierarchy relies primarily on **low-contrast outlines** rather than heavy drop shadows.

- **Resting Surfaces:** Cards, panels, and table containers sit on `#FFFFFF` with a crisp `1px solid #E2E8F0` border and zero shadow, creating a clean, flat, and disciplined surface.
- **Interactive & Floating Elements:** Dropdown menus, popovers, and modal dialogs use minimal ambient shadows (`0 4px 12px rgba(15, 23, 42, 0.06)`) paired with a `1px solid #E2E8F0` border to establish clear separation without visual heaviness.

## Shapes

The design system uses a **soft (`1`)** roundedness scale: `0.25rem` (`4px`) for compact elements like checkboxes, badges, and small buttons; `0.5rem` (`8px`) for standard inputs and buttons; and `0.75rem` (`12px`) for cards and modal containers. This subtle curvature softens the institutional rigor of the grid while maintaining a sharp, professional silhouette.

## Components

- **Buttons:** Primary actions use `#1E3A8A` fill with white text (`#0F294A` on hover). Secondary actions use `#FFFFFF` fill with `#E2E8F0` border and `#0F172A` text. Destructive actions (e.g., dropping a course) use `#EF4444`.
- **Chips & Status Badges:** Compact `label-md` pills with `0.25rem` radius. Use tinted backgrounds (10% opacity) paired with full-saturation text for semantic states: emerald (`#10B981`) for *Available*, amber (`#F59E0B`) for *Waitlist*, and crimson (`#EF4444`) for *Conflict*.
- **Course Lists & Data Tables:** Pure white rows separated by `1px solid #E2E8F0` dividers. Hovering a row shifts the background to `#F8FAFC`. All course codes, schedules, and seat counts must use `tabular-nums`.
- **Checkboxes & Radio Buttons:** `16px` controls with `1px solid #CBD5E1` borders, transitioning to `#1E3A8A` fill with a crisp white checkmark when selected.
- **Input Fields:** `#FFFFFF` background, `1px solid #E2E8F0` border, `0.5rem` radius, and `#1E3A8A` focus ring. Validation errors display a `#EF4444` border and `body-sm` helper text.
- **Cards:** `#FFFFFF` surface, `1px solid #E2E8F0` border, `0.75rem` radius, and `1.5rem` (`space-lg`) internal padding.
- **Schedule Time-Slot Blocks:** Weekly calendar blocks use a `3px` left accent border in `#1E3A8A` (or `#EF4444` if a time conflict exists) over a subtle tinted background, displaying the course code, room number, and time range in `tabular-nums`.