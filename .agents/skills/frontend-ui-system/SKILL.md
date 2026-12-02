---
name: frontend-ui-system
description: Design tokens (dark-first semantic palette, typography, spacing, radii), component states, responsive layout, and WCAG accessibility for Media AI Studio. Use ONLY when creating new pages/components or restyling UI; skip for pure logic, API wiring, or quick bugfixes.
---

# Frontend UI System — Media AI Studio

## 1. Semantic Theme Tokens (Dark-First + Light Toggle)
Use CSS custom properties defined in `src/app/globals.css`:
- **Canvas**: `var(--bg-canvas)` (`#09090b` dark / `#f8fafc` light)
- **Surface**: `var(--bg-surface)` (`#111114` dark / `#ffffff` light)
- **Elevated Surface**: `var(--bg-elevated)` (`#18181b` dark / `#f1f5f9` light)
- **Text**: `var(--text-primary)` (`#f4f4f5` dark / `#0f172a` light), `var(--text-muted)` (`#a1a1aa` dark / `#475569` light)
- **Borders**: `var(--border-subtle)` (`#27272a` dark / `#e2e8f0` light)
- **Brand Accents**: Primary `var(--brand-primary)` (`#6366f1` dark / `#4f46e5` light), Accent `var(--brand-accent)` (`#22d3ee` dark / `#0891b2` light)
- **Semantics**: Success Emerald (`emerald-500`), Warning Amber (`amber-500`), Danger Rose (`rose-500`)

## 2. Typography, Radii & Layout
- **Fonts**: `Inter` (`font-sans`) for UI & headings, `JetBrains Mono` (`font-mono`) for trace IDs, endpoints, timestamps, and metrics.
- **Container**: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`.
- **Radii**: Controls `rounded-xl`, Cards/Dialogs `rounded-2xl`, Pills/Badges `rounded-full`.

## 3. Required States & Accessibility
- Reuse primitives from `src/components/ui/*` and `src/components/shared/*`.
- Always provide loading, empty, and error states with retry actions.
- Support keyboard navigation (`focus-visible:ring-2 focus-visible:ring-indigo-500`, ESC to close dialogs) and keep contrast compliant in both Dark and Light modes.
