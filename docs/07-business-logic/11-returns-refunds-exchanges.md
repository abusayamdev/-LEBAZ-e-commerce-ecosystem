# 11 — Returns, Refunds & Exchanges Requirements

> Status: DRAFT v0.1 · Area 12 of 18 · **The entire return policy is OPEN (OQ-29/30/31).** Fashion in BD lives on size exchanges — policy here directly drives conversion and support load, so owner must decide before build. Nothing below is LEBAZ policy yet.

## 1. Return scenarios to cover

| Scenario | Typical cause | Handling path (PROPOSED) |
|---|---|---|
| Size exchange | Wrong size ordered/fit | Exchange for different variant if in stock; else refund path |
| Defective/damaged | Stitching, print, transit damage | Return → inspection → refund (or replacement) |
| Wrong item delivered | LEBAZ/courier picking error | Return → resend correct or refund (LEBAZ bears costs — proposed) |
| Changed mind / unwanted | Customer reason | Per policy decision (allow or not, who pays return shipping) |
| Failed delivery / refused at door | Customer unavailable/refused | Return-to-origin via courier; delivery-charge retention per OQ-20 |
| Partial order issue | One item of many faulty | Line-item-level return/refund (system must support per-item, not whole-order only) |

## 2. Policy decisions required (OQ-29 — owner answers each)

| # | Decision | Proposed default for discussion |
|---|---|---|
| R-01 | Return/exchange window after delivery | **7 days** (common BD fashion practice; owner may choose 3/7/14) |
| R-02 | Eligible reasons | Defect, damage, wrong item, size exchange — **PROPOSED**; changed-mind eligibility OPEN |
| R-03 | Item condition | Unworn, tags intact, original packaging, washed/perfumed = ineligible (PROPOSED wording for policy page) |
| R-04 | Exclusions | e.g. intimate wear, sale/clearance, custom items — **OPEN list** |
| R-05 | Who pays return pickup/shipping? | Defect/wrong-item: LEBAZ. Size/change-of-mind: OPEN (customer/courier charge) |
| R-06 | Exchange vs refund choice | Customer preference where stock allows (PROPOSED); exchange delivery charge per R-05/OQ-20 |
| R-07 | Inspection outcome | Resalable → restock (same variant qty +1, `09`); defective → quarantine/write-off |
| R-08 | Refund rail & timeline | Source payment (gateway/wallet) where possible, else bKash/Nagad/bank; store credit only as customer-chosen option — **OPEN OQ-29** |
| R-09 | Refund amount | Item price paid minus retained charges per R-05/OQ-20 (delivery charge refundability explicit in policy text) |
| R-10 | How customer initiates | Self-service form in account/tracking (PROPOSED v1) with admin-assisted fallback via support channels |

> Consumer-protection/legal wording for the public policy page needs owner (and if required, legal) approval — **OQ-41**. The system implements whatever is approved; it does not draft the legal policy.

## 3. Return/refund workflow (PROPOSED system behaviour)

```
Customer request (order#, items, reason, photos? OQ-30) ──► ReturnRequested (07)
  ──► Admin approves/rejects (reason) ──► Courier pickup or customer ships (R-05)
  ──► Parcel received ──► Inspection (resalable / defective / ineligible)
        ├─ resalable ──► restock variant ──► exchange dispatch OR refund
        ├─ defective ──► quarantine/write-off ──► refund
        └─ ineligible ──► reship back / reject with note (process OPEN)
Refund: create refund record (amount, rail R-08, reference) ──► approval per limit (OQ-44)
        ──► execute via gateway/bank/manual ──► mark refunded, notify customer
```

## 4. System requirements (PROPOSED)

- Return records link to order + line items, with reason, photos (if OQ-30), inspection outcome, restock effect, refund amount/rail/reference, full audit trail.
- Partial returns/refunds supported (amounts per line item, never overwrite order totals).
- Customer-visible return/refund status on tracking/account.
- Refund approval threshold configurable (OQ-44); refunds above it need Super Admin.
- Damaged/transit claims against courier are an ops process (evidence/photos OQ-23) — system stores evidence links.

## 5. Explicitly OPEN

Photo-evidence requirement (**OQ-30**), pickup-by-courier vs customer drop-off (`OQ-23/29`), timelines promised to customers (pickup within X days, refund within Y days **OQ-29**). Publish only after owner signs.

## 6. Baseline status (2026-12-18)

Entire return/refund policy remains **OPEN (OQ-29/B-9)** — window, reasons, condition, exclusions, return-shipping payer, and refund rail/timeline are undecided (proposed defaults in §2 are not policy). Data support is designed but schema revision is pending: stable per-line references (`lineId`, DB-05) and the full `returns` field spec (DB-16) must be incorporated at schema freeze. Note the distinct approved case: a **prepaid payment succeeding after reservation expiry** enters `paid_but_unallocated` under B6/AD-13 (admin contact + possible re-reservation) — that is an order-resolution path, not a customer return, and its final B5 policy remains OPEN.
