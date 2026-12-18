# LEBAZ — Inventory Rules

| Field | Value |
|---|---|
| Document | INVENTORY-RULES.md |
| Version | 0.1 |
| Basis | Discovery `09`. Rule set PROPOSED; reservation timing OPEN (OQ-14, blocking). **2026-12-18 revision:** owner-preferred checkout-reservation model (below) recorded as PROPOSED — **not approved** until explicit owner approval (`DECISION-APPROVAL-REPORT.md` P-2). This supersedes the earlier PD-06 timing recommendation; PD-06 in `DECISIONS.md` is history until updated on final approval. |

## 1. Unit & counters

Stock is tracked **per variant/SKU** (size × colour), never per product alone. PROPOSED counters per variant: `stockOnHand`, `reservedQty`, derived `availableQty = stockOnHand − reservedQty`, `lowStockThreshold`. Every change is also a `StockMovement` ledger entry (`DATA-DICTIONARY.md` §2.4) so counters can be audited/reconciled.

## 2. Rules

| ID | Rule | Status |
|---|---|---|
| I-01 | Ordering can never drive `availableQty` negative; enforced atomically server-side (conditional update/transaction). Concurrent last-unit orders → exactly one commitment | PROPOSED (must-pass) |
| I-02 | Reservation timing: at **checkout order creation for both COD and prepaid**, atomically (all lines or none), with an **expiry timestamp (elapsed timer)**. Cart alone never reserves | **Atomic checkout reservation APPROVED AD-11; elapsed timer/config-only semantics APPROVED AD-20.** Duration values remain OPEN (no default); expiry outcome/lifecycle remains OPEN |
| I-03 | Prepaid: on verified payment success the checkout reservation is **committed** (no second stock take). On payment failure or reservation expiry the reservation is **released**. COD: reservation holds until admin confirmation (within its configured elapsed-time window) or approved expiry/rejection transition | Prepaid rules **APPROVED AD-12**; COD timer semantics **AD-20**, numeric SLA and expiry transition remain OPEN |
| I-04 | Release on: reservation expiry, cancellation/rejection, unpaid-prepaid expiry, successful return-to-stock (after inspection) | PROPOSED |
| I-05 | Customer display: in-stock / low-stock / out-of-stock; exact-count ("only X left") exposure is a policy choice | ⚠OQ-13 |
| I-06 | No backorder/pre-order in v1; sold-out variants hidden/unavailable; notify-me is Phase 2 candidate | PROPOSED (OQ-40) |
| I-07 | Manual adjustments: admin only, reason required, audit-logged (before/after) | PROPOSED |
| I-08 | Defective returned goods → quarantine/write-off, never auto-restocked | PROPOSED |
| I-09 | Stock-in recorded per SKU by admin (no PO module v1); periodic stocktake with variance adjustments | PROPOSED ⚠OQ-12/45 |
| I-10 | Per-variant purchase caps | None assumed ⚠OQ-15 |
| I-11 | **Delayed payment callback:** a verified success arriving after reservation expiry/release must re-check allocation atomically. If stock is available it may re-reserve then commit; if not, the order must **not** be confirmed — refund/hold outcome is an OPEN sub-policy (auto-refund vs ops hold, ⚠OQ-14/18). Duplicate/late webhooks are deduplicated by payment-event idempotency | PROPOSED (owner-preferred safety rule) |
| I-12 | **Never confirm a paid order without valid inventory allocation.** Payment success alone never overrides missing allocation | PROPOSED (owner-preferred invariant) |

## 3. Lifecycle of a unit (PROPOSED)

```mermaid
stateDiagram-v2
    [*] --> OnHand: stock-in / opening seed (OQ-07)
    OnHand --> Reserved: checkout reservation (I-02)
    Reserved --> Committed: prepaid payment verified / COD confirmed
    Committed --> Dispatched: courier handover
    Reserved --> OnHand: cancel / expiry release
    Dispatched --> Sold: delivered
    Dispatched --> Quarantine: RTO / failed inspection
    Sold --> OnHand: return received + resalable inspection
    Sold --> Quarantine: return defective
    Quarantine --> OnHand: admin returns to stock (reason, audit)
    Quarantine --> [*]: write-off (audit)
```

## 4. Concurrency & integrity (PROPOSED implementation obligations)

- Checkout reservation is a **single atomic operation** per variant (conditional increment of `reservedQty` where `availableQty ≥ qty`), inside the order-creation transaction; prepaid commit / failure / expiry then transitions that same allocation (no double-count).
- Partial multi-item orders: all lines reserve or none does (no half-reserved orders); failure mode returns a clear 409-style business error listing unavailable variants.
- Ledger entries (`reserve` / `commit` / `release` / `expire`) written in the same transaction as counter changes.
- Delayed-callback path (I-11) re-validates availability atomically before any commit; expiry release is executed by a scheduled job so abandoned holds free stock reliably. Current worker scope is only due unpaid prepaid reservations (AD-12); COD expiry/rejection and order auto-cancel remain OPEN (AD-11/OQ-26). Missing configured poll interval disables the worker.
- Replica-set-backed MongoDB required if multi-document transactions are used (⚠ hosting OQ-50; consistency C-09).

## 5. C-02 resolution direction (partially APPROVED 2026-12-18 — B1/B4/B6 only)

**Approved components:** B1/AD-11 (atomic checkout reservation, COD + prepaid), B4/AD-12 (prepaid commit on verified success; release on failure/expiry), B6/AD-13 (valid allocation mandatory before confirmation; post-expiry payment → `paid_but_unallocated` → admin contact → new atomic reservation before confirming if accepted). **Parent P-2/C-02 as a whole remains PROPOSED/OPEN.** This replaces the earlier PD-06 timing proposal (superseded, retained as history in DECISIONS).

**Open sub-decisions inside this model (values are owner policy, not invented here):**
1. Prepaid TTL duration — ⚠OPEN. AD-20 approves one elapsed-time timer from server config only, missing value fails closed; no default. *Owner input:* 15 minutes was a technical recommendation, **not formally approved**; gateway timeout compatibility must be checked first (B2).
2. COD confirmation duration and expiry transition — ⚠OPEN (OQ-26 sub). AD-20 approves one elapsed-time timer from server config only, missing value fails closed; no default. *Owner input:* 24 hours is a preference only, not an approved value (B3).
3. Delayed callback with no allocation — **B6 rule approved** (AD-13: `paid_but_unallocated` + admin contact + re-reserve before confirming if accepted); final resolution policy (refund timing/consent/delivery/settlement) remains ⚠OPEN as B5 (owner preference: admin-led communication/product resolution; gateway refund capability dependent).
4. Alignment between reservation TTL and the unpaid-prepaid auto-cancel timer (previously proposed 24h — that proposal predates TTL reservations and must be reconciled with items/payments above) — ⚠OPEN.

Until the remaining items are approved, checkout may *display* live availability, but no reservation semantics are frozen and no schema/API is final.

## 6. Alerts & ops (PROPOSED)

`availableQty ≤ lowStockThreshold` (default value ⚠OQ-13) surfaces on admin home + inventory list. Reorder/supplier lead times are operational data outside the system in v1.

## 7. Out of scope v1

Multi-warehouse/bin locations (⚠OQ-43), batch/expiry/serials, barcode hardware (⚠OQ-12), automated purchasing (⚠OQ-45).
