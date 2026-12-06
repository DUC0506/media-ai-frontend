---
name: frontend-ui-system
description: Design tokens (light-first Productivity SaaS palette + Forest-Dark companion, Reddit Sans + Overpass Mono, spacing, radii), two density profiles, component states, and WCAG accessibility for Media AI Studio. Use ONLY when creating new pages/components or restyling UI; skip for pure logic, API wiring, or quick bugfixes.
---

# Frontend UI System — Media AI Studio

Canonical reference: [`DESIGN.md`](../../../DESIGN.md) at the repository root. Read `DESIGN.md` before creating new pages or restyling components.

## 1. Semantic Theme Tokens (Light-First + Forest-Dark Toggle)
Use CSS custom properties defined in `src/app/globals.css`:
- **Canvas**: `var(--bg-canvas)` (`#fbfaf7` light / `#0d1e1b` dark)
- **Surface (Card)**: `var(--bg-surface)` (`#ffffff` light / `#132a25` dark)
- **Elevated / Field**: `var(--bg-elevated)` (`#f2f4f0` light / `#1a3832` dark)
- **Text**: `var(--text-primary)` (`#13302b` light / `#f4f6f2` dark), `var(--text-body)` (`#4c5b57` light / `#b8c9c4` dark), `var(--text-muted)` (`#7a8884` light / `#849a94` dark)
- **Borders**: `var(--border-subtle)` (`#e3e6e0` light / `#254740` dark)
- **Brand & Accents**:
  - Primary Ink CTA: `var(--brand-primary)` (`#13302b` light / `#cdeee0` dark) with `var(--brand-primary-foreground)`
  - Tangerine Accent (now / focus / running / needs decision): `var(--brand-accent)` (`#f2612e`), soft `var(--brand-accent-soft)`, ink `var(--brand-accent-ink)`
  - Atmospheric Washes: `var(--surface-mint)`, `var(--surface-mint-deep)`, `var(--surface-apricot)`, `var(--surface-sage)`
- **Semantics**: Success Emerald (`emerald-500`) / Mint (`--surface-mint`), Warning Amber (`amber-500`), Danger Rose (`rose-500`). Never use `indigo-*` or `cyan-*`.

## 2. Typography, Radii & Density Profiles
- **Fonts**: `Reddit Sans` (`font-sans`) for all copy, headings, buttons, and pills; `Overpass Mono` (`font-mono`) strictly for clocks, timestamps, durations, credits, resolutions, job IDs, and endpoints.
- **Radii**: Controls/Inputs `rounded-[12px]`, Cards/Dialogs `rounded-[18px]`–`rounded-[20px]`, Morning Panels `rounded-[28px]`, Pills/Badges `rounded-full`.
- **Two Density Profiles**:
  - **Public / Marketing (`(public)`, `(auth)`)**: `max-w-[1180px]` (`1080px` plans, `640px` FAQ), `120px` desktop / `90px` mobile section gaps, floating `880px` header, `MorningPanel` sections.
  - **Studio / Workspace (`(workspace)`, `(admin)`)**: compact `16px–24px` padding, headings `<= 28px`, restrained `MorningPanel` usage (empty states/upgrade cards).

## 3. Required States & Accessibility
- Reuse primitives from `src/components/ui/*` (`Button`, `Card`, `Badge`, `Input`, `Dialog`, `Tabs`, `Slider`, `MorningPanel`, `StepBars`) and `src/components/shared/*`.
- Always provide loading, empty, and error states with retry actions.
- Support keyboard navigation (`focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]`, ESC to close dialogs) and keep contrast compliant in both Light and Forest-Dark modes.
