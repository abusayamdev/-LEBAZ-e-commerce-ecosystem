# LEBAZ — Payment Flow

| Field | Value |
|---|---|
| Document | PAYMENT-FLOW.md |
| Version | 0.1 |
| Basis | Discovery `08`. **Gateway, fees, COD scope and refund rails are all OPEN (OQ-17/18/19/29).** Flow structure is PROPOSED; no provider is selected. |

## 1. Methods (PROPOSED candidate set — decide OQ-17/OQ-18)

| Method | v1 proposal |
|---|---|
| COD | Include (BD-fit). Coverage/fees per courier (OQ-23) |
| Prepaid via one local aggregator (bKash/Nagad/Rocket/cards/bank via gateway) | Include with **one** aggregator; owner selects (OQ-18). Direct-bKash alternative lives inside OQ-18 |
| Partial advance (delivery charge now, rest COD) | Phase 1.1 candidate only — note `partially_paid` schema tension, consistency C-04 |
| Manual wallet transfer + screenshot | **Recommended against** as a systemised flow (reconciliation-heavy); admin-recorded fallback only if owner insists |
| Card/POS at door | Only if courier + gateway support it (OQ-23) |

## 2. Prepaid flow (PROPOSED)

```mermaid
sequenceDiagram
    participant C as Customer client
    participant B as Backend
    participant G as Gateway (OPEN OQ-18)
    C->>B: POST /orders (idempotency key, address, items)
    B->>B: Server-computed totals + snapshots; paymentStatus=pending
    B->>G: Initiate session (amountBDT/totalPoisha, order ref, callback)
    G-->>C: Hosted payment page (wallet/card)
    C->>G: Pay
    G-->>B: Signed webhook (success/fail, txn ref)
    B->>B: Verify signature + amount + ref; dedupe idempotency
    alt Success
        B->>B: paymentStatus=paid; commit checkout reservation (INVENTORY-RULES I-02/I-03); order → Confirmed (hybrid: auto normal / manual review risk — owner-preferred PROPOSED)
        B-->>C: Result page shows paid (from backend state, not redirect)
    else Fail / mismatch
        B->>B: paymentStatus=failed; NEVER fulfil; alert ops; customer may retry/new attempt per policy
    end
    G-->>B: Settlement report (later)
    B->>B: Reconcile settlement ↔ paid orders; investigate mismatches
```

Invariants: redirect ≠ proof; amount recomputed server-side; one stock commitment per order; failed/unpaid expiry timer ⚠OQ-26 (value must align with reservation TTL — OPEN).

**Delayed callback (B6/AD-13 APPROVED rule; B5 final policy OPEN):** if a verified success arrives after the checkout reservation expired/was released, the order enters `paid_but_unallocated` — payment alone never confirms it. Admin contacts the customer; if the customer accepts waiting for stock or an alternative product, perform a **new atomic reservation** before confirming; never bypass inventory validation or oversell. The final resolution policy (refund timing/consent/delivery/settlement rules, incl. gateway refund capability) remains **OPEN as B5** — owner preference is admin-led communication/product resolution rather than automatic refund. Duplicate webhooks deduplicated by payment-event idempotency key; a paid-but-unallocated order must alert ops, never silently fulfil. See `INVENTORY-RULES.md` I-11/I-12.

## 3. COD flow (PROPOSED)

```mermaid
flowchart LR
    O["Order placed at checkout<br/>stock reserved (TTL) · paymentStatus=cod_due"] --> CF["Admin confirms (OQ-26)<br/>reservation committed"]
    CF --> D["Dispatched with COD amount = order total"]
    D --> DL["Courier delivers + collects"]
    DL --> RM["Courier remits (cycle/fees OQ-23)"]
    RM --> RC["paymentStatus=cod_collected<br/>reconciliation in admin"]
    D -.->|"failed / refused"| RT["Return-to-origin → inspection<br/>see ORDER-LIFECYCLE / returns"]
```

## 4. Refunds (structure PROPOSED; rail/timeline/fees OPEN OQ-29/OQ-20)

Refund = new ledger entry linked to order + return/cancellation reason → approval if above limit (⚠OQ-44) → execute via gateway-source refund where supported, else wallet/bank/manual rail per OQ-29 → `refund_pending → refunded` with reference recorded → customer notified. Delivery-charge retention is policy (OQ-20), applied as an amount rule at refund creation — never by editing order snapshots.

## 5. Reconciliation (PROPOSED)

Daily: (a) gateway settlement ↔ `paid` orders; (b) courier COD remittance ↔ delivered COD orders. Admin lists unmatched/partial/duplicate/short-settled items for owner/accountant sign-off (cadence †OQ-47). Fees (gateway %, courier COD fee) tracked as data once contracted (OQ-19) — margin impact reviewed by owner, not assumed here.

## 6. Failure modes designed for

Webhook lost/delayed (persist-then-process + retry + alert — payment truth must survive API downtime) · duplicate webhook (dedupe) · double-click checkout (idempotency key) · amount mismatch (hold + alert, never auto-paid) · gateway/courier outage (COD orders continue if policy allows; prepaid initiation fails cleanly with retry guidance).

## 7. Open payment decisions (blocking)

OQ-17 payment mix/advance · OQ-18 gateway + merchant KYC/lead time · OQ-19 fee/VAT treatment · OQ-20 delivery-charge refundability · OQ-29 refund rails/timelines · OQ-23 courier COD fees/settlement. **Merchant onboarding for OQ-18 should start immediately once owner picks a gateway — it is on the critical path regardless of code.**
