# LEBAZ Web (`apps/web`)

Customer website **and** admin dashboard — **Next.js + TypeScript** (stack APPROVED in brief; website is mobile-first).

**Status: storefront shell + navbar** (first UI step; stock Next.js page replaced). No catalogue, cart, checkout, auth, or admin features exist yet — routes other than `/` render an honest placeholder. Architecture direction: `../../docs/03-architecture/WEB-ARCHITECTURE.md`. Note the injected Next.js agent rules at the top of `AGENTS.md` — this Next version may differ from training data; read `node_modules/next/dist/docs/` before writing code.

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
- Storefront shell: `src/app/(storefront)/layout.tsx` (skip link + `SiteHeader` + main with mobile bottom-nav clearance), `src/components/layout/site-header.tsx`, `src/components/layout/site-header-pathname.tsx` (pathname active state streamed inside `<Suspense>` for Next 16 Cache Components). Owner-directed responsive navigation pattern: **<1024px** = compact top app bar (brand + search + wishlist) plus a fixed **bottom navigation bar** (হোম, শপ, কার্ট, ট্র্যাক, অ্যাকাউন্ট — thumb-reachable, 64px targets, safe-area padding, active indicator); **≥1024px** = top navbar with inline nav, shop disclosure, search field and action icons. Routes follow `12-website-requirements.md` §1 (`/`, `/shop`, `/category/[slug]`, `/search`, `/cart`, `/track`, `/account`, `/wishlist`). Top-level categories come from the public API read `GET /catalog/categories` via `src/lib/catalog.ts` (`'use cache'` + `cacheLife('minutes')` + `cacheTag('catalog-categories')`); if the API is unreachable the shop menu degrades to the static `/shop` link.
- Locale seam: all navbar/placeholder copy lives in `src/lib/strings.ts` (`bn` + `en` dictionaries). `DEFAULT_LOCALE = 'bn'` follows the owner-preferred P-5 **PROPOSED** default — OQ-05 / OD-18 remain OPEN; flip the constant when decided. Bangla glyphs use `Noto Sans Bengali` (next/font) alongside Geist.
- Mobile-first home (RSC, zero client JS beyond the nav shell): `src/components/home/` — prominent mobile search bar (GET `/search?q=`, hidden on desktop where the navbar has search), neutral brand hero (banner/campaign content awaits OQ-34/banners API — no offer claims), category tiles, "নতুন এসেছে" newest-products 2-column grid. Data via `getHomeCatalogue()` in `src/lib/catalog.ts` (`'use cache'` + `cacheLife('minutes')` + tags `catalog-categories`/`catalog-products`; graceful empty vs API-unreachable states). Cards display API price/availability verbatim — `formatBdt()` in `src/lib/format.ts` isolates the still-OPEN BDT digit/symbol presentation (OD-18); no discount % badge (OQ-33 OPEN), out-of-stock uses the API `isAvailable` flag only (OQ-13). Remote product/category images use plain lazy `<img>` inside fixed-aspect boxes (ImgBB/OQ-19 not configured in `next.config`).
- Routes `/shop`, `/search`, `/cart`, `/track`, `/account`, `/wishlist`, `/category/[slug]`, `/product/[slug]` exist only as honest placeholders (`UnderConstruction`) until their roadmap prompts run.
- This folder was moved, not regenerated: original scaffold files (public assets, configs) are preserved where still used.
