# 09 — Inventory Rules

> Status: DRAFT v0.1 · Area 10 of 18 · Variant-level stock is a PROPOSED necessity for fashion. Reservation timing, oversell policy, and warehouse reality are OPEN (OQ-12/13/14).

## 1. Inventory unit

Stock is tracked **per variant/SKU** (size × colour), never only per product — a product with size M in stock and L sold out must show M available, L unavailable (`03`).

**PROPOSED stock fields per variant:** `stockOnHand` (physical), `reserved` (committed to confirmed orders), `available = onHand − reserved` (derived, server-computed, never client-trusted), low-stock threshold, SKU/barcode.

## 2. Rules (PROPOSED defaults — approve in §18)

| # | Rule | Proposed default | Open/decide |
|---|---|---|---|
| I-01 | No overselling: checkout validates availability server-side atomically at commitment point | Hard block if `available < qty` | OQ-14 timing |
| I-02 | Reservation timing | Prepaid: on payment success. COD: on admin confirmation (not at browse/cart) | **OQ-14 — BLOCKING for order design** |
| I-03 | Reservation release | On cancellation/rejection/return-to-stock (after inspection) | — |
| I-04 | Cart does **not** reserve stock (no TTL holds in v1) | Cart is intent only; availability re-checked at checkout/confirmation | OQ-14 alternative: timed holds — recommend against v1 complexity |
| I-05 | Stock displayed to customers | "In stock / out of stock" + optional low-stock indicator (threshold display OQ-13) | **OQ-13** |
| I-06 | Backorder/pre-order | Not in v1 (hide sold-out variants, notify-me waitlist Phase 2) | OQ-40 |
| I-07 | Manual adjustments | Admin only, reason required, audit-logged (who/when/old→new) | — |
| I-08 | Damaged/returned-defective | Quarantine status: not sellable until admin returns to stock or writes off | `11` |
| I-09 | Stock-in | Admin records quantity received per SKU (PO module deferred OQ-45) | OQ-12 barcode scanning? |
| I-10 | Stocktake | Periodic count by SKU; variance adjustments with reason | OQ-12 process |

## 3. Atomicity requirement (backend, `14`)

Concurrent orders for the last unit must result in exactly one commitment. Implementation (atomic conditional update in MongoDB / transaction) is an architecture decision — the *business rule* is simply: **available stock can never go negative through ordering** (admin manual override, if ever allowed, is a separate logged action — recommend no override in v1).

## 4. Purchase/collect limits (OPEN OQ-15)

Per-order quantity caps per variant (e.g. anti-hoarding/reseller limits) — none assumed in v1 unless owner sets them.

## 5. Low-stock & replenishment (PROPOSED)

Per-variant `lowStockThreshold` (default e.g. ≤3, number OPEN in OQ-13) → admin dashboard alert (`06`). Reorder/supplier lead times are operational, outside the system in v1.

## 6. What inventory does NOT do in v1 (PROPOSED scope)

Multi-warehouse bin locations, batch/expiry (irrelevant for apparel), serial numbers, automated purchasing, barcode hardware integration — revisit in `17` only if operations grow (OQ-12/43).
