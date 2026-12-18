# LEBAZ — Backend Architecture

| Field | Value |
|---|---|
| Document | BACKEND-ARCHITECTURE.md |
| Version | 0.1 |
| Applies to | `apps/api/` (monorepo scaffold exists; no business code yet) |
| Stack | **APPROVED:** Node.js, Express.js, TypeScript, MongoDB + Mongoose |

## 1. Style (PROPOSED)

**Modular monolith**: one deployable Express/TypeScript process composed of domain modules with strict boundaries; no microservices, Kafka/event streaming, or multi-tenancy in v1 (discovery `14` §7). API style **REST/JSON under `/api/v1`** is PROPOSED (OQ-49) — this document and `API-SPECIFICATION.md` assume REST *provisionally*; a GraphQL decision would supersede them.

```mermaid
flowchart TB
    R["HTTP layer<br/>routes · middleware · validation · errors"] --> S["Service layer<br/>business rules per module"]
    S --> Repo["Persistence layer<br/>Mongoose models"]
    S --> Adp["Integration adapters"]
    Repo --> DB[("MongoDB")]
    Adp --> EXT["Gateway / Courier / SMS / Push / Media ⚠OPEN"]
    S --> AUD["Audit writer"]
    AUD --> DB
```

## 2. Module map (PROPOSED)

| Module | Responsibilities | Depends on OPEN |
|---|---|---|
| auth | Customer/admin authentication, tokens, OTP hooks, RBAC checks | OQ-08, OQ-27, OQ-32 |
| catalogue | Categories, products, variants, images refs, publish state | OQ-06/07, OQ-50 |
| inventory | Variant stock, reservation/commit/release, adjustments, alerts | OQ-13/14 |
| cart | Server cart (logged-in), guest cart merge, wishlist | OQ-09 |
| pricing | Price/discount/coupon/delivery-charge computation (server-only) | OQ-20/21/33 |
| orders | Creation snapshots, lifecycle transitions, tracking data | OQ-14/25/26 |
| payments | Gateway initiation, webhook handling, COD records, refunds, reconciliation data | OQ-17/18/19/29 |
| shipping-config | Zones, charges, thresholds, coverage, courier refs | OQ-20/22/23 |
| returns | Requests, inspection, exchange, refund workflow data | OQ-29/30 |
| content | Banners, collections, policy/store settings | OQ-34/41/46 |
| notifications | Event dispatch to SMS/push/email adapters; retry | OQ-27 |
| reports | Sales/stock/reconciliation/CSV exports | OQ-47/48 |
| admin | Staff accounts, roles, audit log query | OQ-44 |

## 3. Non-negotiable backend invariants (PROPOSED design rules)

1. Money stored as **integer minor units (poisha)** internally; BDT only at display (`14`). *(PROPOSED — avoids float errors; needs no owner policy decision but must be adopted consistently.)*
2. **Availability = onHand − reserved**, derived server-side; ordering can never drive it negative (atomic conditional update/transaction per module — replica-set requirement, see `SYSTEM-ARCHITECTURE.md` §5).
3. Order/line-item/address/price **snapshots** at purchase time; catalogue edits never mutate history.
4. Webhook = payment truth. Browser redirect is UX only. Signature + amount + reference verified; idempotent processing (`PAYMENT-FLOW.md`).
5. Business numbers (charges, thresholds, timers, toggles) are **configuration data**, seeded by approved settings — never constants invented by developers.
6. Every sensitive mutation writes an **audit record** (actor, action, before/after, timestamp).
7. Consistent error envelope + `requestId` for all clients; health/readiness endpoints; structured logs.

## 4. Data access (PROPOSED)

Mongoose models mirror `DATABASE-DICTIONARY.md`. Indexes designed from query patterns (catalogue browsing/search, order lookup by phone/number, stock alerts). No string-built queries; operator-object injection rejected at validation layer. Migrations/seeds versioned; environments separated (dev/staging/prod databases).

## 5. Jobs (PROPOSED)

In-process scheduled jobs in v1: unpaid-prepaid expiry (⚠timer OQ-26), notification retries, reconciliation import matching, low-stock alert generation. Redis/BullMQ deferred (OQ-51) — job interface defined so a queue can replace the scheduler without domain changes.

## 6. Testing hooks (required by design)

Pure service-layer rules for pricing/stock/order transitions so unit tests need no HTTP/DB; integration tests for webhook/idempotency/concurrency (last-unit race). See `TESTING-STRATEGY.md`.

## 7. Explicit backend non-goals (v1)

Microservices; GraphQL (unless OQ-49 reverses); multi-vendor tenancy; offline order sync; storing card data; base64 media in MongoDB.

## 8. Open backend-affecting decisions

OQ-08 (auth), OQ-18/23/27/50 (providers/hosting), OQ-49 (API style), OQ-51 (queue/cache timing). Token format (e.g. JWT vs opaque+refresh) is **PROPOSED detail for architecture phase**, deliberately not frozen here — discovery `14` requires stateless/refreshable tokens only.

## 9. Module matrix (24 modules — PROPOSED boundaries)

Layering per module: **Routes → Controllers → Services → Presenters → Repositories → Mongoose Models**, with **Zod** validation at the boundary (owner-specified PROPOSED, not yet installed), shared types from `packages/api-contracts` (draft), and tests beside each module. (Presenter layer adopted as style reference from the Programming Hero railway project — see [`REFERENCE-STYLE-NOTES.md`](REFERENCE-STYLE-NOTES.md); patterns adapted, code not copied.) Data ownership = the module that may write its collections; reads across modules go through services, never direct cross-module repository writes.

| # | Module | Responsibilities | Owns (collections) | Key rules / deps |
|---|---|---|---|---|
| 1 | Authentication | Login/OTP/social hooks, token issue/refresh | sessions (with Users) | Mechanism OPEN OQ-08; rate-limit; no business rules |
| 2 | Users | Accounts, locale, consent, block | users | Soft-delete/anonymize OPEN Q8; depends Roles |
| 3 | Sessions | Refresh sessions, revocation | sessions | Hash-only; rotation design DB-29 pending |
| 4 | Roles & Permissions | RBAC catalogue + checks | roles | Matrix OPEN (DB-26/B-13); deny-by-default |
| 5 | Addresses | Address book, area chain validation | addresses (+ area_refs read) | Zone derivation DB-19 |
| 6 | Categories | Tree, publish | categories | Depth DB-24; taxonomy OPEN B-6 |
| 7 | Brands | Brand reference data | brands | — |
| 8 | Products | SPU, images (ImgBB refs, AD-25), SEO, archive | products | Publish gates; media via MediaPort adapter (`modules/media`) |
| 9 | Variants | SKU, size/colour, price | variants | Normalization DB-06; SKU immutable DB-18 |
| 10 | Inventory | Counters, availability | inventories | Atomic ops; adjustment guard DB-08 |
| 11 | Inventory Movements | Ledger reserve/commit/release/expire/dispatch/return | inventory_movements | Idempotent movementKey (DB-07 convention pending) |
| 12 | Carts | Server cart, guest merge | carts | No reservation in cart; merge OPEN OQ-09 |
| 13 | Wishlists | Wishlist items | wishlists | Account-only PROPOSED |
| 14 | Coupons | Codes, limits, redemption counting | coupons | Rounding Q1; atomic limits DB-15 |
| 15 | Orders | Placement, snapshots, lifecycle, allocation | orders | B1/B4/B6 approved components; TTL/SLA/callback OPEN |
| 16 | Payments | Initiation, webhooks, COD records, refunds, reconciliation data | payments | Gateway NOT SELECTED; DB-03/DB-10/DB-11 guards pending |
| 17 | Shipments | Courier booking/tracking/COD amount | shipments (+ delivery_zones read) | Courier NOT SELECTED |
| 18 | Returns & Refunds | Return/exchange/refund workflow | returns (supporting) | Policy OPEN OQ-29; lineId DB-05 pending |
| 19 | Reviews | Ratings, moderation queue | reviews | V1 activation OPEN Q9 |
| 20 | Notifications | SMS/push/email dispatch log | notifications | Providers OPEN OQ-27; consent-gated marketing |
| 21 | Banners | Placements/schedules | banners | — |
| 22 | Settings | Typed config (charges, TTLs, thresholds, toggles) | settings | Allowlist discipline DB-25; values owner-approved only |
| 23 | Audit Logs | Immutable sensitive-change trail | audit_logs | Redaction allowlist DB-04 pending |
| 24 | Analytics | Sales/operational reporting (reads) | — (reads orders/payments/inventory) | No write ownership; PII-minimal aggregates |

Cross-module invariants (transactions): Orders+Inventory+Movements at checkout reserve; Payments+Orders allocation commit/release; Returns+Inventory+Payments on refund. Providers (gateway/courier/SMS/push/media incl. ImgBB) sit behind adapters owned by Payments/Shipments/Notifications/Products respectively — no provider SDK calls outside adapters.
