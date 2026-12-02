---
name: code-review-security
description: Structured frontend code and security review checklist (in-memory JWT, presigned URL safety, SSR hydration, XSS, idempotency). Use ONLY when the user explicitly asks for a code review or security audit.
---

# Code Review & Security — Media AI Frontend

## Review Checklist
1. **Auth & Session Isolation**: Verify access tokens remain strictly in memory (`useAuthStore`), never stored in `localStorage`/`sessionStorage`; verify admin routes/actions do not rely solely on client-side role checks.
2. **Storage & Presigned URLs**: Confirm private media is never proxied via `next.config.ts` rewrites and presigned PUT requests do not leak `Authorization` headers or cookies (`withCredentials: false`).
3. **XSS & Bundle Safety**: No unsanitized `dangerouslySetInnerHTML`, no secrets in `NEXT_PUBLIC_*`, no logging of tokens or PII.
4. **SSR & Hydration**: No unguarded `window` / `localStorage` / `Date.now()` / `Math.random()` in initial JSX render; controlled inputs never receive `null`.
5. **Mutations & Idempotency**: Check `withIdempotencyKey()`, double-submit guards, proper `queryKeys` invalidation, and cleanup of `AbortController`/event listeners.
6. **i18n & Type Safety**: Confirm `messages/vi.json` and `messages/en.json` parity and zero `any` usage.
