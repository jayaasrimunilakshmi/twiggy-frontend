# Twiggy Genie — Standalone Frontend (`twiggy-frontend`)

Independent React 19 + Vite 8 + TypeScript + Tailwind CSS v4 frontend for **Twiggy Genie**, ready for standalone GitHub hosting and **Vercel** deployment.

> **Security Rule:** This repository must contain **only** browser-safe `VITE_*` variables (`VITE_API_BASE_URL`, optional local `VITE_DEV_PROXY_TARGET`). Never add `GROQ_API_KEY`, `LLM_API_KEY`, `DATABASE_URL`, `SESSION_SECRET`, `CSRF_SECRET`, or MCP secrets here.

---

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

* Default dev URL: `http://localhost:5173`
* With `VITE_API_BASE_URL` blank locally, Vite proxies `/api` and `/health` to `http://localhost:4000` (override with `VITE_DEV_PROXY_TARGET` if your backend runs on a different port).
* To point directly at a deployed backend URL, set `VITE_API_BASE_URL=https://your-commerce-api.onrender.com` (no trailing `/api` required; `src/api/client.ts` normalizes both).

## Scripts

```bash
npm run dev        # Start Vite dev server
npm run typecheck  # TypeScript check (noEmit)
npm run build      # Typecheck + production bundle -> dist/
npm run preview    # Preview built dist/ bundle locally
npm test           # Standalone Vitest + jsdom smoke tests (mocked fetch)
```

## Vercel Deployment

1. Import this repository into Vercel (Root Directory: `.`).
2. `vercel.json` is preconfigured (`installCommand: npm ci`, `buildCommand: npm run build`, `outputDirectory: dist`, SPA rewrite to `/index.html`).
3. Set environment variable in Vercel:
   - `VITE_API_BASE_URL` = `https://<your-twiggy-commerce-api>.onrender.com`
4. On the backend (`twiggy-backend` / Render Commerce API), configure:
   - `CORS_ORIGINS` = `https://<your-vercel-domain>.vercel.app`
   - `COOKIE_SAMESITE=none`
   - `COOKIE_SECURE=true`

## Shared Contract Note

`src/shared/` is a vendored browser-safe copy of `twiggy-backend/packages/shared/src/` (constants, DTO types/schemas, and allergen helpers) aliased as `@twiggy/shared` so pages/components require zero import rewrites. Keep `src/shared/` synchronized whenever API response contracts or enums change in `twiggy-backend`.

> Cross-stack browser-to-live-API tests (`tests/ui/web-ui.test.tsx`) remain in the original monorepo; `tests/smoke.test.tsx` covers standalone UI behavior with mocked HTTP responses.
