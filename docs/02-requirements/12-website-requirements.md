# 12 — Website Requirements (Next.js: Customer Site + Admin Dashboard)

> Status: DRAFT v0.1 · Area 13 of 18 · Stack CONFIRMED (Next.js, TypeScript). **Mobile-first is CONFIRMED strategy.** This one Next.js app contains two experiences: public customer storefront and protected admin dashboard.

## 1. Customer storefront — pages/routes (PROPOSED IA)

| Route | Purpose | Notes |
|---|---|---|
| `/` Home | Hero/campaign, category tiles, bestsellers, new arrivals, promo strip | Mobile-first LCP-critical; placements admin-configurable (OQ-34) |
| `/shop` / `/category/[slug]` | PLP: filters (size/colour/price/availability), sort (popularity/new/price), pagination/infinite scroll (mobile pattern — decide in design) | SEO-critical; filter URLs indexable selectively |
| `/product/[slug]` | PDP: gallery+zoom, variant selector, size chart, price/offer, delivery preview, qty, add-to-cart/buy-now, related items, reviews (if OQ-31) | **Buy-now** direct-to-checkout (OQ-09 interactions) |
| `/search?q=` | Search results with suggestions | Search tech `14`/OQ-36 |
| `/cart` | Cart persisted server-side for logged-in; merge on login | Price/stock re-validated live |
| `/checkout` | Address (BD structure), delivery method/charge, payment (COD/online), coupon, review → place order | Shortest possible mobile form; field list OQ-11 |
| `/checkout/result` | Success/pending/failed states; gateway return landing | Trust webhook, not redirect (`08`) |
| `/track` + `/account/orders`, `/account/orders/[id]` | Guest tracking by phone+order# (if guest checkout, OQ-09); logged-in orders, reorder, return request | Status from `07` |
| `/account/*` | Profile, addresses, wishlist, (settings) — gated per OQ-08/09 | — |
| `/policies/*`, `/about`, `/contact` | Delivery, return/refund, privacy, terms pages (content OQ-41) | Footer linked everywhere |
| Login/OTP pages | Per auth decision OQ-08 | Social login option OQ-32 |

## 2. Mobile-first requirements (CONFIRMED strategy → concrete PROPOSED standards)

- Design/build at ~360px width first, then scale up; desktop is enhancement, never the source layout.
- Sticky bottom add-to-cart/buy bar on PDP (mobile), thumb-reachable primary actions, ≥44px touch targets.
- Performance budgets (`16`): compressed/responsive images (WebP/AVIF, srcset), lazy-loaded below-fold media, minimal JS on PLP/PDP, font-display swap.
- Works on mid-range Android + 4G; graceful on slow connections (skeletons, not blockers).
- PWA installability/offline? **PROPOSED: Phase 2 (OQ-37)** — Flutter app is the native channel; PWA only if owner wants web-app presence.

## 3. SEO requirements (PROPOSED)

SSR/SSG/ISR for home/category/product/policy pages; semantic URLs/slugs; per-page title/meta (admin-editable product fields `03`); Open Graph/Twitter cards for Facebook sharing (major BD discovery channel); sitemap + robots; structured data (Product/Offer) — final list in design phase. Admin dashboard: `noindex`, auth-gated, never in sitemap.

## 4. Admin dashboard (same Next.js app — PROPOSED)

- Separate route subtree (e.g. `/admin/*`) with server-side auth guard + role checks (`15`); desktop-optimised responsive UI (`06` workflows).
- No admin code/data in public bundles beyond login shell; admin API calls only via authenticated backend endpoints (`14`).
- Shared design system/components between storefront and dashboard where sensible (forms/tables differ — do not force one UI onto both).

## 5. Storefront functional requirements (summary, details in `05`)

Search/filter/sort · variant selection with stock states · cart/wishlist persistence · coupon entry + server validation · BD address picker · delivery-charge preview · COD + gateway checkout · order confirmation/tracking · return request · Bangla/English toggle if OQ-05 = bilingual (i18n routing) · social share · support contact (call/WhatsApp deep links if OQ-46).

## 6. Analytics & marketing hooks (OPEN OQ-35)

GA4/Meta Pixel/Firebase? Consent handling? Campaign (UTM) capture? — decide before launch instrumentation; do not silently add trackers (privacy `15`).

## 7. Accessibility (PROPOSED)

WCAG 2.1 AA as target for storefront (contrast, focus visibility, labels, keyboard for filters/variant picker); exact obligation OPEN (OQ-41).
