# 02 — Target Customers & Bangladesh Market Context

> Status: DRAFT v0.1 · Area 3 of 18 · Segments PERSONAS are PROPOSED (OQ-03) — do not build segment-specific features until owner confirms who LEBAZ sells to.

## 1. Confirmed market facts (from brief)

- Market: **Bangladesh**. Currency: **BDT (Taka)**. Model: **single vendor**.
- Most customers will **browse and order using smartphones** → mobile-first.

## 2. Target customers — OPEN (OQ-03, OQ-04)

The brief does not state gender, age, size range, price tier, or geography focus. Each changes catalogue (`03`), sizing (`OQ-06`), imagery, language, and marketing. Owner must answer:

- Who is the primary buyer? (e.g. women 18–35 / men 18–35 / kids' parents / whole family — **OQ-03**)
- Price positioning? (budget / mid / premium — **OQ-04**)
- Language(s)? English only, Bangla only, or bilingual EN/BN? (**OQ-05** — BD e-commerce commonly needs BN support; Flutter + Next.js i18n cost is significant if deferred)
- Urban only (Dhaka/Chattogram) first, or nationwide day one? (**OQ-03** — interacts with delivery partner coverage, OQ-23)

### Proposed initial personas (illustrative, pending OQ-03)

| Persona | Description | Implication if confirmed |
|---|---|---|
| P1 — Mobile-first shopper | Buys primarily from phone, discovers via Facebook/Instagram/YouTube, expects COD + bKash/Nagad familiarity, compares size charts and reviews | Fast mobile pages, share buttons, Bangla size help, COD prominent at checkout |
| P2 — Repeat/gift buyer | Orders for self/family, needs exchange on size issues (very common in fashion) | Easy size-exchange flow, order tracking, reorder |
| P3 — Value-conscious buyer | Price-sensitive, waits for campaigns (Eid, 11.11, payday sales) | Promo/coupon engine, clear strike-through pricing, free-delivery thresholds |

## 3. Bangladesh market considerations (context for design — verify each with owner/partners)

| Factor | Why it matters | LEBAZ treatment |
|---|---|---|
| Cash on Delivery (COD) dominance | Many BD buyers prefer paying courier/cash at door; prepaid uptake varies by trust/category | Offer COD in v1 as **PROPOSED DEFAULT (OQ-17)**; design order/payment states for COD + prepaid from day one |
| Local wallets/cards via aggregators | bKash, Nagad, Rocket, cards, bank transfer are typically reached through a licensed aggregator (e.g. SSLCommerz, ShurjoPay, AamarPay, bKash checkout) | Gateway choice is **OPEN (OQ-18)** — no gateway named in brief; do not hard-code |
| Courier ecosystem | Nationwide delivery usually via third-party couriers (e.g. Pathao, RedX, eCourier, Steadfast, Sundarban) with COD collection + return handling | Partner + API/parcel-manual process is **OPEN (OQ-23)** |
| Address geography | Division → District → Upazila/Thana → detailed address; "inside Dhaka" vs outside is a common delivery-charge split | Address model must capture this structure; zone rules in `10-shipping-rules.md` are PROPOSED |
| Phone-first identity | `+880 1XXXXXXXXX` mobile numbers; OTP/login via SMS is common; WhatsApp/Facebook are major support/discovery channels | Auth + notification channel **OPEN (OQ-08/27)**; design for phone-number identity |
| Seasonal peaks | Eid-ul-Fitr/Adha, Pohela Boishakh, wedding season, 11.11/12.12 campaigns drive fashion demand spikes | Campaign/promo support (OQ-33), capacity planning (`16`), stock/dispatched cut-offs (OQ-24) |
| Connectivity & devices | Mid/low-end Android, variable 4G, image-heavy fashion content | Strict image/performance budgets (`12`, `13`, `16`); compressed/WebP imagery |
| Trust signals | Facebook page/social proof, reviews, easy returns, cash-on-delivery reduce perceived risk in BD online fashion | Reviews/social login/support contact are **OPEN (OQ-31/32)** |

## 4. Customer segments & entitlement implications

No loyalty/membership/wholesale tiers are in the brief. **PROPOSED:** v1 has one customer tier (registered customers + guest checkout decision **OQ-09**). Loyalty points, wallets/store credit, and B2B pricing are Phase 2+ (`17`) unless owner promotes them.

## 5. Accessibility & inclusion

- Bangla/English decision (OQ-05) drives font, layout-testing, and support-language requirements.
- Mobile-first includes touch targets, readable type on small screens, and colour contrast — detailed as requirements in `12-website-requirements.md`; legal accessibility obligations are **OPEN (OQ-41)**.
