# Media AI Frontend

Next.js 16 (App Router) frontend for the **Media AI** platform, built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **TanStack Query v5**, **Zustand v5**, **Axios**, **Zod + React Hook Form**, and **`next-intl`** (VI/EN).

Designed to integrate directly with the sibling backend repository (`../media-ai-backend`).

---

## 1. Architecture & Directory Structure

```text
media-ai-frontend/
├── .agents/                  # AI coding agent rules and skills
├── e2e/                      # Playwright end-to-end smoke tests
├── messages/                 # i18n translation bundles (vi.json default, en.json)
└── src/
    ├── app/                  # Next.js App Router layouts & route groups ((public), (auth), (workspace), (admin))
    ├── components/
    │   ├── layout/           # AppHeader and shell navigation
    │   ├── shared/           # EmptyState, ErrorBoundaryView, LoadingSpinner, LanguageSwitcher, ThemeToggle
    │   └── ui/               # Reusable design-system primitives (Button, Input, Card, Badge, Dialog, Tabs, Slider)
    ├── config/               # Zod-validated envConfig and siteConfig
    ├── features/             # Domain feature modules ({components,hooks,services,types,__tests__})
    ├── i18n/                 # next-intl cookie config, server request config, server actions
    ├── lib/
    │   ├── api/              # Axios client (ResultMessage unwrapping, 401 refresh queue, X-Request-Id), upload helper, query keys
    │   └── utils/            # cn, date/number formatting, media size/duration/MIME helpers
    ├── providers/            # QueryProvider, ThemeProvider, AuthSessionProvider, I18nProvider
    ├── stores/               # Zustand stores (in-memory auth, UI/theme, notifications)
    ├── test/                 # Vitest setup and test utilities
    └── types/                # Shared TypeScript contracts matching media-ai-backend
```

---

## 2. Prerequisites

- **Node.js**: 20+ (tested on Node `v22.23.4`)
- **npm**: 10+
- **Media AI Backend** (`../media-ai-backend`): Running on `http://localhost:8080` for live API & health checks.

---

## 3. Getting Started

### Step 1: Configure Local Environment

```powershell
Copy-Item .env.example .env.local
```

### Step 2: Install Dependencies

```powershell
npm install
```

### Step 3: Run Development Server

```powershell
npm run dev
```

Open `http://localhost:3000`. The home view checks live backend connectivity via `GET http://localhost:8080/api/health`.

---

## 4. Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server on port 3000 |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across `src` and `e2e` |
| `npm test` | Run Vitest unit & component tests |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run format` | Format codebase with Prettier |
| `npm run test:e2e` | Run Playwright end-to-end tests |

---

## 5. Backend Contract Alignment

- **Response Envelope**: Unwraps `ResultMessage<T>` (`{ success, code, errorCode, message, traceId, timestamp, result }`) in `src/lib/api/client.ts`.
- **Pagination**: Supports both `PageResponse<T>` (offset) and `CursorPageResponse<T>` (cursor feeds) in `src/types/common.types.ts`.
- **Storage Isolation**: Only `/media-ai-public/*` is optionally rewritten in `next.config.ts`. Private user uploads and AI outputs must use backend-issued presigned URLs via `uploadFileToPresignedUrl`.
