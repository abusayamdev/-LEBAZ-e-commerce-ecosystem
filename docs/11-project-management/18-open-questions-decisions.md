# 18 — Open Questions & Decision Log

> Status: DRAFT v0.1 · **OWNER APPROVAL REQUIRED.** Priority: **B = Blocking** (architecture/data/policy cannot finalise without it) · **N = Non-blocking** (safe proposed default, resolve during design/build). For each: options → proposed default → why it matters. Owner marks: ☐ Approved default ☐ Changed to: ___ ☐ Deferred to Phase ___.

## A. Business & scope (blocking)

| ID | Pri | Question | Options / Proposed default |
|---|---|---|---|
| OQ-01 | B | Brand positioning & vision wording (`01`)? | **Proposed:** statement in `01 §1`. Owner edits freely — positioning drives catalogue/pricing. |
| OQ-02 | B | Launch goals & numeric targets (orders, conversion, geography)? | **Proposed:** set 12-month targets per G-01…G-07 (`01`). Needed for capacity (`16`). |
| OQ-03 | B | Primary customers (gender/age/family) + nationwide from day 1? | **Proposed:** confirm personas P1–P3 (`02`) or replace. Geography interacts with OQ-22/23. |
| OQ-04 | B | Price tier: budget / mid / premium? | No default — owner states. Drives sourcing, imagery, margins, fees tolerance. |
| OQ-40 | B | Confirm v1 non-goals: no marketplace, POS, B2B, international, pre-orders? | **Proposed:** confirm exclusions (`01`, `03 §5`, `17`). Any inclusion = scope change. |
| OQ-42 | N | Legal entity selling (trade licence name), store name/address for policies/invoices? | Owner supplies — needed for policy pages, gateway KYC, app-store account. |
| OQ-41 | B | Legal/tax duties: privacy/terms content, VAT/invoice must-haves, data retention, accessibility obligation? | **Proposed:** owner + accountant/legal confirm list; system implements approved content only (`11`, `15`). |
| OQ-46 | N | Support channels & hours (phone/WhatsApp/email/Facebook), response SLAs shown to customers? | **Proposed:** phone + WhatsApp number in footer/app (`05`). Hours are ops data, not code. |

## B. Catalogue & inventory

| ID | Pri | Question | Proposed default |
|---|---|---|---|
| OQ-06 | B | Departments/categories/brands in range? Apparel only, or footwear/accessories? | **Proposed:** starter taxonomy in `03 §3` — owner replaces with real buying range. |
| OQ-07 | B | Size standards per category + opening catalogue/stock list (file format)? | **Proposed:** owner supplies spreadsheet (product, variant, size, colour, price, qty, photos) as seed (`03`). Size charts mandatory per apparel product. |
| OQ-12 | N | Warehouse reality: single location? Barcode scanning? Stocktake process? | **Proposed:** single warehouse, manual SKU entry, periodic stocktake (`09`). Scanning Phase 2. |
| OQ-13 | N | Low-stock threshold + show exact count/"only X left" to customers? | **Proposed:** threshold default 5/SKU (config); show "Only X left" at ≤3 (marketing vs honesty — owner picks). |
| OQ-14 | B | **Stock reservation timing** (placement vs confirmation vs payment)? | **Proposed:** prepaid→on payment success; COD→on admin confirmation (`09` I-02). Alternative timed holds rejected for v1 complexity. |
| OQ-15 | N | Max qty per variant per order? | **Proposed:** none in v1 unless owner sets cap. |
| OQ-45 | N | Purchasing/PO/supplier module in v1? | **Proposed:** no — manual stock-in by admin (`04`). |

## C. Customer account, checkout & channels

| ID | Pri | Question | Proposed default |
|---|---|---|---|
| OQ-08 | B | **Auth method**: phone OTP (SMS), email+password, social, or combo? | **Proposed:** phone OTP primary (BD-fit) + optional email for receipts; social per OQ-32. Provider OQ-27. |
| OQ-09 | B | Guest checkout allowed? Account required at which step? Cart merge rules? Guest tracking credential? | **Proposed:** guest checkout allowed; account prompted at checkout; tracking via phone+order# (+OTP if OQ-08); logged-in carts server-persisted & merged (`05`, `12`). |
| OQ-10 | N | Phone/WhatsApp/Facebook orders taken by staff outside web/app? | **Proposed:** if yes, admin "create order" with channel tag (`04`); else out of scope. |
| OQ-11 | B | Exact checkout fields (name, phone, division/district/upazila, address detail, notes?) + BD address dataset source? | **Proposed:** minimal set in `05`; reference dataset for admin areas (`14`). Every field justified. |
| OQ-05 | B | Languages: EN only / BN only / bilingual EN+BN? BDT display format (৳, grouping)? | **Proposed:** bilingual EN+BN v1 if budget allows — highest-cost fork; else EN v1 with i18n-ready code + BN Phase 1.1. **Owner must choose explicitly.** |
| OQ-32 | N | Social login (Google/Facebook)? Wishlist without account? | **Proposed:** Google in v1 if OQ-08 allows; Facebook only if owner wants (app-review overhead). Wishlist = account feature. |
| OQ-31 | N | Customer reviews/ratings in v1? Moderation? | **Proposed:** Phase 1.1 (trust vs moderation load). Photos in reviews OQ-30-linked. |
| OQ-30 | N | Photo/video requirements: product video? customer return-evidence photos? | **Proposed:** product stills v1; return-evidence photos yes in `11` flow (optional-first). |
| OQ-34 | N | Homepage/collection merchandising: manual curation by admin? "Bestseller" automatic? | **Proposed:** manual collections + auto bestseller sort (`12`). |
| OQ-33 | B | Promotions in v1: coupons? campaign %/flat discounts? free-shipping promos? app-exclusive? | **Partially resolved by AD-18:** V1 coupons only (one/order, no stacking; percent/flat/free-shipping; configured validity/limits; release on cancel/expiry). Campaign discounts excluded. Release on rejection and campaign/app-exclusive policy remain OPEN; no numeric limit defaults. |
| OQ-36 | N | Search expectations: typo tolerance (BN/EN)? Search analytics? | **Proposed:** v1 basic tokenised search + filters; dedicated search engine later (`17`). |
| OQ-35 | N | Analytics/marketing: GA4? Meta Pixel? UTM capture? Consent banner? | **Proposed:** GA4 + Meta Pixel with consent notice; decide pre-launch (`12`). |

## D. Orders, payments, delivery, returns (money rules — all blocking)

| ID | Pri | Question | Proposed default |
|---|---|---|---|
| OQ-17 | B | **Payment mix**: COD all orders? Prepaid-only above value? Partial advance? | **Core resolved AD-19:** COD + prepaid in V1, customer chooses one per order. Gateway/provider, payment initiation, fees and risk/advance rules remain OPEN. |
| OQ-18 | B | **Gateway/aggregator** (SSLCommerz/ShurjoPay/AamarPay/direct bKash/other)? Onboarding/KYC owner + timeline? | **Proposed:** one aggregator; owner selects by fees/settlement/refund support. **Start merchant onboarding immediately — long lead time.** Manual wallet-transfer systemisation: recommend NO (`08`). |
| OQ-19 | B | Fee/VAT treatment: prices VAT-inclusive? Who bears gateway/courier fees? | **Proposed:** customer-facing prices inclusive of any VAT (confirm); internal fee tracking per `08`. Accountant confirms (OQ-41). |
| OQ-20 | B | **Delivery charges** by zone (inside/outside Dhaka), weight bases, refundability on cancel/return? | **Config seam approved AD-21 only:** server-side address-resolved config; zone/mapping/charge values, weight basis, and cancellation/return refundability remain OPEN; missing config fails closed. |
| OQ-21 | N | Free-delivery threshold (BDT amount, pre/post discount, zones)? | **Proposed:** admin-configurable threshold, default OFF until margin check. |
| OQ-22 | B | Delivery coverage day 1: nationwide? Excluded districts list? | **Proposed:** courier-covered areas only; checkout blocks unserved (`10 §6`). |
| OQ-23 | B | **Courier partner** + integration mode (API vs manual tracking entry), COD settlement cycle/fees, loss claims, return pickup? | **Proposed:** pick by criteria in `10 §1`; manual-entry launch acceptable, API Phase 1.1 if onboarding lags. Manifest/booking format per partner. |
| OQ-24 | N | Dispatch cut-off time, same/next-day promise, express options? | **Proposed:** configurable cut-off, next-working-day dispatch target (`10 §4`); no express v1. |
| OQ-25 | N | Failed-delivery attempts/days before return-to-origin? Customer reschedule contact? | **Proposed:** courier policy adopted as-is; system supports re-attempt states (`07`). |
| OQ-26 | B | COD confirmation & fraud policy: call-confirm all? duplicate/velocity rules? blocklist criteria? Prepaid unpaid auto-cancel timer? Self-cancel window? | **Proposed:** call-confirm COD v1; auto-cancel unpaid prepaid after 24h; self-cancel until Processing; blocklist manual-by-admin with audit (`07`, `15`). Owner confirms numbers. |
| OQ-27 | B | Notification providers/channels: SMS (OTP+orders), push, email? Templates language? Spend caps? | **Proposed:** one BD SMS provider (OTP+order SMS), FCM push in app, transactional email optional; consent/opt-out honoured (`12`–`15`). Provider selection by price/reliability — owner approves spend. |
| OQ-28 | N | (=OQ-26 self-cancel) Customer cancel window & channel? | See OQ-26 proposed. |
| OQ-29 | B | **Full returns/refund policy R-01…R-10** (`11`): window, reasons, condition, exclusions, return-shipping payer, refund rail/timeline, delivery-charge treatment? | **Proposed defaults tabled in `11 §2`** (7-day window etc.). Owner must answer line-by-line; public policy text approved before publish (OQ-41). |

## E. Operations, admin & finance

| ID | Pri | Question | Proposed default |
|---|---|---|---|
| OQ-43 | N | One warehouse? Multiple? Store pickup? | **Proposed:** single warehouse, no pickup v1 (`04`). |
| OQ-44 | B | Admin staffing: how many admins, roles (Super/Ops/Packer), refund approval limit (BDT), who can edit prices/settings? | **Proposed:** Super Admin + Admin (+scoped packer if staffed); refund maker-checker limit configurable (`06`, `15`). |
| OQ-47 | N | Reconciliation cadence + accountant/reporting needs (VAT, exports to accounting software)? | **Proposed:** daily gateway/COD reconciliation lists + CSV export in v1 (`06`). |
| OQ-48 | N | Spreadsheet import/export for products/stock/orders in v1? | **Proposed:** export yes; bulk import Phase 1.1 (except opening-stock seed OQ-07). |

## F. Platforms & technology

| ID | Pri | Question | Proposed default |
|---|---|---|---|
| OQ-38 | B | Flutter targets: Android only or +iOS v1? Min Android version? Device matrix? | **Proposed:** Android v1 (API 24+), iOS Phase 1.1 unless budget confirms both (`13`). |
| OQ-39 | N | Store accounts (Play/App Store entity), Firebase project, signing-key custody, privacy-policy URL? | **Proposed:** LEBAZ entity accounts; keys held by owner + named dev; prerequisites scheduled early (`13`). |
| OQ-37 | N | PWA for website in v1? | **Proposed:** no (native app covers installable channel). |
| OQ-49 | N | API style REST (proposed) vs GraphQL? | **Proposed:** REST `/api/v1` + OpenAPI (`14`). |
| OQ-50 | N | Hosting + image storage/CDN + DB hosting (Atlas etc.) + region? | **Proposed:** managed services near BD (e.g. Singapore region), budget per OQ-54. Final in architecture phase. |
| OQ-51 | N | Cache/queue tech now or later (Redis)? | **Proposed:** later `17`; v1 caching via CDN/app cache only. |
| OQ-52 | N | Security review/pen-test before launch? Budget? | **Proposed:** pre-launch review of auth/payment/admin flows minimum (`15`). |
| OQ-53 | N | Expected volume (orders/day, Eid spike multiple) for capacity/load targets? | **Proposed:** owner states launch forecast; load-test before first campaign (`16`). |
| OQ-54 | N | Monthly infra/SMS budget envelope? | **Proposed:** owner sets; architecture fits within (`16 §9`). |
| OQ-55 | N | Backup retention/RPO-RTO expectations? | **Proposed:** daily backup, 14-day retention, restore-tested (`16 §4`). |

## G. Decision log

| Date | ID | Decision (owner's words) | Approved by | Impact / docs updated |
|---|---|---|---|---|
| — | OQ-xx | *(none yet — v0.1 draft)* | — | Discovery only; implementation gated on Section A–D blocking items |
