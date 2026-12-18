# LEBAZ — Software Requirements Specification (SRS)

| Field | Value |
|---|---|
| Document | SRS.md |
| Version | 0.1 |
| Date | 2026-12-18 |
| Basis | Discovery `01`–`19`. **APPROVED** = brief-confirmed only. Requirement priority: **MUST** (v1 core), **SHOULD** (v1 if budget), **COULD** (later phase). Every MUST that depends on an OPEN policy is marked ⚠ and cannot be acceptance-tested until that OQ is decided. |

## 1. Introduction

### 1.1 Purpose
Specify what the LEBAZ ecosystem (customer website, admin dashboard, Flutter app, backend API) must do for v1, traceable to discovery.

### 1.2 Scope
**In (v1):** single-vendor fashion catalogue with variants; mobile-first storefront; Flutter customer app; shared API; cart/checkout; COD + online payment (⚠ OQ-17/18); order lifecycle; inventory; courier handover (⚠ OQ-23); returns/refunds (⚠ OQ-29); admin operations; notifications (⚠ OQ-27).
**Out (PROPOSED, OQ-40):** marketplace/sellers, POS, B2B, international shipping, own fleet, pre-orders.

### 1.3 Definitions
See [`DATA-DICTIONARY.md`](../04-database/DATA-DICTIONARY.md) §1 and discovery `19`.

## 2. Overall description

```mermaid
flowchart LR
    Guest["Guest / Customer"] --> Web["Next.js storefront<br/>mobile-first"]
    Guest --> App["Flutter app"]
    Staff["Admin / Ops staff"] --> Admin["Next.js dashboard<br/>(protected)"]
    Web --> API["Express/TypeScript API"]
    App --> API
    Admin --> API
    API --> DB[("MongoDB / Mongoose")]
    API --> PG["Payment gateway ⚠OQ-18"]
    API --> CR["Courier ⚠OQ-23"]
    API --> NT["SMS/Push/Email ⚠OQ-27"]
```

Actors: Guest, Customer, Super Admin, Admin/Ops, Picker/Packer (PROPOSED role, OQ-44), external gateway/courier/notification providers.

## 3. Functional requirements

### 3.1 Catalogue (discovery `03`)
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-CAT-01 | Product → Variant/SKU model; price & stock per variant; size×colour variants | MUST | PROPOSED structure; taxonomy ⚠OQ-06/07 |
| FR-CAT-02 | Category browse, size/colour/price/availability filters, sort, search | MUST | Search depth ⚠OQ-36 |
| FR-CAT-03 | PDP: multi-image gallery, variant selector with stock state, size chart, price breakdown preview, related products | MUST | Size chart standards ⚠OQ-07 |
| FR-CAT-04 | Admin CRUD/publish/unpublish, images, bulk price/stock ops | MUST | Bulk import COULD (OQ-48) |

### 3.2 Account, cart, checkout (discovery `05`)
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-AUTH-01 | Customer authentication | MUST | ⚠ Mechanism OPEN OQ-08; SMS provider OQ-27 |
| FR-AUTH-02 | Guest checkout + guest order tracking | MUST* | *PROPOSED (OQ-09) — MUST only if approved |
| FR-AUTH-03 | Address book with BD division/district/upazila structure | MUST | Dataset source ⚠OQ-11 |
| FR-CART-01 | Server cart for logged-in users; guest cart merge on login | SHOULD | ⚠OQ-09 |
| FR-CHK-01 | Checkout: address, server-computed configured delivery charge, coupon (AD-18 core), COD/prepaid customer choice (AD-19), full BDT price breakup | MUST | Zone/mapping/charge values ⚠OQ-20; address fields/dataset ⚠OQ-11; gateway choice/payment initiation ⚠OQ-18 |
| FR-CHK-02 | Coupon validation and discount computation server-side only; one coupon per order, no stacking (AD-18) | MUST | Campaign discounts excluded; rejection-release remains OPEN |

### 3.3 Orders & fulfilment (discovery `07`, `10`)
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-ORD-01 | Order creation with immutable line-item & price snapshots; human-readable unique order number | MUST | PROPOSED shape |
| FR-ORD-02 | Lifecycle transitions per [`ORDER-LIFECYCLE.md`](../07-business-logic/ORDER-LIFECYCLE.md) with history (actor, time, reason) | MUST | Transition policies ⚠OQ-14/25/26 |
| FR-ORD-03 | Admin order queue: verify, confirm, cancel (reason), pick/pack, dispatch with tracking capture | MUST | Confirmation policy ⚠OQ-26 |
| FR-ORD-04 | Customer order tracking (status + courier tracking) | MUST | Guest credential ⚠OQ-09 |

### 3.4 Payments (discovery `08`)
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-PAY-01 | COD recording: cod_due → cod_collected on courier remittance/delivery confirmation | MUST* | *PROPOSED (OQ-17) |
| FR-PAY-02 | Prepaid via hosted gateway; server-side initiation; verified idempotent webhook is the payment truth (never browser redirect) | MUST* | *⚠ Gateway OQ-18; fees OQ-19 |
| FR-PAY-03 | Payment attempt ledger (method, amount BDT, gateway ref, status); partial/refund entries never overwrite totals | MUST | PROPOSED |
| FR-PAY-04 | Daily reconciliation lists: gateway settlements & courier COD vs orders | MUST | Cadence ⚠OQ-47 |

### 3.5 Inventory (discovery `09`)
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-INV-01 | Per-variant stock: onHand, reserved, available (derived, server-computed) | MUST | PROPOSED model |
| FR-INV-02 | No negative availability through ordering; atomic commitment under concurrency | MUST | Reservation timing ⚠OQ-14 |
| FR-INV-03 | Admin stock-in & adjustments with reason + audit; low-stock alerts | MUST | Threshold ⚠OQ-13 |

### 3.6 Returns & refunds (discovery `11`) ⚠ all policy OPEN OQ-29
| ID | Requirement | Pri | Status |
|---|---|---|---|
| FR-RET-01 | Return/exchange request per line item (reason, optional photos ⚠OQ-30) | MUST | Policy ⚠OQ-29 |
| FR-RET-02 | Inspection outcomes (resalable→restock / defective→quarantine / ineligible) with stock effects | MUST | PROPOSED workflow |
| FR-RET-03 | Refund record (amount, rail ⚠OQ-29, reference), approval above configurable limit (⚠OQ-44), customer-visible status | MUST | Rail/timeline OPEN |

### 3.7 Admin & content (discovery `04`, `06`)
Dashboard modules: home counts, orders, catalogue, inventory, customers, promotions (⚠OQ-33), returns, content (banners/collections/policies), reports + CSV export, settings (zones/charges/toggles), staff/RBAC/audit. All MUST for v1 ops except where flagged. Support channels content ⚠OQ-46; invoice content ⚠OQ-41.

### 3.8 Notifications (⚠ OQ-27)
Order placed/confirmed/dispatched/delivered/return/refund events. MUST: state change persists before notification; notification failure never rolls back state. Channels/providers/templates OPEN.

## 4. Non-functional requirements
See [`16-non-functional-requirements.md`](16-non-functional-requirements.md) via discovery, summarised in [`SYSTEM-ARCHITECTURE.md`](../03-architecture/SYSTEM-ARCHITECTURE.md) §8. All numeric targets PROPOSED (OQ-53/54/55).

## 5. Constraints
APPROVED stack: Node/Express/TypeScript, Next.js/TypeScript, Flutter/Dart, MongoDB/Mongoose, BDT, single vendor, mobile-first website. Everything else (REST, modular monolith, hosting, providers) PROPOSED.

## 5A. Technology & module baseline (2026-12-18 — PROPOSED stack)

Backend: Modular Monolith (PD-01 PROPOSED), REST `/api/v1` (PD-02 PROPOSED), Zod boundary validation (owner-specified PROPOSED, not installed), Mongoose models not yet implemented (schema unfrozen). Website: Next.js App Router + Tailwind (actual scaffold) with shadcn-style owned components, RHF+Zod, TanStack Query/Zustand *where appropriate* — all PROPOSED, none installed. Mobile: feature-first Clean Architecture with BLoC/Cubit, Dio, GoRouter, Freezed/JSON, secure storage, FCM — all PROPOSED, none installed; Hive deferred by recommendation. Media: ImgBB selected for V1 product images (AD-25; backend-mediated uploads, server-side key, URL-only storage). Module-by-module responsibilities (24 modules): BACKEND-ARCHITECTURE §9. Full rationale: `../03-architecture/TECHNOLOGY-STACK.md`.

## 5B. Acceptance-criteria rule

Every feature requires written acceptance criteria linked to its FR IDs in §3 **before** implementation begins (TESTING-STRATEGY §8 mandatory scenarios). Requirements marked ⚠ cannot be acceptance-tested until their OQ is decided — they stay visible, not silently dropped.

## 6. Open issues blocking acceptance
OQ-05 (language), OQ-08/09 (auth/guest), OQ-11 (checkout fields), OQ-14 (reservation), OQ-17–OQ-23 (payments/delivery), OQ-26 (confirmation/fraud), OQ-27 (notifications), OQ-29 (returns), OQ-33 remaining campaign/app-exclusive/rejection-release policy, OQ-38 (platforms). Full list: [`DECISIONS.md`](../11-project-management/DECISIONS.md).
