---
name: frontend-feature-dev
description: End-to-end implementation checklist for multi-file Media AI Next.js features: ResultMessage API integration, TanStack Query & Zustand state, Zod validation, presigned upload safety, i18n parity, and Vitest testing. Use when building a new multi-file feature; skip for trivial edits or quick bugfixes.
---

# Frontend Feature Development — Media AI

## Procedure
1. Inspect existing adjacent routes, feature folders (`src/features/*`), `src/lib/api/endpoints.ts`, and `src/types/*` before creating new files.
2. Add endpoint constants in `src/lib/api/endpoints.ts`, query keys in `src/lib/api/query-keys.ts`, and route HTTP calls through `apiClient`.
3. Separate state cleanly:
   - Server data -> TanStack Query (`useQuery` / `useMutation`, invalidate via `queryKeys`)
   - Shared client/session state -> Zustand (`src/stores/*`)
   - Forms -> `react-hook-form` + `zod` schema (map `ApiError.fieldErrors` back to form fields)
4. Implement loading, empty (`EmptyState`), error (`ErrorBoundaryView` / inline retry), and disabled/submitting states; attach `withIdempotencyKey()` on AI generation or billing mutations.
5. For file uploads, validate MIME/size upfront (`isAllowedMediaFile`), request a presigned upload URL from the backend, and upload via `uploadFileToPresignedUrl` with progress and `AbortController` support.
6. Ensure SSR/hydration safety and normalize nullable strings (`?? ''`) for controlled inputs.
7. Update both `messages/vi.json` and `messages/en.json` with identical keys.
8. Add unit tests under `src/features/<domain>/__tests__/*.test.{ts,tsx}`.

## Verification
- Run `npm run typecheck`, `npm run lint`, and `npm test`.
