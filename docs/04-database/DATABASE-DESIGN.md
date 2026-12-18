# LEBAZ — Database Design (MongoDB / Mongoose)

| Field | Value |
|---|---|
| Document | DATABASE-DESIGN.md |
| Version | 0.1 |
| Database | **APPROVED:** MongoDB with Mongoose |
| Status of schema | **PROPOSED.** Field-level detail in [`DATA-DICTIONARY.md`](DATA-DICTIONARY.md) (v0.2, 21 collections) and relationships in [`ERD.md`](ERD.md). Schema cannot freeze until OQ-06/07 (catalogue/sizes), OQ-08/09 (identity), OQ-14 (reservation), OQ-17/18 (payments) are decided. **2026-12-18 revision:** collection map below is superseded by ERD/Data Dictionary v0.2 (users unified, sessions/roles/brands/inventories/reviews/banners added); historical rows retained for traceability. |

## 1. Design principles (PROPOSED)

1. **Money as integer minor units (poisha)** in all monetary fields; currency `BDT` implicit v1 (single-currency). Display formatting is a client concern.
2. **Snapshots at purchase**: orders embed line-item snapshots (name, SKU, variant, unit price), price breakup, and delivery-address snapshot — history survives catalogue edits/deletes.
3. **Derived availability**: `available = stockOnHand − reserved` computed/stored consistently server-side; never negative through ordering (atomic ops, `INVENTORY-RULES.md`).
4. **Ledger thinking for money**: payments/refunds are append-only records linked to orders; order totals are never overwritten by payment events.
5. **Audit as data**: separate audit-log collection for sensitive mutations.
6. **Indexes from query patterns**, reviewed against real usage; avoid unbounded arrays in hot documents (future sharding friendliness, discovery `17`).

## 2. Collection map (SUPERSEDED historical v0.1 — authoritative map is ERD.md + DATA-DICTIONARY.md v0.3-draft)

```mermaid
erDiagram
    CATEGORIES ||--o{ PRODUCTS : contains
    PRODUCTS ||--o{ VARIANTS : has
    VARIANTS ||--o{ STOCK_MOVEMENTS : "stock ledger"
    CUSTOMERS ||--o{ ADDRESSES : owns
    CUSTOMERS ||--o{ CART_ITEMS : "in cart"
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--o{ ORDER_ITEMS : "snapshot lines"
    ORDERS ||--o{ PAYMENTS : "attempts/refunds"
    ORDERS ||--o{ STATUS_HISTORY : records
    ORDERS ||--o{ RETURNS : "may have"
    COUPONS ||--o{ ORDERS : applied
    DELIVERY_ZONES ||--o{ ORDERS : "charge snapshot"
    ADMINS ||--o{ AUDIT_LOGS : authors
    ORDERS ||--o{ AUDIT_LOGS : subject
```

| Collection | Purpose | Key notes (PROPOSED) |
|---|---|---|
| `categories` | Tree (department→category→sub) | Slug unique; publish flag; sort order |
| `products` | SPU: name/description (EN [+BN if OQ-05]), images, size-chart ref, care/fabric, SEO fields | Slug unique; status draft/published/archived |
| `variants` | SKU: size, colour, pricePoisha, compareAtPoisha, barcode?, SKU code unique | The stock/price-bearing unit |
| `stock_movements` | Append-only ledger: stock-in, reserve, release, dispatch-out, return-in, adjustment (reason, actor) | Source of truth alongside variant counters |
| `customers` | Phone (unique, +880 normalised), name, email?, auth refs, status/block flag | Auth fields depend on OQ-08 — **schema fork** |
| `admins` | Staff accounts, role (super_admin/admin/packer), status | MFA ref if adopted (PROPOSED) |
| `addresses` | Customer address book: division/district/upazila refs + detail text + phone | Reference data below |
| `area_refs` | BD division/district/upazila reference dataset | Static seed data (source ⚠OQ-11) |
| `carts` / `cart_items` | Server cart per customer (+guest cart token) | Merge rule ⚠OQ-09 |
| `wishlists` | Customer wishlist variant refs | Account feature (PROPOSED) |
| `orders` | Header + immutable customer/address/item/price snapshots, actor-scoped idempotency, allocation + payment state | Authenticated placement implemented; config required; lifecycle remains PROMPT-020 |
| `order_items` (embedded or collection) | Snapshot lines: SKU, names, variant attrs, qty, unitPricePoisha | Immutable after creation |
| `payments` | Attempts/refunds: method, amountPoisha, gateway ref/txn, status, idempotency key unique | Never store PAN |
| `delivery_rates` | Upazila→zone mapping + integer-poisha delivery charge | Config seam approved AD-21; no values seeded; OQ-20 policy values remain OPEN |
| `couriers` / shipments | Courier partner ref, consignment/tracking id, COD amount, status sync refs | Partner ⚠OQ-23 |
| `returns` | Return/exchange: lines, reason, photos refs, inspection outcome, refund link | Policy ⚠OQ-29 |
| `coupons` | Code, type/value, validity, configured limits, usage counts | V1 coupon core approved AD-18; campaign rules remain OPEN |
| `content` | Banners, collections, policy pages references | CMS-lite (PROPOSED) |
| `notifications` | Dispatch log: channel, template, recipient ref, status | Provider ⚠OQ-27 |
| `audit_logs` | Actor, action, entity, before/after, timestamp, requestId | Immutable to normal roles |
| `settings` | Key-value business config (toggles, timers, thresholds) | Configured values only; never invent defaults |
| `checkout_configs` | Prepaid/COD elapsed timer durations | Semantics AD-20; values must be configured; no defaults |

## 3. Integrity & concurrency (PROPOSED)

- Unique indexes: product slug, variant SKU, customer phone, order number, payment idempotency key, coupon code.
- Stock commitment & order creation: atomic conditional update (`reserved` increment only if `available ≥ qty`) or multi-document transaction — **transactions require replica set**; hosting must provide it (⚠OQ-50, consistency C-09).
- All timestamps UTC storage, `Asia/Dhaka` presentation/business cut-offs (PROPOSED).
- Soft-delete/archive for catalogue entities referenced by order snapshots; hard delete only when unreferenced.

## 4. Environments & lifecycle (PROPOSED)

Separate dev/staging/prod databases; versioned seed (area refs + demo catalogue); daily backups with restore tests (retention ⚠OQ-55). PII minimisation: no fields beyond `DATA-DICTIONARY.md` without a stated purpose (privacy, OQ-41).

## 5. Schema forks awaiting decisions

| Fork | OQ | Impact |
|---|---|---|
| Customer identity fields (phone-OTP only vs password vs social ids) | OQ-08/OQ-32 | `customers` shape, auth collections |
| Guest orders (guest token/phone+order ref on `orders`) | OQ-09 | Tracking access model |
| Partial advance payment | OQ-17 | **Owner-preferred (PROPOSED): `partially_paid` removed from the V1 `paymentStatus` model (C-04/P-4); `payments` ledger kept extensible for future advance/partial.** Adoption needs a future explicit decision |
| BN fields on catalogue/content | OQ-05 | **Owner-preferred (PROPOSED, C-07/P-5): Bengali primary, English secondary, fallback when a translation is missing.** `*_bn` fields vs separate translation collection still to freeze at schema approval — schema remains unfrozen |
| Reviews collection | OQ-31 | Phase 1.1 proposed — excluded from v1 schema unless promoted |
| Multi-warehouse | OQ-43 | Stock dimensionality — **excluded in v1 proposal**; adding later is a migration |
