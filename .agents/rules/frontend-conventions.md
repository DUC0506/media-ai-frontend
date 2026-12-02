# Frontend Conventions — Media AI Studio

## Structure
- Routes: `src/app/(public)/*`, `src/app/(auth)/*`, `src/app/(workspace)/*`, `src/app/(admin)/*`.
- Feature modules: `src/features/<domain>/{components,hooks,services,types,utils,__tests__}`.
- Shared atomic UI: `src/components/ui/*`; shared states: `src/components/shared/*`; layouts: `src/components/layout/*`.
- Global client stores: `src/stores/*`; API client, query keys & endpoint map: `src/lib/api/*`.

## Data, State & API
- Keep server state in TanStack Query (with `queryKeys` factory), shared UI/auth state in Zustand, and form state in React Hook Form + Zod.
- Define endpoint paths in `src/lib/api/endpoints.ts` and route HTTP calls through `apiClient` (which unwraps `ResultMessage<T>` and maps `ApiError`).
- Note that `/api/health` is served on `envConfig.apiOrigin` (`/api/health`), whereas versioned resources use `envConfig.apiBaseUrl` (`/api/v1/*`).
- Pass `withIdempotencyKey()` on AI job creation and mutating operations that support idempotency.
- Normalize nullable backend strings (`value ?? ''`) before passing to controlled `<input>`/`<textarea>`/`<select>` components.

## Theme, SSR, i18n & Quality
- Use semantic CSS variables (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--text-primary`, `--text-muted`, `--border-subtle`, `--brand-primary`) so Dark and Light themes stay consistent.
- Guard `window` / `localStorage` / `sessionStorage` reads in rendered components with `useEffect` or `useSyncExternalStore`.
- Keep `messages/vi.json` and `messages/en.json` keys strictly in sync (`npm test` verifies i18n key parity).
- Avoid `any`; verify edits with `npm run typecheck`, `npm run lint`, and `npm test`.
