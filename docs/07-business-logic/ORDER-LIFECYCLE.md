# LEBAZ — Order Lifecycle

| Field | Value |
|---|---|
| Document | ORDER-LIFECYCLE.md |
| Version | 0.1 |
| Basis | Discovery `07`. State names and most transition policies are **PROPOSED** (⚠OQ-14/25/26/28). **2026-12-18 revision (owner-preferred, still PROPOSED):** checkout inventory reservation with expiry, hybrid prepaid confirmation, `partially_paid` removed from the V1 status model, and C-numbering corrected to match `CURRENT-STATUS.md` (prepaid=C-05, self-cancel=C-06, language=C-07). See `11-project-management/DECISION-APPROVAL-REPORT.md` P-2/P-3/P-4. |

## 1. Two-dimensional status (PROPOSED design)

Fulfilment status and payment status are tracked **independently** — COD is fulfilled before payment; prepaid is paid before fulfilment. Collapsing them into one field loses information.

```mermaid
stateDiagram-v2
    [*] --> pending_confirmation: order placed
    pending_confirmation --> confirmed: prepaid verified auto-confirm (normal) / admin verifies COD / risk-review cleared — allocation must be valid
    pending_confirmation --> paid_but_unallocated: verified payment after reservation expiry (B6/AD-13 APPROVED)
    paid_but_unallocated --> confirmed: admin contact + new atomic reservation (customer accepts wait/alternative)
    paid_but_unallocated --> cancelled: resolution per B5 policy (OPEN)
    pending_confirmation --> cancelled: rejected / unreachable / fraud / unpaid timeout / reservation expired
    confirmed --> processing: pick/pack started
    processing --> dispatched: courier handover + tracking
    dispatched --> delivered: courier confirms
    dispatched --> delivery_failed: attempt failed / refused
    delivery_failed --> dispatched: re-attempt (OQ-25)
    delivery_failed --> returned: parcel back at LEBAZ (RTO)
    delivered --> return_requested: customer return/exchange
    returned --> return_requested: post-RTO inspection/return flow *
    delivered --> completed: window passed / closed
    return_requested --> completed: exchange/refund closed *
    cancelled --> [*]
    completed --> [*]
```

\* Ambiguity inherited from discovery `07` — see §4 (C-03).

## 2. Fulfilment states (PROPOSED definitions)

| State | Meaning | Stock effect (`INVENTORY-RULES.md`) | Moved by |
|---|---|---|---|
| `pending_confirmation` | Received at checkout; inventory **reserved atomically with expiry** (owner-preferred PROPOSED, P-2) | Reserved (TTL-bound) | System |
| `confirmed` | COD admin-verified, **or** prepaid payment verified and auto-confirmed (normal) / risk-review cleared; allocation must be valid (never confirm paid without allocation) | Committed | Admin (COD/review); system (normal prepaid) |
| `paid_but_unallocated` | **Payment verified but no valid allocation remains** (original reservation expired before callback) — **B6/AD-13 APPROVED rule**: must not auto-confirm; admin contacts customer; confirmation only after a new atomic reservation if customer accepts waiting/alternative. Final resolution policy (refund timing/consent/settlement) is **B5 — OPEN** (owner preference: admin-led communication/product resolution) | None (allocation absent until re-reserved) | System (on delayed verified payment); admin (resolution) |
| `processing` | Picking/packing | Committed | Admin/packer |
| `dispatched` | With courier, tracking attached | Committed → out at delivery | Admin |
| `delivered` | Courier/customer confirms receipt | Out (sold) | Courier sync/admin |
| `delivery_failed` | Attempt failed/refused | Held for re-attempt/RTO | Courier/admin |
| `returned` | Parcel back at LEBAZ pre-delivery (RTO) | Restock after inspection | Admin |
| `return_requested` | Post-delivery return/exchange in flight | Per inspection outcome | Customer → admin |
| `cancelled` | Will not be fulfilled (reason required) | Reservation released | Admin/system rules |
| `completed` | Delivered and closed | Sold final | System/admin |

## 3. Payment statuses (PROPOSED — V1 model revised 2026-12-18)

`unpaid → pending → paid` (prepaid) · `cod_due → cod_collected` (COD) · `failed` · `refund_pending → refunded`.

**`partially_paid` is removed from the initial V1 status model (owner-preferred PROPOSED, P-4 / C-04).** The payment ledger remains extensible (multiple payment records per order) so advance/partial payment can be added in a later phase without redesign — but no V1 order may enter a partially-paid state. Adoption of advance payment requires a future explicit decision (OQ-17).

## 4. Inherited ambiguities (must resolve before build)

| ID | Ambiguity | Source |
|---|---|---|
| C-03 | `returned → return_requested`: an undelivered RTO parcel needing a customer "return request" conflates logistics-return with customer-return; inspection/restock may be the real next step | Discovery `07` diagram |
| C-05 | Prepaid `confirmed` actor: discovery `07` required admin verification **and** payment, while `08` flow auto-confirms on payment. **Owner-preferred direction (PROPOSED, pending approval): hybrid — normal verified prepaid auto-confirms, suspicious/high-risk goes to manual review (risk rules configurable).** | `07` §2 vs `08` §2; numbering corrected to C-05 per `CURRENT-STATUS.md` |
| C-06 | Self-cancel window "until Confirmed/Processing" is not a precise boundary (numbering corrected from C-07) | Discovery `07` §4 / OQ-28 |
| C-02 | `pending_confirmation` stock effect stated at placement in one row, at confirmation/payment in `09` | `07` §2 vs `09` I-02 |

## 5. Order record guarantees (PROPOSED)

Unique human-readable number · immutable item/price/address snapshots · full price breakup in poisha · status history (actor/time/reason) · payment + courier references · source channel · idempotency key. Notifications fire **after** state persistence; notification failure never rolls back the transition.

## 6. Transition policies (OPEN)

| Policy | Proposed default | OQ |
|---|---|---|
| COD phone-confirm before dispatch | Yes for v1 (reservation already held from checkout; confirmation SLA/TTL alignment OPEN) | OQ-26 |
| Unpaid prepaid auto-cancel | Must be reconciled with reservation TTL (earlier 24h proposal predates TTL holds — value OPEN) | OQ-26 |
| Stock reservation point | **At checkout for COD and prepaid, atomically, with expiry (owner-preferred PROPOSED)**; prepaid commits on verified payment, releases on failure/expiry | OQ-14 |
| Reservation TTL duration / COD confirmation window | **OPEN** — owner inputs recorded 2026-12-18 (**not approvals**): B2 prepaid TTL 15 min was *technically recommended, not formally approved* (gateway-timeout compatibility must be checked); B3 COD confirmation preferred duration **24 hours selected by owner**, exact timer semantics (24 elapsed calendar hours vs another interpretation) **not yet confirmed** | OQ-14 sub |
| Delayed payment callback (after expiry) | **B6 rule APPROVED** (AD-13): enter `paid_but_unallocated`, admin contact, new atomic reservation before confirming if accepted. **B5 final resolution policy OPEN** (refund/consent/delivery/settlement rules undecided; owner preference = admin-led communication/product resolution over automatic refund) | OQ-14/18 sub |
| Delayed payment callback after expiry | Re-check allocation atomically; never confirm without allocation; refund-vs-hold outcome OPEN | OQ-14/18 sub |
| Prepaid confirmation actor | Hybrid: auto-confirm normal verified; manual review for suspicious/high-risk (rules configurable, thresholds OPEN) | OQ-26 sub |
| Failed-delivery attempts before RTO | Courier policy adopted | OQ-25 |
| Customer self-cancel boundary | Until `processing` (precise boundary to confirm) | OQ-26/28 |

## 7. Returns interplay

`return_requested` covers exchange and refund paths (line-item level) per discovery `11`; refund money movement follows `PAYMENT-FLOW.md` §4; restocking follows `INVENTORY-RULES.md`. Return window/reasons/payer are OPEN (OQ-29) — the state machine supports any approved policy because windows are settings evaluated at request time, not hard-coded transitions.
