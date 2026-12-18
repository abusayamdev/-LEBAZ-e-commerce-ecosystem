# 06 — Admin Workflow (Dashboard)

> Status: DRAFT v0.1 · Area 7 of 18 · Staffing/permission granularity OPEN (OQ-44). Dashboard is part of the Next.js application (CONFIRMED) — route protection/security in `14`/`15`.

## 1. Admin users & permissions (PROPOSED RBAC — confirm OQ-44)

| Role (proposed) | Can do | Cannot do |
|---|---|---|
| Super Admin (owner) | Everything incl. staff, settings (delivery zones/charges, payment toggles), financial reports, refunds approval above limit | — |
| Ops Admin | Orders, catalogue, stock, returns processing, customers view | Staff/settings, refund approval (limit?), price overrides |
| Picker/Packer (optional scoped role) | View pick lists, mark packed/dispatched | Prices, customers' sensitive data, refunds |

Minimum v1: Super Admin + Admin. Finer roles only if headcount justifies (OQ-44).

## 2. Daily admin workflow (proposed)

```
New orders queue ──► verify (phone/duplicate/fraud screen OQ-26) ──► Confirm (reserve stock per 09)
        │                                                              │
        ├─► Reject/cancel (reason required)                            ▼
        │                                                     Pick list ──► Pack ──► Book courier (10)
        │                                                                              │
        ▼                                                                              ▼
Payment follow-up (online failed ──► remind/retry)                    Hand over + tracking ID ──► In transit
                                                                             │
Daily: COD/gateway reconciliation (08) ◄── Delivered / Failed / Returned ◄──┘
Returns queue ──► inspect ──► restock/write-off ──► refund/exchange (11)
```

## 3. Functional areas (dashboard modules)

| Module | Capabilities (PROPOSED unless noted) |
|---|---|
| Dashboard home | Today's orders/sales (BDT), pending confirmation, to-pack, low-stock alerts, returns pending — counts, not vanity charts |
| Orders | List/filter/search (order#, phone, status, date, payment), detail (items, customer, address, price breakup, status history, payment info), status transitions per `07`, invoice/ packing printout (PROPOSED), courier booking/tracking capture, cancel with reason, notes (internal + customer-visible) |
| Catalogue | Categories, products, variants/SKU, images, sizes/colours, prices, publish/unpublish, bulk stock/price edit (spreadsheet import/export usefulness — OQ-48) |
| Inventory | Variant stock levels, adjustments with reason + audit, stock-in recording, low-stock threshold, count/stocktake support (`09`, OQ-12) |
| Customers | Search by phone, order history, addresses, (account status/block flag for fraud — policy OQ-26) |
| Promotions | V1 coupon management (AD-18): code, type/value, validity, configured limits, usage count; campaign/app-exclusive promotions remain OPEN (OQ-33) |
| Returns/Refunds | Return requests queue, inspection outcome, exchange fulfilment, refund creation/approval (`11`) |
| Content | Homepage banners/collections, announcement bar, CMS pages (delivery/return policy, about, contact) — simple fields, no full CMS in v1 (PROPOSED) |
| Reports | Sales summary, product sales, stock/COD-outstanding, payment reconciliation lists; export CSV |
| Settings (Super Admin) | Delivery zones & charges, free-shipping threshold, COD/prepaid toggles, taxes/fees if any (OQ-19), notification templates (OQ-27), store info/support contacts |
| Staff & Audit | Staff accounts, roles, login, audit log (who changed price/stock/status/refund — security `15`) |

## 4. Admin UX requirements (PROPOSED)

- Desktop-first dashboard (staff work on desktop/laptop) but fully usable on tablet; **customer website remains mobile-first** — these are different optimisation targets within the same Next.js app.
- No bulk action without confirmation; destructive actions (cancel order, stock adjust, refund) require reason and are audit-logged.
- Every order/status/stock/money change shows actor + timestamp (traceability `19`).

## 5. Open admin decisions

Staff count/roles & refund approval limits (**OQ-44**), invoice format/legal must-haves (**OQ-41**), spreadsheet import/export (**OQ-48**), phone-order creation if WhatsApp/phone sales exist (**OQ-10**).
