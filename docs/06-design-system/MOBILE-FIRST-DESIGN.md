# LEBAZ — Mobile-First Design Standard

| Field | Value |
|---|---|
| Document | MOBILE-FIRST-DESIGN.md |
| Version | 0.1 |
| Basis | Discovery `02`/`12`/`13`/`16`. Mobile-first website is **APPROVED strategy**; numeric budgets PROPOSED. |
| Applies to | Customer website (primary), Flutter app (native equivalent), admin dashboard (exception: desktop-oriented responsive) |

## 1. Principle

Design and build at small width (~360px) first; larger screens enhance. The checkout — the money path — is designed for thumbs, slow networks, and interruption (app switching to bKash/Nagad/gateway and back) before it is designed for desktop.

## 2. Layout & interaction standards (PROPOSED)

```mermaid
flowchart TB
    M["Mobile layout 320–430px<br/>single column · sticky bottom<br/>add-to-cart on PDP · thumb actions"] --> T["Tablet<br/>wider media, 2-col grids where helpful"]
    T --> D["Desktop<br/>multi-column PLP, hover states,<br/>same content/API — no separate site"]
```

| # | Standard |
|---|---|
| MF-01 | Touch targets ≥44×44px; primary actions thumb-reachable; sticky bottom buy bar on PDP (mobile) |
| MF-02 | Single-column flows for PDP/checkout on mobile; filters in bottom-sheet/drawer pattern on PLP |
| MF-03 | No horizontal scroll at 320px; fluid type/media; test smallest supported width in CI visual checks (PROPOSED) |
| MF-04 | Forms: correct input types/keyboards (tel), autocomplete attributes, inline validation, preserved input on gateway-return interruption |
| MF-05 | Loading: skeletons (not spinners blocking content); optimistic UI only for non-money actions (wishlist), never for price/payment states |
| MF-06 | Images: responsive `srcset` (web) / cached resized (app), WebP/AVIF, lazy below-fold, explicit dimensions to prevent CLS |

## 3. Performance budgets (PROPOSED targets — OQ-53 may adjust)

| Metric | Budget | Context |
|---|---|---|
| LCP (web home/PLP/PDP) | ≤2.5s | Mid-range Android, 4G-class throttling |
| INP | ≤200ms | Interaction responsiveness |
| CLS | ≤0.1 | Layout stability (image aspect boxes) |
| JS on PLP/PDP | Minimal — interactive islands only | Discovery `12` |
| Hero image | ≤~200KB; thumbnails ≤~100KB mobile | Upload pipeline enforces (PROPOSED) |
| Flutter cold start | ≤2s to interactive | Low-end Android, warm cache excluded (PROPOSED) |

Budgets are acceptance criteria (`TESTING-STRATEGY.md`), not aspirations: CI/lab checks on representative mid/low devices.

## 4. Content & language (OPEN OQ-05)

- If bilingual EN/BN: full string externalisation, Bangla font testing (no tofu/missing glyphs), layout stress-test BT expansion (+~30% length), BDT formatting decision (৳ symbol, digit grouping — owner picks presentation).
- If EN-only v1: strings still externalised so BN Phase 1.1 is additive (PROPOSED guardrail).
- Size charts and delivery/return summaries must be scannable on mobile — long text walls fail the standard.

## 5. Accessibility (PROPOSED target WCAG 2.1 AA; obligation OPEN OQ-41)

Contrast, visible focus, labelled controls, TalkBack/VoiceOver names for variant/cart/checkout actions, 200% text scaling tolerance on web checkout. Reduced-motion respect (PROPOSED).

## 6. Offline & interruption behaviour

Web: graceful degradation message + cached catalogue where the platform supports it; Flutter: cached browsing, network-required messaging for cart/checkout/payment (`MOBILE-ARCHITECTURE.md` §2). Gateway interruption mid-payment is a **normal path** (result page polls backend state — `PAYMENT-FLOW.md`), not an error path.

## 7. Device/browser matrix (PROPOSED — freeze ⚠OQ-38)

Web: current Chrome/Safari/Firefox/Edge + Samsung Internet behavior checks. App: Android API floor ⚠OQ-38 (proposed 24+) on low-end reference device. Desktop admin: current evergreen browsers.

## 8. Anti-patterns explicitly rejected

Desktop layout squeezed down; carousel-only hero content hiding products; popups blocking first purchase; requiring account before browsing; price/delivery surprises at final step; image-heavy uncompressed galleries.

## 9. Baseline checklist (2026-12-18)

- [ ] Layouts verified at 320px (no horizontal scroll), compact navigation, mobile 2-column product grids
- [ ] PDP: gallery + sticky Add to Cart/Buy bar (mobile), variant stock state, size chart reachable in ≤2 taps
- [ ] PLP filters in bottom sheet; sort/search thumb-reachable
- [ ] Checkout: autofill-friendly inputs (`tel` keyboards, autocomplete), clear delivery-charge breakup **before** payment choice, short forms
- [ ] Loading (skeletons), empty, error, and offline/retry states on every list/detail/checkout surface
- [ ] SEO essentials (SSR catalogue, meta/OG, sitemap) + accessibility target WCAG 2.1 AA (PROPOSED)
- [ ] Images via media host (**ImgBB PROPOSED/unverified** — responsive sizes, lazy below-fold, CLS-safe aspect boxes); Core Web Vitals budgets in §3 enforced in CI at implementation
