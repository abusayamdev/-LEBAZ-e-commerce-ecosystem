# LEBAZ Web (`apps/web`)

Customer website **and** admin dashboard — **Next.js + TypeScript** (stack APPROVED in brief; website is mobile-first).

**Status: stock Next.js scaffold only** (moved here from the former `lebaz-user/` folder, preserved as-is). No LEBAZ pages, routes, or business features exist yet. Architecture direction: `../../docs/03-architecture/WEB-ARCHITECTURE.md`. Note the injected Next.js agent rules at the top of `AGENTS.md` — this Next version may differ from training data; read `node_modules/next/dist/docs/` before writing code.

## Run (independent)

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npm run lint       # ESLint via eslint-config-next
npm run typecheck
```

There is **no automated test script yet** — a test framework has deliberately not been added (no unnecessary dependencies). The build is the current scaffold gate; see `../../docs/09-testing/TESTING-STRATEGY.md` for the planned strategy.

## Environment

Copy `.env.local.example` to `.env.local`. Only `NEXT_PUBLIC_*` variables reach the browser; never put secrets in this app.

## Notes

- One Next.js app contains the public storefront and the protected admin dashboard (brief) — see web architecture doc.
- Data/state rules (PROMPT-010): RSC-first for public catalogue; TanStack Query only for client-fetched server state (account/orders); Zustand only for ephemeral UI state (never authoritative cart/money); forms use React Hook Form + Zod when built (PROMPT-019+). API access goes through `src/lib/api.ts` (`apiFetch`, error envelope → `ApiError` with requestId).
- This folder was moved, not regenerated: original scaffold files (assistant `src/app`, public assets, configs) are preserved.
