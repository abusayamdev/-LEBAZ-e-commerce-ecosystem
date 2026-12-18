# LEBAZ — Business Decision Approval Report (মালিকের অনুমোদনের জন্য রিপোর্ট)

| বিষয় | বিবরণ |
|---|---|
| ডকুমেন্ট | `DECISION-APPROVAL-REPORT.md` |
| সংস্করণ | **0.2 (2026-12-18 revision)** — মালিকের পছন্দের সিদ্ধান্তগুলো (Owner-Preferred PROPOSED) যোগ করা হয়েছে। **কোনো সিদ্ধান্ত এখানে approved করা হয়নি।** সংশোধিত checklist আলাদা ফাইলে: [`REVISED-APPROVAL-CHECKLIST.md`](REVISED-APPROVAL-CHECKLIST.md) |
| তারিখ | 2026-12-18 |
| পাঠ্য ভিত্তি | `DECISIONS.md`, `CURRENT-STATUS.md`, `SRS.md`, `DATABASE-DESIGN.md`, `INVENTORY-RULES.md`, `PAYMENT-FLOW.md`, `ORDER-LIFECYCLE.md` (সবগুলো পড়ে যাচাই করা) |
| উদ্দেশ্য | ৬টি গুরুতর সমস্যা (C-01, C-02, C-05, C-04, C-07, C-09) সহজ বাংলায় মালিককে বোঝানো, যাতে তিনি সিদ্ধান্ত নিয়ে অনুমোদন দিতে পারেন |
| **ঘোষণা** | **এই রিপোর্ট পড়া শেষ না হওয়া পর্যন্ত Database Schema ও API Contract freeze করা হবে না। মালিকের স্পষ্ট অনুমোদন ছাড়া কোনো proposed সিদ্ধান্ত approved হিসেবে ধরা হবে না।** |
| **Update 2026-12-18** | মালিক **A1, A2, B1, B4** স্পষ্টভাবে approve করেছেন — authoritative record: [`DECISIONS.md`](DECISIONS.md) §1 (AD-09…AD-12) + §5; checklist [`REVISED-APPROVAL-CHECKLIST.md`](REVISED-APPROVAL-CHECKLIST.md)-এ চিহ্নিত। P-2/C-02 পুরোটা approve হয়নি — B2/B3/B5/B6 এখনো OPEN। এই রিপোর্টের বাকি content অপরিবর্তিত (pre-approval snapshot)। |
| **Update 2026-12-18 (B6)** | মালিক **B6**-ও স্পষ্টভাবে approve করেছেন (AD-13, `DECISIONS.md` §1/§5; checklist B6 চিহ্নিত)। P-2/C-02 এখনো পুরোটা নয় — B2/B3/B5 এখনো OPEN (B5-এর চূড়ান্ত নীতি নয়; admin-led preference শুধু নথিবদ্ধ)। |

## কীভাবে পড়বেন (সহজ ব্যাখ্যা)

- **APPROVED** মানে মালিক আগেই সিদ্ধান্ত নিয়েছেন (শুধু brief-এর বিষয়গুলো: single-vendor, বাংলাদেশ/BDT, stack, mobile-first)।
- **PROPOSED** মানে architect-এর প্রস্তাব — মালিক এখনো রাজি/অরাজি কিছুই বলেননি।
- **OPEN OQ-xx** মানে প্রশ্ন এখনো খোলা।

প্রতিটি সমস্যার জন্য একই কাঠামো: **১) সহজ বাংলায় সমস্যা কী → ২) technical পরিণতি → ৩) আমার সুপারিশ → ৪) বিকল্প পথ → ৫) Database/Backend/Website/Flutter-এ প্রভাব → ৬) অনুমোদনের পর কোন কোন ডকুমেন্ট বদলাতে হবে।**

---

## মালিকের পছন্দ (Owner-Preferred) — সংশোধিত PROPOSED সিদ্ধান্তসমূহ (2026-12-18)

> **গুরুত্বপূর্ণ:** নিচের প্রতিটি বিষয় মালিকের **পছন্দ** হিসেবে নথিবদ্ধ করা হলো, কিন্তু মালিক স্পষ্টভাবে চূড়ান্ত অনুমোদন দেওয়ার আগ পর্যন্ত এগুলো **PROPOSED**-ই থাকবে। কোনোটাই APPROVED নয়, PD-01…PD-15 স্বয়ংক্রিয়ভাবে approve করা হয়নি, এবং Database Schema / API Contract এখনো freeze নয়। বিস্তারিত checklist: [`REVISED-APPROVAL-CHECKLIST.md`](REVISED-APPROVAL-CHECKLIST.md)।

| # | সমস্যা | মালিকের পছন্দ (PROPOSED) | এই revision-এ কোথায় বদলানো হয়েছে |
|---|---|---|---|
| P-1 | **C-01** Decision management | সব অ-অনুমোদিত সিদ্ধান্ত PROPOSED/OPEN থাকবে; শুধু স্পষ্টভাবে অনুমোদিত বিষয় APPROVED হবে; সব PD একসাথে approve নয় | এই section + checklist |
| P-2 | **C-02** Inventory | Checkout-এ (COD ও prepaid দুটোতেই) **atomic reserve + expiry (TTL)**; prepaid success হলে reservation **commit**; payment fail/expire হলে **release**; দেরি করে আসা payment callback নিরাপদে সামলানো; **valid allocation ছাড়া paid order কখনো confirm নয়** | সমস্যা ২ (নিচে সংশোধিত), `INVENTORY-RULES`, `ORDER-LIFECYCLE`, `PAYMENT-FLOW` |
| P-3 | **C-05** Payment confirmation | **Hybrid:** স্বাভাবিক verified prepaid auto-confirm; সন্দেহজনক/high-risk order manual review; risk rule configurable; duplicate payment processing প্রতিরোধ | সমস্যা ৩, `ORDER-LIFECYCLE` |
| P-4 | **C-04** Partial payment | V1 payment status model থেকে **`partially_paid` সরানো**; payment architecture extensible থাকবে (পরে advance/partial যোগ করা যাবে) | সমস্যা ৪, `ORDER-LIFECYCLE` §3, `DATA-DICTIONARY` enum |
| P-5 | **C-07** Language | **বাংলা প্রধান**, English মাধ্যমিক; Website ও Flutter-এ language switcher; অনুবাদিত product name/description সমর্থন; অনুবাদ না থাকলে fallback; নির্বাচিত ভাষা অনুযায়ী currency display | সমস্যা ৫ |
| P-6 | **C-09** Database infra | MongoDB Atlas বা অন্য managed MongoDB — **replica-set transaction সমর্থনসহ**; budget review ছাড়া ব্যয়বহুল tier নয় | সমস্যা ৬ |

**P-2 মডেলের সহজ ব্যাখ্যা:** গ্রাহক checkout-এ order দেওয়ার মুহূর্তেই পণ্যটা তার নামে কিছু সময়ের জন্য সরিয়ে রাখা হবে (expiry সহ)। Prepaid হলে টাকা verified হলেই সেই reservation চূড়ান্ত (commit) হবে; টাকা fail করলে বা সময় পার হলে reservation ছেড়ে দেওয়া হবে, পণ্যটা আবার সবার জন্য খুলবে। COD-তেও একইভাবে checkout-এ reserve হবে, তবে admin confirmation না এলে expiry/reject-এ ছেড়ে দেওয়া হবে। দেরিতে আসা payment খবর (delayed callback) এলে আগে দেখতে হবে allocation এখনো আছে কিনা — না থাকলে order confirm করা যাবে না।

**এই মডেলে এখনো খোলা ছোট প্রশ্ন (checklist-এ আছে):** TTL কত মিনিট হবে? COD reservation কতক্ষণ ধরে রাখা হবে (confirm-এর SLA)? দেরি callback-এ allocation না থাকলে auto-refund নাকি ops hold? Prepaid unpaid-order expiry timer-এর সাথে TTL-এর সম্পর্ক কী হবে?

---

## সমস্যা ১ — C-01: Discovery আসলে approved, নাকি draft?

### সহজ বাংলায় সমস্যা কী

কাগজপত্রের ভেতরে লেখা আছে "এটা DRAFT, মালিকের অনুমোদন ছাড়া কোনো নিয়ম চূড়ান্ত নয়", আর সিদ্ধান্তের খাতা (decision log) পুরো খালি — অর্থাৎ এখনো একটাও বিষয়ে অনুমোদন লেখা হয়নি। কিন্তু মুখে/নির্দেশে বলা হচ্ছে discovery "approved"।

এটা একটা বড় ঝামেলা: যদি আমরা draft প্রস্তাবগুলোকে approved ধরে code লিখি, তাহলে হয়তো ভুল নিয়ম (যেমন ভুল delivery charge ধারণা, ভুল refund নিয়ম) পুরো system-এ বসে যাবে। পরে বদলাতে গেলে দ্বিগুণ খরচ।

### Technical consequences (প্রযুক্তিগত পরিণতি)

- `DECISIONS.md`-এ AD-01…AD-08 ছাড়া **সবকিছুই PROPOSED (PD-01…PD-15)** — schema, API, order flow সবই proposal-এর ওপর দাঁড়িয়ে।
- কোনটা approved না জানলে: (ক) Database schema freeze করা যায় না, (খ) API contract-এ ভুল field ঢুকতে পারে, (গ) tester কোনটা ঠিক কোনটা ভুল যাচাই করতে পারে না, (ঘ) পরে "আমি তো এটা বলিনি" ধরনের বিরোধ তৈরি হয়।

### আমার সুপারিশ (Recommendation — approved নয়)

**খাতায় লিখিত অনুমোদন দিন, মুখের কথায় নয়।** তিনটি পথের একটা বেছে নিন:

> **মালিকের পছন্দ (P-1, PROPOSED):** সব অ-অনুমোদিত সিদ্ধান্ত PROPOSED/OPEN-ই থাকবে; শুধু স্পষ্টভাবে অনুমোদিত বিষয় APPROVED হবে; PD-01…PD-15 স্বয়ংক্রিয়ভাবে approve করা হবে না। অর্থাৎ উপরের "খ) বেছে বেছে approve" প্রক্রিয়াটাই মালিকের পছন্দের প্রক্রিয়া — এই রিপোর্টের সংশোধিত checklist-এ প্রতিটি item আলাদা করে অনুমোদন দেওয়া হবে।

| পথ | মানে | আমার মতামত |
|---|---|---|
| **ক) PROPOSED-ই থাকুক** | সব প্রস্তাব এখনো প্রস্তাবই থাকবে; শুধু এই ৬টি সমস্যার সিদ্ধান্ত নিন | নিরাপদ, কিন্তু অন্যান্য PD এখনো ঝুলন্ত থাকবে |
| **খ) বেছে বেছে approve করুন (সুপারিশ)** | PD-01…PD-15 প্রতিটি আলাদা করে দেখে যেটায় রাজি সেটায় টিক দিন, বাকিটা বদলান/পরে রাখুন | **সবচেয়ে ভালো** — প্রতিটি সিদ্ধান্ত সচেতনভাবে নেওয়া হয় |
| গ) সব একসাথে approve | সব প্রস্তাব একবারে চূড়ান্ত | ঝুঁকিপূর্ণ — না পড়েই ভাষা/gateway-এর মতো বড় সিদ্ধান্ত আটকে যাবে |

### বিকল্প (Alternatives)

- **সব approve করে দিলে:** কাজ দ্রুত শুরু করা যায়, কিন্তু ভুল assumption (যেমন bilingual website-এর খরচ) চুক্তি হয়ে যায়।
- **কিছুই approve না করলে:** কাজ শুরুই করা যায় না; শুধু infrastructure-এর মতো নিরপেক্ষ কাজ করা যায়।

### কোন অংশে প্রভাব

| অংশ | প্রভাব |
|---|---|
| Database | Schema freeze হবে কি না সরাসরি এর ওপর নির্ভর করে |
| Backend | কোন নিয়ম code-এ বসবে |
| Website | কোন flow/ভাষা/option দেখানো হবে |
| Flutter | একই — web ও app-এর আচরণ একসাথে বদলায় |

### অনুমোদনের পর আপডেটযোগ্য ডকুমেন্ট

`DECISIONS.md` §5 (approval log) · `CURRENT-STATUS.md` (C-01 বন্ধ) · discovery `18` §G · প্রভাবিত প্রতিটি doc-এর সংস্করণ 1.0 · `AGENTS.md` (root + 3 component)

---

## সমস্যা ২ — C-02: পণ্য কখন "reserve" হবে? (Inventory timing + একসাথে দুই ক্রেতা)

### সহজ বাংলায় সমস্যা কী

ধরুন, একটা নির্দিষ্ট size-এর পাঞ্জাবি আছে **মাত্র ১টি**। দুইজন গ্রাহক একই সময়ে order করলেন।

- **COD order:** গ্রাহক order দিলেন, কিন্তু আমাদের লোক ফোন করে confirm করার আগে কি ওই ১টি পাঞ্জাবি তার নামে সরিয়ে রাখব? নাকি confirm করার পর রাখব? Confirm করার আগে অন্য কেউ কিনে ফেললে প্রথম গ্রাহককে কী বলব?
- **Online payment:** গ্রাহক টাকা পাঠিয়ে দিলেন (bKash/card), ঠিক সেই মুহূর্তে আরেকজনও একই পণ্যটা কিনে ফেললেন। টাকা তো দুজনেরই নেওয়া হয়ে গেছে — এখন দ্বিতীয়জনকে টাকা ফেরত দিতে হবে, নাকি ফোন করে অপেক্ষা করতে বলব?

এই নিয়মটা এখন কোথাও পরিষ্কার করে লেখা নেই — এটাই C-02 সমস্যা।

### Technical consequences

- **Race condition:** একই মুহূর্তে দুটি order এলে system-কে নিশ্চিত করতে হবে যেন মাত্র **একটি** reserve হয়, দ্বিতীয়টি পরিষ্কারভাবে ব্যর্থ হয় (stock কখনো negative হবে না — `INVENTORY-RULES` I-01)।
- **Race condition-এর নতুন রূপ:** Checkout-এই reserve হওয়ায় prepaid-এর বড় race (টাকা নেওয়ার পর stock না পাওয়া) প্রায় থাকে না — তবে **দেরিতে আসা payment callback** (reservation expire হয়ে যাওয়ার পর সত্যিকারের সফল payment-এর খবর) এখনো সামলাতে হবে। তখন valid allocation ছাড়া order confirm করা যাবে না; outcome (auto-refund / ops hold) আপনাকে ঠিক করতে হবে।
- **Expiry-এর ঝুঁকি:** TTL শেষ হলে reservation ছেড়ে দিতে হবে, নয়তো পণ্য আটকে থাকবে; আবার খুব ছোট TTL হলে ধীর payment-এর গ্রাহক অকারণে হারাবেন। TTL-এর মান এখনো **OPEN config সিদ্ধান্ত**।
- **COD hold-এর ঝুঁকি:** COD-তেও checkout-এ reserve হওয়ায় ভুয়া COD order stock আটকে রাখতে পারে — expiry + admin confirmation SLA দিয়ে সামলাতে হবে (মান OPEN)।
- **Multi-item order:** Order-এ ৩টি পণ্য থাকলে হয় ৩টাই reserve হবে, নয়তো একটাও না (অর্ধেক reserve = ভুল)।

### মালিকের পছন্দের মডেল (Owner-Preferred PROPOSED — OQ-14, স্পষ্ট অনুমোদন বাকি)

| বিষয় | মডেল |
|---|---|
| **কখন reserve** | Checkout-এ order তৈরি হওয়ার মুহূর্তে, **COD ও prepaid দুটোতেই**, atomic operation-এ (সব line একসাথে, নয়তো কিছুই না) |
| **Cart-এ** | Reserve হবে না — cart শুধু ইচ্ছা; checkout-এ গেলেই reserve |
| **Prepaid success** | Webhook যাচাই হলে reservation **commit** হবে (নতুন করে stock নেওয়া নয় — আগের hold-ই চূড়ান্ত) |
| **Prepaid fail / expire** | Reservation **release** হবে; পণ্য আবার সবার জন্য খুলবে |
| **COD** | Checkout reservation expiry-র মধ্যে admin confirm/reject করবে; reject/unreachable/expire হলে release |
| **দেরি callback** | আগে allocation যাচাই; allocation নেই → **confirm নয়**; হয় নতুন করে atomic reserve (stock থাকলে) নয়তো refund/hold পথ (outcome OPEN) |
| **মূল নিয়ম** | **Never confirm a paid order without valid inventory allocation** — টাকা পেলেও allocation না থাকলে order এগোবে না |

> আগের architect সুপারিশ (PD-06: COD-তে confirmation-এ, prepaid-এ payment-এ reserve) এখন **superseded proposal** — ইতিহাস হিসেবে `DECISIONS.md`-এ থেকে যাবে; চূড়ান্ত অনুমোদন পেলে PD-06 আপডেট হবে। TTL-এর মান, COD confirmation SLA, দেরি-callback outcome — এই তিনটি sub-decision এখনো খোলা (checklist Item 2A–2D)।

### বিকল্প পথ (Alternatives) — মালিকের পছন্দের সাথে তুলনা

| বিকল্প | সুবিধা | অসুবিধা | অবস্থা |
|---|---|---|---|
| **ক) Checkout reserve + TTL (মালিকের পছন্দ)** | গ্রাহকের প্রতিশ্রুতি শক্ত; prepaid race প্রায় নেই; দুই ধরনের order-এ এক নিয়ম | Expiry job, দেরি-callback handling, COD hold ঝুঁকি সামলাতে হয় | **Owner-preferred PROPOSED** |
| খ) আগের PD-06 (confirm/payment-এ reserve) | সহজ; stock আটকে থাকে না | Prepaid টাকা নেওয়ার পর stock না পাওয়ার race; COD confirm দেরি হলে পণ্য অন্যের কাছে যেতে পারে | Superseded proposal |
| গ) Pack করার সময় reserve | সবচেয়ে সহজ | Oversell ঝুঁকি সবচেয়ে বেশি | প্রস্তাবিত নয় |

### কোন অংশে প্রভাব

| অংশ | প্রভাব |
|---|---|
| Database | `variants`-এ `stockOnHand`, `reservedQty`; order/reservation-এ `reservationExpiresAt`; `stock_movements` ledger; atomic conditional update-এর index; idempotency key |
| Backend | Checkout-এ atomic all-lines reserve; expiry job (release + order expire); webhook commit/release; দেরি callback-এ re-check; duplicate webhook dedupe; 409-style error |
| Website | Checkout-এ reserve সফল/ব্যর্থ বার্তা; payment pending-এর সময় বাকি সময় দেখানো (TTL বার্তা OPEN); ব্যর্থ হলে পরিষ্কার বার্তা |
| Flutter | একই বার্তা; payment fail/expire/refund হলে push/SMS; app-switch থেকে ফিরে অবস্থা backend থেকে দেখা |

### অনুমোদনের পর আপডেটযোগ্য ডকুমেন্ট

`INVENTORY-RULES.md` (I-02, §5) · `ORDER-LIFECYCLE.md` (§2, §4, §6) · `PAYMENT-FLOW.md` (§2) · `DATABASE-DESIGN.md` (§3) · `DATA-DICTIONARY.md` (stock fields, enums) · `SRS.md` (FR-INV-02, FR-ORD-02) · `API-SPECIFICATION.md` (error codes) · `TESTING-STRATEGY.md` (race test)

---

## সমস্যা ৩ — C-05: Prepaid order কে "confirmed" করবে — system, নাকি মানুষ?

> **নম্বর-সংশোধন নোট (2026-12-18 revision):** `CURRENT-STATUS.md`-এ prepaid confirmation হলো **C-05**। `ORDER-LIFECYCLE.md` §4-এ আগে একে C-06 ও self-cancel-কে C-07 লেখা হয়েছিল — **এই revision-এ সেটা ঠিক করে দেওয়া হয়েছে** (prepaid=C-05, self-cancel=C-06, language=C-07 সব জায়গায় এক)। এই রিপোর্ট `CURRENT-STATUS.md`-এর নম্বর অনুসরণ করে।

### সহজ বাংলায় সমস্যা কী

গ্রাহক online-এ টাকা পাঠিয়ে দিলেন। এখন order-টাকে "confirmed" (নিশ্চিত) অবস্থায় কে নেবে?

- **এক জায়গায় লেখা:** আমাদের লোক দেখে confirm করবে, তারপর পাঠানো হবে।
- **আরেক জায়গায় লেখা:** টাকা verified হলেই system নিজে-নিজে confirm করে দেবে।

দুটো একসাথে সত্যি হতে পারে না। Eid-এর সময় হাজারটা order এলে মানুষ দিয়ে প্রতিটা confirm করা ধীর হয়ে যাবে; আবার পুরো auto করলে ভুয়া/ভুল order-ও পাঠিয়ে দিতে পারে।

### Technical consequences

- কে confirm করবে তা দিয়ে ঠিক হয়: admin queue-তে কতগুলো order আসবে, stock কখন reserve হবে (C-02-এর সাথে যুক্ত), গ্রাহক কখন "confirmed" SMS/push পাবেন।
- Auto-confirm হলে webhook (payment টাকা পাওয়ার খবর) থেকেই order এগোয় — webhook না এলে order থেমে থাকবে, alert লাগবে।
- Manual confirm হলে Eid peak-এ bottleneck; গ্রাহক টাকা দিয়ে অপেক্ষা করবেন — support call বাড়বে।

### আমার সুপারিশ (Hybrid — PROPOSED)

| Order | সুপারিশ |
|---|---|
| **Prepaid, টাকা verified** | System auto-confirm করবে — **মালিকের পছন্দ (Owner-Preferred PROPOSED, P-3):** স্বাভাবিক verified prepaid auto-confirm; সন্দেহজনক/high-risk (একই phone থেকে বারবার order, বেশি দামের order, ঠিকানায় সমস্যা — সীমা configurable setting) হলে manual review queue-তে যাবে, pack হবে না যতক্ষণ মানুষ না দেখে। শর্ত: checkout reservation (P-2) valid থাকতেই হবে — allocation ছাড়া auto-confirm নয় |
| **COD** | আগের মতোই admin ফোনে confirm করবে (এটা OQ-26-এর আলাদা সিদ্ধান্ত) |

### বিকল্প পথ

| বিকল্প | সুবিধা | অসুবিধা |
|---|---|---|
| **ক) Hybrid (মালিকের পছন্দ — Owner-Preferred PROPOSED)** | দ্রুত + ঝুঁকির জায়গায় মানুষের চোখ; duplicate payment processing প্রতিরোধ webhook idempotency দিয়ে | Exception-এর নিয়ম ও সীমা (কোনটা flagged হবে) আপনাকে setting দিতে হবে — মানগুলো এখনো OPEN |
| খ) সব auto | সবচেয়ে দ্রুত, Eid-এও থামবে না | ভুয়া order/default আটকানোর উপায় কম |
| গ) সব manual | পুরো নিয়ন্ত্রণ | ধীর; peak-এ গ্রাহক অপেক্ষা; বেশি লোক লাগবে |

### কোন অংশে প্রভাব

| অংশ | প্রভাব |
|---|---|
| Database | Order-এ `confirmedBy` (system/admin id), review flag, status history-তে actor |
| Backend | Webhook থেকে auto-transition; exception নিয়মের engine (config-driven) |
| Website | Admin-এ আলাদা "needs review" queue; গ্রাহকের tracking-এ সঠিক শব্দ ("টাকা পেয়েছি" vs "confirm করছি") |
| Flutter | Push/SMS কখন আসবে — টাকা পেলেই, নাকি admin দেখার পর |

### অনুমোদনের পর আপডেটযোগ্য ডকুমেন্ট

`ORDER-LIFECYCLE.md` (§1–2, §4, §6 — C-05/C-06 নম্বর ঠিক সহ) · `PAYMENT-FLOW.md` (§2 sequence) · `SRS.md` (FR-ORD-02/03) · `API-SPECIFICATION.md` (admin transitions) · `DATA-DICTIONARY.md` (status/enum, history) · `TESTING-STRATEGY.md`

---

## সমস্যা ৪ — C-04: "Partially paid" (আংশিক টাকা দেওয়া) status থাকবে, নাকি যাবে?

### সহজ বাংলায় সমস্যা কী

Database-এর নকশায় একটা অবস্থা রাখা হয়েছে: **"অর্ধেক টাকা দেওয়া হয়েছে"** (`partially_paid`) — যেমন গ্রাহক এখন শুধু delivery charge দিয়ে রাখলেন, বাকি টাকা পণ্য পেয়ে দেবেন (advance payment)।

কিন্তু একই সময়ে কোথাও লেখা আছে advance payment v1-তে থাকবে না, Phase 1.1-এ আসবে। তাহলে প্রশ্ন: **এই status-টা এখন থাকবে, নাকি সরিয়ে দেব?**

থাকলে সমস্যা: কোনো order কখনো এই অবস্থায় যাবে না (feature-ই নেই), তবু code/test/report সব জায়গায় এর হিসাব রাখতে হবে — বিভ্রান্তি তৈরি হবে। সরিয়ে দিলে: পরে advance আনলে নতুন করে যোগ করতে হবে (তাতে সমস্যা নেই, ছোট কাজ)।

### Technical consequences

- Status থাকলে: payment হিসাব জটিল হয় (total কত, এখন কত পেয়েছি, COD-তে কত নিতে হবে = total − advance), refund-এর হিসাব জটিল হয়, reconciliation (টাকার মিল) কঠিন হয়।
- Checkout-এ payment option বাড়ে (COD / পুরো prepaid / advance+COD) — প্রতিটার নিজস্ব নিয়ম ও বার্তা লাগবে।
- Gateway advance রাখলে সেটা আলাদা payment flow — gateway-এর সক্ষমতা এখনো জানা নেই (OQ-18 খোলা)।

### আমার সুপারিশ (PROPOSED) — **মালিকের পছন্দের সাথে মিলেছে (P-4)**

**v1 থেকে `partially_paid` সরিয়ে দিন (defer করুন Phase 1.1-এ), status enum-এ রাখবেন না।** কারণ: advance-এর নিয়মই ঠিক হয়নি (কত টাকা advance? delivery charge-এর সমান? শতকরা কত?), gateway সাপোর্ট করে কিনা জানা নেই, আর COD fraud ঠেকানোর অন্য উপায় (phone confirm) আগেই proposed আছে।

তবে খেয়াল রাখুন: payments ledger এমনভাবে থাকবে যেন পরে চাইলে একটা order-এ একাধিক payment record (advance + বাকি) রাখা যায় — **শুধু enum status-টা থাকবে না।** এই revision-এ `ORDER-LIFECYCLE.md` §3 ও `DATA-DICTIONARY.md` enum থেকে recommendation হিসেবে সরানো হয়েছে (স্ট্যাটাস PROPOSED-ই থাকবে যতক্ষণ না আপনি চূড়ান্ত অনুমোদন দিচ্ছেন)।

### বিকল্প পথ

| বিকল্প | সুবিধা | অসুবিধা |
|---|---|---|
| **ক) সরিয়ে দিন / defer (সুপারিশ)** | v1 সহজ, পরীক্ষা পরিষ্কার | Advance দিয়ে fraud কমানোর সুবিধা পরে পাবেন |
| খ) v1-তেই advance আনুন | COD fake order কমতে পারে | আপনাকে এখনই নিয়ম ঠিক করতে হবে (advance-এর পরিমাণ, refund নিয়ম, gateway সাপোর্ট); কাজ ও ঝামেলা বাড়বে |
| গ) Enum রেখে দিন, feature না (কিছু না করা) | কিছুই বদলাতে হয় না | **খারাপ:** dead status; developer/tester বিভ্রান্ত; ভবিষ্যতে ভুল করে ব্যবহার হতে পারে |

### কোন অংশে প্রভাব

| অংশ | প্রভাব |
|---|---|
| Database | `paymentStatus` enum; `payments` ledger-এর ধরন |
| Backend | Status transition নিয়ম; COD amount হিসাব; refund হিসাব |
| Website | Checkout-এর payment option ও price breakup দেখানো |
| Flutter | একই option + wallet flow; push বার্তা |

### অনুমোদনের পর আপডেটযোগ্য ডকুমেন্ট

`DATABASE-DESIGN.md` (§5 fork) · `DATA-DICTIONARY.md` (§3 enum) · `ORDER-LIFECYCLE.md` (§3) · `PAYMENT-FLOW.md` (§1) · `SRS.md` (FR-PAY-01…03) · `API-SPECIFICATION.md` · `DECISIONS.md` (PD-13-এর সাথে সম্পর্ক)

---

## সমস্যা ৫ — C-07: ভাষা — বাংলা, English, নাকি দুটোই? (OQ-05)

### সহজ বাংলায় সমস্যা কী

Website আর app-এর লেখা কোন ভাষায় হবে?

- শুধু English?
- শুধু বাংলা?
- দুটোই (গ্রাহক বেছে নেবেন)?

এটা ছোট সিদ্ধান্ত নয়। দুটো ভাষা মানে: প্রতিটা পণ্যের নাম/বর্ণনা, size chart, policy — সবকিছু দুই ভাষায় লিখতে হবে, পরীক্ষা (testing) প্রায় দ্বিগুণ হবে, আর প্রতি সপ্তাহে নতুন পণ্য যোগ করার সময় বাংলায় অনুবাদের লোক লাগবে। আবার শুধু English রাখলে অনেক বাংলাদেশি গ্রাহক বুঝতে/কিনতে অস্বস্তি বোধ করতে পারেন।

সিদ্ধান্তটা দেরি করে বদলালে ক্ষতি বেশি: code-এর সব লেখা জায়গায়-জায়গায় ছড়িয়ে থাকলে পরে ভাষা যোগ করা অনেক কঠিন হয়ে যায়। ভাগ্য ভালো যে ডকুমেন্টে "সব লেখা এক জায়গা থেকে আসবে (externalise)" নিয়ম রাখা হয়েছে — সেটা করা থাকলে পরে ভাষা যোগ করা সহজ হবে।

### Technical consequences

| দিক | English-only v1 | Bilingual v1 |
|---|---|---|
| Database | শুধু EN field | পণ্য/category/content-এ `nameBn`, `descBn` ইত্যাদি field বা আলাদা translation collection লাগবে — **এখন schema freeze-এর সময় ঠিক করতে হবে** |
| Website | সরল routing | `/bn` `/en` routing, SEO-তে duplicate content সামলানো (hreflang), Bangla font পরীক্ষা |
| Flutter | এক ভাষা | l10n system, ভাষা বদলানোর setting, push/SMS ভাষা |
| Backend | এক template set | SMS/push/email template দুই ভাষায়; search-এ বাংলা শব্দ খোঁজা |
| Content/team | লেখা কম | প্রতি পণ্যে বাংলা অনুবাদ লাগবে — কে করবে? (মানুষের প্রয়োজন) |
| Testing | এক set | প্রায় দ্বিগুণ test ও device/font পরীক্ষা |

একটা ছোট কিন্তু গুরুত্বপূর্ণ প্রশ্নও এর সাথে জড়িত: টাকার অঙ্ক কীভাবে দেখাবে — `৳1,500` (English সংখ্যা) নাকি `৳১,৫০০` (বাংলা সংখ্যা)? দুটোই বাংলাদেশে চলে; কোনটা আপনার brand-এর সাথে যাবে ঠিক করতে হবে।

### মালিকের পছন্দ (Owner-Preferred PROPOSED — P-5) ও আমার আপডেটেড সুপারিশ

মালিকের পছন্দ স্পষ্ট: **বাংলা প্রধান গ্রাহক ভাষা, English মাধ্যমিক।** এর মানে bilingual দুটোই থাকবে, তবে বাংলা সবার আগে:

| বিষয় | মালিকের পছন্দের মডেল (PROPOSED) |
|---|---|
| **প্রধান ভাষা** | বাংলা (BN) — প্রথমে BN content তৈরি হবে |
| **মাধ্যমিক ভাষা** | English (EN) |
| **Switcher** | Website ও Flutter app দুটোতেই language switcher (ব্যবহারকারী বদলাতে পারবেন) |
| **Product content** | অনুবাদিত product name ও description সমর্থন — বাংলা field প্রধান, English অনুবাদ পাশাপাশি |
| **Fallback** | অনুবাদ না থাকলে অন্য ভাষার লেখা দেখানো হবে (খালি জায়গা নয়) — fallback-এর দিক (BN না থাকলে EN) এখন fixed ধারণা, চূড়ান্ত অনুমোদনের সময় নিশ্চিত করবেন |
| **Currency display** | নির্বাচিত ভাষা অনুযায়ী — BN হলে বাংলা-ধাঁচের প্রদর্শন, EN হলে English-ধাঁচের (সংখ্যা বাংলা/English অঙ্কে হবে — সেটা আলাদা sub-decision, checklist Item 5B) |

**পরিণতি:** আগের "English-only v1" বিকল্পটি এখন আর মালিকের পছন্দ নয় — তবে এই পুরো মডেলটাই **PROPOSED** যতক্ষণ আপনি চূড়ান্ত অনুমোদন না দিচ্ছেন। Database schema-তে BN field প্রধান রাখা এখন থেকে ধরে নেওয়া হবে, তবে schema freeze হবে না। অনুবাদের লোক (content team) এখন থেকে এই সিদ্ধান্তের অংশ — কে অনুবাদ করবে তা খোলা প্রশ্ন (checklist 5C)।

**আমি এটাকে approved বলছি না** — চূড়ান্ত অনুমোদন আপনার, checklist Item 5A–5D তে দিন।

### বিকল্প পথ

| বিকল্প | কখন বেছে নেবেন |
|---|---|
| শুধু English (দীর্ঘমেয়াদি) | গ্রাহক ইংরেজি-স্বচ্ছন্দ ও premium segment হলে; বাংলা field-এর খরচ বাঁচে |
| শুধু বাংলা | গ্রাহক শুধু বাংলা-ভাষী হলে; কিন্তু admin/B2B ও app-store listing-এ অসুবিধা হতে পারে; English SEO হারাবেন |
| **দুটোই (bilingual)** | বৃহত্তম বাজার ধরতে চাইলে; default ভাষা কোনটি তাও ঠিক করতে হবে |

### কোন অংশে প্রভাব

| অংশ | প্রভাব |
|---|---|
| Database | `*_bn` field বনাম translation collection — schema fork |
| Backend | Notification template ভাষা; search; locale পছন্দ সংরক্ষণ |
| Website | Routing/SEO/font; ভাষা switch; টাকার অঙ্কের format |
| Flutter | l10n, ব্যবহারকারীর ভাষা setting, push ভাষা |

### অনুমোদনের পর আপডেটযোগ্য ডকুমেন্ট

`SRS.md` · `DATABASE-DESIGN.md` (§5 fork) · `DATA-DICTIONARY.md` · `WEB-ARCHITECTURE.md` · `MOBILE-ARCHITECTURE.md` · `MOBILE-FIRST-DESIGN.md` (§4) · `TESTING-STRATEGY.md` (§4) · `API-SPECIFICATION.md` (locale) · `DECISIONS.md` (OQ-05 বন্ধ)

---

## সমস্যা ৬ — C-09: MongoDB transaction চালাতে হলে কোন ধরনের database server লাগবে?

### সহজ বাংলায় সমস্যা কী

আমাদের হিসাব রাখতে হবে এমনভাবে যেন **order তৈরি + stock reserve + হিসাবের খাতায় (ledger) লেখা** — এই তিনটা কাজ একসাথে হয়, হয় পুরোটা, নয়তো কিছুই না। মাঝখানে server বন্ধ হয়ে গেলে অর্ধেক লেখা থেকে গেলে stock ভুল হবে, টাকার হিসাব ভুল হবে।

এই "সব একসাথে, নয়তো কিছুই না" নিশ্চয়তাকে বলে **transaction**। কিন্তু MongoDB-তে transaction চালাতে হলে database-কে বিশেষ ধরনের হতে হয় — **replica set** (একাধিক copy server মিলে একটি database system)। সাধারণ একক server (single node) হলে transaction চলবে না।

এখন hosting (কোথায় server রাখা হবে) এখনো ঠিক হয়নি (OQ-50), তাই এই শর্তটা আগে জানা জরুরি — না হলে পরে এমন hosting কিনতে পারেন যেখানে আমাদের design চলবেই না।

### Technical consequences

```mermaid
flowchart TB
    A["Option A: Managed replica set<br/>(Atlas ইত্যাদি) — সুপারিশ"] --> A1["Transaction চলে<br/>খরচ: মাসিক subscription<br/>ops burden: কম"]
    B["Option B: Single-node + compensating code"] --> B1["Transaction চলে না<br/>নিজে rollback code লিখতে হয়<br/>ঝুঁকি বেশি, জটিল বেশি"]
    C["Option C: Self-hosted replica set"] --> C1["Transaction চলে<br/>খরচ: server + নিজের রক্ষণাবেক্ষণ<br/>ops burden: বেশি"]
```

- **একটি variant-এর atomic update** (conditional `reservedQty` বাড়ানো) single node-এও চলে। কঠিন অংশ হলো **একাধিক document একসাথে** বদলানো: order + অনেকগুলো variant + ledger + payment।
- Transaction থাকলে: অর্ধেক লেখার ঝামেলা থাকে না; retry logic তুলনামূলক সহজ।
- Transaction না থাকলে: নিজে "compensation" code লিখতে হবে (ভুল হলে আগেরটা উল্টে দাও) — ভুল হওয়ার জায়গা বেশি, পরীক্ষা বেশি কঠিন, Eid peak-এ ঝুঁকি বেশি।

### আমার সুপারিশ (PROPOSED — PD-14-এর অংশ)

**Managed replica-set MongoDB নিন (যেমন MongoDB Atlas বা সমতুল্য managed service), hosting বাছাইয়ের সময় "replica set আছে" — এটাকে বাধ্যতামূলক শর্ত হিসেবে রাখুন।** কারণ আমাদের stock/order integrity design (I-01: এক পণ্য দুজনকে দেওয়া যাবে না, all-or-none) এটার ওপর নির্ভর করছে।

> **মালিকের পছন্দ (P-6, PROPOSED):** Atlas বা অন্য managed MongoDB যেখানে replica-set transaction সমর্থিত হবে — **কিন্তু budget review ছাড়া ব্যয়বহুল tier বেছে নেওয়া হবে না।** অর্থাৎ tier/region-এর দাম আগে দেখে অনুমোদন নিতে হবে (OQ-50/OQ-54 এখনো খোলা); দাম বেশি হলে বিকল্প (ছোট tier দিয়ে শুরু, পরে scale) ভাবতে হবে।

খরচের একটা অংশ এখানে আসে (OQ-54 budget) — সস্তা single-node hosting-এর সুবিধা নিতে গিয়ে design বদলাতে হলে মোট খরচ ও ঝুঁকি দুটোই বাড়ে। Region (কাছাকাছি দেশ, যেমন Singapore) বাংলাদেশ থেকে latency কম রাখবে — এটাও OQ-50-এর সাথে ঠিক করতে হবে।

### বিকল্প পথ

| বিকল্প | Transaction | খরচ | নিজেদের কাজ | ঝুঁকি |
|---|---|---|---|---|
| **ক) Managed replica set (সুপারিশ)** | ✅ | মাসিক fee | কম | কম |
| খ) Single-node + compensation code | ❌ (নিজে বানাতে হয়) | কম (hosting) | বেশি (জটিল code + পরীক্ষা) | বেশি — অর্ধেক লেখা থেকে যাওয়ার window |
| গ) Self-hosted replica set | ✅ | server খরচ | অনেক (backup, patch, monitoring নিজের) | মাঝারি — ops ভুল |

### কোন অংশে প্রভাব

| অংশ | প্রভাব |
|---|---|
| Database | Session/transaction ব্যবহার; backup ও restore (PITR সুবিধা managed service-এ সহজ); index |
| Backend | Transaction session পরিচালনা; "transient transaction error" retry; hosting region latency |
| Website | সরাসরি প্রভাব কম; ধীর database হলে checkout ধীর হবে |
| Flutter | সরাসরি প্রভাব কম; একই backend latency |

### অনুমোদনের পর আপডেটযোগ্য ডকুমেন্ট

`SYSTEM-ARCHITECTURE.md` · `BACKEND-ARCHITECTURE.md` · `DATABASE-DESIGN.md` (§3) · `DEPLOYMENT-GUIDE.md` (topology, backup) · `INVENTORY-RULES.md` (§4) · `SRS.md` (NFR) · `DECISIONS.md` (PD-14, OQ-50 বন্ধ)

---

## অতিরিক্ত পর্যবেক্ষণ (এই রিপোর্টের আওতাভুক্ত ছোট সমস্যা)

| # | বিষয় |
|---|---|
| N-01 | **নম্বর সংশোধন সম্পন্ন (2026-12-18 revision):** `ORDER-LIFECYCLE.md` §4-এ prepaid confirmation C-05 ও self-cancel C-06 করা হয়েছে, এখন সব ডকুমেন্টে একই নম্বর (prepaid=C-05, self-cancel=C-06, language=C-07)। |
| N-02 | C-03 (RTO return বনাম customer return) ও C-06/C-08/C-10/C-11/C-12 এই রিপোর্টের মূল ৬টির মধ্যে নেই — সেগুলো `CURRENT-STATUS.md`-তে খোলা আছে, অনুমোদনের পর সংশ্লিষ্ট doc-এ ঠিক করা হবে। |

## বাকি Blocking Business Questions (এই ৬টি ছাড়াও schema/API freeze-এর আগে লাগবে)

মালিকের পছন্দগুলো (P-1…P-6) ঠিক হলেও নিচের প্রশ্নগুলো খোলা থাকলে schema/API freeze করা যাবে না। এগুলো আগের OQ তালিকা থেকেই, নতুন তৈরি নয়:

| # | প্রশ্ন | কেন blocking | OQ |
|---|---|---|---|
| B-1 | Reservation TTL কত মিনিট? COD hold কতক্ষণ? Admin confirmation SLA? | Checkout reserve মডেলের (P-2) মানগুলো policy — code-এ guess করা যাবে না | OQ-14 sub |
| B-2 | দেরি payment callback-এ allocation না থাকলে: auto-refund নাকি ops hold? | Gateway refund সক্ষমতা (OQ-18) জানা লাগবে | OQ-14/18 sub |
| B-3 | Hybrid review-এর risk সীমা কী (দামের সীমা, একই phone-এ কতগুলো order)? | Configurable হলেও প্রাথমিক মান আপনাকে দিতে হবে | OQ-26 sub |
| B-4 | Payment gateway কোনটি? Fee/VAT কে বহন করবে? Merchant onboarding অবস্থা? | Payment schema/workflow freeze-এর পূর্বশর্ত; lead time লম্বা | OQ-17/18/19 |
| B-5 | Courier কোনটি? Delivery charge zone-wise কত? Coverage? COD settlement? | Checkout total ও order flow-এর পূর্বশর্ত | OQ-20/22/23 |
| B-6 | Catalogue taxonomy ও size standard? Opening stock list? | Product/variant schema-এর ভিত্তি | OQ-06/07 |
| B-7 | Auth পদ্ধতি (phone OTP?), guest checkout, checkout field তালিকা? | Customer/order schema-এর fork | OQ-08/09/11 |
| B-8 | Promotion (coupon/discount) v1-তে থাকবে? Stacking নিয়ম? | Pricing engine-এর scope | OQ-33 |
| B-9 | Returns/refund policy (window, payer, refund rail)? | Returns module + refund flow-এর ভিত্তি | OQ-29 |
| B-10 | Legal/tax (invoice/VAT/privacy/retention)? | Policy page, invoice, data rules | OQ-41 |
| B-11 | ভাষা sub-decision: default locale BN হবে তো? টাকার অঙ্ক বাংলা/English সংখ্যায়? অনুবাদ কে করবে? | C-07 বাস্তবায়নের খরচ ও schema-র আকার | OQ-05 sub |
| B-12 | Hosting tier ও budget envelope? Atlas-এর কোন tier, কোন region? | C-09 বাস্তবায়ন; খরচ অনুমোদন | OQ-50/54 |
| B-13 | Admin role ও refund approval limit? | RBAC ও refund workflow | OQ-44 |

## External Dependencies (বাইরের নির্ভরতা — provider বাছাই এখনো হয়নি)

| Dependency | কী লাগবে | অবস্থা / Blocking OQ |
|---|---|---|
| Payment gateway/aggregator | Merchant account, hosted checkout, signed webhook, payment status/reconciliation, refund API, sandbox | **OPEN OQ-18** — সবচেয়ে লম্বা lead time; এখনই বাছাই শুরু করা উচিত |
| Courier partner | Booking/tracking, COD collection ও settlement cycle, failed delivery/RTO, return pickup | **OPEN OQ-23** |
| SMS provider | OTP + order notification (BN/EN template), spend cap | **OPEN OQ-27** |
| Push (FCM) | App notification, device token | OQ-27/39 |
| Managed MongoDB (Atlas বা সমতুল্য) | Replica-set transaction, backup/PITR, region | **OPEN OQ-50/54** — budget review সহ |
| Image storage/CDN + hosting | Product image upload, resized variant, CDN | OPEN OQ-50 |
| Email provider (ঐচ্ছিক) | Transactional mail (email সংগ্রহ করলে) | OQ-27 |
| BD address reference data | Division/district/upazila dataset-এর উৎস | OPEN OQ-11 |
| App store accounts | Play Console (LEBAZ entity), signing key custody | OPEN OQ-39/42 |
| Content/translation team (internal) | BN product name/description, policy অনুবাদ, রক্ষণাবেক্ষণ | **OPEN — মালিককে লোক ঠিক করতে হবে (P-5-এর পূর্বশর্ত)** |
| Legal/accountant (internal/external) | VAT/invoice, privacy, retention | OPEN OQ-41 |

## Impact Matrix — মালিকের পছন্দগুলোর প্রভাব (সব PROPOSED, অনুমোদন বাকি)

| পছন্দ | Database | Backend | Website | Flutter |
|---|---|---|---|---|
| **P-2 Checkout reserve + TTL** | `reservationExpiresAt`, atomic reserve/release/commit, stock ledger, expiry index | Checkout transaction (all-or-none), expiry job, webhook commit/delayed-callback handling, idempotency | Checkout-এ reserve OK/failed বার্তা, payment pending-এ TTL বার্তা | একই বার্তা + push (expire/refund) |
| **P-3 Hybrid confirmation** | `confirmedBy`, review flag, CONFIG risk rules | Auto-confirm webhook path, risk engine, review queue APIs, duplicate-payment dedupe | Admin "needs review" queue, tracking শব্দ | Confirmation push-এর সময় |
| **P-4 `partially_paid` সরানো** | V1 enum থেকে বাদ; ledger বহু-payment-সক্ষম রাখা | Payment status transition সরল; COD amount = total (সরল) | Checkout-এ COD/prepaid দুটি স্পষ্ট option | একই |
| **P-5 BN primary + switcher** | BN field প্রধান, EN পাশাপাশি; fallback rule; locale পছন্দ সংরক্ষণ | BN/EN notification template, locale অনুযায়ী currency format, translated catalogue API | `/bn` `/en` routing বা সমতুল্য, switcher UI, BN font, SEO hreflang | l10n, ভাষা setting, push ভাষা |
| **P-6 Managed replica Mongo** | Transaction/session, backup-PITR, region latency | Transaction retry (transient error), connection/session ব্যবস্থাপনা | পরোক্ষ (checkout latency) | পরোক্ষ (একই API latency) |
| **P-1 Decision process** | Schema freeze gate | কোন নিয়ম code-এ বসবে | কোন flow দেখানো হবে | একই |

## অনুমোদন প্রক্রিয়া (এরপর কী হবে)

1. মালিক নিচের checklist-এ প্রতিটি item-এ সিদ্ধান্ত দেবেন (Approved / Changed / Deferred — নিজের ভাষায়)।
2. সিদ্ধান্ত `DECISIONS.md` §5-এ লেখা হবে (তারিখসহ)।
3. তবেই প্রভাবিত ডকুমেন্টগুলো একসাথে আপডেট করে সংস্করণ 1.0 করা হবে।
4. **তার আগে Database Schema ও API Contract freeze হবে না, এবং কোনো application code-এ এই নিয়মগুলো বসানো হবে না।**

---

## মালিকের অনুমোদন Checklist — সংশোধিত সংস্করণ

> **আলাদা ফাইল:** [`REVISED-APPROVAL-CHECKLIST.md`](REVISED-APPROVAL-CHECKLIST.md) — এই revision-এ তৈরি সংশোধিত checklist সেখানে আছে (আগের checklist-এর Item 2A/2B এখন checkout-reserve মডেল অনুযায়ী বদলেছে)। নিচের সারণি শুধু সারসংক্ষেপ; সিদ্ধান্ত আসল checklist ফাইলে দিতে হবে।

| # | সিদ্ধান্ত (সবই PROPOSED — আপনার স্পষ্ট অনুমোদন বাকি) | সম্পর্কিত |
|---|---|---|
| 1A | C-01 প্রক্রিয়া: অ-অনুমোদিত সব PROPOSED/OPEN থাকবে; শুধু স্পষ্ট approval-এ APPROVED; blanket PD approval নয় — এই প্রক্রিয়ায় রাজি? | C-01 / P-1 |
| 2A | Checkout-এ atomic reserve (COD+prepaid) + TTL — এই মডেলে রাজি? | C-02 / P-2 |
| 2B | TTL কত মিনিট? COD hold/confirm SLA কত? | C-02 sub |
| 2C | দেরি payment callback, allocation নেই → auto-refund / ops hold? | C-02 sub |
| 3A | Hybrid confirmation (auto normal prepaid + manual risk review) + risk সীমা? | C-05 / P-3 |
| 4A | V1 থেকে `partially_paid` সরানো (architecture extensible রেখে) ঠিক আছে? | C-04 / P-4 |
| 5A | BN প্রধান + EN মাধ্যমিক + switcher + fallback ঠিক আছে? Default locale BN? | C-07 / P-5 |
| 5B | BN-তে টাকার অঙ্ক: `৳১,৫০০` (বাংলা অঙ্ক) নাকি `৳1,500`? | C-07 sub |
| 5C | বাংলা অনুবাদের লোক/প্রক্রিয়া আছে কি? | C-07 sub |
| 6A | Managed replica-set MongoDB (Atlas/সমতুল্য) — budget review-এর পর tier অনুমোদন করবেন? | C-09 / P-6 |
| — | বাকি Blocking (gateway, courier, catalogue, auth, checkout, delivery, returns, legal, admin) — এগুলো ছাড়া freeze নয় | B-1…B-13 |

**স্বাক্ষর / নাম:** ______________________  **তারিখ:** ______________

---

*v0.2 revision: মালিকের পছন্দগুলো (P-1…P-6) PROPOSED হিসেবে নথিবদ্ধ করা হয়েছে এবং Inventory/Order/Payment recommendation-গুলো সেই অনুযায়ী সংশোধন করা হয়েছে — কিন্তু কোনো সিদ্ধান্ত অনুমোদিত হয়নি, Database Schema/API Contract freeze হয়নি, এবং কোনো application code বা Next.js scaffold স্পর্শ করা হয়নি। সব খোলা প্রশ্ন খোলা অবস্থায়ই রাখা হলো; চূড়ান্ত অনুমোদনের অপেক্ষায়।*
