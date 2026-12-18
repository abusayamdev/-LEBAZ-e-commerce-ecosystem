# 01 — Business Vision & Business Goals

> Status: DRAFT v0.1 · Areas 1–2 of 18 · Confirmed facts only from brief; goals marked PROPOSED need owner confirmation (OQ-01, OQ-02).

## 1. Business Vision

**CONFIRMED (brief):** LEBAZ is a fashion e-commerce business for the **Bangladesh** market, **single-vendor** model, pricing in **BDT**, sold through a **mobile-first website**, an **admin dashboard**, **Flutter mobile apps**, and a shared **Node.js/Express/TypeScript + MongoDB (Mongoose)** backend.

**PROPOSED vision statement (for owner approval/edit — OQ-01):**
> "LEBAZ makes buying everyday and occasion fashion simple, trustworthy, and affordable for Bangladeshi customers on their phones — clear pricing in Taka, cash-on-delivery and local mobile payments, honest product photos/sizing, and reliable home delivery across Bangladesh."

Why this wording: it commits only to concerns the brief implies (mobile-first, Bangladesh, BDT, single vendor) without inventing a price tier, brand positioning, or catalogue scope that the owner has not stated. **Owner must confirm or replace the positioning in OQ-01** (e.g. budget / mid-premium / premium; menswear / womenswear / kids / all; own-label vs. sourced brands) — positioning changes catalogue, pricing, imagery, and marketing requirements downstream.

## 2. Business Goals

No KPI targets were provided (**OQ-02**). Proposed goal set below; targets are placeholders to be set by owner, not commitments.

| ID | Goal | Proposed measure (target = OPEN) | Phase |
|---|---|---|---|
| G-01 | Sell fashion products online to customers anywhere in Bangladesh (subject to delivery coverage, OQ-22) | Orders/month; revenue (BDT) | MVP |
| G-02 | Convert mobile browsers into buyers — mobile-first is a stated strategy, most orders expected from smartphones | Mobile conversion rate; checkout completion rate | MVP |
| G-03 | Operate single-vendor commerce without a marketplace/seller layer | 100% catalogue owned/controlled by LEBAZ | MVP (confirmed model) |
| G-04 | Take payment the way BD customers expect: cash on delivery + local digital payment (exact mix = OQ-17/18) | % orders COD vs prepaid; payment failure rate | MVP |
| G-05 | Fulfil, deliver, and handle returns reliably through own operations and/or a courier partner (OQ-23) | On-time delivery %; return rate; COD reconciliation accuracy | MVP |
| G-06 | Build repeat purchase via accounts, order history/tracking, offers, wishlist (scope = OQ-08/33) | Repeat-order %; wishlist→order % | MVP/Phase 2 |
| G-07 | Give staff one admin dashboard for catalogue, orders, stock, customers, content (confirmed application) | Orders processed/day without spreadsheets | MVP |

**Explicit non-goals for v1 (PROPOSED, confirm in OQ-40):** multi-vendor marketplace, seller onboarding/commission payout, physical POS, international shipping, B2B/wholesale portal. These are *not* in the brief; excluding them now protects MVP scope.

## 3. Success criteria (PROPOSED — owner to set numbers, OQ-02)

- A customer can browse, check size/price/stock, order, and pay (COD or online) from a phone in a few minutes, on a mid-range Android device over 4G.
- An admin can publish a product (with variants/photos), receive an order, confirm it, hand it to delivery, and reconcile payment — all in the dashboard, with an audit trail.
- Stock shown online never knowingly oversells (see `09-inventory-rules.md`).
- Go-live legal prerequisites identified before trading: trade licence, TIN/VAT handling, privacy/terms pages — **exact obligations are an open question for owner/accountant (OQ-41), not asserted here.**

## 4. Guiding principles (PROPOSED)

1. **Mobile-first website** is confirmed strategy, not styling preference: design, performance budgets, and checkout are optimised for small screens/low-end devices first (`12-website-requirements.md`).
2. **One backend, three clients** — website, dashboard, and Flutter app share one API and one business-rule engine; no rule lives only in a client.
3. **Money and stock are server-decided** — prices, discounts, delivery charge, and availability are computed/validated by the backend at order time.
4. **BDT everywhere** — storage, display (৳ / "Tk"), payment, refunds, and reports; no multi-currency in v1 (confirmed market/currency).
5. **Don't invent policy** — delivery charge, return window, refund method, and payment options stay `OPEN` until owner signs `18-open-questions-decisions.md`.
