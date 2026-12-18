# LEBAZ — Web Architecture (Next.js: Storefront + Admin Dashboard)

| Field | Value |
|---|---|
| Document | WEB-ARCHITECTURE.md |
| Version | 0.1 |
| Applies to | `apps/web/` (stock `create-next-app` scaffold moved here intact, no LEBAZ code — verify versions in its `package.json`) |
| Stack | **APPROVED:** Next.js, TypeScript |

## 1. One app, two experiences (PROPOSED structure)

The brief places *Customer Website and Admin Dashboard* in one Next.js application. Implementation detail (single repo/app with protected admin route subtree) is PROPOSED; the two experiences have opposite optimisation targets:

```mermaid
flowchart TB
    subgraph Next["Next.js application (apps/web)"]
        PUB["Public storefront<br/>SEO-rendered · mobile-first ·<br/>minimal JS on PLP/PDP"]
        ADM["Admin dashboard<br/>auth-gated · desktop-oriented<br/>noindex · role-scoped UI"]
        PUB -.->|"shares"| DS["Shared: API client · design tokens/forms<br/>i18n (if OQ-05 bilingual)"]
        ADM -.-> DS
    end
    PUB --> API["Backend API /api/v1 PROPOSED"]
    ADM --> API
```

## 2. Storefront architecture (PROPOSED)

| Concern | Approach |
|---|---|
| Rendering | SSR/SSG/ISR for home, category, product, policy pages (SEO + fast first paint); client components only where interactive (variant selector, cart, filters) |
| Routing | `/`, `/category/[slug]`, `/product/[slug]`, `/search`, `/cart`, `/checkout`, `/checkout/result`, `/track`, `/account/*`, `/policies/*` (discovery `12`) |
| Data | Server-side fetching against backend API; catalogue caching with revalidation on publish; cart/checkout always live-validated |
| Images | Responsive `srcset`, WebP/AVIF, lazy below-fold, sized placeholders (CLS budget, `MOBILE-FIRST-DESIGN.md`) |
| SEO | Semantic slugs, per-page meta (admin-editable product fields), Open Graph for Facebook sharing, sitemap/robots, Product/Offer structured data |
| i18n | **OPEN OQ-05** — if bilingual, locale routing + externalised strings from day one; if EN-only v1, still externalise strings (no hard-coded copy in components) PROPOSED |

## 3. Admin dashboard architecture (PROPOSED)

- Route subtree guards are **UX only** — every admin API call is authorised server-side (`SECURITY-POLICY.md`).
- `noindex`, excluded from sitemap; admin code/data must not leak into public bundles beyond a login shell.
- Desktop-first responsive tables/forms (staff workflow, discovery `06`); modules: dashboard home, orders, catalogue, inventory, customers, coupon management (AD-18; campaigns remain ⚠OQ-33), returns, content, reports, settings, staff/audit.

## 4. Checkout architecture notes (critical path)

- Checkout computes **nothing** money-related client-side: delivery charge, discount, totals fetched/confirmed from backend pricing (`14`); client displays server response.
- Gateway payment: full-page/hosted redirect per gateway (OQ-18); result page shows pending state until webhook confirms (`PAYMENT-FLOW.md`) — never mark paid from redirect parameters.
- Short mobile forms; BD address structure (division/district/upazila + detail) as cascading selects from reference data (⚠ dataset OQ-11).

## 5. Shared client standards (PROPOSED)

TypeScript strict; linting/formatting; API client generated/typed against OpenAPI contract (OQ-49) so web/app/backend drift is caught in CI; consistent error handling (server message + requestId surfaced to support); analytics hooks **only** per OQ-35 decision (no silent trackers).

## 6. Performance budget (PROPOSED targets — `16` discovery)

LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 on mid-range Android over 4G-class throttling. Enforced by image budgets, lazy media, minimal PLP/PDP JS. See `MOBILE-FIRST-DESIGN.md`.

## 7. Open web decisions

OQ-05 language · OQ-09 guest/account UX · OQ-11 checkout fields · OQ-31 reviews (Phase 1.1 proposed) · OQ-35 analytics/consent · OQ-37 PWA (proposed: no in v1).

## 8. Non-goals

Native-wrapper WebView app (Flutter is the app), separate admin SPA repo, client-side business rules for price/stock/payment.

## 9. UI component strategy & data/state architecture (2026-12-18 baseline — PROPOSED)

**Actual scaffold (inspected, updated at shadcn approval):** Next.js 16.5.3 + React 19 + Tailwind CSS 4 (`@tailwindcss/turbopack`); stock app pages unchanged. **shadcn/ui foundation installed 2026-12-18 (AD-14):** Radix Slot, CVA, clsx, tailwind-merge, lucide-react, tw-animate-css; `components.json`, `src/lib/utils.ts`, theme tokens in `globals.css`, and Button/Input/Card in `src/components/ui/`. TanStack Query, Zustand, React Hook Form, and Zod remain **not installed** (per-feature, P-18+).

**Selected strategy — APPROVED by owner 2026-12-18 (AD-14; "shadcn ui ei puro project e use krben ok") and initially installed:**
- **shadcn/ui owned components on Tailwind** for the entire `apps/web` (storefront + admin): primitives live in `src/components/ui/`, themed via `components.json` + CSS-variable tokens in `globals.css` (Tailwind v4). Installed at approval: Button, Input, Card (+ `cn` util). DaisyUI and HeroUI are **not** adopted alongside — one component system only. Further components are added per approved feature (P-18+), not pre-installed en masse.
- **React Hook Form + Zod** for forms (checkout/auth/admin) once those features are approved; Zod schemas shared conceptually with backend validation (contract itself freezes via OpenAPI, §10 doc).
- **TanStack Query where appropriate:** client-fetched server state (account/orders/tracking polling) only. Public catalogue pages stay RSC/SSR-first for SEO/performance.
- **Caching (owner direction 2026-12-18 — use cache more, safely):** three layers, defaults in code: (1) **TanStack Query** — global `staleTime 30s`/`gcTime 5m`/`retry 1` in `providers.tsx`, per-query overrides (catalogue ~60s, product ~30s, cart ~10s, account/orders/payments **0 = always fresh**); (2) **Next.js fetch cache** — `apiFetch` defaults `no-store`, public catalogue GETs opt in with `{next:{revalidate:60}}` (Server Components only); (3) HTTP/CDN caching for public catalogue responses + images at deployment (backend prompt). **Never cached:** checkout quote, order placement, payment initiation/webhooks, auth/session-sensitive reads, refunds. Backend Redis remains deferred (OD/cache decision in SYSTEM-ARCHITECTURE) — client/platform caching first.
- **Zustand where appropriate:** ephemeral client UI state only (e.g. filter UI, locale switcher UI). Server cart/money/stock state is **never** Zustand-authoritative — backend responses win.
- **Server vs Client Components:** Server Components default for storefront/catalogue/pricing display and admin data pages; Client Components only for interactive islands (variant picker, cart, filters, forms). Data fetching via typed API client against `/api/v1` (PROPOSED); caching via Next fetch cache/revalidation for public catalogue, no cache for money/order data. **The web app never connects to MongoDB** — all data via the backend API with credentials server-side (BFF/API routes only where needed); `NEXT_PUBLIC_*` carries no secrets.
- **Auth/session (owner-approved subset AD-22/AD-23, 2026-12-18):** Better Auth email/password sign-in; signup collects name/email/phone/password; OTP deferred. Web sends Bearer session tokens and persists them in `localStorage` (owner choice). Admin dashboard UX routes exact roles `admin` and `super_admin` to `/admin`; route guards are UX only and API-side RBAC remains authoritative. Token lifetime/rotation/revocation and role-permission matrix remain OPEN (OD-07/OD-14).
- Route structure: public storefront routes separate from protected `/admin/*` subtree with server-side auth guard + API-side RBAC re-check (existing §3 stands).
