# LEBAZ — MongoDB ERD & Relationship Design

| Field | Value |
|---|---|
| Document | ERD.md |
| Version | **0.2-draft (2026-12-18, PROMPT-002 revision — FOR OWNER APPROVAL, NOT FROZEN)** — DB-01…DB-05 fixes written in (allocation claim surface, lineId, terminal-state charge guard, audit redaction); re-audit is PROMPT-003 |
| Companion | [`DATA-DICTIONARY.md`](DATA-DICTIONARY.md) (field-level detail) · [`DATABASE-DESIGN.md`](DATABASE-DESIGN.md) |
| Database | MongoDB via Mongoose (APPROVED stack); replica-set transactions PROPOSED requirement (P-6) |

## 1. Entity-relationship diagram

```mermaid
erDiagram
    ROLES ||--o{ USERS : "grants"
    USERS ||--o{ SESSIONS : "has"
    USERS ||--o{ ADDRESSES : "owns"
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ REVIEWS : "writes"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AUDIT_LOGS : "acts (actor)"
    USERS ||--o| CARTS : "active cart"
    USERS ||--o| WISHLISTS : "has"
    CATEGORIES ||--o{ CATEGORIES : "parent"
    CATEGORIES ||--o{ PRODUCTS : "contains"
    BRANDS ||--o{ PRODUCTS : "brands"
    PRODUCTS ||--o{ VARIANTS : "has"
    VARIANTS ||--o| INVENTORIES : "stock of"
    VARIANTS ||--o{ INVENTORY_MOVEMENTS : "ledger for"
    VARIANTS ||--o{ CART_ITEMS_VIA_CARTS : "in (embedded ref)"
    VARIANTS ||--o{ WISHLIST_ITEMS_VIA_WISHLISTS : "in (embedded ref)"
    VARIANTS ||--o{ REVIEWS : "reviewed"
    COUPONS ||--o{ ORDERS : "applied to"
    ORDERS ||--o{ PAYMENTS : "paid via"
    ORDERS ||--o| SHIPMENTS : "fulfilled by"
    ORDERS ||--o{ INVENTORY_MOVEMENTS : "allocations from"
    ORDERS ||--o{ RETURNS : "may return"
    ORDERS ||--o{ NOTIFICATIONS : "triggers"
    ORDERS ||--o{ REVIEWS : "verified purchase"
    PAYMENTS ||--o{ PAYMENTS : "refund of"
    RETURNS ||--o| PAYMENTS : "refunded by"
    AREA_REFS ||--o{ AREA_REFS : "parent"
    AREA_REFS ||--o{ ADDRESSES : "locates"
```

Supporting collections `area_refs`, `delivery_zones`, `returns` are shown where they carry relationships; full field definitions are in `DATA-DICTIONARY.md` §23. `CART_ITEMS…`/`WISHLIST_ITEMS…` are embedded subdocuments holding variant references, not separate collections.

## 2. Embedded vs referenced — decision table

| Data | Storage | Why |
|---|---|---|
| Order line items + all snapshots (name, price, address, coupon) | **Embedded in `orders`** | Atomic with order creation; immutable purchase-time truth; bounded by order size; history must survive product/user edits/deletion |
| Cart items, wishlist items | **Embedded arrays** (variant ObjectId refs inside) | Owned by one user, bounded, always read/written with parent; no cross-user queries |
| Product images, size chart | **Embedded** | Owned by product, read together, bounded; variant image overrides embedded on variant |
| `authProviders`, `marketingConsent`, session `device`, banner image fields, audit `before/after` | **Embedded** | Single-owner sub-documents, never queried independently |
| Variant `inventories` (1:1) | **Separate collection** | Stock mutation contention isolation: checkout transactions update small inventory docs + ledger without touching catalogue documents; `inventoryVersion` guard |
| `inventory_movements`, `payments`, `audit_logs` | **Separate, append-only** | Unbounded growth per parent; independent query/audit needs (reconciliation, ledger replay); referenced by idempotency keys |
| `shipments` | **Separate** (1:1 with order) | Courier lifecycle/status sync evolves independently; order document stays stable after dispatch |
| `reviews`, `notifications` | **Separate** | Moderation queues, retry workers, per-status queries across all orders/users |
| `sessions` | **Separate** | TTL expiry, per-token uniqueness, revocation independent of user document |
| `addresses` | **Separate** (+ snapshot copied onto order) | Address book is mutable/user-owned; order keeps its own snapshot |
| `roles`, `categories` (self-parent), `brands` | **Separate** | Shared reference data; self-referencing tree must be its own collection |
| Area names on addresses/orders | **Referenced live + snapshot copy** | Area refs for validation/zone derivation; snapshot names preserve history if areas are renamed |

## 3. Relationship catalogue

| From | To | Cardinality | Mechanism |
|---|---|---|---|
| users | roles | many→1 | `roleId` ref |
| users | sessions / addresses / orders / reviews / notifications | 1→many | ref on child |
| users | carts, wishlists | 1→0..1 active | sparse-unique ref on child |
| categories | categories | self 1→many | `parentId` |
| categories/brands | products | 1→many | `categoryId` / `brandId` |
| products | variants | 1→many | `productId` |
| variants | inventories | 1→1 | `variantId` unique |
| variants/inventories | inventory_movements | 1→many | refs + `movementKey` |
| coupons | orders | 1→many | `couponId` + snapshot |
| orders | payments | 1→many | `orderId`; refund self-ref |
| orders | shipments | 1→0..1 (V1) | `shipments.orderId` unique; order.shipmentId back-ref set at dispatch |
| orders | returns / reviews / notifications | 1→many | `orderId` refs |
| payments | payments (refund) | self 1→many | `refundOfPaymentId` |
| returns | payments | many→0..1 | `refundPaymentId` set when refund executes |

## 4. Integrity strategy (Mongoose mapping — design only, no models yet)

| Concern | Design |
|---|---|
| Transactional invariants (checkout reserve/commit/release, order+ledger atomicity) | Multi-document transactions on a **replica set** (P-6 PROPOSED); allocation transitions guarded by compare-and-set on `allocationStatus` + `movementKey` uniqueness; expiry job uses the same guard (single-writer per allocation) |
| Referential integrity | No DB foreign keys in MongoDB — enforced by service layer + unique indexes; refs to archived catalogue docs remain valid for provenance while snapshots carry display truth |
| Uniqueness | Unique indexes per Data Dictionary (SKU, slug, phone, order number, idempotency keys, gateway txn) — including partial-unique guards (one default address, one succeeded charge/order, one active cart) |
| Validation | Schema-level: required/enum/range/pattern; service-level: totals equation, availability ≥ 0, publish gates, blocked-user rules, area chains |
| Query-critical indexes | Ops queues (fulfilment/review/payment status + created), expiry scan (**order-level `{allocationStatus, reservationExpiresAt}` claim surface — DB-01**), reconciliation (`status+createdAt`, settlement refs), catalogue browse (`categoryId+status`) |
| History preservation | Order/payment/movement/audit documents are never hard-deleted in V1 design; catalogue/user archival uses status/`deletedAt`; snapshots render history independently |
| Money | Integer poisha everywhere; totals equations validated in the placement transaction; floats forbidden for money fields |
| Environments | Separate dev/staging/prod databases; **dev/staging also replica-set-capable** so transaction tests are faithful (PROPOSED) |

## 5. Open points carried into this design (not silently decided)

| Point | Link |
|---|---|
| Auth mechanism shapes `users`/`sessions` fields (password/social optional until chosen) | OQ-08 |
| Guest orders/cart merge shape | OQ-09 |
| Category taxonomy, size/colour vocabularies, SKU format | OQ-06/OQ-07/OQ-12 |
| TTL values, COD confirmation SLA, delayed-callback outcome | B-1/B-2 (approval report) |
| Risk-review thresholds (reviewState triggers) | B-3 |
| Gateway/courier provider codes and settlement references | B-4/B-5 |
| Reviews activation in V1 | OQ-31 |
| Hosting tier/region (replica-set requirement itself is P-6 PROPOSED) | B-12/OQ-50 |
