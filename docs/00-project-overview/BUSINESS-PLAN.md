# LEBAZ — Business Plan (Summary)

| Field | Value |
|---|---|
| Document | BUSINESS-PLAN.md |
| Version | 0.1 |
| Date | 2026-12-18 |
| Status | Summary derived from discovery `01`–`04`. **No financial forecast was provided in the brief; all numbers/timelines below are PROPOSED and must be replaced by owner figures (OQ-02, OQ-53, OQ-54).** |

## 1. Business summary

| Aspect | Content | Status |
|---|---|---|
| Business | Fashion e-commerce | **APPROVED** |
| Market / currency | Bangladesh / BDT | **APPROVED** |
| Model | Single vendor (LEBAZ owns stock/pricing; no sellers) | **APPROVED** |
| Channels | Mobile-first website, admin dashboard, Flutter app, shared API | **APPROVED** stacks |
| Customers | Primary segment (gender/age/price tier) | **OPEN OQ-03/OQ-04** |
| Catalogue | Departments/categories/size systems | **OPEN OQ-06/OQ-07** |
| Payment | COD + local digital payment expected; gateway/fees unselected | **OPEN OQ-17/OQ-18/OQ-19** |
| Delivery | Third-party courier proposed; partner/charges/zones unselected | **OPEN OQ-20/OQ-22/OQ-23** |
| Returns | Policy (window, payer, refund rail) undecided | **OPEN OQ-29** |

## 2. Goals & measures (PROPOSED — set targets under OQ-02)

| ID | Goal | Measure | Phase |
|---|---|---|---|
| G-01 | Sell fashion online across the courier-covered area of Bangladesh | Orders/month, revenue (BDT) | MVP |
| G-02 | Convert mobile browsers to buyers | Mobile conversion, checkout completion | MVP |
| G-03 | Operate single-vendor commerce with no marketplace layer | 100% catalogue LEBAZ-controlled | MVP (model APPROVED) |
| G-04 | Accept payments customers expect (COD + digital) | COD vs prepaid mix, payment failure rate | MVP |
| G-05 | Deliver and reconcile reliably | On-time %, return rate, COD reconciliation accuracy | MVP |
| G-06 | Repeat purchase (account, history, wishlist, offers) | Repeat-order %, wishlist→order % | MVP / Phase 2 |
| G-07 | Run operations from one dashboard (no spreadsheet order book) | Orders processed/day in-dashboard | MVP |

## 3. Revenue & cost structure (structural — amounts OPEN)

```mermaid
flowchart TB
    R["Revenue: product sales (BDT)<br/>+ delivery charges collected"]
    R --> M["Minus: cost of goods / sourcing<br/>OPEN: suppliers OQ-45"]
    M --> F["Minus: gateway fees OQ-18/19<br/>courier + COD fees OQ-20/23<br/>SMS/push/email OQ-27<br/>hosting/CDN/storage OQ-50/54"]
    F --> N["Minus: returns/refunds losses OQ-29<br/>campaign discounts OQ-33"]
    N --> P["Margin (target OPEN OQ-02)"]
```

Unit economics (average order value, gross margin %, delivery subsidy, gateway %, courier COD fee, return rate) were **not provided**. The business plan cannot be finalised — and free-delivery thresholds (OQ-21) cannot be set — until the owner supplies them. Recording any figure here would be inventing a business policy, which this set must not do.

## 4. Operating model (PROPOSED — discovery `04`)

Source/stock-in → publish catalogue → receive orders → confirm/screen → pick/pack → courier handover → delivery + COD collection → reconciliation → returns/exchanges → support → reporting. Staffing, warehouse count, and support channels are OPEN (OQ-43/OQ-44/OQ-46).

## 5. Market context (from discovery `02`)

BD-specific factors shaping the plan: COD dominance, local wallets via an aggregator, nationwide courier ecosystem, mobile-number-first identity, Eid/seasonal campaign peaks, low/mid-end Android dominance. Each is context for decisions OQ-17/18/23/27/38 — none is a LEBAZ decision yet.

## 6. Risks (PROPOSED register)

| Risk | Impact | Mitigation owned by |
|---|---|---|
| Gateway/courier onboarding lead time delays launch | High | Start OQ-18/OQ-23 selection immediately (owner) |
| Fake/duplicate COD orders | Medium–High | Confirmation + fraud policy OQ-26 |
| Size-related returns erode margin | Medium | Size charts, exchange policy OQ-29, return-shipping payer decision |
| Eid peak capacity (orders, courier, SMS) | Medium | Load/capacity plan OQ-53, runbook in `17` |
| SMS/gateway fee surprises | Medium | Budget envelope OQ-54, spend alerts |
| Legal/VAT/invoice non-compliance | High | OQ-41 with accountant/legal before launch |

## 7. Milestones

See [`ROADMAP.md`](../11-project-management/ROADMAP.md). No dates are committed in discovery; any date in this set is PROPOSED until the owner sets a launch window (OQ-02).

## 8. Source traceability

Discovery: `01`, `02`, `04`, `16` (cost NFR). Open: OQ-02, OQ-04, OQ-17–OQ-23, OQ-29, OQ-41, OQ-53, OQ-54.
