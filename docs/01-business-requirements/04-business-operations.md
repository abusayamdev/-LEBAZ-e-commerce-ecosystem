# 04 — Business Operations

> Status: DRAFT v0.1 · Area 5 of 18 · Team size, warehouse, and courier/payment partners are OPEN (OQ-23/42/43). Workflow below is the PROPOSED operating model for a single-vendor store.

## 1. Operating model (single vendor — CONFIRMED)

LEBAZ itself is the seller: it buys/holds stock (or produces it), owns pricing, takes payment, packs, dispatches via courier (PROPOSED, OQ-23), collects COD, and handles returns. There is **no seller/vendor account, commission, or payout** in v1.

## 2. Actors & responsibilities

| Actor | Responsibilities | System access | Open |
|---|---|---|---|
| Owner / Super Admin | All settings, prices, promos, staff, reports, payment reconciliation sign-off | Full admin | Role granularity OQ-44 |
| Admin / Operations staff | Catalogue, orders (confirm/pack/dispatch), stock adjustments, customers, returns | Dashboard (scoped) | OQ-44 |
| Warehouse picker/packer *(may = ops staff)* | Pick list, pack, handover to courier, stock counts | Dashboard/ops view | Single vs multiple stores/warehouses OQ-43 |
| Customer | Browse, order, pay, track, return/exchange | Website + app | — |
| Courier partner (external) | Last-mile delivery, COD collection & remittance, parcel returns | None (API/files if integrated, OQ-23) | Partner + integration mode |
| Payment gateway (external) | Online payment collection, settlement, refunds (capability varies) | None (webhooks/API) | Gateway OQ-18 |
| SMS/push/email providers (external) | OTP, order updates, marketing (consent-based) | None | Providers OQ-27 |

## 3. Core business operations (end-to-end)

1. **Sourcing & stock-in** — owner supplies opening catalogue/stock (format OQ-07); stock received against PO/supplier note into variant-level inventory (`09`). *(Supplier/PO module in v1? **OQ-45** — PROPOSED: manual stock-in by admin, no purchasing module in MVP.)*
2. **Catalogue publishing** — create product/variants/photos/prices/sizes → review → publish to website + app simultaneously (single backend catalogue).
3. **Marketing & campaigns** — banners/collections/promo codes (`12`, OQ-33); Eid/seasonal peaks (`02`).
4. **Order taking** — website/app (+ possibly phone/WhatsApp-assisted orders? **OQ-10** — if staff place phone orders, they need an admin "create order" path and attribution rules).
5. **Confirmation & fraud screening** — BD COD stores commonly phone-confirm orders and screen duplicates/fake orders. **PROPOSED:** admin confirmation step before dispatch; duplicate-phone/velocity checks (`07`, OQ-26). Exact screening policy is **OPEN**.
6. **Pick, pack, dispatch** — pick list by variant, pack, booking with courier, handover + tracking ID capture (`06`, `10`).
7. **Delivery & COD collection** — courier delivers, collects COD (if COD order), remits to LEBAZ per settlement cycle; failures/returns flow back (`08`, `10`, `11`).
8. **Payment reconciliation** — match gateway settlements + courier COD remittances to orders daily/weekly; investigate mismatches (`08`). Manual vs automated = OQ-18/23 dependent.
9. **Returns/exchanges/refunds** — receive, inspect (resalable? damaged? wrong size?), restock or write off, refund/exchange per policy (`11`).
10. **Support** — order queries via phone/WhatsApp/email/in-app; support channels and hours are **OPEN (OQ-46)**; system must at minimum expose order/contact info to admin and give customers order status.
11. **Reporting & finance** — sales by period/product, stock valuation, COD outstanding, courier/gateway fees — **fee treatment OPEN (OQ-19)**; accounting/VAT export = OQ-41/47.

## 4. Daily operating rhythm (PROPOSED)

`Morning: review new orders → confirm calls → pick/pack confirmed → courier pickup → update statuses → reconcile yesterday's COD/gateway → handle returns.` Cut-off time for same/next-day dispatch is **OPEN (OQ-24)** and must be a configurable admin setting, not hard-coded.

## 5. Locations & coverage (OPEN OQ-43)

Single warehouse assumed **(PROPOSED DEFAULT)**. Multi-warehouse, store pickup, and click-&-collect are out of v1 scope unless owner confirms (OQ-40). Delivery coverage is nationwide-via-courier vs selected zones (**OQ-22**).
