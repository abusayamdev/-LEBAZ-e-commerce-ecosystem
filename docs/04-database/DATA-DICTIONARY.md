# LEBAZ — Data Dictionary (MongoDB / Mongoose design)

| Field | Value |
|---|---|
| Document | DATA-DICTIONARY.md |
| Version | **0.3-draft (2026-12-18, PROMPT-002 revision — FOR OWNER APPROVAL, NOT FROZEN)** — DB-01…DB-05 fixes + DB-06/07/08/15/16 design revisions written in; supersedes v0.2 where they conflict. Re-audit is PROMPT-003 |
| Companion | [`DATABASE-DESIGN.md`](DATABASE-DESIGN.md) · [`ERD.md`](ERD.md) |
| Status | **PROPOSED for owner review. No schema is frozen; no Mongoose models are implemented yet** (implementation starts only after explicit approval) |
| Owner-preferred inputs reflected | P-2 checkout reservation+TTL, P-3 hybrid confirmation, P-4 no `partially_paid` in V1, P-5 Bengali-primary/English-secondary with fallback, P-6 replica-set transactions — all still PROPOSED |

## 1. Global conventions (apply to every collection unless stated)

| Convention | Rule |
|---|---|
| `_id` | MongoDB `ObjectId` on every document |
| Timestamps | `createdAt` / `updatedAt` (UTC) on mutable collections; append-only collections (movements, audit logs) have `createdAt` only |
| Money | All amounts are integer **`*Poisha`** (BDT minor units, 100 = ৳1): `Number` (safe integer ≥ 0 unless stated), never float/Decimal128 in V1 design. `currency` is fixed `BDT` where present (single-currency, APPROVED market) |
| Locale | `bn` / `en` enum. **Bengali is the primary/source language (owner-preferred PROPOSED, P-5): `*Bn` fields are required where marked, `*En` optional with BN fallback at presentation/API layer** |
| Phone | BD E.164: pattern `^\+8801[3-9][0-9]{8}$`, normalised at write |
| Slug | Pattern `^[a-z0-9]+(?:-[a-z0-9]+)*$`, unique where stated |
| Soft delete | Catalogue/user documents use `deletedAt` (nullable) / archived status; hard delete only when unreferenced. Order snapshots are never rewritten |
| Optimistic concurrency | `inventoryVersion` on inventories; Mongoose `__v` not relied on for business logic |
| References | `ObjectId` refs unless a field says embedded (see ERD §Embedded vs References) |
| Optional uniques (DB-07) | **Omit unset optional-unique fields** (never store explicit `null`) **and/or** partial-unique indexes with `filterExpression: {field: {$exists:true, $ne:null}}`. Applies to: users.email, variants.barcode, carts.userId/guestTokenHash, inventory_movements.movementKey, payments gatewayTxnId, orders.guestTokenHash |
| Snapshot mutability (DB-05) | Order **snapshot fields are immutable-after-create** (no update path). Sole exception: operational `allocationStatus` fields (order + item) mutate **only** via CAS-guarded allocation transitions in the same transaction as inventory counters |
| Validation timing | Required/enum/range/pattern rules below are Mongoose-schema-level (PROPOSED); cross-document rules (totals equation, allocation guards) are transaction/service-level |

**Glossary:** SPU=Product parent · Variant/SKU=purchasable size×colour unit · Poisha=BDT minor unit · COD=Cash on Delivery · RTO=Return-to-origin · Allocation=checkout inventory hold on an order item · Snapshot=immutable copy at purchase time.

---

## 2. users

Unified customer + staff accounts (supersedes v0.1 separate customers/admins — **PROPOSED**, pending approval).

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `phoneE164` | string | ✅ | — | BD pattern above; normalised |
| `name` | string | ✅ | — | 1–100 chars trimmed |
| `email` | string? | ❌ | null | Lowercased; email pattern; sparse-unique |
| `passwordHash` | string? | ❌ | null | Required only if password auth is adopted (†OQ-08 OPEN) |
| `authProviders[]` | embedded | ✅ | `[]` | `{provider: enum(phone_otp,password,google,facebook), subject: string, verifiedAt: date}`; at least one entry after registration |
| `roleId` | ObjectId→roles | ✅ | customer role | Staff roles assigned by super-admin (†OQ-44) |
| `status` | enum | ✅ | `active` | `active/blocked/disabled`; `blockedReason` required when blocked |
| `blockedReason` | string? | ❌ | null | Requirediff `status=blocked` (service validation) |
| `locale` | enum | ✅ | `bn` | `bn/en` (P-5) |
| `marketingConsent` | embedded | ✅ | `{sms:false,push:false,email:false,updatedAt:null}` | Marketing sends require opt-in |
| `mfaRef` | string? | ❌ | null | Staff only (PROPOSED) |
| `lastLoginAt` | date? | ❌ | null | |
| `deletedAt` | date? | ❌ | null | Soft delete; blocked when orders exist (service rule) |

**Indexes/uniques:** `phoneE164` unique · `email` unique sparse · `roleId` · `status`.
**Relationships:** 1 user → many addresses/sessions/carts(1 active)/wishlists(1)/orders/reviews/notifications; role many-to-1.
**Business rules:** phone is the identity anchor (auth mechanism itself OPEN OQ-08); blocking requires reason + audit; PII minimisation per OQ-11.

> **AD-22 reconciliation note (2026-12-18, still draft):** V1 auth now uses email/password login with required signup phone (AD-22). This draft still models `email` optional and `phoneE164` as the primary anchor, and `passwordHash`/`authProviders[]` describe a provider-neutral design. Better Auth owns credential storage via its own adapter collection. The draft users schema and the Better Auth session/adapter representation must be reconciled in the schema revision and re-audited before this dictionary is frozen — not silently merged here.

## 3. sessions

Refresh-token sessions (device-bound). Access-token mechanism itself is OPEN (OQ-08) — this collection stores **hashes only**.

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `userId` | ObjectId→users | ✅ | — | Index |
| `refreshTokenHash` | string | ✅ | — | Hash only; **unique** |
| `authProvider` | enum | ✅ | — | As users.authProviders |
| `device` | embedded? | ❌ | null | `{platform, label?, userAgent?}` |
| `ipAddress` | string? | ❌ | null | Optional; privacy-minimised |
| `expiresAt` | date | ✅ | — | **TTL index** (`expireAfterSeconds: 0`) |
| `revokedAt` | date? | ❌ | null | Logout/revocation |
| `lastUsedAt` | date? | ❌ | null | Rotation tracking (PROPOSED) |

**Indexes/uniques:** `refreshTokenHash` unique · `userId+expiresAt` · TTL on `expiresAt`.
**Business rules:** expired/revoked sessions never authenticate; raw tokens never stored or logged.

## 4. addresses

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `userId` | ObjectId→users | ✅ | — | Index |
| `recipientName` | string | ✅ | — | 1–100 chars |
| `phone` | string | ✅ | — | BD E.164 |
| `divisionId` / `districtId` / `upazilaId` | ObjectId→area_refs | ✅ | — | Must form a valid area chain (service validation) |
| `addressDetail` | string | ✅ | — | House/road/area detail, min length per OQ-11 final field list |
| `label` | string? | ❌ | null | e.g. "Home" |
| `areaSnapshot` | embedded | ✅ | set at write | `{divisionBn,divisionEn,districtBn,districtEn,upazilaBn,upazilaEn}` — preserves display if areas are renamed |
| `isDefault` | boolean | ✅ | `false` | At most one default per user (partial unique index) |
| `deletedAt` | date? | ❌ | null | |

**Indexes:** `userId+isDefault`, partial-unique `{userId}` where `isDefault=true AND deletedAt=null`, area ids (zone derivation).
**Business rules:** delivery zone/charge is derived server-side from area at checkout — never trusted from client; order address is a snapshot copy, address edits never rewrite orders.

## 5. roles

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `name` | string | ✅ | — | Unique; seeded: `customer, super_admin, admin, packer` (PROPOSED set †OQ-44) |
| `displayNameBn` / `displayNameEn` | string / string? | ✅/❌ | — | BN primary |
| `permissions[]` | string[] | ✅ | `[]` | Codes pattern `^[a-z]+:[a-z_]+$` (e.g. `orders:confirm`, `refunds:approve`); catalogue is app-owned |
| `isSystem` | boolean | ✅ | `false` | System roles not deletable |
| `status` | enum | ✅ | `active` | `active/archived` |

**Indexes/uniques:** `name` unique.
**Business rules:** deny-by-default — endpoints check permissions server-side; customer role grants no admin permissions.

## 6. categories

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `parentId` | ObjectId→categories? | ❌ | null | Null = department; self-ref cycle check (service) |
| `nameBn` | string | ✅ | — | BN primary |
| `nameEn` | string? | ❌ | null | Fallback: BN |
| `slug` | string | ✅ | — | Slug pattern; **unique** |
| `imageUrl` | string? | ❌ | null | URL |
| `sortOrder` | int | ✅ | `0` | ≥ 0 |
| `isPublished` | boolean | ✅ | `false` | |
| `depth` | int | ✅ | `1` | Derived from parent chain; max depth PROPOSED guardrail 3 (confirm at freeze) |

**Indexes:** `slug` unique · `parentId+sortOrder+isPublished`.
**Business rules:** taxonomy itself OPEN (OQ-06) — this shape supports department→category→sub-category without schema change.

## 7. brands

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `nameBn` / `nameEn` | string / string? | ✅/❌ | — | BN primary |
| `slug` | string | ✅ | — | **unique** |
| `logoUrl` | string? | ❌ | null | URL |
| `websiteUrl` | string? | ❌ | null | URL if present |
| `status` | enum | ✅ | `active` | `active/archived` |

**Indexes:** `slug` unique · `status`.
**Business rules:** collection exists so sourced brands (if any, OQ-06) are references, not free text — products never store brand strings. Own-label-only catalogues simply leave products' `brandId` null.

## 8. products

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `categoryId` | ObjectId→categories | ✅ | — | Index |
| `brandId` | ObjectId→brands? | ❌ | null | |
| `slug` | string | ✅ | — | **unique** |
| `nameBn` | string | ✅ | — | BN primary |
| `nameEn` | string? | ❌ | null | Fallback BN |
| `shortDescBn` / `shortDescEn` | string / string? | ✅/❌ | — | |
| `longDescBn` / `longDescEn` | string / string? | ✅/❌ | — | |
| `fabricBn/En`, `careBn/En` | string? | ❌ | null | Optional attributes |
| `images[]` | embedded | ✅ | `[]` | `{url(req), altBn, altEn?, sortOrder}`; publish requires ≥1 image (service rule) |
| `sizeChart` | embedded? | ❌ | null | `{unit: enum(cm,inch), rows:[{labelBn,labelEn?,valueBn,valueEn?}]}` — values are display strings per category standards (†OQ-07 OPEN) |
| `tags[]` | string[] | ✅ | `[]` | Lowercased slugs/keywords |
| `seoTitleBn/En`, `seoDescriptionBn/En` | string? | ❌ | null | Website SEO |
| `status` | enum | ✅ | `draft` | `draft/published/archived` |

**Indexes:** `slug` unique · `categoryId+status` · `brandId+status` · `status+createdAt` (new arrivals).
**Business rules:** archiving never alters order snapshots; publish gates (images, category published, ≥1 active variant) are service rules PROPOSED.

## 9. variants

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `productId` | ObjectId→products | ✅ | — | Index |
| `sku` | string | ✅ | — | Trimmed uppercase pattern `^[A-Z0-9][A-Z0-9-]{2,63}$` (PROPOSED format †OQ-07/12); **unique** |
| `size` | string | ✅ | — | Controlled per-category vocabulary (†OQ-07); `Free` allowed for one-size |
| `colourBn` | string | ✅ | — | Controlled colour names (†OQ-07) |
| `colourEn` | string? | ❌ | null | Fallback BN |
| `colourCode` | string? | ❌ | null | `^#[0-9A-Fa-f]{6}$` if present (swatch display) |
| `sizeCode` | string | ✅ | — | **Normalized canonical code** from per-category size scale (DB-06; e.g. `xs/s/m/l/xl`, `28/30/32`, `42-eu`, `free`); trimmed+lowercased by setter; values owned by catalogue config (OD-10) |
| `colourKey` | string | ✅ | — | **Normalized colour slug** (slugs pattern; setter trim+lowercase) — display text stays in `colourBn/En` |
| `pricePoisha` | int | ✅ | — | ≥ 1 (zero-price needs explicit policy — OPEN) |
| `compareAtPoisha` | int? | ❌ | null | If present ≥ `pricePoisha` (sale honesty rule, service) |
| `barcode` | string? | ❌ | null | **Unique sparse**; only if scanning adopted (†OQ-12) |
| `status` | enum | ✅ | `active` | `active/inactive` |
| `images[]` | embedded | ✅ | `[]` | Variant overrides (colour photos); empty = inherit product images |

**Indexes:** `sku` unique · `barcode` partial-unique (exists+non-null, DB-07) · compound unique `{productId, sizeCode, colourKey}` (duplicate-variant guard on **normalized** keys, DB-06) · `productId+status`.
**Business rules:** variant is the price/stock-bearing unit; stock lives in `inventories` (1:1), prices here; size/colour vocabularies are data/config, not code enums (fashion varies by category); `sku` immutable after creation; deactivation blocked while `reservedQty > 0` (DB-18, service guard).

## 10. inventories

1:1 with variants — separated so stock contention/transactions touch small documents.

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `variantId` | ObjectId→variants | ✅ | — | **Unique** |
| `stockOnHand` | int | ✅ | `0` | ≥ 0 |
| `reservedQty` | int | ✅ | `0` | ≥ 0 and ≤ `stockOnHand` (invariant: availability ≥ 0) |
| `lowStockThreshold` | int | ✅ | `5` † | ≥ 0; proposed default, value OPEN (OQ-13) |
| `inventoryVersion` | int | ✅ | `0` | Incremented on every mutation (optimistic guard) |
| `lastCountAt` | date? | ❌ | null | Last stocktake |

**Derived (never stored):** `availableQty = stockOnHand − reservedQty`, computed server-side.
**Business rules:** checkout reserve/commit/release/expire and dispatch/return flows mutate counters **only** inside transactions with a same-transaction movement ledger entry; manual adjustments require reason + audit **and** must keep `stockOnHand ≥ reservedQty` post-adjustment (DB-08 guard — release allocations first if a downward correction needs it); post-commit cancel/reject releases exactly once (`Committed → Released`, DB-08).

## 11. inventory_movements (append-only ledger)

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `variantId` / `inventoryId` | ObjectId refs | ✅ | — | Indexes |
| `type` | enum | ✅ | — | `stock_in, reserve, commit, release, expire, dispatch_out, return_in, quarantine_out, write_off, adjustment` |
| `qty` | int | ✅ | — | > 0 (units affected) |
| `qtyDelta` | int | ✅ | `0` | Change to `stockOnHand`; sign fixed per type (below) |
| `reservedDelta` | int | ✅ | `0` | Change to `reservedQty`; sign fixed per type |
| `orderId` | ObjectId→orders? | ❌ | null | For reserve/commit/release/expire/dispatch |
| `orderLineId` | ObjectId? | ❌ | null | Stable `orders.items[].lineId` for allocation movements (DB-05) |
| `returnId` | ObjectId→returns? | ❌ | null | For `return_in` |
| `actorUserId` | ObjectId→users? | ❌ | null | Null = system/job |
| `reason` | string? | ❌ | null | **Required for `adjustment`/`write_off`** (service) |
| `movementKey` | string? | ❌ | null | Idempotent transition key, deterministic per transition attempt: `{orderId}:{lineId}:{type}` (+ `:{sequence}` for legitimately repeatable types like `return_in`); **partial-unique** (exists+non-null, DB-07) |

**Sign rules (service-enforced):** `reserve`: reservedDelta=+qty, qtyDelta=0 · `commit`: 0/0 (allocation state changes, counters unchanged — units stay in `reservedQty` until dispatch) · `release/expire`: reservedDelta=−qty · `dispatch_out`: qtyDelta=−qty, reservedDelta=−qty · `stock_in/return_in`: qtyDelta=+qty · `quarantine_out/write_off`: qtyDelta=−qty · `adjustment`: qtyDelta=±qty with reason.
**Indexes:** `movementKey` unique sparse · `variantId+createdAt` · `orderId`.
**Business rules:** append-only (no updates/deletes); counters must reconcile to opening balance + Σ deltas; double-transition guarded by `movementKey` + allocation CAS (see ERD).

## 12. carts

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `userId` | ObjectId→users? | ❌ | null | Exactly one of `userId` / `guestTokenHash` set |
| `guestTokenHash` | string? | ❌ | null | Hash only; **unique sparse**; guest merge rule OPEN (OQ-09) |
| `items[]` | embedded | ✅ | `[]` | `{variantId(req ref), qty(int ≥1), addedAt}`; duplicate variant lines merged by service |
| `expiresAt` | date? | ❌ | null | Guest carts only (TTL index when set; duration OPEN) |

**Indexes:** `userId` unique sparse (one active cart/user) · `guestTokenHash` unique sparse · TTL on `expiresAt`.
**Business rules:** cart never reserves stock; availability/prices re-validated server-side at checkout.

## 13. wishlists

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `userId` | ObjectId→users | ✅ | — | **Unique** (one wishlist/user) |
| `items[]` | embedded | ✅ | `[]` | `{variantId(req), addedAt}`; no duplicate variantIds (service) |

**Business rules:** account feature (PROPOSED); wishlist holds no price/stock promise.

## 14. coupons

V1 coupon core approved by AD-18 (2026-12-18). Campaign discounts are out of this approval; configured numeric limit values have no invented defaults.

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `code` | string | ✅ | — | Uppercase pattern `^[A-Z0-9][A-Z0-9-]{2,31}$`; **unique** |
| `type` | enum | ✅ | — | `percent / flat / free_shipping` |
| `value` | int | ✅ | — | `percent`: basis points 1–10000 · `flat`: poisha > 0 · `free_shipping`: must be 0 |
| `minOrderPoisha` | int | ✅ | `0` | ≥ 0 |
| `maxDiscountPoisha` | int? | ❌ | null | ≥ 0 if present |
| `startsAt` / `endsAt` | date | ✅ | — | `endsAt > startsAt` |
| `totalLimit` | int? | ❌ | null | ≥ 1 if present |
| `perCustomerLimit` | int? | ❌ | null | ≥ 1 if present; enforced via orders query + transaction counter |
| `redeemedCount` | int | ✅ | `0` | Maintained transactionally with order placement |
| `isActive` | boolean | ✅ | `true` | |

**Indexes:** `code` unique · `isActive+startsAt+endsAt`.
**Business rules (AD-18):** server-computed; one coupon per order, no stacking; supported types `percent/flat/free_shipping`; coupon snapshot stored on order. Validity, `totalLimit`, and `perCustomerLimit` are coupon data; no numeric usage values are seeded. **Atomic protocol (DB-15):** placement transaction conditionally increments `redeemedCount` only if within the configured validity window and below `totalLimit`; per-customer limit is checked in the same transaction against that customer's prior redemptions. Cancellation or expiry releases one redemption exactly once, guarded by `orders.couponRedemptionCounted`. Release-on-rejection remains OPEN; do not release for rejection until decided. `minOrderPoisha` is compared with pre-discount merchandise subtotal; `maxDiscountPoisha` caps the computed coupon discount.

## 15. orders

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `orderNumber` | string | ✅ | — | **Unique**; human-readable, server-generated (exact format PROPOSED at freeze, e.g. prefix+date+sequence) |
| `userId` | ObjectId→users? | ❌ | null | Null for guest orders (†OQ-09 OPEN) |
| `guestTokenHash` | string? | ❌ | null | Hash only; guest tracking credential (exact rule OPEN OQ-09) |
| `customerSnapshot` | embedded | ✅ | — | `{name, phoneE164}` immutable |
| `shippingAddressSnapshot` | embedded | ✅ | — | `{recipientName, phone, divisionBn/En, districtBn/En, upazilaBn/En, addressDetail, zoneCode}` immutable |
| `items[]` | embedded | ✅ | — | Snapshot lines, min 1 (below) |
| `items[].lineId` | ObjectId | ✅ | generated | **Stable immutable line identity** generated at placement (DB-05) — returns/reviews/movements reference this, never array index |
| `allocationStatus` (order) | enum | ✅ | `reserved` | **Order-level claim surface for the expiry job (DB-01):** `reserved / committed / released / expired` — mirrored atomically with item statuses in the same transaction; expiry job claims on this field only (never on fulfilmentStatus) |
| `items[].productId` / `variantId` | ObjectId? | ❌ | null | Provenance refs (nullable after archival); **snapshot strings below are authoritative** |
| `items[].sku` | string | ✅ | — | Snapshot |
| `items[].productNameBn/En` | string / string? | ✅/❌ | — | Snapshot (BN primary) |
| `items[].variantLabelBn/En` | string / string? | ✅/❌ | — | Snapshot e.g. size+colour display |
| `items[].unitPricePoisha` | int | ✅ | — | ≥ 0 snapshot (service: > 0 per variant rule) |
| `items[].qty` | int | ✅ | — | ≥ 1 |
| `items[].lineTotalPoisha` | int | ✅ | — | = unitPrice × qty (service-computed) |
| `items[].allocationStatus` | enum | ✅ | `reserved` | `reserved / committed / released / expired / dispatched / returned` — **operational mutable exception to snapshot immutability** (DB-05): transitions only via CAS-guarded allocation service, atomically with order-level `allocationStatus` + counters + ledger |
| `subtotalPoisha` | int | ✅ | — | = Σ line totals |
| `discountPoisha` | int | ✅ | `0` | 0 ≤ discount ≤ subtotal |
| `deliveryChargePoisha` | int | ✅ | — | ≥ 0; zone-derived gross charge, snapshotted |
| `shippingDiscountPoisha` | int | ✅ | `0` | 0 ≤ shippingDiscount ≤ deliveryChargePoisha. **AD-17 approved representation:** free-shipping value lives here so gross charge stays visible; never store delivery as 0 to represent the waiver |
| `totalPoisha` | int | ✅ | — | = subtotal − discount − shippingDiscount + deliveryCharge. Percent discount is computed once on subtotal, rounded half-up to nearest poisha, then capped by `maxDiscountPoisha` (AD-17); integer arithmetic only |
| `couponId` | ObjectId→coupons? | ❌ | null | Optional; immutable `couponSnapshot {code,type,value}` embedded when used |
| `couponRedemptionCounted` | boolean | ✅ | `false` | True only when placement incremented coupon `redeemedCount`; cancellation/expiry release decrements once and flips false in the same transaction. Rejection-release remains OPEN (AD-18 scope limit). |
| `paymentMethod` | enum | ✅ | — | `cod / prepaid` (AD-19; customer choice; provider/payment initiation remains separate) |
| `paymentStatus` | enum | ✅ | `cod_due`/`unpaid` by method | V1 enum in §23 — **no `partially_paid`** |
| `fulfilmentStatus` | enum | ✅ | `pending_confirmation` | V1 enum in §23 |
| `reviewState` | enum | ✅ | `none` | `none / pending_review / cleared / rejected` (P-3 hybrid, PROPOSED) |
| `confirmedBy` | ObjectId→users? | ❌ | null | Null = system auto-confirm (history records actor) |
| `reservationExpiresAt` | date? | ❌ | — | Set from elapsed timer config at placement (AD-20); no default; unset atomically after allocation commits/releases/expires |
| `shipmentId` | ObjectId→shipments? | ❌ | null | Set at dispatch |
| `idempotencyKey` | string | ✅ | — | Actor-scoped unique with `userId`; client-supplied per placement attempt |
| `requestHash` | string | ✅ | — | SHA-256 of canonical placement payload; same actor+key with different hash returns 409 |
| `sourceChannel` | enum | ✅ | `web` | `web / app / admin / phone` |
| `placedAt` | date | ✅ | now | Business timestamps displayed in Asia/Dhaka |

**Indexes:** `orderNumber` unique · `{userId, idempotencyKey}` unique (DB-10 actor scope) · `userId+createdAt` · `customerSnapshot.phoneE164` (admin/guest lookup — PII-indexed, access-controlled) · `fulfilmentStatus+createdAt` (ops queues) · `paymentStatus+createdAt` (reconciliation) · `reviewState+createdAt` · `{allocationStatus, reservationExpiresAt}` compound (**expiry-job claim surface, DB-01** — partial `allocationStatus=reserved` optional optimisation, never keyed on fulfilmentStatus).
**Business rules:** snapshot fields immutable after creation (no update path; `allocationStatus` operational exception per DB-05); totals server-computed only; allocation transitions atomic with inventory counters+ledger; **never confirm a paid order without committed allocation** (B6/AD-13 APPROVED — includes post-expiry `paid_but_unallocated` resolution: admin contact, then new atomic reservation before confirming if accepted); history preserved through product/user archival (snapshots carry display truth).

## 16. payments (ledger)

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `orderId` | ObjectId→orders | ✅ | — | Index |
| `kind` | enum | ✅ | — | `charge / refund / adjustment` |
| `method` | enum | ✅ | — | `cod / gateway / bank_transfer / manual_record` (manual = admin-recorded fallback only, PROPOSED) |
| `provider` | string? | ❌ | null | Gateway/courier code — provider OPEN (OQ-18) |
| `amountPoisha` | int | ✅ | — | > 0 (direction expressed by `kind`, never negative) |
| `currency` | enum | ✅ | `BDT` | Only `BDT` in V1 |
| `status` | enum | ✅ | `pending` | Charges: `pending/succeeded/failed/refunded/partially_refunded`; refunds: `pending/succeeded/failed` (service-validated per kind) |
| `refundOfPaymentId` | ObjectId→payments? | ❌ | null | Required when `kind=refund` |
| `gatewayRef` | string? | ❌ | null | Gateway session/callback ref |
| `gatewayTxnId` | string? | ❌ | null | Compound-unique sparse with `provider` |
| `settlementRef` | string? | ❌ | null | Settlement-batch line reference (reconciliation) |
| `idempotencyKey` | string | ✅ | — | **Unique** (namespaced: initiation key or provider webhook-event key, PROPOSED convention at freeze) |
| `failureCode` | string? | ❌ | null | Provider failure classification |
| `authorizedBy` | ObjectId→users? | ❌ | null | Refund/manual maker-checker actor (†OQ-44 limit OPEN) |
| `rawWebhookRef` | string? | ❌ | null | Secured audit reference — **never raw card data; PAN/CVV fields do not exist** |

**Indexes:** `idempotencyKey` unique · `{provider, gatewayTxnId}` unique sparse · `orderId+createdAt` · `status+createdAt` · partial-unique `{orderId}` where `kind=charge AND status IN (succeeded, refunded, partially_refunded)` (**DB-03 fix:** terminal-success family — a refunded charge keeps occupying the slot, so no second successful charge can be created on the same order/payment cycle; re-payment after refund needs a new cycle per freeze design).
**Business rules:** append-only corrections (new entries, never overwrite); webhook-verified transitions only; amount/currency/reference verified before any state change; refunds reference their charge.

## 17. shipments

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `orderId` | ObjectId→orders | ✅ | — | **Unique** (one shipment/order in V1, PROPOSED) |
| `courierCode` | string | ✅ | — | Provider OPEN (OQ-23); stored code, not sourced from client |
| `consignmentId` | string | ✅ | — | Compound-unique with `courierCode` |
| `trackingUrl` | string? | ❌ | null | URL if present |
| `codAmountPoisha` | int? | ❌ | null | Required iff order is COD; = order total snapshot (service check) |
| `deliveryChargePoisha` | int? | ❌ | null | Snapshot for courier billing reconciliation |
| `status` | enum | ✅ | `booked` | `booked/picked_up/in_transit/out_for_delivery/delivered/failed/returned_to_origin/cancelled` (courier-mapped, PROPOSED) |
| `courierStatusRaw` | string? | ❌ | null | Provider's raw status (audit/debug) |
| `settlementRef` | string? | ❌ | null | COD remittance batch reference |
| `handedOverAt` / `deliveredAt` / `failedAt` | date? | ❌ | null | Set by corresponding transitions |

**Indexes:** `orderId` unique · `{courierCode, consignmentId}` unique · `status+updatedAt`.
**Business rules:** COD amount immutable after booking; status sync (webhook/API/manual) transitions order fulfilment via service rules only.

## 18. reviews

**Design ready; V1 activation OPEN** (OQ-31 — previously proposed Phase 1.1; inclusion needs explicit approval).

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `productId` | ObjectId→products | ✅ | — | Index |
| `variantId` | ObjectId→variants? | ❌ | null | |
| `userId` | ObjectId→users | ✅ | — | Index |
| `orderId` | ObjectId→orders | ✅ | — | Verified-purchase linkage |
| `verifiedPurchase` | boolean | ✅ | `false` | Derived server-side from a delivered order containing the variant |
| `rating` | int | ✅ | — | 1–5 inclusive |
| `titleBn/En`, `bodyBn/En` | string? | ❌ | null | BN primary |
| `images[]` | embedded | ✅ | `[]` | `{url, altBn?, altEn?}`; moderation applies |
| `status` | enum | ✅ | `pending` | `pending/approved/rejected/hidden` (moderation queue) |
| `helpfulCount` | int | ✅ | `0` | ≥ 0 counter (PROPOSED) |

**Indexes:** compound unique `{userId, orderId, productId}` (one review per purchased item per order, PROPOSED) · `{productId, status, createdAt}` (public listing) · `{status, createdAt}` (moderation queue).
**Business rules:** only verified buyers may be marked verified; rejected/hidden reviews never appear publicly; author edits follow moderation re-entry (service rule at freeze).

## 19. notifications

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `userId` | ObjectId→users? | ❌ | null | Null for guest-recipient notices |
| `recipientPhoneE164` | string? | ❌ | null | Only when no user (OTP/order SMS to guests) |
| `orderId` | ObjectId→orders? | ❌ | null | |
| `channel` | enum | ✅ | — | `sms / push / email / in_app` |
| `templateCode` | string | ✅ | — | App-owned catalogue (provider OPEN OQ-27) |
| `locale` | enum | ✅ | `bn` | `bn/en` (P-5) |
| `status` | enum | ✅ | `queued` | `queued/sent/failed/skipped_consent` |
| `provider` / `providerRef` | string? | ❌ | null | Delivery receipts |
| `errorCode` | string? | ❌ | null | |
| `sentAt` | date? | ❌ | null | |

**Indexes:** `status+createdAt` (retry worker) · `userId+createdAt`.
**Business rules:** marketing channels require recorded consent (`users.marketingConsent`); transactional order notices are system-generated; a failed notification never rolls back order/payment state.

## 20. banners

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `titleBn` / `titleEn` | string / string? | ✅/❌ | — | BN primary |
| `imageMobileUrl` | string | ✅ | — | URL (mobile-first placement) |
| `imageDesktopUrl` | string? | ❌ | null | URL; fallback to mobile image |
| `altBn` / `altEn` | string? | ❌ | null | Accessibility/SEO |
| `linkUrl` | string? | ❌ | null | Relative path or URL (service-validated) |
| `placement` | enum | ✅ | — | `home_hero / home_mid / category_top` (PROPOSED set, extendable at freeze) |
| `sortOrder` | int | ✅ | `0` | ≥ 0 |
| `startsAt` / `endsAt` | date? | ❌ | null | `endsAt > startsAt` if both set |
| `isActive` | boolean | ✅ | `true` | |

**Indexes:** `{placement, isActive, sortOrder}` · `{startsAt, endsAt}`.
**Business rules:** inactive/out-of-window banners never render; images are storage refs (URLs), never binary/base64 in MongoDB.

## 21. settings

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `key` | string | ✅ | — | **Unique**; dot-namespaced (e.g. `delivery.freeAbovePoisha`) |
| `value` | Mixed | ✅ | — | Typed by key allowlist at service layer (PROPOSED) |
| `valueType` | enum | ✅ | — | `string/number/boolean/object` — must match `value` |
| `descriptionBn/En` | string? | ❌ | null | Admin-facing explanation |
| `updatedBy` | ObjectId→users? | ❌ | null | Last editor (staff) |

**Indexes:** `key` unique.
**Business rules:** every business number (charges, thresholds, TTLs, timers, toggles) lives here or in config collections — **never hard-coded invented values**; unknown keys fail validation at write (allowlist).

## 22. audit_logs (append-only)

| Field | Type | Req? | Default | Validation / notes |
|---|---|---|---|---|
| `actorUserId` | ObjectId→users? | ❌ | null | Null for system/job actors |
| `actorType` | enum | ✅ | — | `user / system / job / provider_webhook` |
| `action` | string | ✅ | — | e.g. `order.status_changed`, `inventory.adjusted`, `payment.refunded` |
| `entityType` / `entityId` | string / ObjectId | ✅ | — | Target collection + id |
| `before` / `after` | Mixed? | ❌ | null | **Allowlist-only fields per entity type (DB-04 normative):** e.g. status/price/stock/role fields. **Blocklist — never store:** `passwordHash`, `refreshTokenHash`, `authProviders[].subject`, any `*Token*`, `rawWebhookRef`/secrets, full phone/address (store masked or hashed refs) |
| `reason` | string? | ❌ | null | Required for price/stock/refund/permission changes (service) |
| `requestId` | string | ✅ | — | Correlation with logs |
| `ipAddress` | string? | ❌ | null | Optional, minimised |

**Indexes:** `{entityType, entityId, createdAt}` · `{actorUserId, createdAt}` · `{action, createdAt}`.
**Business rules:** immutable to normal admin roles (no update/delete paths); written in the same transaction as the change they audit where feasible; redaction allowlist/blocklist above is normative — fixtures must assert secrets/PII never appear (DB-04).

## 23. Supporting collections (retained from prior design, not in the 21 above)

| Collection | Purpose / key fields |
|---|---|
| `area_refs` | BD geography reference: `{level: division/district/upazila, parentId, nameBn(req), nameEn?, zoneCode?}` — dataset source OPEN (OQ-11); addresses snapshot names from here |
| `delivery_zones` | `{code(unique), nameBn/En, chargePoisha, freeAbovePoisha?, etaBn/En?, isServiceable}` — values OPEN (OQ-20/21) |
| `delivery_rates` | Draft implementation config: `{upazilaId(unique), zoneCode, deliveryChargePoisha, isActive}`; no mappings/charges seeded (AD-21); permission-gated API |
| `checkout_configs` | Draft singleton `key=checkout`; optional positive integer elapsed ms `prepaidReservationMs`/`codConfirmationMs` (AD-20), plus scheduler-only `allocationExpiryPollMs`; no defaults; missing timer blocks placement and missing poll interval disables job |
| `returns` | `{orderId, items:[{lineId, qty, reason}], photos[], status, inspectionOutcome?, outcomeMovementIds[], exchangeOrderId?, refundPaymentId?, costs{returnShippingPoisha, payer}, requestedBy, closedAt}` — lines reference stable `lineId` (DB-05/DB-16); policy OPEN (OQ-29) |

## 24. Enum summary (PROPOSED)

| Field | Values |
|---|---|
| `fulfilmentStatus` | `pending_confirmation, paid_but_unallocated, confirmed, processing, dispatched, delivered, delivery_failed, returned, return_requested, cancelled, completed` (`paid_but_unallocated` per B6/AD-13) |
| `paymentStatus` | `unpaid, pending, paid, cod_due, cod_collected, failed, refund_pending, refunded` — **no `partially_paid` in V1** (P-4) |
| `reviewState` (order) | `none, pending_review, cleared, rejected` (P-3) |
| `allocationStatus` (order + item) | order: `reserved, committed, released, expired` (claim surface, DB-01) · item: `reserved, committed, released, expired, dispatched, returned` (P-2) |
| `product.status` / `variant.status` | `draft/published/archived` · `active/inactive` |
| `payment.kind/status` | `charge/refund/adjustment` · per-kind sets in §16 |
| `return.status` | `requested, approved, rejected, pickup_pending, received, inspected, exchange_dispatched, closed` |
| `locale` | `bn, en` (default `bn`) |

## 25. Data-quality rules (PROPOSED)

Phone normalisation to E.164 at write · money fields non-negative safe integers (order totals validated by equation) · quantities positive integers · slugs unique + URL-safe · every PII field has a stated purpose (retention/erasure OPEN OQ-41) · timestamps UTC, business display in Asia/Dhaka · all enums validated at schema level; cross-document invariants validated in transactions.
