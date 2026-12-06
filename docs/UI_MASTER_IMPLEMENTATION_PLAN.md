# AI Media OS — Master UI Implementation Plan

> **Status:** Proposed — Ready for Wave 0 Execution  
> **Target Repository:** `media-ai-frontend` (Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4)  
> **Aligned With:**  
> - [AI Media OS Product Roadmap v2](../../media-ai-backend/docs/ai-media-os-product-roadmap-sme-midmarket-v2-en.md)  
> - [Backend Implementation Status (Phases 1–9, 72 REST Controllers)](../../media-ai-backend/docs/implementation-status.md)  
> - [Subscription & Quota Design (`V3`)](../../media-ai-backend/docs/subscription-quota-design.md)  
> - [Frontend Design Language (`DESIGN.md`)](../DESIGN.md)  
> - [Frontend Agent Guide (`AGENTS.md`)](../AGENTS.md)

---

## 1. Executive Overview & Product-UI Alignment

### 1.1 Product Positioning
**AI Media OS — Your AI-Powered Media Team.**  
The platform serves two customer segments on **one shared codebase** without splitting into two products:
- **SME (`SME_STARTER`)**: E-commerce shops, D2C brands, and small businesses that want self-service onboarding, 1 workspace, 1 brand, ready-made templates, and 1-step owner approval (including Approval-by-Chat via Zalo OA).
- **Mid-Market (`MIDMARKET_GROWTH`, `ENTERPRISE_CUSTOM`)**: Marketing teams with multiple workspaces/brands, 6-role RBAC, multi-level approval workflows, Video Studio (`<=15s`), Brand Governance, and Intelligence/Memory loops.

### 1.2 Product & Engineering Principles Mapped to UI Rules
1. **Thin Vertical Slices**: Build and verify complete end-to-end user journeys per Wave rather than scaffolding disconnected screens across 72 backend controllers.
2. **SME Simplicity First, Mid-Market Depth via Entitlements**: Progressive disclosure is driven by live `OrganizationSubscriptionView` entitlements (`VIDEO_STUDIO_ENABLED`, `MULTI_LEVEL_APPROVAL`, `RBAC_FULL_ROLES`, `CUSTOM_WEBHOOK_ENABLED`, `SSO_AND_CUSTOM_INTEGRATIONS`) and RBAC permissions. SME users never see multi-workspace switchers or disabled enterprise clutter by default.
3. **`SOURCE_VERIFIED` vs. `INFERRED` Distinction**: Every Brand Brain attribute, product claim, and governance rule must visually distinguish verified source facts (`mint` badge) from AI-inferred suggestions (`apricot` badge) and user-confirmed values (`ink` badge).
4. **Human Approval by Default**: Every approve, reject, revision request, or inline edit emits structured learning signals (`FeedbackEventController` / `RevisionManagementController`).
5. **Vietnamese-First Quality**: All UI copy, dates, numbers, and studio controls support Vietnamese (`messages/vi.json`, default) and English (`messages/en.json`) with strict key parity. Vietnamese diacritics, typography overlays, and compliance checks are first-class features.
6. **Upfront Cost Transparency**: Cost-heavy AI actions (Content, Image, Batch, Video, Strategy) must invoke `estimate-cost` before execution, display estimated credits against remaining quota, and attach `withIdempotencyKey()`.

### 1.3 Design System Summary (`DESIGN.md`)
- **Theme**: Light-first (`#fbfaf7` warm canvas, `#ffffff` cards, `#13302b` deep green ink, `#f2612e` tangerine accent for *now / active / focus / needs decision*, `#cdeee0` mint for *calm / completed / healthy*, `#ffe4d2` apricot for warm washes and mono chips) with a **Forest-Dark** (`.dark`) companion toggle.
- **Typography**: `Reddit Sans` (`font-sans`, `latin` + `vietnamese`) for all UI, headings, buttons, and pills; `Overpass Mono` (`font-mono`) strictly for clocks, timestamps, durations (`00:15`), resolutions (`1920x1080`), credit balances, job/trace IDs, and mono tags.
- **Two Density Profiles**:
  - **Public / Marketing (`(public)`, `(auth)`)**: `1180px` max width (`1080px` plans, `640px` FAQ), `120px` desktop / `90px` mobile section gaps, `880px` floating header, `68px` hero / `50px` section headings, `MorningPanel` (`mint -> sage -> apricot` + 22px dot grid) for key sections.
  - **Studio / Workspace (`(workspace)`, `(admin)`)**: Compact studio density (`16px–24px` padding, headings `<= 28px`, multi-column operational layouts, restrained `MorningPanel` use for empty states and upgrade prompts).

### 1.4 Frontend Technical Invariants (`AGENTS.md`)
- **HTTP & Envelopes**: All requests flow through `apiClient` (`src/lib/api/client.ts`) unwrapping `ResultMessage<T>`. Use `PageResponse<T>` for offset lists and `CursorPageResponse<T>` for large media/generation feeds.
- **Auth & Security**: Keep JWT access tokens strictly in memory (`useAuthStore`); never persist JWTs in `localStorage`/`sessionStorage`. Guard all `window`/`localStorage` reads with `useEffect` or `useSyncExternalStore`.
- **Private Storage Isolation**: All user uploads and AI outputs live in `media-ai-private` and must use backend-issued presigned URLs (`upload-init` -> `uploadFileToPresignedUrl` -> `upload-complete`, `download-url`). Never proxy private storage via Next.js rewrites.

---

## 2. Pre-Implementation Backend/Frontend Contract Gaps

Resolve these two contract items at the start of **Wave 0** before wiring authenticated flows:

1. **`AUTH.ME` Endpoint Drift (`src/lib/api/endpoints.ts`)**:
   - **Current**: `AUTH.ME: '/auth/me'` (does not exist in `media-ai-backend`).
   - **Backend Reality**: `UserProfileController` serves `GET /api/v1/users/me`, `PATCH /api/v1/users/me`, and `POST /api/v1/users/me/password`.
   - **Action**: Update `endpoints.ts` to use `USERS.ME: '/users/me'` and `USERS.PASSWORD: '/users/me/password'` (and keep `AUTH` strictly for `/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout`).
2. **Public Pricing Catalog vs. Authenticated `GET /api/v1/plans`**:
   - **Backend Reality**: `SubscriptionController.listPlans` calls `actorIdentityResolver.requireAuthenticatedUserId(principal)`, and `/api/v1/plans` is not in `SecurityConfiguration` `permitAll`.
   - **Action**:
     - On the **public Homepage**, render the 3 plans from a strongly typed config (`src/features/landing/data/landing-content.ts`) synchronized with `V3__subscription_and_usage_quota.sql` (`SME_STARTER` 490,000 VND/mo, `MIDMARKET_GROWTH` 4,990,000 VND/mo, `ENTERPRISE_CUSTOM` Custom).
     - Inside **Workspace Billing (`/settings/billing`)**, fetch live catalog and usage from `GET /api/v1/plans`, `GET /api/v1/organizations/{orgId}/subscription`, and `GET /api/v1/organizations/{orgId}/usage/credits`.
     - *(Optional future backend enhancement)*: Add `GET /api/v1/plans` to `permitAll` in `SecurityConfiguration` if live DB-driven pricing is needed on the public landing page.
3. **Health Showcase Relocation**:
   - Move `<BackendStatusCard />` from `/` to `/status` (linked from the Footer) so `/` delivers the full product homepage cleanly, and update `e2e/smoke.spec.ts` accordingly.

---

## 3. Detailed Homepage Blueprint (9 Reference Sections Mapped 1:1 to AI Media OS)

The Homepage lives in `src/app/(public)/` (rendered at `/`) using the **Public Density Profile** (`max-w-[1180px]`, `120px` desktop / `90px` mobile vertical cadence, full `vi`/`en` i18n, Light-first + Forest-Dark compatible).

### Proposed Feature Module Structure
```text
src/features/landing/
├── data/
│   └── landing-content.ts           # Typed plans (V3-synced), stories, 5 jobs, studio tabs, FAQ keys
└── components/
    ├── landing-header.tsx           # 880px floating translucent bar + mobile sheet
    ├── hero-section.tsx             # MorningPanel + Hero copy + Production Rail
    ├── stories-section.tsx          # Interactive 5-person quote switcher + Dark Ink stat band
    ├── five-jobs-section.tsx        # 01-05 interactive picker + gradient preview well
    ├── studio-preview-section.tsx   # Interactive Today / Campaigns / Team preview + 3 pillars
    ├── setup-stepper-section.tsx    # 3-step horizontal rail + interactive Apply toggles
    ├── pricing-section.tsx          # Monthly/Yearly switch + 3 V3 Plan Cards
    ├── insights-section.tsx         # Heatmap + Cost-per-Asset split + Active Campaigns
    ├── integrations-faq-section.tsx # 6-connector hub + MorningPanel sticky FAQ accordion
    └── closing-cta-footer.tsx       # Sage wrap-up band + 3-col Footer + Newsletter
```

### Section-by-Section Specification

| Ref | Layout & Tokens | AI Media OS Content & Interactive Behavior |
| :--- | :--- | :--- |
| **#1** | **Floating Header + Hero Split (`MorningPanel` + 22px Dot Grid)** | **Header (`880px`, `h-[60px]`, `rounded-[16px]`, `backdrop-blur-[14px]`, sticky `14px`)**: Sunrise mark + *Media AI Studio*, 4 anchor links (`#product`, `#stories`, `#pricing`, `#faq`), `ThemeToggle`, `LanguageSwitcher`, small ink CTA (`Start free` -> `/register`, or `/studio` when signed in).<br>**Hero Left**: `Badge` (`variant="pill"`, `showDiamond`): *"Built for Vietnamese SMEs & Marketing Teams"*; `68px` display headline; subtitle explaining Brand Brain -> Multi-channel Studio -> Human Approval; primary ink CTA (`Build your Brand Brain` -> `/register`) + underlined secondary link (`See how it works` -> `#product`); 6 muted brand archetype marks.<br>**Hero Right ("Production Rail")**: Rounded white card (`18px`–`20px`) with header (*Campaign: Tet Launch* + `mint` chip `Brand Brain v4`) and 3 lanes (`Brand & Brief` \| `Studio & QC` \| `Approve & Publish`) populated with ink, tangerine, mint, and white cards. A horizontal tangerine `now` line (`10:40`) cuts across the active block (*6 Vietnamese visuals · 4/6*). Overlapping left toast card: *"Zalo OA approved — 4/4 Tet posts ready"*. |
| **#2** | **Customer Stories Switcher + Dark Ink Stat Band** | **Split Header**: `50px` title left, lede right.<br>**Interactive Switcher**: Left white card displays a `4:5` portrait/avatar, brand mark, `36px` quote (`font-medium`), and name/role. Right column lists 5 selectable team personas (D2C Shop Owner, Marketing Manager, Brand Lead, Content Lead, Agency Director) — **clicking a row swaps the lead quote**; the active item has a white card border and tangerine indicator.<br>**Dark Ink Band (`#13302b` surface, `rounded-[24px]`)**: 3 metrics with tangerine units: `15 min` (from website URL to Brand Brain & First Creative), `100%` (Vietnamese diacritics & brand-rule QC coverage), `1 -> 12+` (one brief to copy, multi-size images & `<=15s` clips). |
| **#3** | **5-Job Interactive Feature Picker (`01`–`05`)** | **Left Column**: 5 clickable numbered items (`01`–`05`). Active item expands into a white card with description:<br>`01` **Auto Brand Brain** (Website/PDF/XLSX scan with `SOURCE_VERIFIED` vs. `INFERRED` tags)<br>`02` **Content, Image & Video Studio** (Deterministic Vietnamese typography & `<=15s` video with upfront credit estimates)<br>`03` **Brand QC & Zalo OA Approval** (Channel specs, rights check & 1-tap chat approval)<br>`04` **AI PM, Workflows & Calendar** (DAG task breakdown, trigger runs & safe publishing)<br>`05` **VoC, Market & Creative Memory** (Customer/competitor signals converted into briefs & reusable memory)<br>**Right Column**: Large gradient well (`mint -> sage -> apricot`) rendering a tailored mini-UI card for the selected job (checklist + `StepBars`, studio batch preview, Zalo approval card, calendar rail, or memory rule promotion card). |
| **#4** | **Interactive Studio Preview + 3-Pillar Strip** | Gradient-framed Studio mockup (`rounded-[28px]`) with **3 working left sidebar tabs**:<br>• **Today**: 2 stat cards (`Pending approval 4/12`, `Approved today 8/12`), **Dot Matrix** (`Output & credits by hour`, peak hour in tangerine, mono note `each dot = 10 credits`), `Waiting on you` list (apricot chip `2 items`), and `Up next` column with `StepBars`.<br>• **Campaigns**: 5-column pipeline (`Brief` -> `Studio` -> `QC` -> `Approval` -> `Ready to Publish`).<br>• **Team & Credits**: Planned workload & credit spend per brand/member with tangerine overload indicator.<br>**Bottom Strip**: 3 hairline-top columns (`01` Source-verified Brand Brain, `02` Upfront credit caps & ledger, `03` Every approval trains Creative Memory). |
| **#5** | **3-Step Horizontal Onboarding Stepper** | Connected `1 -> 2 -> 3` horizontal stepper (ink circles, tangerine final connector):<br>**Step 1 (Connect Sources)**: 3 mini cards (`Website URL` `Scanned`, `Catalogue PDF/XLSX` `Extracted`, `Zalo OA` `Linking`).<br>**Step 2 (AI Sorts & Plans)**: 3 columns (`Verify` / `In Studio` / `Ready`).<br>**Step 3 (You Decide — Interactive)**: 3 AI proposals with working `Apply` / `Applied` toggle buttons (tangerine when applied) and live `X of 3 applied` mono counter. |
| **#6** | **Pricing Section (`max-w-[1080px]`)** | **Header**: `50px` title + **Monthly / Yearly** toggle (`Save 2 months` tangerine pill).<br>**3 Plan Cards (Synced to `V3` Seed)**:<br>• **`SME Starter`** (`490,000đ`/mo): 3 seats, 1 Workspace / 1 Brand, 10 GB storage, 1,000 AI credits/mo, 200 content + 100 images, Zalo OA lite approval, `HARD_BLOCK`.<br>• **`Mid-Market Growth`** *(Featured: apricot tag `Most teams pick this`, solid ink CTA)* (`4,990,000đ`/mo): 25 seats (6 RBAC roles), 5 Workspaces / 15 Brands, 100 GB, 10,000 AI credits/mo, Video Studio (600s / `<=15s` clips), multi-level approval, 10 connections.<br>• **`Enterprise Custom`** (`Custom`): 100+ seats, 25+ Workspaces / 50+ Brands, 1 TB+, 50,000+ AI credits/mo, SSO & custom connectors, 365-day audit retention.<br>Footer link opens a full comparison modal or `/pricing`. |
| **#7** | **Insights & Economics Bento** | **Left Tall Card**: Production & Approval Heatmap (Mon–Fri x hours/slots) with tangerine warning pill (`Thu looks full — 8 approvals due`).<br>**Top Right Card**: Weekly AI Credit & Cost-per-Approved-Asset Breakdown (`420 credits` total, segmented bar in tangerine/ink/mint/field for Image, Content, Video, QC Vision).<br>**Bottom Right Card**: 2 active campaigns with owner initials badge and `StepBars`. |
| **#8** | **Integrations Hub + Sticky FAQ (`MorningPanel`)** | **Integrations Split**: Left copy + 3 sage-check guarantees (*Nothing publishes without approval*, *Private S3 storage & AES-256-GCM credential vault*, *One click to revoke*); Right gradient box with central Media AI mark linked to 6 connector tiles (`Website`, `Zalo OA`, `PDF / Excel`, `Social & Ads`, `Webhook`, `VoC / CRM`).<br>**FAQ (`MorningPanel`)**: Sticky left column (`Before you ask`, `50px` heading, `Write to the team` button); Right column with 6 expandable accordion items (`01`–`06`) covering hallucination prevention (`SOURCE_VERIFIED`), Vietnamese diacritics, credit caps, SME 15-minute setup, tenant isolation, and Mid-market scaling. |
| **#9** | **Closing Sage Band + 3-Col Footer** | **Closing Band (`bg-[var(--surface-sage)] rounded-[28px]`)**: Left `Badge` (`pill` + `showDiamond`), headline, ink CTA (`Create your Brand Brain`) + mono note (`14 days free · no card needed`); Right tilted white card (`rotate-[1.5deg]`, *"End-of-day wrap-up 17:30"* checklist + tomorrow's queued brief).<br>**Footer**: Brand summary + 3 columns (`Pages`, `Product`, `Studio & Status` including `/status` link) + inline newsletter input/button + hairline copyright row. |

---

## 4. Full Application Information Architecture & Shared Infrastructure

### 4.1 App Router Map
- **`(public)`**: `/` (Homepage), `/pricing` (Full plan comparison), `/status` (Backend connectivity & `BackendStatusCard`)
- **`(auth)`**: `/login`, `/register`, `/invitations/accept`
- **`(workspace)`** (protected, Studio Density):
  - `/studio` (Today Dashboard)
  - `/onboarding` (Brand Brain Onboarding Wizard)
  - `/brand-brain`, `/brand-brain/first-creative`
  - `/campaigns`, `/campaigns/[campaignId]`, `/campaigns/[campaignId]/studio`
  - `/library` (Private Asset Folders & Versions)
  - `/approvals` (Approval Inbox, Revision Diff, QC & Rights)
  - `/governance` (Brand & Org Rules, Exceptions, Evaluate Preview)
  - `/calendar` (Content Calendar & Publish Schedules)
  - `/tasks` (AI PM & Media Tasks)
  - `/workflows` (Workflow Definitions & Runs)
  - `/intelligence/voc`, `/intelligence/market`, `/intelligence/performance`, `/intelligence/memory`
  - `/jobs` (Async Jobs & Dead-Letter Queue)
  - `/eval` (AI Evaluation Suites & Regression Runs)
  - `/settings/profile`, `/settings/team`, `/settings/billing`, `/settings/integrations`, `/settings/cost-ledger`, `/settings/audit-logs`
- **`(admin)`** (protected `PlatformRole.ADMIN`, separate login):
  - `/admin/login`, `/admin/organizations`, `/admin/users`, `/admin/ai-providers`, `/admin/jobs`, `/admin/reconciliations`, `/admin/audit-logs`

### 4.2 Shared Frontend Infrastructure Patterns
1. **Tenant Context (`src/stores/tenant.store.ts`)**: Holds `activeOrgId`, `activeWorkspaceId`, `activeBrandId` (hydrated safely client-side, synced with organization/workspace/brand selectors in the Studio topbar).
2. **Entitlement & RBAC Guards (`src/features/subscription/hooks/use-entitlements.ts`)**: Exposes `hasEntitlement(key)`, `getQuota(key)`, `hasPermission(permission)` so navigation and feature gates adapt automatically between `SME_STARTER` and `MIDMARKET_GROWTH` / `ENTERPRISE_CUSTOM`.
3. **Domain API Modules**: Split `src/lib/api/endpoints.ts` and `src/lib/api/query-keys.ts` cleanly by domain (`auth`, `tenants`, `subscription`, `brandBrain`, `campaigns`, `studio`, `assets`, `jobs`, `governance`, `approvals`, `ops`, `voc`, `market`, `performance`, `memory`, `admin`).
4. **Reusable Operational Widgets (`src/components/shared/`)**:
   - `CostEstimateDrawer`: Calls `*/estimate-cost`, shows itemized credits & remaining quota, confirms execution with `withIdempotencyKey()`.
   - `PresignedAssetUploader`: Calls `upload-init` -> `uploadFileToPresignedUrl` -> `upload-complete` with progress and MIME/size validation.
   - `JobStatusPoller`: Polls `GET /organizations/{orgId}/jobs/{jobId}` via TanStack Query `refetchInterval` until terminal state.
   - **Standard 4 States**: Every page implements Loading (skeleton/spinner), Empty (`MorningPanel` or `EmptyState`), Error (`ErrorBoundaryView` displaying `ApiError.traceId` + retry), and Success.

---

## 5. Wave-by-Wave Implementation Roadmap (Waves 0–6)

### Wave 0 — Homepage, Auth, Profile & Workspace Shell
- **Scope**: Public Homepage (all 9 sections), `/status`, Auth (`/login`, `/register`, `/invitations/accept`), Profile (`/settings/profile`), Studio Shell (collapsible sidebar, `Org / Workspace / Brand` switcher, live Credit Meter), and `/studio` Today Dashboard.
- **Backend Controllers**: `HealthController`, `AuthController`, `UserProfileController`, `OrganizationController`, `WorkspaceController`, `BrandController`, `SubscriptionController`.
- **Key Deliverables**: Fix `AUTH.ME` -> `/users/me`; implement `src/features/landing/*`; build `useTenantStore` and Studio layout; wire JWT refresh rotation in `apiClient`.

### Wave 1 — Onboarding, Brand Brain & First Creative (Phase 2)
- **Scope**: End-to-end 15-minute onboarding slice: source discovery -> async `BRAND_BRAIN_ANALYZE` -> 8-domain Brand Brain Review Editor -> First Creative preview & confirmation.
- **Backend Controllers**: `BrandBrainOnboardingController`, `BrandBrainController`, `FirstCreativeController`.
- **Key Deliverables**:
  - `/onboarding`: 3-step wizard (Website URL + PDF/XLSX/CSV upload, source skip/retry, `StepBars` analysis progress).
  - `/brand-brain`: 8-domain editor with `SOURCE_VERIFIED` / `INFERRED` / `USER_CONFIRMED` badges, inline edit, non-destructive reject, `confirm-all-source-verified`, `approve`, version diff, and rescan proposals.
  - `/brand-brain/first-creative`: Instant first creative preview & confirmation (TTFV tracking).

### Wave 2 — Campaign Workspace, Creative Studios & Asset Library (Phase 3 + Phase 1 Assets/Jobs)
- **Scope**: Core production loop from Campaign Brief to Content, Image (with Vietnamese Typography), Batch ZIP Export, entitlement-gated Video Studio (`<=15s`), Private Asset Library, and Async Job Monitor.
- **Backend Controllers**: `CampaignController`, `CreativeTemplateController`, `ContentStudioController`, `ImageStudioController`, `VideoStudioController`, `LicensedAudioController`, `CreativeBatchExportController`, `AssetController`, `AssetFolderController`, `JobController`.
- **Key Deliverables**:
  - `/campaigns` & `/campaigns/[campaignId]`: Campaign list, Vietnamese Lunar/Seasonal Calendar suggestions, Briefs, Strategy/Concepts, Cost Summary, and bounded ZIP export (`<=100` assets).
  - `/campaigns/[campaignId]/studio`: Unified `CostEstimateDrawer` + 3 tabs: Content Studio (immutable revisions & variations), Image Studio (edit, multi-size adapt, deterministic Vietnamese Typography & `autoScrim` controls), Video Studio (storyboard `<=15s`, licensed audio library, voiceover, render — gated by `/video-studio/capabilities`).
  - `/library` & `/jobs`: Private S3 folder tree, presigned upload/download, asset versions & campaign/task links, async job status & dead-letter requeue.

### Wave 3 — Brand Governance, Creative QC, Approvals & Zalo OA (Phase 4)
- **Scope**: Quality control, rights clearance, multi-stage approvals, structured feedback events, Integration Hub, and Zalo OA Approval-by-Chat.
- **Backend Controllers**: `ApprovalWorkflowController`, `RevisionManagementController`, `CreativeQcController`, `AssetRightsController`, `BrandGovernanceController`, `OrganizationGovernanceController`, `BrandComplianceController`, `ZaloIdentityController`, `IntegrationController`, `FeedbackEventController`.
- **Key Deliverables**:
  - `/approvals`: Pending approval queue, side-by-side `Revision Diff`, `Creative QC` scorecard (Vietnamese spelling, channel specs, brand rules), `Asset Rights` clearance badge, Approve / Request Changes / `READY_TO_PUBLISH` actions.
  - `/governance`: Versioned rule sets (`Draft -> Submit -> Approve`), evidence verification, rule exceptions, and live `evaluate-preview` tester.
  - `/settings/integrations`: Connector registry, OAuth PKCE flow, sync jobs, file imports, and **Zalo OA** identity linking & notification dispatch.

### Wave 4 — Media Operations, AI PM, Workflows & Publishing Calendar (Phase 5)
- **Scope**: Operational automation: AI brief decomposition into DAG tasks, workflow runs, safe publishing calendar, ChatOps, and Weekly Plan Digest.
- **Backend Controllers**: `AiProjectManagerController`, `MediaTaskController`, `WorkflowController`, `PublishingController`, `ChatOpsController`, `OpsReportingController`.
- **Key Deliverables**:
  - `/tasks`: One-click `AI Decompose Brief`, Kanban/list view with DAG dependency indicators, status/assignee updates, retries, comments, attachments.
  - `/calendar`: Channel schedule grid echoing the Homepage Production Rail, schedule creation for `READY_TO_PUBLISH` assets, reconcile/cancel actions.
  - `/workflows` & `/ops/reports`: Workflow definitions/runs (`pause`/`resume`/`cancel`), ChatOps channel linking (`/link-token`), Ops reports, and `WeeklyPlanDigest` approval + Streak display.

### Wave 5 — Intelligence & Learning Loop: VoC, Market, Performance & Creative Memory (Phases 6–9)
- **Scope**: Closed-loop intelligence suite under `/intelligence/*`, progressively unlocked by entitlements.
- **Backend Controllers**:
  - **VoC (Phase 6)**: `VocIngestionController`, `VocAnalysisController`, `VocInsightController`, `VocOpportunityController`
  - **Market (Phase 7)**: `MarketTrendController`, `MarketCompetitorController`, `MarketBenchmarkController`, `MarketOpportunityController`, `MarketReportController`
  - **Performance (Phase 8)**: `PerformanceSourceController`, `PerformanceMetricController`, `PerformanceAnalyticsController`, `PerformanceExperimentController`, `PerformanceRecommendationController`, `PerformanceReportAndAlertController`
  - **Creative Memory (Phase 9)**: `CreativeMemoryGovernanceController`, `CreativeMemoryContextController`, `CreativeMemoryLearningController`, `CreativeMemoryRuleSuggestionController`, `CreativeMemorySimilarityController`, `CreativeMemoryEffectivenessAndRetentionController`
- **Key Deliverables**:
  - `/intelligence/voc`: Feedback ingestion (file/connector), topic clusters, evidence-backed insights, 1-click `Convert to Brief`.
  - `/intelligence/market`: Watchlists & trends, competitor monitoring timelines, benchmark consent & comparisons, opportunity fusion -> `Convert to Brief`, market reports.
  - `/intelligence/performance`: Source health & sync, metric rollups & reconciliations, creative fatigue / video retention / anomaly alerts, A/B experiments, AI recommendations (`Accept` / `Manual` / `Dismiss` / `Execute`).
  - `/intelligence/memory`: Memory item governance (`Confirm` / `Reject` / `Deprecate` / `Legal Hold`), context prompt preview, revision patterns, rule suggestion promotion (`Promote` to Governance), similarity/diversity checks, reusable asset finder, and effectiveness snapshots.

### Wave 6 — Team RBAC, Billing/Cost Ledger, AI Eval & Platform Admin Portal (Phase 1 Admin/Governance)
- **Scope**: Organization administration, cost accountability, AI evaluation regression harness, and the isolated Platform Admin Portal.
- **Backend Controllers**: `MembershipController`, `SubscriptionController`, `CostLedgerController`, `AuditLogController`, `EvalController`, `AiProviderController`, `AdminPortalController`, `AdminGovernanceController`, `MarketAdminController`, `VocAdminController`, `AdminBrandBrainReconciliationController`, `AdminStudioReconciliationController`.
- **Key Deliverables**:
  - Workspace Settings (`/settings/team`, `/settings/billing`, `/settings/cost-ledger`, `/settings/audit-logs`, `/eval`): 6-role RBAC & invitations, subscription plan changes & credit usage, Cost Ledger with **Cost per Approved Asset**, audit log viewer, and Vietnamese AI Eval suite runner + regression comparator.
  - Platform Admin Portal (`/admin/*`): Separate `/admin/login`, organization status & quota/entitlement/credit overrides, user directory & status controls, AI provider profile tuning, global dead-letters & audit logs, and reconciliation queues (Brand Brain, Studio, VoC uncertain attempts, Market source policies, Admin governance rules).

### Traceability Matrix (Backend Phase -> UI Wave -> Primary Routes)

| Backend Phase | UI Wave | Primary Frontend Routes | Key Acceptance Gate |
| :--- | :--- | :--- | :--- |
| Foundation + Auth/Tenant | **Wave 0** | `/`, `/status`, `/login`, `/register`, `/studio` | Light-first + Forest-Dark, VI/EN parity, JWT in-memory auth, Org/Brand context |
| Phase 2 (Brand Brain) | **Wave 1** | `/onboarding`, `/brand-brain`, `/brand-brain/first-creative` | `SOURCE_VERIFIED` vs `INFERRED`, concurrent-safe approve, First Creative TTFV |
| Phase 3 + Assets/Jobs | **Wave 2** | `/campaigns/*`, `/library`, `/jobs` | `estimate-cost` + `withIdempotencyKey()`, Vietnamese typography, private S3 presigned I/O |
| Phase 4 (Governance/QC/Zalo) | **Wave 3** | `/approvals`, `/governance`, `/settings/integrations` | Revision diff, QC scorecard, Zalo OA linking, structured feedback events |
| Phase 5 (Ops/Workflows/Cal) | **Wave 4** | `/calendar`, `/tasks`, `/workflows`, `/ops/reports` | DAG tasks, `READY_TO_PUBLISH` calendar guard, Weekly Digest approval |
| Phases 6–9 (Intelligence/Memory) | **Wave 5** | `/intelligence/{voc,market,performance,memory}` | Evidence-linked insights -> Brief, experiment/fatigue views, memory promotion |
| Phase 1 Admin/Billing/Eval | **Wave 6** | `/settings/*`, `/eval`, `/admin/*` | Cost-per-approved-asset ledger, Eval regression diff, isolated `ADMIN` portal |

---

## 6. Verification, Testing & Delivery Gates

Every Wave must pass all gates below before moving to the next Wave:
1. **i18n Strict Parity**: Every new key added to `messages/vi.json` must exist in `messages/en.json` (verified by `src/i18n/__tests__/i18n.test.ts`).
2. **Design System Compliance**: Zero `indigo-*` or `cyan-*` classes; verified in both Light (`#fbfaf7`) and Forest-Dark (`.dark`) modes across desktop (`1280px`) and mobile (`390px`).
3. **4-State Coverage & Accessibility**: Loading, Empty, Error (with `traceId` + retry), and Success states; keyboard navigation (`focus-visible:ring-[var(--brand-accent)]`, `ESC` closes dialogs).
4. **Automated Checks (run in `media-ai-frontend`)**:
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run lint` (`eslint src e2e`)
   - `npm test` (Vitest + Testing Library + MSW)
   - `npm run build` (`next build`)
   - `npm run test:e2e` (Playwright smoke + critical vertical-slice journeys)

---

**Recommended Next Step:** Execute **Wave 0** starting with the Homepage (`src/features/landing/*` + `/status` + `endpoints.ts` `/users/me` alignment) so the visual language and public funnel can be reviewed live before building authenticated Studio Waves 1–6.

Wave 0A: Homepage 9 section + /status -> nghiệm thu visual & messaging.
Wave 0B: Auth + Profile + Workspace Shell + /studio -> chạy thật luồng đăng nhập & chọn Brand với backend.
Wave 1: Onboarding + Brand Brain Review + First Creative -> khép kín 15 phút đầu của khách hàng.
Wave 2: Campaign + Content/Image Studio (chữ Việt) + Asset Library + Jobs -> khép kín vòng sản xuất MVP (có thể demo/pilot ngay).
Wave 3: Approval Inbox + QC + Governance + Zalo OA -> khép kín vòng kiểm duyệt & học từ feedback.
Wave 4 -> 5 -> 6: Ops/Calendar -> Intelligence (VoC, Market, Performance, Memory) -> Team/Billing/Eval & Admin Portal.
