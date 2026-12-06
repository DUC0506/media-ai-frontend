---
version: alpha
name: Productivity SaaS (Media AI Studio)
description: "A calm, light product language for an AI media studio & planning workspace. Warm white canvas, deep green ink for type and buttons, one tangerine accent that marks now, focus and anything that needs a decision, and soft mint to apricot panels with a faint dot grid for the big sections. Reddit Sans carries every word; Overpass Mono labels hours, durations, credits, job IDs and counts. The product is drawn, not photographed: production rails, dot matrices, lanes and step bars, all built from rounded white cards."

colors:
  accent: "#f2612e"
  accent-soft: "#ffe2d3"
  accent-ink: "#b8401a"
  canvas: "#fbfaf7"
  card: "#ffffff"
  ink: "#13302b"
  ink-2: "#1f4a42"
  body: "#4c5b57"
  muted: "#7a8884"
  line: "#e3e6e0"
  field: "#f2f4f0"
  mint: "#cdeee0"
  mint-deep: "#8fd3b8"
  apricot: "#ffe4d2"
  sage: "#e6f2ec"
  dot: "rgba(19, 48, 43, 0.1)"
  shadow: "rgba(19, 48, 43, 0.08)"

typography:
  display-hero:
    fontFamily: Reddit Sans
    fontSize: 68px
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: -0.035em
  heading-section:
    fontFamily: Reddit Sans
    fontSize: 50px
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: -0.03em
  quote:
    fontFamily: Reddit Sans
    fontSize: 36px
    fontWeight: 500
    lineHeight: 1.22
    letterSpacing: -0.025em
  heading-step:
    fontFamily: Reddit Sans
    fontSize: 27px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.025em
  price:
    fontFamily: Reddit Sans
    fontSize: 46px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: -0.04em
  stat:
    fontFamily: Reddit Sans
    fontSize: 34px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.04em
  title:
    fontFamily: Reddit Sans
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.01em
  brand:
    fontFamily: Reddit Sans
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.035em
  body-lg:
    fontFamily: Reddit Sans
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  body:
    fontFamily: Reddit Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0em
  ui:
    fontFamily: Reddit Sans
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0em
  button:
    fontFamily: Reddit Sans
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.01em
  pill:
    fontFamily: Reddit Sans
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.005em
  mono-label:
    fontFamily: Overpass Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0em

rounded:
  xs: 6px
  sm: 8px
  md: 12px
  lg: 18px
  xl: 28px
  control: 12px
  full: 999px

spacing:
  scale: [4, 8, 12, 16, 22, 28, 44, 64, 96, 120]
  page-padding: "16px / 28px from 810px / 40px from 1200px"
  content-width: "1180px, plans 1080px, questions 640px"
  section-gap: "120px between sections on desktop, 90px on phones"
  breakpoints: "640px phone, 810px tablet, 900px wide grids, 1180px floating cards"

components:
  header:
    backgroundColor: "rgba(255, 255, 255, 0.86) with a 14px backdrop blur"
    rounded: "16px"
    height: 60px
    layout: "a floating bar 880px wide, sticky 14px from the top: sunrise mark and wordmark on the left, navigation links centred, actions/theme/language and a small ink CTA on the right; on phones a compact menu opens a surface sheet under the bar"
  panel:
    backgroundColor: "linear gradient from {colors.mint} through a pale sage to {colors.apricot}, fading into the canvas"
    rounded: "{rounded.xl}"
    note: "inset 12px from the window edges on public hero; a 22px dot grid in {colors.dot} masked to the middle of the panel; used for the hero, reviews, pricing teaser and FAQ"
  pill:
    backgroundColor: "{colors.card}"
    border: "1px solid {colors.line}"
    rounded: "{rounded.full}"
    note: "a small tangerine diamond before the label; sits above section headings"
  button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.control}"
    height: 46px
    note: "solid ink with a faint top highlight; the soft variant is {colors.field} with a hairline; 38px small size in the header and inside product cards"
  card:
    backgroundColor: "{colors.card}"
    border: "1px solid {colors.line}"
    rounded: "18px to 20px"
    note: "long soft shadows tinted with the ink colour; feature tiles hold a 230px art well in a mint to apricot wash, then a title and one sentence"
  production-rail:
    note: "hero or studio object: a white card with the active production batch/date and status chip, time or stage scale down the left side and lanes (Script, Render, Review) of rounded blocks in tangerine, ink, mint and white, crossed by a horizontal tangerine now/active line with a mono label"
  dashboard:
    note: "studio preview or workspace in a gradient frame: sidebar/tabs (Today, Queue, Team) that switch the main panel, stat cards, dot matrix of render/focus activity, list of jobs awaiting review, and Up next column with step bars"
  steps:
    note: "segmented progress made of short rounded bars, tangerine when done and {colors.field} when not"
  plan-card:
    note: "white card: plan name and an apricot tag, a 46px price, billing line, a sentence, a full-width button (ink on the featured plan, soft on the others) and a checked list with sage check boxes; a yearly switch above the cards swaps the prices"
  quote:
    note: "a 4:5 portrait with 24px corners on the left, a 36px quote on the right, name and role in one line and two mono fact chips in apricot"
  footer:
    note: "brand and one sentence, three columns (Pages, Product, Studio), a newsletter/update form with an inline check, and a hairline base row with the company line"
---

# Media AI Studio — Design Language

Media AI Studio reads like a calm, well-kept creative desk: light, ordered, and unhurried. Everything sits on a warm white canvas in rounded white cards, while key moments (public hero, reviews, pricing, FAQ, and studio empty/upgrade panels) are framed in a soft mint-to-apricot wash with a faint 22px dot grid.

## Color & Semantics

Type, primary buttons, and the darkest product blocks use deep green ink (`#13302b`). Body copy drops to `#4c5b57` and muted labels to `#7a8884`. A single tangerine (`#f2612e`) marks **now, active focus, running jobs, or items needing a decision**: active step bars, running render lanes, low-credit warnings, and primary stat accents. Mint (`#cdeee0` / `#8fd3b8`) stands for **completed, calm, or healthy capacity**, and apricot (`#ffe4d2`) warms panel bottoms and mono chips.

Never use legacy `indigo-*` or `cyan-*` utility classes. Always reference semantic CSS variables or mapped Tailwind theme tokens.

### Token -> CSS Variable -> Tailwind Class Mapping

| Token (`DESIGN.md`) | Light (Default) | Forest-Dark (`.dark`) | CSS Variable | Tailwind Utility |
| :--- | :--- | :--- | :--- | :--- |
| `colors.canvas` | `#fbfaf7` | `#0d1e1b` | `--bg-canvas` | `bg-background` / `bg-[var(--bg-canvas)]` |
| `colors.card` | `#ffffff` | `#132a25` | `--bg-surface` | `bg-surface` / `bg-[var(--bg-surface)]` |
| `colors.field` | `#f2f4f0` | `#1a3832` | `--bg-elevated` | `bg-surface-elevated` / `bg-[var(--bg-elevated)]` |
| `colors.ink` | `#13302b` | `#f4f6f2` | `--text-primary` | `text-foreground` / `text-[var(--text-primary)]` |
| `colors.ink-2` | `#1f4a42` | `#cdeee0` | `--text-secondary` | `text-[var(--text-secondary)]` |
| `colors.body` | `#4c5b57` | `#b8c9c4` | `--text-body` | `text-body` / `text-[var(--text-body)]` |
| `colors.muted` | `#7a8884` | `#849a94` | `--text-muted` | `text-muted` / `text-[var(--text-muted)]` |
| `colors.line` | `#e3e6e0` | `#254740` | `--border-subtle` | `border-border` / `border-[var(--border-subtle)]` |
| `colors.ink` (CTA) | `#13302b` | `#cdeee0` | `--brand-primary` | `bg-primary` / `bg-[var(--brand-primary)]` |
| `colors.accent` | `#f2612e` | `#f2612e` | `--brand-accent` | `bg-accent` / `text-accent` |
| `colors.accent-soft` | `#ffe2d3` | `rgba(242,97,46,0.18)` | `--brand-accent-soft` | `bg-accent-soft` |
| `colors.accent-ink` | `#b8401a` | `#ffb396` | `--brand-accent-ink` | `text-accent-ink` |
| `colors.mint` | `#cdeee0` | `#16372f` | `--surface-mint` | `bg-mint` |
| `colors.mint-deep` | `#8fd3b8` | `#26594c` | `--surface-mint-deep` | `bg-mint-deep` |
| `colors.apricot` | `#ffe4d2` | `#35231b` | `--surface-apricot` | `bg-apricot` |
| `colors.sage` | `#e6f2ec` | `#18322c` | `--surface-sage` | `bg-sage` |

## Typography

- **`Reddit Sans`** (`font-sans`, `--font-reddit-sans`, `latin` + `vietnamese`): carries all UI copy, headings, buttons, and pills at weights `400`, `500`, `600`, `700` with tight negative tracking on display/headings.
- **`Overpass Mono`** (`font-mono`, `--font-overpass-mono`): reserved strictly for clocks, timestamps, durations (`00:15`), resolutions (`1920x1080`), credit balances, job IDs, endpoints, and small mono chips (`11px`).

## Two Density Profiles

Both profiles share the exact same tokens, typography, radii (`12px` controls, `18px–20px` cards, `28px` panels, `999px` pills), and components (`src/components/ui/*`):

1. **Public / Marketing (`src/app/(public)/*`, `src/app/(auth)/*`)**:
   - Follows the spacious editorial cadence: `1180px` content container (`1080px` plans, `640px` FAQ), `120px` desktop / `90px` mobile section spacing, floating `880px` header, `68px` hero / `50px` section titles, and `MorningPanel` for major sections.
2. **Studio / Workspace (`src/app/(workspace)/*`, `src/app/(admin)/*`)**:
   - Uses **compact studio density**: `16px–24px` container/card padding, headings `<= 28px`, denser multi-column grids, and restrained `MorningPanel` usage (empty states, onboarding, or plan upgrade banners).
   - Domain color semantics:
     - **Deep Ink (`--brand-primary`)**: primary actions (*Generate*, *Export*, *Publish*).
     - **Tangerine (`--brand-accent`)**: *Running / Processing*, *Needs Review*, *Focus*, *Low Credit*, completed `StepBars` segments.
     - **Mint (`--surface-mint`)**: *Completed*, *Online / Healthy*, *Quota Safe*.
     - **Overpass Mono**: `jobId`, `traceId`, credit counts, media dimensions, durations, timestamps.
