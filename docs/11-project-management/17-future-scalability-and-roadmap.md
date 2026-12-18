# 17 — Future Scalability & Roadmap

> Status: DRAFT v0.1 · Area 18 of 18 · v1 scope is defined by `05`–`16`; this file prevents accidental v1 overreach while keeping doors open. Every Phase ≥1.1 item needs owner promotion (OQ-40).

## 1. Scaling path (PROPOSED)

| Stage | Trigger | Moves (only when needed) |
|---|---|---|
| v1 Launch | — | Modular monolith API, managed/single MongoDB, CDN image storage, in-process jobs. Meets `16` targets. |
| Growth | Sustained order growth / slow queries / campaign spikes | Read caching (Redis/CDN for catalogue), DB indexes tuned from real queries, Atlas/serverless or clustered Mongo, queued notifications/reconciliation (BullMQ+Redis) |
| Scale | Search quality complaints, 100k+ SKUs, multi-region audience | Dedicated search (Atlas Search / Meilisearch/OpenSearch), image pipeline upgrades, read replicas |
| Scale | Team splits into squads / independent deploy pain | Extract notification/payment-integration services **only** — keep catalogue/orders/stock core together until proven need |
| Future model change | Owner decides multi-vendor (NOT v1) | Tenancy redesign: seller entities, commissions, payouts, per-seller stock/returns — major project, see §3 |

## 2. Phased roadmap (PROPOSED sequencing)

| Phase | Contents | Depends on |
|---|---|---|
| **MVP / v1** | Catalogue+variants, mobile web storefront, Flutter Android app (iOS per OQ-38), cart/checkout, COD + one prepaid gateway, admin (orders/catalogue/stock/returns/reports), courier handover (manual or API per OQ-23), notifications (SMS/push per OQ-27), policy pages | Blocking OQs in `18` |
| **1.1 Hardening** | Courier API status sync, abandoned-cart recovery, notify-me restock, partial-advance payment if wanted, review moderation tooling, iOS release | Partner APIs, OQ-17/31/38 |
| **1.2 Engagement** | Loyalty, wishlist alerts, app-exclusive offers, personalised recommendations, PWA (OQ-37) | OQ-33/36 data |
| **2.0 Expansion** | Multi-warehouse, store pickup, B2B/wholesale pricing, gift cards, advanced promotions engine, accounting exports | Owner strategy OQ-40 |
| **Future (separate programme)** | Multi-vendor marketplace | Full re-discovery — do not bolt onto v1 |

## 3. What v1 must do *now* to keep futures cheap (design guardrails)

- Module boundaries in backend (`14`) — payments/courier/notifications behind interfaces so providers can swap (OQ-18/23/27 will change over LEBAZ's life).
- Money/stock/order rules server-side, config-driven, audit-logged (`07`–`11`) — reports and future channels reuse them.
- Identity abstraction: auth provider interface (OTP now, social/email addable — OQ-08/32).
- Catalogue model supports attributes/tags/collections beyond v1 filters (`03`) without schema breakage.
- No multi-vendor fields faked into v1 schema "just in case" — unused tenancy fields rot; add when strategy is real.

## 4. Seasonal scalability (BD reality)

Eid/campaign peaks (`02`): pre-campaign load test, image/CDN cache warming, courier capacity + dispatch cut-off comms (`10`), SMS/push provider limits confirmed (OQ-27), stock/reservation behaviour under spikes (`09`). Runbook item, revisited before each peak.

## 5. Exit/coupling risks to manage from day one

Gateway/courier/SMS lock-in (keep adapter layer + exportable data), MongoDB query patterns that block sharding later (avoid unbounded arrays in hot documents), Flutter/Next API versioning (`14`) so old app versions fail gracefully.
