# LEBAZ — Revised Approval Checklist (সংশোধিত অনুমোদন Checklist)

| বিষয় | বিবরণ |
|---|---|
| ডকুমেন্ট | `REVISED-APPROVAL-CHECKLIST.md` (2026-12-18, owner-preferred revision) |
| সম্পর্কিত রিপোর্ট | [`DECISION-APPROVAL-REPORT.md`](DECISION-APPROVAL-REPORT.md) § "মালিকের পছন্দ (P-1…P-6)" |
| **অবস্থা** | **A1, A2, B1, B4, B6 — APPROVED (2026-12-18, মালিক-অনুমোদিত; `DECISIONS.md` AD-09…AD-13 দেখুন)।** B2, B3, B5-সহ বাকি সব item এখনো **PROPOSED/OPEN**। **Database Schema / API Contract freeze এখনো হবে না।** |
| কীভাবে পূরণ করবেন | প্রতিটি item-এ একটি বেছে লিখুন: **☐ Approved** / **☐ Changed: ______** / **☐ Deferred: ______** |

---

## A. সিদ্ধান্ত প্রক্রিয়া — C-01 (P-1)

- ☑ **A1.** অ-অনুমোদিত সব সিদ্ধান্ত PROPOSED/OPEN থাকবে; শুধু স্পষ্টভাবে অনুমোদিত বিষয় APPROVED হবে — এই প্রক্রিয়ায় রাজি? — **APPROVED (2026-12-18)** → DECISIONS AD-09
- ☑ **A2.** PD-01…PD-15 blanket approve করা হবে না; প্রতিটি item আলাদা করে approve/change/defer হবে — রাজি? — **APPROVED (2026-12-18)** → DECISIONS AD-10

## B. Inventory — C-02 (P-2): Checkout Reservation

- ☑ **B1.** Checkout-এ (COD ও prepaid দুটোতেই) atomic inventory reserve হবে, expiry (TTL) সহ — এই মডেলে রাজি? — **APPROVED (2026-12-18) — মডেলমাত্র; TTL/SLA/expiry/callback outcome এই অনুমোদনে অন্তর্ভুক্ত নয়** → DECISIONS AD-11
- ☐ **B2.** TTL কত মিনিট হবে? (মান লিখুন: ______ মিনিট) — এখনো OPEN config সিদ্ধান্ত (**OPEN — অনুমোদন বাকি**)
- ☐ **B3.** COD reservation: admin confirmation-এর SLA কতক্ষণ? (expire/reject হলে release — মান লিখুন: ______) (**OPEN — অনুমোদন বাকি**)
- ☑ **B4.** Prepaid success হলে reservation commit; payment fail/expire হলে release — রাজি? — **APPROVED (2026-12-18) — prepaid নিয়মমাত্র; COD commit timing ও দেরি callback এই অনুমোদনে অন্তর্ভুক্ত নয়** → DECISIONS AD-12
- ☐ **B5.** দেরি payment callback (expiry-র পর) এসে allocation না থাকলে: ☐ auto-refund ☐ ops hold করে গ্রাহককে ফোন ☐ অন্য: ______ (**OPEN — অনুমোদন বাকি; মালিকের admin-led অগ্রাধিকার preferences হিসেবে নথিবদ্ধ, কিন্তু B5-এর চূড়ান্ত নীতি এখনো OPEN**)
- ☑ **B6.** "Valid allocation ছাড়া paid order কখনো confirm নয়" — এই মূল নিয়মে রাজি? — **APPROVED (2026-12-18)** → DECISIONS AD-13: সফল payment একাই order confirm করবে না; confirmation-এর আগে valid allocation বাধ্যতামূলক। Reservation expire হওয়ার পর payment সফল হলে order → `paid_but_unallocated`; admin গ্রাহকের সাথে যোগাযোগ করবে; গ্রাহক অপেক্ষা/বিকল্প পণ্যে রাজি হলে backend নতুন atomic reservation করে তবেই confirm করবে। Inventory validation bypass করা যাবে না, overselling-ও নয়।

## C. Payment Confirmation — C-05 (P-3): Hybrid

- ☐ **C1.** স্বাভাবিক verified prepaid order system auto-confirm করবে — রাজি?
- ☐ **C2.** সন্দেহজনক/high-risk order manual review-তে যাবে — রাজি? Risk সীমা লিখুন (দামের সীমা ৳______, একই phone/order সংখ্যা ______)
- ☐ **C3.** Risk rule configurable (admin setting) থাকবে — রাজি?
- ☐ **C4.** Duplicate payment/webhook processing প্রতিরোধ (idempotency) বাধ্যতামূলক থাকবে — রাজি?

## D. Partial Payment — C-04 (P-4)

- ☐ **D1.** V1 order payment status model থেকে `partially_paid` সরানো হবে — রাজি?
- ☐ **D2.** Payment architecture extensible থাকবে (পরে advance/partial payment যোগ করা যাবে, ledger-ভিত্তিক) — রাজি?

## E. Language — C-07 (P-5)

- ☐ **E1.** বাংলা প্রধান গ্রাহক ভাষা, English মাধ্যমিক — রাজি?
- ☐ **E2.** Website ও Flutter app-এ language switcher থাকবে — রাজি?
- ☐ **E3.** অনুবাদিত (BN+EN) product name ও description থাকবে; অনুবাদ না থাকলে fallback (অন্য ভাষা দেখানো) হবে — রাজি?
- ☐ **E4.** Default locale বাংলা হবে কি? ☐ হ্যাঁ ☐ না, default: ______
- ☐ **E5.** Currency display ভাষা অনুযায়ী: BN হলে ☐ `৳১,৫০০` (বাংলা অঙ্ক) ☐ `৳1,500` (English অঙ্ক) ☐ অন্য: ______
- ☐ **E6.** বাংলা অনুবাদের লোক/প্রক্রিয়া আছে কি? (না থাকলে কবে ঠিক হবে: ______)

## F. Database Infrastructure — C-09 (P-6)

- ☐ **F1.** MongoDB Atlas বা অন্য managed MongoDB (replica-set transaction সমর্থনসহ) ব্যবহার করা হবে — রাজি?
- ☐ **F2.** Budget review-এর পর tier/region (মাসিক খরচের সীমা ৳______ / $______) অনুমোদন করবেন — সীমা লিখুন, ব্যয়বহুল tier আগেই বেছে নেওয়া হবে না।

## G. বাকি Blocking সিদ্ধান্ত (এগুলো ছাড়া schema/API freeze নয়)

- ☐ **G1.** Payment gateway কোনটি বেছে নেবেন? (OQ-18) — নাম: ______ (merchant onboarding শুরু: ☐)
- ☐ **G2.** Courier partner কোনটি? Delivery charge zone-wise? (OQ-20/23) — নাম/মান: ______
- ☐ **G3.** Catalogue taxonomy ও size standard? Opening stock list দেবেন কবে? (OQ-06/07)
- ☐ **G4.** Auth (phone OTP?) ও guest checkout? Checkout field তালিকা? (OQ-08/09/11) — *Update 2026-12-18: প্রযুক্তি হিসেবে **Better Auth APPROVED (AD-15)**; mechanism/session sub-decisions (OD-07) এখনো OPEN*
- ☑ **G5 (partially resolved).** V1 coupon core approved AD-18; campaign/app-exclusive rules and release-on-rejection remain OPEN (OQ-33/OD-11).
- ☐ **G6.** Returns/refund policy (window, কে খরচ দেবে, refund মাধ্যম)? (OQ-29)
- ☐ **G7.** Legal/tax (invoice/VAT/privacy)? (OQ-41)
- ☐ **G8.** Admin role ও refund approval limit? (OQ-44)

---

**মালিকের নাম:** ______________________ **স্বাক্ষর:** ______________________ **তারিখ:** ______________

*A1, A2, B1, B4, B6 ইতিমধ্যে APPROVED (2026-12-18) — `DECISIONS.md` AD-09…AD-13 ও §5 approval log দেখুন। B2, B3, B5-সহ বাকি item গুলো পূরণ করে ফেরত দেওয়ার আগ পর্যন্ত PROPOSED/OPEN-ই ধরা হবে। অনুমোদিত item-গুলো `DECISIONS.md` §5-এ তুলে, প্রভাবিত ডকুমেন্ট আপডেট করে তবেই schema/API freeze বিবেচনা করা হবে।*
