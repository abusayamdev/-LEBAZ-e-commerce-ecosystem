# LEBAZ — Consolidated Owner Decision Pack

| Field | Value |
|---|---|
| Document | OWNER-DECISION-PACK.md |
| Version | 0.1 (2026-12-18) |
| Purpose | **One place** for every remaining owner decision — replaces hunting through scattered Q/B/OQ lists. This pack approves nothing |
| Sources consolidated | `DECISIONS.md` · `REVISED-APPROVAL-CHECKLIST.md` · `DECISION-APPROVAL-REPORT.md` · `CURRENT-STATUS.md` · `PROJECT-REQUIREMENTS-BASELINE.md` · `TECHNOLOGY-STACK.md` · `DATABASE-REVIEW-REPORT.md` · `DATABASE-AUDIT-TRACKING.md` · business-logic/architecture docs |
| **Status rule** | **A1/AD-09 applies:** every item below is OPEN or PROPOSED until the owner explicitly approves it per item (A2/AD-10). Technical recommendations are never approval |

**How to use:** For each OD item, mark **Approved / Changed / Deferred** in the sign-off block (§9). Cross-references (Q/B/OQ/PD/DB) prevent duplication — each unique question appears **once** as an OD item.

**Consolidated count: 22 open decisions (OD-01…OD-22)** + 5 already-approved decisions preserved below.

## 0. Already approved — preserved unchanged (do not re-decide)

| ID | Decision | Status |
|---|---|---|
| A1 / AD-09 | Explicit approval process (no approval without explicit owner sign-off) | ✅ APPROVED 2026-12-18 |
| A2 / AD-10 | Individual approval only; no blanket approval | ✅ APPROVED 2026-12-18 |
| B1 / AD-11 | Atomic inventory reservation at checkout (COD + prepaid), anti-overselling — model only | ✅ APPROVED 2026-12-18 |
| B4 / AD-12 | Prepaid: verified success → commit; failed/expired → release — prepaid rules only | ✅ APPROVED 2026-12-18 |
| B6 / AD-13 | Valid allocation mandatory before confirmation; post-expiry payment → `paid_but_unallocated` → admin contact → new atomic reservation before confirming; never bypass/oversell | ✅ APPROVED 2026-12-18 |

Parent P-2/C-02 as a whole remains PROPOSED/OPEN. Authoritative record: `DECISIONS.md` §1/§5.

## 1. Decision matrix (summary)

Type tags: **T** Technical · **B** Business · **F** Financial · **L** Legal · **O** Operational. Groups: **A** before DB freeze · **B** before backend integration · **C** deferrable/configurable · **D** before production launch (§5 defines groups).

| OD | Decision | Status | Type | Group | Owner preference today |
|---|---|---|---|---|---|
| OD-01 | Prepaid reservation TTL (value + timer semantics) | OPEN | B+T | **A** (semantics) / C (value) | 15 min technically recommended — **not approved**; gateway compat to check |
| OD-02 | COD confirmation SLA + timer semantics | OPEN | B+O | **A** (semantics) / C (value) | 24h preferred; semantics unconfirmed |
| OD-03 | Delayed-callback final resolution policy | OPEN | B+O+F | **A** | Admin-led contact/product resolution preferred; final rules open |
| OD-04 | Payment gateway selection + fees/VAT + refund capability | OPEN | B+F+T | **B** | None selected |
| OD-05 | Courier, delivery charges/coverage, COD-collected definition | OPEN | B+O+F | **B** | None selected |
| OD-06 | Discount rounding + free-shipping representation | APPROVED (AD-17) | B+F+T | **A** | Owner-approved rule in §5 |
| OD-07 | Authentication, OTP & session strategy | OPEN | T+B | **A** | None (PD-09 proposes phone-OTP primary) |
| OD-08 | Guest checkout + tracking credential | OPEN | B+T | **A** | None (PD-09 proposes guest allowed) |
| OD-09 | Checkout fields + BD address dataset governance | OPEN | B+O | **A** (fields) / B (dataset) | None |
| OD-10 | Catalogue taxonomy, size scales, colour vocabulary, opening stock | OPEN | B+O | **A** | None supplied yet |
| OD-11 | Coupon policy (limits, stacking, redemption release) | APPROVED (AD-18 core; rejection release OPEN) | B+F | **A** (core) / C (values) | Core approved; rejection release remains OPEN |
| OD-12 | Return & refund policy | OPEN | B+L+O | **D** (rail input to A) | None |
| OD-13 | Reviews activation in V1 | OPEN | B+O | **C** | None (PD-13 proposes defer) |
| OD-14 | Admin roles × permission matrix + refund limits/reviewers | OPEN | B+O+T | **A** (catalogue) / B (matrix values) | None |
| OD-15 | Hybrid-review risk thresholds | OPEN | B+O | **C** | Hybrid model preferred (P-3, unapproved); thresholds none |
| OD-16 | Hosting tier/region/budget (Atlas/managed Mongo) | OPEN | F+T | **B** | Managed replica-set Mongo preferred (P-6, unapproved) |
| OD-17 | Retention/anonymization + legal/invoice/VAT/privacy | OPEN | L+F | **D** (marker hook: A) | None |
| OD-18 | Language defaults, currency digits, translation ops | OPEN | B+O | **A** (field model) / C (defaults) | BN primary + EN secondary (P-5, unapproved) |
| OD-19 | Media hosting verification & selection (ImgBB) | OPEN | T+O+F | **B** | ImgBB directed ("image gulo host hbe") — **unverified, not selected** |
| OD-20 | Soft-delete identifier reuse policy | OPEN | B+T | **A** | None |
| OD-21 | Schema revision package DB-01…DB-05 (claim surface, lineId, charge guard, audit redaction, money hooks) | OPEN | T | **A** | Fixes specified in audit; approval pending |
| OD-22 | Order-number format & generation mechanism | OPEN | T+B | **C** | None |

**Dedupe map (old IDs → OD):** Q1→OD-06 · Q2→OD-03 · Q3→OD-01+OD-02 · Q4→OD-15 (+OD-14 reviewers) · Q5→OD-04 · Q6→OD-05 · Q7→OD-10 · Q8→OD-17 · Q9→OD-13 · Q10→OD-11 · Q11→OD-20 ‖ B-1→OD-01/02 · B-2→OD-03 · B-3→OD-15 · B-4→OD-04 · B-5→OD-05 · B-6→OD-10 · B-7→OD-07/08/09 · B-8→OD-11 (+OD-06) · B-9→OD-12 · B-10→OD-17 · B-11→OD-18 · B-12→OD-16 · B-13→OD-14.

---

## 2. Detailed decisions

### OD-01 — Prepaid reservation TTL
- **সহজ বাংলায়:** গ্রাহক checkout-এ পণ্য reserve করার পর online টাকা দিতে কত মিনিট সময় পাবেন? সময় শেষ হলে reservation ছেড়ে দেওয়া হবে।
- **Status:** OPEN. **Preference:** 15 min technical recommendation only — not approved. **Why:** TTL all-or-none expiry, gateway session window, abandoned-hold cost (Eid) — সব নির্ভর করে এর ওপর। **Recommended [TECH]:** সিদ্ধান্ত দুই ভাগে — (ক) semantics এখন ঠিক করুন: একটি মাত্র expiry timer (TTL শেষ = order expire), (খ) মান পরে gateway timeout জেনে config-এ বসান। **Alternatives:** দীর্ঘ TTL (সহজ payment, stock আটকায়) / ছোট TTL (দ্রুত release, ধীর গ্রাহক হারায়)। **Dependencies:** OD-04 (gateway session expiry), OD-21 (claim surface). **Decide now (Group A):** semantics (single timer?) + who/when re-check gateway compat. **Deferrable (C):** exact minutes value. **Refs:** B2, Q3-part, OQ-14/OQ-26, DB-01, B-1(part).

### OD-02 — COD confirmation SLA + timer semantics
- **সহজ বাংলায়:** COD order দিলে আমাদের লোক কতক্ষণের মধ্যে ফোন করে confirm করবে? না পেলে reservation কবে ছাড়বে?
- **Status:** OPEN. **Preference:** 24 hours preferred — semantics unconfirmed. **Why:** COD reservation checkout থেকেই শুরু (B1), তাই confirmation window-ই আসল hold সময়; ভুয়া order stock আটকায়। **Recommended [TECH]:** semantics আগে ঠিক করুন (elapsed hours vs business hours vs attempts), মান config-এ। **Alternatives:** elapsed 24h (সরল, রাতেও timer চলে) / business-hours (বাস্তবসম্মত, জটিল) / attempts-based (retry count, ঘণ্টা নয়)। **Dependencies:** OD-01 (timer alignment), OD-15 (fraud flags), staffing (OD-14). **Decide now (A):** semantics model. **Deferrable (C):** exact hours/attempts মান। **Refs:** B3, Q3-part, OQ-26, DB-01, B-1(part)।

### OD-03 — Delayed payment callback final resolution (B5)
- **সহজ বাংলায়:** Reservation শেষ হওয়ার পর টাকা পৌঁছালে (B6 নিয়মে `paid_but_unallocated`) শেষ পর্যন্ত কী হবে — টাকা ফেরত, নাকি গ্রাহকের সাথে কথা বলে বিকল্প?
- **Status:** OPEN. B6 rule approved; **final policy open**. **Preference:** admin-led communication/product resolution (auto-refund-এর বদলে)। **Why:** refund timing, consent, delivery, settlement — সব এই নীতির ওপর। **Recommended [TECH]:** approval path হিসেবে B6 flow-ই রাখুন (admin contact → গ্রাহক রাজি হলে new reservation → confirm); B5-এ শুধু বাকি নিয়ম ঠিক করুন: যোগাযোগ না হলে কতদিনে refund, refund মাধ্যম/সময়, বিকল্প পণ্যের দাম/ডেলিভারি চার্জের হিসাব। **Alternatives:** A) auto-refund (দ্রুত, gateway refund API লাগে) · B) ops-hold-first (সম্পর্ক ধরে রাখে, SLA লাগে) · C) hybrid time-boxed hold → auto-refund। **Dependencies:** OD-04 (refund capability), OD-12 (refund rails), OD-14 (who handles). **Decide now (A):** resolution path + fallback timeline নীতি। **Deferrable (C):** exact ঘণ্টা/script বিবরণ (ops manual-এ)। **Refs:** B5, Q2, OQ-14/18/29, DB-01/DB-03/DB-11, B-2.

### OD-04 — Payment gateway selection + financial terms
- **সহজ বাংলায়:** কোন কোম্পানির মাধ্যমে online টাকা নেওয়া হবে, তার fee কত, refund কীভাবে হবে — এগুলো বাছাই করা।
- **Status:** OPEN — **NOT SELECTED**. **Why:** payment schema/workflow, settlement, refund — সব এখান থেকে আসে; onboarding lead time সবচেয়ে লম্বা। **Recommended [TECH]:** criteria দিয়ে একটি aggregator বাছুন (hosted checkout, signed webhook + idempotency, refund API, settlement report/file, sandbox) — কোনো provider-এর নাম সুপারিশ হিসেবে দিচ্ছি না — যাচাই ছাড়া কোনোটিকে suitable বলা যাবে না। **Alternatives:** aggregator vs direct bKash (+আলাদা) vs manual wallet (recommend against systemising)। **Advantages/disadvantages:** aggregator = সব wallet এক integration, fee বেশি; direct = কম fee সম্ভব, integration বেশি। **Dependencies:** OD-03 (refund), OD-06 (amount), legal entity/KYC documents। **Decide now (B):** provider বাছাই শুরু + fee/VAT treatment (OD-17)। **Deferrable:** contract detail (launch-এর আগে)। **Refs:** Q5, OQ-17/18/19/29, PD-07/PD-11, DB-03/10/11/17/22, B-4.

### OD-05 — Courier, delivery charges/coverage, COD-collected definition
- **সহজ বাংলায়:** কোন কুরিয়ার দিয়ে পণ্য পাঠানো হবে, ঢাকার ভেতরে/বাইরে চার্জ কত, COD-এর টাকা কখন "পেয়েছি" হিসাব হবে।
- **Status:** OPEN — **NOT SELECTED**। **Why:** checkout total, cash reconciliation, coverage — সব নির্ভর। **Recommended [TECH]:** charges config data হিসেবে; `cod_collected` = remittance received & matched (finance event) প্রস্তাব — logistics delivery আলাদা shipment status। **Alternatives:** manual tracking launch vs API-first; collected = delivery-confirmation (সরল, reconciliation ঝুঁকি — DB-12)। **Dependencies:** OD-04 (settlement), OD-12 (failed delivery), OD-09 (address zones)। **Decide now (B):** partner + zones/charges/coverage + collected সংজ্ঞা। **Deferrable (C):** ETA text, express options। **Refs:** Q6, OQ-20/21/22/23/25, PD-08/PD-10, DB-12/DB-17, B-5.

### OD-06 — Discount rounding + free-shipping representation
- **Owner decision (AD-17, APPROVED 2026-12-18):** percent coupon discount is computed once on subtotal, rounded half-up to nearest poisha, then capped by `maxDiscountPoisha`; free shipping uses separate `shippingDiscountPoisha` while gross delivery remains visible. No campaign discount rule or delivery-charge amount is approved.
- **সহজ বাংলায়:** ১০% ছাড়ে ভগ্নাংশ poisha হলে কত টাকা ছাড় দেখাবে; free delivery-র টাকা breakup-এ কীভাবে দেখাবে।
- **Status:** **APPROVED (AD-17, 2026-12-18).** Percent discount is once on subtotal, half-up nearest poisha, then capped; free shipping uses `shippingDiscountPoisha` while gross delivery remains visible. No campaign discount or charge amount approved.

### OD-07 — Authentication, OTP & session strategy
- **সহজ বাংলায়:** গ্রাহক কীভাবে account খুলবে/ঢুকবে — phone OTP, password, নাকি Google/Facebook? Session কীভাবে থাকবে?
- **Status:** OPEN. PD-09 (phone-OTP primary) শুধু প্রস্তাব। **Why:** users/sessions schema, OTP খরচ ও নিরাপত্তা, web+Flutter দুটোতেই session mechanism মিলতে হবে। **Recommended [TECH]:** phone-OTP primary + refresh-session (hash-only) ধরে design এগিয়ে রাখুন; চূড়ান্ত mechanism compatibility review-এর পর (web cookie vs bearer — SECURITY §8)। **Alternatives:** email+password / social-only / combo — pros/cons: OTP = BD-তে সহজ কিন্তু SMS খরচ ও abuse risk; password = খরচ নেই কিন্তু ভুলে যাওয়া/recovery ঝামেলা। **Dependencies:** OD-08 (guest), SMS provider (OQ-27), OD-14 (admin auth/MFA)। **Decide now (A):** primary mechanism + session model। **Deferrable (C):** social login যোগ করা। **Refs:** OQ-08/27/32, PD-09, DB-20/DB-29, B-7(part)।

### OD-08 — Guest checkout & tracking credential
- **সহজ বাংলায়:** Account না খুলেই কি order করা যাবে? Guest হলে order tracking কী দিয়ে হবে?
- **Status:** OPEN. PD-09 guest-allowed প্রস্তাব মাত্র। **Why:** orders-এ userId required হবে কিনা, tracking security — schema-তে সরাসরি প্রভাব। **Recommended [TECH]:** guest checkout অনুমোদন + tracking-এ high-entropy guest token (hash) বা OTP-verified phone — phone+orderNumber একা যথেষ্ট নয় (DB-13)। **Alternatives:** account-required (সরল, conversion কমে) / guest+phone-only tracking (ঝুঁকি)। **Dependencies:** OD-07 (OTP), OD-09 (checkout fields)। **Decide now (A):** guest policy + tracking credential। **Deferrable:** guest cart merge-এর সূক্ষ্ম নিয়ম (C)। **Refs:** OQ-09/OQ-11, PD-09, DB-13, B-7(part)।

### OD-09 — Checkout fields & BD address dataset
- **সহজ বাংলায়:** Checkout-এ কোন কোন তথ্য লাগবে (নাম, phone, ঠিকানা)? Division/district/upazila-র তালিকা কোথা থেকে আসবে?
- **Status:** OPEN. **Why:** প্রতিটি বাড়তি field conversion কমায়; dataset-এর উৎস না থাকলে address validation/zone charge অসম্পূর্ণ। **Recommended [TECH]:** minimal field set (নাম, phone, area chain, detail, delivery note ঐচ্ছিক) + maintained area dataset with zone mapping (DB-19 governance)। **Alternatives:** বেশি তথ্য (fraud screen সহজ, friction বেশি) / কম তথ্য (delivery ভুলের ঝুঁকি)। **Dependencies:** OD-05 (zones), legal (OQ-41 PII)। **Decide now (A):** field তালিকা। **Deferrable (B):** dataset-এর exact উৎস/আপডেট process (schema freeze-এর আগেই উৎস নিশ্চিত করা ভালো)। **Refs:** OQ-11, DB-19, B-7(part)。

### OD-10 — Catalogue taxonomy, size/colour standards, opening stock
- **সহজ বাংলায়:** কোন কোন category/brand-এর পণ্য বিক্রি হবে, size কীভাবে মাপা হবে, opening stock-এর তালিকা।
- **Status:** OPEN — owner input এখনো আসেনি। **Why:** variant normalization (DB-06), SKU format, seed data — সব এখান থেকে। **Recommended [TECH]:** category অনুযায়ী size-scale config + colour master list + normalized keys (OD-21-এ schema fix)। **Alternatives:** global scale (অনমনীয়) / free text (DB-06 সমস্যা থেকে যায়)। **Dependencies:** OD-18 (BN/EN labels), OD-19 (images)। **Decide now (A):** taxonomy + scales + colour vocab + seed list দেওয়ার সময়সূচি। **Deferrable:** পরবর্তী season-এর catalogue সম্প্রসারণ। **Refs:** Q7, OQ-06/07/12, PD-03, DB-06/DB-18, B-6。

### OD-11 — Coupon policy
- **Owner decision (AD-18, APPROVED 2026-12-18; core only):** V1 coupons included; one coupon/order, no stacking; percent/flat/free-shipping; validity and usage limits are per-coupon data without invented numeric defaults; redemption releases exactly once on cancel/expire. Campaign discounts excluded. **OPEN:** release-on-rejection semantics.
- **সহজ বাংলায়:** Coupon/voucher থাকবে কিনা, কয়টা ব্যবহার করা যাবে, cancel হলে ফেরত পাওয়া যাবে কিনা।
- **Status:** **APPROVED (AD-18, 2026-12-18; core only).** V1 coupons: one/order, no stacking; percent/flat/free-shipping; validity and usage limits are configured per coupon; release exactly once on cancellation/expiry. Campaign discounts excluded. **OPEN:** rejection-release semantics.

### OD-12 — Return & refund policy
- **সহজ বাংলায়:** পণ্য ফেরত দেওয়া যাবে কত দিনের মধ্যে, কে delivery খরচ দেবে, টাকা কীভাবে ফেরত যাবে।
- **Status:** OPEN (policy); data support designed (DB-16 spec pending)। **Why:** fashion-এ size exchange conversion-এর বড় অংশ; refund rail OD-03/OD-04-এর সাথে যুক্ত। **Recommended [TECH]:** policy-র **structure** এখন ঠিক করুন (window, eligible reasons, condition, exclusions, return shipping payer, inspection outcomes, refund rail/timeline, delivery-charge treatment — R-01…R-10), মান legal review-এর পর প্রকাশ করুন। **Alternatives:** শুধু defect/wrong-item (খরচ কম, conversion কম) / size exchange সহ (BD fashion-এ প্রত্যাশিত, logistics বেশি)। **Dependencies:** OD-04 (refund rail), OD-05 (return pickup), OD-17 (legal wording)। **Decide now (D শুরুর কাজ A-input):** structure + rail capability requirement। **Deferrable (D):** প্রকাশিত দিন-সংখ্যা/টাইমলাইন launch-এর আগে। **Refs:** OQ-29/30, DB-16, B-9।

### OD-13 — Reviews activation in V1
- **সহজ বাংলায়:** V1-তে customer review চালু হবে কিনা।
- **Status:** OPEN. **Recommended [TECH]:** moderation staff ছাড়া **defer (Phase 1.1)** — collection design প্রস্তুত আছে, activation পরে। **Alternatives:** V1 pending-moderation-only (staff লাগে) / unmoderated (সুপারিশ নয়)। **Dependencies:** OD-14 (moderators), media policy OD-19 (photo reviews)। **Decide now (C):** defer vs activate — architecture বদলায় না, তাই deferred রাখা নিরাপদ। **Deferrable:** পুরো feature। **Refs:** Q9, OQ-31/30, PD-13।

### OD-14 — Admin roles, permission matrix, refund limits
- **সহজ বাংলায়:** কে কোন কাজ করতে পারবে (owner/admin/packer), বড় refund কে অনুমোদন করবে, কারা review করবে।
- **Status:** OPEN. **Why:** RBAC catalogue/matrix ছাড়া authorization test করা যায় না (DB-26); refund maker-checker-এর সীমা এখান থেকে। **Recommended [TECH]:** permission catalogue (code-owned list) + seed matrix: customer (কোনো admin code নেই), packer (orders read/update-status সীমিত), admin (orders/products/inventory/returns), super_admin (সব + settings/staff/refund approve)। **Alternatives:** ২টি role সরল / সূক্ষ্ম ৪-৫টি role। **Dependencies:** OD-15 (reviewers), OD-03 (refund approvers)। **Decide now (A):** catalogue + matrix structure। **Deferrable (B/C):** প্রকৃত staff assignment ও limit-এর টাকার মান। **Refs:** OQ-44, PD-15, DB-26, B-13।

### OD-15 — Hybrid-review risk thresholds
- **সহজ বাংলায়:** কোন order গুলো মানুষকে দেখতে হবে (দাম কত হলে, এক phone থেকে কতগুলো হলে)।
- **Status:** OPEN. Hybrid model = owner-preferred PROPOSED (P-3); thresholds = config। **Why:** সীমা ছাড়া review queue হয় bottleneck নয়তো অকার্যকর। **Recommended [TECH]:** configurable rules (value threshold + velocity + duplicate pattern), শুরুতে conservative, data দিয়ে tune; review-এর সময় allocation TTL interaction OD-01-এ ঠিক হবে। **Alternatives:** value-only / velocity-only / none (সব auto)। **Dependencies:** OD-14 (reviewers), OD-01 (TTL during review)। **Decide now (C-তে deferrable):** rules চালু থাকবে কিনা তার নীতি; **মান (৳/সংখ্যা) পরে config-এ**। **Refs:** Q4, OQ-26, B-3।

### OD-16 — Hosting tier/region/budget
- **সহজ বাংলায়:** Database/server কোথায় থাকবে (Atlas কোন tier, কোন region), মাসিক খরচ কত।
- **Status:** OPEN. Constraint প্রস্তাব: replica-set transaction সমর্থন আবশ্যক (P-6 unapproved)। **Why:** ছাড়া checkout transaction design চলবে না; বেশি tier = অপচয়, কম tier = Eid bottleneck। **Recommended [TECH]:** replica-set-কে hard requirement ধরে budget review-এর পর starting tier + region (BD থেকে latency) অনুমোদন, scale-up trigger লিখিত। **Alternatives:** Atlas managed / অন্য managed / self-hosted replica set (ops burden বেশি)। **Dependencies:** OD-21 (transactions), volume forecast (OQ-53)। **Decide now (B):** requirement + budget ceiling। **Deferrable (C):** exact tier scaling (traffic দেখে)। **Refs:** OQ-50/53/54/55, PD-14, DB-09, B-12।

### OD-17 — Retention, anonymization, legal/invoice/VAT
- **সহজ বাংলায়:** গ্রাহকের তথ্য কতদিন রাখা হবে, invoice/VAT/privacy-র আইনি বাধ্যবাধকতা কী।
- **Status:** OPEN — legal gate। **Why:** immutable financial history-র সাথে privacy erasure-এর ভারসাম্য freeze-এর আগেই ঠিক করতে হয় (DB-14); marker field এখন যোগ করলে পরে migration লাগে না। **Recommended [TECH]:** legal/accountant-এর সাথে schedule ঠিক করুন; schema-তে শুধু প্রক্রিয়া-সহায়ক marker (`piiAnonymizedAt` ইত্যাদি) রাখার সিদ্ধান্ত freeze-এ নিন। **Alternatives:** সব indefinite (ঝুঁকি) / সব purge (history ভাঙে) / scheduled anonymization (সুপারিশকৃত কাঠামো)। **Dependencies:** OD-12 (refund records), backups (OD-16)। **Decide now (A-input):** marker রাখা হবে কিনা + legal review শুরু। **Deferrable (D):** প্রকৃত মেয়াদ launch-এর আগে legal-এর সাথে চূড়ান্ত। **Refs:** Q8, OQ-41/55, DB-04/DB-14/DB-30, B-10।

### OD-18 — Language defaults, currency digits, translation ops
- **সহজ বাংলায়:** বাংলা প্রধান হলেও default ভাষা কোনটি হবে, টাকার অঙ্ক বাংলা সংখ্যায় নাকি English-এ, অনুবাদ কে করবে।
- **Status:** OPEN (BN-primary/EN-secondary = owner-preferred PROPOSED P-5)। **Why:** field model (BN required vs EN) schema-তে যায়; default/digits content ও UI-কে প্রভাবিত করে। **Recommended [TECH]:** BN = source/required, EN = translation with BN fallback (field model freeze-এ); default locale + digit format + translation process owner ঠিক করুন। **Alternatives:** EN-only (P-5-এর বিপরীত), BN-only (SEO/admin অসুবিধা)। **Dependencies:** OD-10 (catalogue volume), staffing। **Decide now (A):** field model (BN required)। **Deferrable (C/D):** default locale, digits, translation workflow-এর বিবরণ। **Refs:** OQ-05, B-11, E4–E6 checklist।

### OD-19 — Media hosting (ImgBB) verification & selection
- **সহজ বাংলায়:** পণ্যের ছবি ImgBB-তে থাকবে — কিন্তু তার আগে যাচাই: key নিরাপদে রাখা যাবে কিনা, ছবি public হবে কিনা, delete/expiry কীভাবে কাজ করে, খরচ/সীমা।
- **Status:** OPEN — owner-directed PROPOSED ("image gulo host hbe"), **not selected**. **Why:** product images-এর URL ছাড়া schema বদলায় না, কিন্তু upload flow (server-only API key), privacy ও retention provider-নির্ভর। **Recommended [TECH]:** verification checklist পাস করলেই selection approve; ব্যর্থ হলে বিকল্প (Cloudinary-সহ অন্য media host) বিবেচনা। **Alternatives:** ImgBB / Cloudinary / S3-compatible storage — যাচাইয়ের criteria একই (server-side key, signed/proxied upload, transforms, deletion, cost)। **Dependencies:** OD-10 (catalogue images), OD-17 (retention)। **Decide now (B):** verification করে provider অনুমোদন। **Deferrable:** account provisioning implementation phase-এ। **Refs:** TECHNOLOGY-STACK §4, OQ-50 (storage)।

### OD-20 — Soft-delete identifier reuse
- **সহজ বাংলায়:** Account/category মুছে ফেললে একই phone/slug আবার ব্যবহার করা যাবে কিনা।
- **Status:** OPEN. **Recommended [TECH]:** identifier অনুযায়ী ভিন্ন নীতি — reusable (phone, slug, coupon code): soft-deleted বাদে partial-unique; lifetime (SKU, barcode, gateway txn): চিরকাল unique। **Alternatives:** সবই lifetime (re-register block) / সবই reusable (provenance গুলিয়ে যায়)। **Dependencies:** OD-17 (erasure timing)। **Decide now (A):** কোনগুলো reusable — তালিকা। **Deferrable:** কিছুই না (index filter freeze-এর অংশ)। **Refs:** Q11, DB-23, B-10(part)।

### OD-21 — Schema revision package (DB-01…DB-05 + related fixes)
- **সহজ বাংলায়:** Audit-এ পাওয়া নকশার গর্তগুলো (expiry-র ভিত্তি field, lineId, charge guard, audit redaction, money representation-এর hook) schema-তে যোগ করা — এগুলো অনুমোদন ছাড়া freeze করা যাবে না।
- **Status:** OPEN (audit fixes specified, schema docs intentionally untouched পর্যন্ত)। **Recommended [TECH]:** DB-01 order-level `allocationStatus` claim surface + allocation-keyed expiry index · DB-05 snapshot mutability carve-out + `lineId` · DB-03 terminal-state charge guard · DB-04 audit allowlist/blocklist · DB-02 money fields hooks (OD-06 সিদ্ধান্তের পর) — একসাথে freeze revision হিসেবে অনুমোদন। **Alternatives:** embedded-only বর্তমান রূপে freeze (DB-01/DB-05 ঝুঁকি থেকে যায়) — সুপারিশ নয়। **Dependencies:** OD-01/02/03/06/17 (values/policies), OD-14 (redaction actors)। **Decide now (A):** package অনুমোদন (প্রতিটি DB item আলাদা করে A2 অনুযায়ী)। **Deferrable:** কিছুই না। **Refs:** DB-01, DB-02(hook), DB-03, DB-04, DB-05, B-1…B-3 inputs।

### OD-22 — Order-number format & generation
- **সহজ বাংলায়:** Order number কেমন হবে (যেমন তারিখ+ক্রমিক) আর একসাথে অনেক order এলেও duplicate হবে না কীভাবে।
- **Status:** OPEN. **Recommended [TECH]:** unique mechanism এখন ঠিক করুন (atomic counter per-day বা random segment + collision-retry — DB-09/DB-13 বিবেচনায় non-sequential random segment সুবিধাজনক); দেখতে কেমন হবে (format) পরে config/প্রদর্শন সিদ্ধান্ত। **Alternatives:** sequential (অনুমেয়, enumeration ঝুঁকি DB-13) / random (অনুমান কঠিন)। **Dependencies:** OD-08 (tracking credential)। **Decide now (C):** mechanism-এর নীতি; format deferrable। **Refs:** DB-09, DB-13, OQ-09।

---

## 3. Prioritization (Group A–D) — reasoning

| Group | অর্থ | Items (primary) | Reasoning |
|---|---|---|---|
| **A — Required before Database Freeze** | এগুলো field/constraint/relationship/transaction rule বদলায়; পরে বদলালে migration | OD-01*, OD-02*, OD-03, OD-06, OD-07, OD-08, OD-09*, OD-10, OD-11*, OD-14*, OD-18*, OD-20, OD-21 (*= semantics/model অংশ; মান config-এ deferrable) | Schema-র কাঠামো এখনই ঠিক না হলে freeze অর্থহীন |
| **B — Required before Backend Integration** | API/provider/env ছাড়া backend অন্যান্য অংশের সাথে জোড়া লাগানো যায় না | OD-04, OD-05, OD-16, OD-19 | Gateway/courier/hosting/media integration ও test env-এর পূর্বশর্ত |
| **C — Can Be Configured Later** | Core architecture না বদলে setting/মান পরে বসানো যায় | OD-13 (defer itself), OD-15 (threshold values), OD-22 (format) + সব OD-এর value-অংশ | Config-driven design (PD-10) এগুলোকে code-এর বাইরে রাখে |
| **D — Required before Production Launch** | আইনি/আর্থিক/operational compliance; launch-এর আগেই লাগবে, freeze-এর আগের marker/hook ছাড়া | OD-12 (policy), OD-17 (schedule) | Trading শুরু করার আগে legal/ops অবস্থা থাকতেই হবে; schema marker (OD-21/OD-17 hook) আগেই সিদ্ধান্ত |

**Counts:** Group A primary = **13** (OD-01, 02, 03, 06, 07, 08, 09, 10, 11, 14, 18, 20, 21) · B = **4** (04, 05, 16, 19) · C = **3** (13, 15, 22) · D = **2** (12, 17)। মোট **22**।

## 4. Technical recommendations (stack-aligned, PROPOSED)

- Express services + Zod boundary validation; Mongoose models only after OD-21 freeze; transactions with sorted variant updates + bounded retry (DB-09) on replica-set Mongo (OD-16 env).
- Web: RSC-first catalogue, TanStack Query only for client server-state, Zustand only ephemeral UI, RHF+Zod forms, shadcn-style owned components (one system).
- Flutter: feature-first Clean Architecture, BLoC/Cubit, Dio interceptors (auth refresh/error envelope/locale), GoRouter deep links, Freezed models generated from frozen OpenAPI, secure storage; Hive deferred.
- Providers (gateway/courier/ImgBB/Atlas/FCM): **কোনোটাই selected নয়** — capabilities verify করে তবেই owner selection approval (OD-04/05/16/19)।

## 5. Owner sign-off

প্রতিটি OD-এর জন্য লিখুন: **Approved / Changed: ______ / Deferred: ______** (A2 অনুযায়ী blanket approval নয়)।

| ID | সিদ্ধান্ত | ☐ |
|---|---|---|
| OD-01 … OD-22 | (প্রতিটি §2 entry অনুযায়ী) | ☐ Approved ☐ Changed ☐ Deferred |

**নাম:** ______________ **স্বাক্ষর:** ______________ **তারিখ:** ______________

*এই pack কোনো সিদ্ধান্ত approve করে না। অনুমোদিত item গুলো `DECISIONS.md` §5-এ তুলে, প্রভাবিত document আপডেট করে তবেই schema/API freeze বিবেচনা করা হবে।*
