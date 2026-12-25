# AGENTS.md

## Scope
- BaybayInscribe web & mobile client (`Iron-Mark/Baybayinscribe-App`, branch `master`, canonical remote `showcase`, deployed at `https://baybayinscribe.vercel.app`). Never push to `origin` (`UMak-Gilas-Tech/baybayinscribe-client`).
- Follow root `C:\Codes Local\AGENTS.md` first, then this file.

## Environment / Stack
- Next.js `16.5.3` + React `19.3.1` + Tailwind CSS v4 + Drizzle ORM + BetterAuth + Capacitor 7 + TensorFlow.js / ONNX Runtime, Node `26.x`, npm (`package-lock.json`).
- Includes public guest showcase mode plus HTTP security headers and Umami CSP allowlist in `next.config.ts`.

## Key Commands
- `npm run dev` — start local Next.js dev server (`next dev --turbopack`)
- `npm run build` — build Next.js production bundle
- `npm start` — start production server
- `npm run lint` — run ESLint (`eslint . --max-warnings 0`)
- `npm run typecheck` — generate Next types and run TypeScript check (`next typegen && tsc --noEmit --incremental false`)
- `npm run test:security` — run security tests (`tsx --test tests/*.test.ts`)

## Verification & Secrets / Env
- No GitHub Actions workflow is configured; validate changes locally with `npm run lint`, `npm run typecheck`, `npm run test:security`, `npm run build`, and `npm audit`.
- Refer to `.env.example` for required environment variable names. Never print or commit `.env*` secrets or database credentials.

Refreshed 2026-12-25.
