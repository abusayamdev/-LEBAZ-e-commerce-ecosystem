# 10 — Shipping & Delivery Rules

> Status: DRAFT v0.1 · Area 11 of 18 · **BLOCKING OPEN: courier partner, zones, charges, free-shipping threshold, coverage, SLAs (OQ-20/22/23/24/25).** Structure below lets owner plug in numbers without redesign.

## 1. Delivery model (PROPOSED)

LEBAZ packs and hands parcels to a **third-party courier** (nationwide BD couriers typically offer COD collection, parcel tracking, and return-to-origin). Own delivery fleet is out of v1 scope (cost/scope) unless owner states otherwise (OQ-23).

Courier choice candidates in BD market include Pathao, RedX, eCourier, Steadfast, Sundarban Courier etc. — **this document does not select one**; selection criteria for OQ-23: coverage (inside/outside Dhaka + remote areas), COD settlement cycle & fee, delivery charge real cost, failed-delivery/return handling, API/webhook support for tracking + status sync, parcel loss claims process.

## 2. Delivery zones (PROPOSED structure — values OPEN OQ-22)

Address captures Division → District → Upazila/Thana → street/address detail + phone (`05`). Charge computed server-side from zone:

| Zone (proposed) | Definition | Charge (BDT) | ETA (working days) |
|---|---|---|---|
| Zone A — Inside Dhaka | Dhaka city/thanas as courier defines | **OPEN OQ-20** (e.g. ৳60–80 common market range — *illustrative only, owner/courier quote decides*) | **OPEN** |
| Zone B — Outside Dhaka | All other districts | **OPEN OQ-20** (often higher) | **OPEN** |
| Remote/special areas | Courier-defined exclusions (e.g. some chars/hill tracts) | **OPEN** or undeliverable list | **OPEN** |

## 3. Charge rules (PROPOSED — all values OPEN until OQ-20 signed)

- Flat charge per order by zone (not per item) as default; weight-based only if courier bills that way **(OQ-20)**.
- Free delivery above a BDT threshold — **OPEN (OQ-21)**: threshold amount, zone applicability, whether threshold is pre/post discount.
- Delivery charge shown in cart/checkout price breakup and snapshotted on the order (`07`); never recomputed retroactively.
- Charge on failed delivery/return/cancellation: retention/refund per policy **OQ-20** (`11`).
- Same-day/express options: not in v1 unless courier+owner confirm (OQ-24).

## 4. Dispatch & SLA rules (OPEN OQ-24/25)

| Rule | Proposed default |
|---|---|
| Order cut-off for next-working-day dispatch | Configurable time (e.g. orders confirmed before 4 PM dispatch same working day) — **value OPEN** |
| Admin confirmation → dispatch target | Same or next working day (OPEN) |
| Courier pickup vs drop-off at hub | Per partner contract (OPEN OQ-23) |
| Failed delivery attempts | Per courier policy (commonly 2–3 attempts over days) then return-to-origin (OPEN OQ-25) — system must support re-attempt → dispatched transition (`07`) |
| Packaging | LEBAZ-branded/plain packaging, COD slip/invoice inside parcel — ops decision, invoice contents OQ-41 |

## 5. Tracking integration (PROPOSED, depends OQ-23)

Admin captures courier tracking/consignment ID at dispatch (`06`) → customer tracking link/page shows parcel status → (Phase 1.1 if API available) automated status sync via courier webhook/API into order states (`07`). Manual-only at launch is acceptable if partner API onboarding lags — record whichever is chosen in OQ-23.

## 6. Undeliverable / coverage gaps

If a district is unserved, checkout must block or warn with a support contact — never accept an order LEBAZ cannot dispatch. Coverage table is admin-maintainable data (zone config), not hard-coded areas list.

## 7. Baseline status (2026-12-18)

Courier partner **NOT SELECTED** (B-5/OQ-23); zone charges, coverage exclusions, dispatch cut-offs, and failed-delivery attempts remain **OPEN** (OQ-20/21/22/24/25). The precise `cod_collected` finance event is **OPEN** (DB-12: remittance-matched recommended, owner/ops to confirm with the selected courier's settlement cycle). No values in §2 above are approved.
