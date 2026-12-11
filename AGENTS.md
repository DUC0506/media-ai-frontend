# AGENTS.md — Media AI Frontend

Operating guide for AI coding agents working on this Next.js 16 frontend repository.

## 1. Tech Stack & Scope
- **Framework**: Next.js 16 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4 (light-first per `DESIGN.md` with Forest-Dark toggle).
- **State & Data**: TanStack Query v5 (server state), Zustand v5 (client UI/auth state), Axios (`src/lib/api/client.ts`).
- **Validation & Forms**: Zod + React Hook Form (`@hookform/resolvers/zod`).
- **i18n**: `next-intl` with `messages/vi.json` (default) and `messages/en.json` — keep keys in strict parity.
- **Testing**: Unified Vitest (`src/**/*.test.{ts,tsx}`) + Testing Library + MSW; Playwright (`e2e/*.spec.ts`).

## 2. Execution Mode (Speed First)
Choose the lightest workflow that fits the request:
- **Fast Track (default for bugfixes, UI tweaks, small/medium features)**:
  1. Read only the relevant source files directly.
  2. Read **at most 1** skill under `.agents/skills/` only if its description directly applies.
  3. Implement cleanly while preserving unrelated working-tree changes.
  4. Verify with `npm run typecheck`, `npm run lint`, and `npm test`.
- **Planned Flow (only for large, ambiguous, or cross-cutting features)**:
  - Clarify open questions or present a brief plan before making broad edits.

## 3. Core Invariants (Aligned with `media-ai-backend`)
- **Backend Envelope**: All backend API responses follow `ResultMessage<T>` (`{ success, code, errorCode, message, traceId, timestamp, result }`). Always go through `apiClient` and `src/lib/api/endpoints.ts`.
- **Pagination**: Use `PageResponse<T>` for offset lists and `CursorPageResponse<T>` for large media/generation feeds.
- **Auth & Token Safety**: Keep JWT access tokens strictly in memory (`useAuthStore`); never persist JWTs in `localStorage` or `sessionStorage`.
- **Storage Isolation**: Private user uploads and AI outputs live in `media-ai-private` and must be uploaded/read only via backend-issued presigned URLs (`uploadFileToPresignedUrl`). Never proxy `media-ai-private` via Next.js rewrites.
- **Idempotency**: Attach `withIdempotencyKey()` on AI generation jobs, billing, or credit-consuming mutations.
- **SSR & Hydration Safety**: Never branch initial JSX on `window`, `localStorage`, or `sessionStorage` without `useEffect` or `useSyncExternalStore`.
- **UI Design Source of Truth**: Read `DESIGN.md` before creating or restyling any UI. Use semantic CSS variables (`src/app/globals.css`) and shared primitives (`src/components/ui/*`); never introduce legacy `indigo-*` or `cyan-*` utility classes.
- **No Secrets in Client Bundles**: Never expose backend secrets or private storage credentials in `NEXT_PUBLIC_*` or client modules.

## 4. Approval Gates
Ask the user before:
1. Breaking API contract changes with `media-ai-backend`;
2. Adding major dependencies or changing core architecture;
3. Destructive git/file/data operations or production deployments;
4. Changing credit, billing, quota, or AI cost-cap UX policies.

## 5. Verification & Completion Report
Available scripts: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`.
Report exact commands run and their results; never claim checks passed without running them.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
