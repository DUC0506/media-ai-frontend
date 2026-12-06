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
- Follow `DESIGN.md` as the UI source of truth (Light-first `#fbfaf7` with Forest-Dark `.dark` companion, `Reddit Sans` + `Overpass Mono`, and two density profiles for Public vs. Studio).
- Use semantic CSS variables (`--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--text-primary`, `--text-secondary`, `--text-body`, `--text-muted`, `--border-subtle`, `--brand-primary`, `--brand-accent`, `--surface-mint`, `--surface-apricot`, `--surface-sage`) so Light and Forest-Dark themes stay consistent. Never use `indigo-*` or `cyan-*`.
- Guard `window` / `localStorage` / `sessionStorage` reads in rendered components with `useEffect` or `useSyncExternalStore`.
- Keep `messages/vi.json` and `messages/en.json` keys strictly in sync (`npm test` verifies i18n key parity).
- Avoid `any`; verify edits with `npm run typecheck`, `npm run lint`, and `npm test`.
