# 07 — Order Lifecycle

> Status: DRAFT v0.1 · Area 8 of 18 · State names PROPOSED; transition policies (confirmation screening, cancellation windows, auto-cancel timers) are OPEN (OQ-26). Payment states interact with `08`; stock effects with `09`.

## 1. Proposed order states

```mermaid
stateDiagram-v2
    [*] --> PendingConfirmation : order placed (COD or prepaid-pending)
    PendingConfirmation --> Confirmed : admin verifies / (prepaid paid)
    PendingConfirmation --> Cancelled : rejected, unreachable, duplicate/fraud, unpaid timeout
    Confirmed --> Processing : pick/pack started
    Processing --> Dispatched : handed to courier + tracking captured
    Dispatched --> Delivered : courier confirms delivery
    Dispatched --> DeliveryFailed : failed attempt / returned by courier
    DeliveryFailed --> Dispatched : re-attempt (policy OQ-25)
    DeliveryFailed --> Returned : parcel back at LEBAZ
    Delivered --> ReturnRequested : customer requests return/exchange (11)
    Returned --> ReturnRequested
    Delivered --> Completed : return window passed / closed (11)
    Cancelled --> [*]
    Completed --> [*]
```

Payment is tracked **separately** from fulfilment status (PROPOSED): `paymentStatus: unpaid / paid / partially_paid / cod_due / cod_collected / refunded / refund_pending / failed`, because COD orders are fulfilled before payment and prepaid orders are paid before fulfilment. Final shape depends on OQ-17/18.

## 2. State definitions & entry/exit rules (PROPOSED)

| State | Meaning | Stock effect (`09`) | Who can move it |
|---|---|---|---|
| Pending Confirmation | Order received; not yet verified | Reserve per OQ-14 (or none until confirmed) | System (creation) |
| Confirmed | Verified by admin (call/screen) **and** (if prepaid) payment succeeded | Stock reserved/committed | Admin; system on payment success |
| Processing | Being picked/packed | Committed | Admin/packer |
| Dispatched | With courier, tracking ID attached | Committed → out on delivery | Admin (courier handover) |
| Delivered | Courier/customer confirms receipt | Out (sold) | System webhook/import or admin |
| Delivery Failed | Courier could not deliver / refused | Held pending re-attempt/return (OQ-25) | Courier/admin |
| Returned | Parcel back at LEBAZ (pre-delivery return) | Back to available after inspection | Admin |
| Return Requested | Post-delivery return/exchange in progress (`11`) | Per inspection outcome | Customer request → admin process |
| Cancelled | Order will not be fulfilled (reason required) | Reservation released | Admin; system (timeout/fraud rules OQ-26) |
| Completed | Delivered and closed (return window passed or return resolved) | Sold final | System/admin |

## 3. Order record must capture (PROPOSED)

Order number (human-readable, unique), customer + phone, delivery address snapshot, line items (**snapshot** of product/variant name, SKU, size/colour, unit price — later catalogue edits must never rewrite history), price breakup snapshot (subtotal, discount, delivery charge, total BDT), payment method + status + gateway/courier references, status history with actor/timestamps/reasons, courier + tracking, source channel (web/app/admin/phone — OQ-10), coupon used.

## 4. Key transition policies — all OPEN

| # | Policy | Proposed default (approve/change in §18) |
|---|---|---|
| OQ-26a | Must admin phone-confirm COD orders before dispatch? | Yes for v1 (BD COD practice); configurable per order value/risk later |
| OQ-26b | Auto-cancel unpaid prepaid orders after X hours? | PROPOSED 24h (confirm value) |
| OQ-14 | When is stock reserved — at placement, confirmation, or packing? | At confirmation for COD; at payment success for prepaid (see `09`) |
| OQ-25 | Failed-delivery re-attempts/days before return-to-origin? | Courier-dependent; set with partner (OQ-23) |
| OQ-28 | Customer self-cancel window? | Until "Confirmed/Processing"; after that support-assisted only (PROPOSED) |

## 5. Notifications per transition (PROPOSED — channels OQ-27)

Order placed → confirmed → dispatched (+tracking) → delivered → return/refund updates. Each transition writes history first, then notifies; notification failure must never roll back the order state.
