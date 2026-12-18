# 14 — Backend Requirements (Node.js / Express / TypeScript + MongoDB/Mongoose)

> Status: DRAFT v0.1 · Area 15 of 18 · Stack CONFIRMED. API style, auth mechanism, and provider integrations contain PROPOSED defaults (OQ-08/18/23/27) — backend shape must not be finalised until blocking OQs are answered.

## 1. Role of the backend

Single source of truth for catalogue, pricing, promotions, stock, orders, payments, delivery config, returns, content config, and admin operations — serving three clients (Next.js storefront, Next.js dashboard, Flutter app) with **one rule engine** (`01` principle).

## 2. Proposed architecture (PROPOSED defaults)

- **Modular monolith** Express/TypeScript app (modules: auth, catalogue, inventory, cart, orders, payments, shipping config, returns, promotions, content, notifications, reports, admin) — not microservices for single-vendor v1 (`17`).
- **REST/JSON API** under `/api/v1` (PROPOSED — alternatives: GraphQL rejected for v1 complexity/team size unless owner directs; decide in architecture phase, OQ-49).
- MongoDB via Mongoose models mirroring `03/07/09` entities; environment-separated databases (dev/staging/prod); migrations/seed scripts versioned.
- Stateless API instances (sessions/tokens not tied to one server) to allow horizontal scaling later (`16`/`17`).

## 3. Functional API surface (PROPOSED — derived from `05`–`13`)

| Domain | Key capabilities |
|---|---|
| Auth & account | Register/login (mechanism OQ-08), OTP verify (provider OQ-27), token refresh/logout, profile, address book, guest-order access token |
| Catalogue | Public: categories, products/variants, search/filter; Admin: CRUD, publish, images upload, bulk ops |
| Cart & wishlist | Server cart for logged-in (merge policy OQ-09), guest cart sync; wishlist CRUD |
| Pricing/promos | Server price/discount/coupon computation, delivery-charge computation by zone config |
| Orders | Create (with price/stock snapshot), customer tracking, admin lifecycle transitions (`07`), cancel/return triggers |
| Payments | Initiate gateway session, webhook receiver (verified, idempotent), COD record-keeping, refund execution records (`08`, OQ-18/29) |
| Shipping config | Admin zones/charges/thresholds; courier booking/tracking capture, status sync if API (OQ-23) |
| Returns | Request, inspection, exchange, refund workflow (`11`) |
| Content/config | Banners, collections, policies, store settings (single-vendor config, no multi-store) |
| Notifications | SMS/push/email dispatch hooks on order events (providers OQ-27), templates |
| Reports/admin | Sales, stock alerts, reconciliation lists, audit log query (`06`) |
| Media | Image upload → object storage/CDN with resized variants (provider OQ-50); no base64-in-DB |

## 4. Cross-cutting backend requirements (PROPOSED)

- **Validation everywhere** (schema validation on all inputs; BD phone/address formats; money as integer poisha/smallest unit internally to avoid float errors — display in BDT).
- **Idempotency** on order creation + payment webhooks (safe retries from app/web/gateway).
- **Transactions/atomic ops** for stock commitment + order creation pairing (`09` I-03): MongoDB multi-document transactions or atomic conditional updates; replica set requirement noted for environments.
- **Audit trail**: price/stock/order-status/refund/staff changes with actor+timestamp (`06`/`15`).
- **Config-driven policy**: delivery charges/zones, thresholds, toggles (COD on/off, guest checkout) are admin settings/data — **never hard-coded business numbers** (`10`).
- **API versioning + contract docs** (OpenAPI) consumed by Next.js + Flutter teams; breaking changes bump version.
- **Jobs/queues** (email/SMS retries, reconciliation imports, status sync) — in-process scheduled jobs in v1 acceptable; Redis/BullMQ when volume requires (`17`, OQ-51).
- **Health/readiness endpoints**, structured logging, error format consistent for both clients, request IDs for support tracing.

## 5. Integrations (all partners OPEN)

| Integration | Purpose | OQ |
|---|---|---|
| Payment gateway/aggregator | Prepaid collection, refunds, settlement reports, webhooks | OQ-18 |
| Courier | Booking, tracking, status, COD settlement, returns pickup | OQ-23 |
| SMS provider | OTP + order notifications (BD numbers) | OQ-27 |
| Push (FCM/APNs) | App notifications | OQ-39 |
| Email (transactional) | Receipts/updates if email collected | OQ-27 |
| Image storage/CDN | Product imagery at scale | OQ-50 |
| Maps/address data | BD division/district/upazila reference data (static dataset) | OQ-11 |
| Analytics | GA4/Meta/Firebase per OQ-35 | OQ-35 |

## 6. Environments & operations (PROPOSED)

Dev / staging / production; secrets via env/secret manager (never in repo, `15`); automated tests (unit + API integration for order/payment/stock flows); CI build+test on merge; DB backups (details `16`); seeded demo catalogue for dev.

## 7. Explicit non-requirements for v1 backend

No microservices, no event streaming/Kafka, no multi-tenancy/multi-vendor tenancy, no GraphQL unless directed (OQ-49), no offline-first sync engine for orders.
