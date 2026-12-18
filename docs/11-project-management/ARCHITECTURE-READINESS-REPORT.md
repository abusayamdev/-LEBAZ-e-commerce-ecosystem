# LEBAZ — Architecture Readiness Report

| Field | Value |
|---|---|
| Document | `ARCHITECTURE-READINESS-REPORT.md` |
| Version | 0.1 (review only — **no decision is approved by this report**) |
| Date | 2026-12-18 |
| Reviewed | P-1…P-6 owner preferences, B-1…B-13 blocking questions, plus cross-checks of `DATABASE-DESIGN`, `DATA-DICTIONARY`, `API-SPECIFICATION`, `SRS`, `INVENTORY-RULES`, `ORDER-LIFECYCLE`, `PAYMENT-FLOW`, `SECURITY-POLICY`, `TESTING-STRATEGY`, `DEPLOYMENT-GUIDE`, `DECISIONS`, `CURRENT-STATUS` |
| Constraints honored | No application code modified, no scaffolding generated, **no schema/API frozen**, scaffold untouched |

## Executive summary (সহজ বাংলা)

সিস্টেমের **দিক (direction) ঠিক আছে**, কিন্তু **বাস্তবায়ন শুরু করার জন্য এখনো প্রস্তুত নয় (NOT READY to freeze/implement)**। কারণটা প্রযুক্তির দুর্বলতা নয় — মূল মডেলগুলো (checkout reservation, hybrid confirmation, BN-primary ভাষা, managed replica MongoDB) যুক্তিসঙ্গত। সমস্যা হলো: (১) কিছু জায়গায় মডেলের **মান (value)** এখনো ঠিক হয়নি — যেমন TTL কত মিনিট, ঝুঁকির সীমা কত; (২) কিছু জায়গায় ডকুমেন্টের মধ্যে **অমিল** আছে — যেমন Data Dictionary-তে reservation expiry field-ই নেই, BN field "optional" লেখা অথচ সিদ্ধান্ত BN প্রধান; (৩) কিছু **বাইরের নির্ভরতা** (gateway, courier, Atlas-এর দাম) ঠিক হয়নি।

মালিক অনুমোদন দেওয়ার আগেই এই report-এর **§7 Gate Checklist** অনুযায়ী সিদ্ধান্তগুলো পূরণ করা দরকার। কোনো technical recommendation-কেই মালিকের অনুমোতি হিসেবে ধরা হয়নি।

## 0. How to read this report — three kinds of statement

| Tag | Meaning |
|---|---|
| **[OWNER-PREFERENCE]** | Owner stated this preference (P-1…P-6). Still **PROPOSED** until explicit final approval. |
| **[TECH-RECOMMENDATION]** | Architect's proposed technical resolution. Not owner-approved; may be accepted, changed, or rejected. |
| **[UNRESOLVED]** | Business value/policy or external fact still missing. Must not be invented in code or schema. |

## 1. Readiness verdict at a glance

| ID | Proposal | Verdict | One-line reason |
|---|---|---|---|
| P-1 | Decision mgmt (no blanket approval) | 🟢 **Ready to approve as process** | Sound governance; only needs owner's explicit adoption |
| P-2 | Checkout reserve + TTL | 🟡 **Conditionally ready** | Model coherent, but TTL/SLA values, delayed-callback outcome, and schema/API fields missing (F-01…F-05) |
| P-3 | Hybrid confirmation | 🟡 **Conditionally ready** | Direction sound; risk thresholds + review-vs-reservation interaction undefined (F-06, F-07) |
| P-4 | Remove `partially_paid` | 🟢 **Ready** | Simple removal, ledger stays extensible; only stale baseline mentions remain (frozen history) |
| P-5 | BN primary + EN secondary | 🟡 **Conditionally ready** | Direction clear; default locale, digit format, BN-required fields, translation ops undefined (F-08…) |
| P-6 | Managed replica-set MongoDB | 🟡 **Conditionally ready** | Correct constraint; tier/region/budget unapproved (B-12) |
| B-1…B-13 | Blocking business questions | 🔴 **Not ready** | Gateway, courier, catalogue, auth, checkout, delivery, returns, legal values all still open — schema/API cannot freeze |

**Overall: NOT READY for implementation or freeze. READY for a structured owner-approval session using `REVISED-APPROVAL-CHECKLIST.md` + §7 of this report.**

---

## 2. P-1…P-6 review (required fields per decision)

### P-1 — Decision management (C-01)

| Field | Content |
|---|---|
| Current proposal | **[OWNER-PREFERENCE]** Unapproved items stay PROPOSED/OPEN; only explicit approvals become APPROVED; no blanket PD-01…PD-15 approval |
| Technical implications | Versioning/traceability discipline: every doc carries AD/PD/OQ tags; `DECISIONS.md` §5 is the single approval log; discovery set frozen as baseline (C-10) |
| Business implications | Owner retains control of every money/stock/policy rule; slower start, but prevents wrong-policy lock-in; approval becomes an explicit, auditable act |
| Risks | Process risk if approvals are given verbally and not recorded (mitigated by checklist signature); stale PD text (e.g. PD-06 old timing) misread as current — see F-11 |
| Dependencies | Owner use of `REVISED-APPROVAL-CHECKLIST.md`; doc updates in same change as each approval |
| Recommended resolution | **[TECH-RECOMMENDATION]** Adopt P-1 as governance rule #1; require per-item checkbox + date + name; prohibit "approved" language in code/docs/PRs until logged |
| Owner approval required | **Yes — explicit adoption of P-1 itself** (checklist A1/A2) |

### P-2 — Checkout inventory reservation with TTL (C-02)

| Field | Content |
|---|---|
| Current proposal | **[OWNER-PREFERENCE]** Atomic reserve at checkout (COD+prepaid), expiry, commit on prepaid success, release on fail/expire, safe delayed-callback handling, never confirm paid without allocation |
| Technical implications | Checkout becomes a transaction boundary: order + all variant allocations + ledger entries + `reservationExpiresAt` must be written atomically (replica-set transaction, P-6). Expiry requires a scheduled job with singleton/leader execution. Webhook commit/release and expiry release race on the same allocation — needs a single-writer guard (status compare-and-set per allocation). Allocation lifecycle (reserved→committed/released/expired) is **not yet a schema entity** — see F-01/F-02 |
| Business implications | Customer promise at checkout becomes real (stock held); abandoned checkouts temporarily remove stock (TTL trades off conversion vs fairness); fake COD orders can lock stock until expiry — needs COD confirmation SLA + duplicate screening; Eid peaks amplify both effects |
| Risks | **Highest-risk proposal in the set.** (1) Slow gateway payment outlives TTL → paid-but-expired callback (needs B-2 outcome). (2) Expiry job vs webhook race → double-release/double-commit if guard missing. (3) COD abuse locks scarce sizes. (4) Manual-review hold (P-3) may outlive TTL → paid order loses allocation while awaiting human (F-06). (5) Clock/TTL is server-side only — client clocks must never drive expiry/displayed countdowns beyond server value |
| Dependencies | B-1 (TTL + COD SLA values), B-2 (delayed outcome), B-4 (gateway callback/refund behavior), P-6 (transactions), P-3 (review interaction) |
| Recommended resolution | **[TECH-RECOMMENDATION]** Approve model + values together: (i) allocation as explicit per-order-item state with CAS transitions `reserved→committed/released/expired`; (ii) expiry job claims allocations atomically (same guard as webhook); (iii) separate **allocationCommit** (money/inventory event) from **fulfilmentConfirmed** (ops event) — they diverge for review-held prepaid orders (F-02); (iv) during manual review, either extend TTL by config or commit allocation at payment and hold fulfilment only. Owner picks (iv) variant |
| Owner approval required | **Yes — model (checklist B1/B4/B6) AND values/outcomes (B2/B3/B5). Model-only approval is not implementation-ready** |

### P-3 — Hybrid prepaid confirmation (C-05)

| Field | Content |
|---|---|
| Current proposal | **[OWNER-PREFERENCE]** Auto-confirm normal verified prepaid; suspicious/high-risk → manual review; risk rules configurable; duplicate payment processing prevented |
| Technical implications | Webhook path must do, in order: verify signature → dedupe by gateway event id → record payment → validate allocation (P-2) → evaluate risk rules → auto-confirm **or** set review flag and hold fulfilment. Duplicate prevention exists at three layers (order idempotency key, payment-initiation key, webhook event key) — API spec states layers 1–2 + "webhooks deduplicated server-side" but initiation-retry-after-expiry semantics are undefined (F-09) |
| Business implications | Fast confirmation for most buyers (conversion/trust); manual queue concentrates human judgment on risk; review latency becomes a customer-visible delay — staffing/SLA for the review queue is a business policy, not a detail |
| Risks | Risk rules without thresholds = either everything reviews (bottleneck) or nothing does (fraud passes). Review-held orders interact with TTL (F-06). Auto-confirm + later admin rejection needs a refund path that currently assumes rail OQ-29 **[UNRESOLVED]** |
| Dependencies | B-3 (risk thresholds), B-1 (TTL during review), B-4 (gateway/webhook semantics), B-13 (who reviews; roles) |
| Recommended resolution | **[TECH-RECOMMENDATION]** Add explicit `reviewState` (none / pending_review / cleared / rejected) separate from fulfilment+payment status; define review rejection = release allocation + refund path; publish owner-set thresholds as config with safe defaults flagged OPEN until set |
| Owner approval required | **Yes — hybrid model (C1/C3/C4) and threshold values (C2)** |

### P-4 — Remove `partially_paid` from V1 (C-04)

| Field | Content |
|---|---|
| Current proposal | **[OWNER-PREFERENCE]** No `partially_paid` in V1 payment-status model; ledger stays extensible for future advance/partial |
| Technical implications | Enum shrinks in `ORDER-LIFECYCLE` §3 + `DATA-DICTIONARY` §3 (done in revision). Ledger design (`payments.kind: charge/refund/adjustment`, multiple records per order) already supports future partials without schema change **only if** order totals vs paid-amount are never conflated — COD amount = total stays simple in V1 |
| Business implications | V1 checkout offers exactly two clear options (COD / full prepaid); advance-as-fraud-control deferred — COD fraud must be handled by phone confirmation + screening (B-3/OQ-26) instead |
| Risks | Low. Residual confusion: stale `partially_paid` mentions survive in frozen discovery docs (history, acceptable) and one stale "schema tension" note in `PAYMENT-FLOW.md` §1 (F-12); SRS FR-PAY-03 wording "partial/refund entries" is ambiguous vs partial *payments* (F-12) |
| Dependencies | B-4 gateway (future advance); none for V1 removal itself |
| Recommended resolution | **[TECH-RECOMMENDATION]** Confirm removal; at freeze, sweep living docs (not discovery baselines) for the word; keep ledger multi-record |
| Owner approval required | **Yes — checklist D1/D2** (low-risk, can be approved early) |

### P-5 — Bengali primary, English secondary (C-07)

| Field | Content |
|---|---|
| Current proposal | **[OWNER-PREFERENCE]** BN primary customer language, EN secondary; switcher on web+Flutter; translated product name/description; fallback when translation missing; currency displayed per selected language |
| Technical implications | Schema fork is real: `DATA-DICTIONARY` still marks `*Bn` fields **optional if bilingual** (lines 33/41/68) — contradicts BN-primary (BN should be required/source, EN the translation, fallback BN→EN). No customer `locale` preference field, no notification-template locale, search/tokenization for BN, hreflang/SEO duplication, and digit-format (বাংলা অঙ্ক vs English digits) are all unspecified (F-08). Currency storage (poisha) is unaffected — display formatting is per-locale client concern, but the *rule* must be fixed before UI freeze |
| Business implications | Largest content commitment in V1: every product/category/policy/SMS/push string needs BN source + EN translation, maintained weekly. Translation staffing/process is a business dependency (B-11), not a dev task. BN-primary likely improves mass-market conversion; EN-secondary keeps SEO/app-store reach |
| Risks | Understaffed translation → fallback shows mixed languages (trust damage); BN font/rendering gaps on low-end devices; SEO duplicate-content if locale routing is naive; testing matrix roughly doubles |
| Dependencies | B-11 (default locale, digit format, translation owner), B-6 (catalogue volume drives translation load), OQ-35 (analytics consent copy in both languages) |
| Recommended resolution | **[TECH-RECOMMENDATION]** At freeze: BN fields required (source of truth), EN nullable with BN→EN fallback at API/presentation layer; persist customer locale; server-driven currency formatting rule per locale (owner picks digit style, checklist E5); include BN in perf/font budgets |
| Owner approval required | **Yes — E1–E6, including the two sub-values (default locale, digit format) and translation capacity** |

### P-6 — Managed replica-set MongoDB (C-09)

| Field | Content |
|---|---|
| Current proposal | **[OWNER-PREFERENCE]** Atlas or equivalent managed MongoDB with replica-set transactions; no expensive tier without budget review |
| Technical implications | Multi-document transactions (checkout reserve/commit, order+ledger) become available — P-2's all-or-none guarantee depends on it. Also affects: backup/PITR offerings, dev/staging topology (transactions need replica-set-like envs even for tests), connection/session handling, transient-error retry. Region choice drives BD latency for checkout/webhook paths |
| Business implications | Recurring monthly cost (tier × region × backup/storage) — must fit OQ-54 envelope not yet set. Managed service trades ops burden for subscription cost; over-tiering wastes budget, under-tiering risks Eid-peak throttling |
| Risks | Choosing tier before volume forecast (OQ-53) → either overspend or bottleneck. Dev environments on standalone Mongo would silently not represent prod transaction behavior (false-green tests) |
| Dependencies | B-12 (tier/region/budget), B-13/OQ-53 volume forecast |
| Recommended resolution | **[TECH-RECOMMENDATION]** Make "replica set + transactions" a hard hosting requirement; approve a *starting* tier+region after budget review with a recorded scale-up trigger; require replica-set dev/staging for transaction-path tests |
| Owner approval required | **Yes — constraint (F1) and budget ceiling/tier (F2)** |

---

## 3. B-1…B-13 review (blocking questions)

| ID | Question | If left undecided | Recommended resolution path | Owner approval |
|---|---|---|---|---|
| B-1 | TTL minutes? COD hold/confirm SLA? | P-2 cannot be coded/tested; fake-COD lock risk unbounded | Owner sets config values; **[TECH-RECOMMENDATION]** separate prepaid TTL (payment window) from COD hold (confirm window), both server-side settings | Values required |
| B-2 | Delayed callback, allocation gone: auto-refund vs ops hold? | Paid customers stranded; support improvises | Depends on gateway refund API (B-4). **[TECH-RECOMMENDATION]** prefer auto-refund via gateway where supported + customer notification; ops hold only as fallback queue | Outcome required |
| B-3 | Risk thresholds (value, velocity)? | Hybrid review either bottleneck or sieve | Owner sets initial thresholds as config; start conservative (review more), tune with data | Values required |
| B-4 | Gateway selection, fees, refund capability, callback semantics? | Payment schema, refund flow, reconciliation all unfrozen; merchant onboarding lead time grows | Owner selects now (longest lead); verify: webhook signing, idempotency keys, refund API, settlement file, sandbox | Selection required |
| B-5 | Courier, zones/charges, coverage, COD settlement? | Checkout totals & COD amount unfrozen | Owner + courier quote; charges become config data (`delivery_zones`) | Values required |
| B-6 | Taxonomy, size standards, opening catalogue? | Product/variant schema cannot freeze | Owner supplies buying range + size standards (see `03-product-categories`) | Input required |
| B-7 | Auth, guest checkout, checkout fields, address dataset? | Customer/order schema forks | Decide per `18` OQ-08/09/11 proposed defaults or alternatives | Decisions required |
| B-8 | Promotions in V1? Stacking? | Pricing engine scope/API unfrozen | Approve coupon+campaign scope or defer explicitly | Decision required |
| B-9 | Returns/refund policy R-01…R-10? | Returns module + refund rails unfrozen | Owner answers line-by-line (`11-returns…` §2) | Policy required |
| B-10 | Legal/tax/VAT/privacy/retention? | Policy pages, invoice, data rules cannot be written | Owner + accountant/legal confirm list | Input required |
| B-11 | Language subs: default locale, digit format, translation owner? | P-5 unimplementable as specified | Owner answers checklist E4/E5/E6 | Values required |
| B-12 | Hosting tier/region/budget? | P-6 constraint correct but unpriced | Budget review → tier approval (F2) | Approval required |
| B-13 | Admin roles, refund limits, reviewers? | RBAC + review queue + maker-checker unfrozen | Owner staffs roles; set refund limit config | Decisions required |

---

## 4. Special-attention analysis

### 4.1 Inventory reservation concurrency — the allocation state machine is underspecified

```mermaid
stateDiagram-v2
    [*] --> reserved: checkout (atomic, TTL set)
    reserved --> committed: payment verified / COD confirmed
    reserved --> released: payment failed / rejected
    reserved --> expired: TTL elapsed (job claims atomically)
    committed --> released: post-commit cancel/reject (MISSING in current diagram)
    expired --> reserved: delayed callback + stock available (re-reserve)
    expired --> refund_or_hold: delayed callback + no stock (OPEN outcome)
```

| Gap | Evidence | Consequence |
|---|---|---|
| No allocation fields in schema docs | `reservationExpiresAt` appears only in report impact tables; absent from `DATA-DICTIONARY` §2.9/§2.10 and `DATABASE-DESIGN` orders/variants rows | Implementer must invent storage — freeze blocker |
| No per-item allocation status | OrderItem snapshot has no allocation state; variant counters alone can't answer "is *this* order's unit still held?" | Expiry/release per order becomes guesswork |
| `Committed` has no exit on cancel | `INVENTORY-RULES` diagram: Committed→Dispatched only; Reserved→OnHand on cancel | Confirmed-then-cancelled orders leak stock counters |
| Expiry job vs webhook race undefined | Docs require both paths; no single-writer/CAS rule stated | Double-transition (commit+expire) possible in naive implementation |
| Multi-variant transaction ordering | All-or-none stated; lock-ordering/deadlock-retry not addressed | **[TECH-RECOMMENDATION]** sort variant ids, retry transient errors — must be in backend design at freeze |

### 4.2 Payment idempotency — three layers exist, retry semantics missing

| Layer | Stated in docs | Missing |
|---|---|---|
| Order creation (`Idempotency-Key`) | `API-SPECIFICATION` §1, `DATA-DICTIONARY` order `idempotencyKey (unique)` ✅ | Key scope/TTL (same key different payload → conflict?) unspecified |
| Payment initiation | Header required ✅ | Retry after initiation failure/expiry: same session or new? New attempt vs original order — unspecified (F-09) |
| Webhook processing | Signature-verified + dedupe ✅; ledger `idempotencyKey (unique, for gateway events)` ✅ | Dedupe key source is provider-dependent (B-4); out-of-order events (success after failure notice) handling unstated |

### 4.3 Delayed gateway callbacks — scenario matrix

| # | Scenario | Safe handling (recommended) | Open owner input |
|---|---|---|---|
| D1 | Success arrives, reservation still valid | Commit + hybrid-confirm path | — |
| D2 | Success arrives after expiry, stock still free | Re-reserve atomically → commit | — (system rule) |
| D3 | Success arrives after expiry, stock gone | **Never confirm** → refund or ops-hold | **B-2 decision** |
| D4 | Duplicate success webhook | Dedupe, no-op (already committed) | — |
| D5 | Failure webhook after success (out-of-order) | Success (verified, later) wins; alert ops; never auto-release committed allocation on stale failure | Gateway ordering guarantee (B-4) |

### 4.4 Payment reconciliation — directionally designed, fields incomplete

| Aspect | Present | Missing |
|---|---|---|
| Daily gateway settlement ↔ paid orders | `PAYMENT-FLOW` §5, admin list | Settlement reference per payment record (only `gatewayRef/gatewayTxnId` in dictionary — mapping to settlement lines undefined) |
| Courier COD remittance ↔ delivered COD | `PAYMENT-FLOW` §3/§5 | Remittance batch reference; short-settlement (courier fee deduction) recording fields |
| Refund matching | Refund = ledger entry ✅ | Refund settlement matching if gateway batches refunds — undefined (B-4 dependent) |
| Cadence/sign-off | Daily proposed, accountant sign-off mentioned | Cadence owner-approved? (OQ-47) |

### 4.5 COD expiration — operational gap

Checkout reservation + COD phone-confirmation creates a window: fake/unreachable orders hold stock until TTL/SLA expiry. Docs state release-on-expiry but **not**: how many confirm attempts, customer notification on expiry ("আপনার order বাতিল হয়েছে, আবার order করুন"), reorder path, or abuse counters per phone (velocity → pre-review). **[UNRESOLVED]** — bundled into B-1/B-3 values + support script needed before launch.

### 4.6 Refund handling — matrix of open rails

|money situation|Allocation consequence|Refund rail|Status|
|---|---|---|---|
|Prepaid paid, delayed callback, no stock (D3)|No allocation; never confirm|Gateway refund API **or** wallet/bank|🔴 B-2 + B-4 + B-9|
|Prepaid auto-confirmed, then risk-review rejects|Release committed allocation (diagram gap F-03)|Gateway refund|🔴 B-3/B-4|
|Prepaid delivered, customer returns|Restock only after inspection|Per returns policy|🔴 B-9|
|COD delivered, customer returns (cash already collected by courier)|Restock after inspection|Customer refund rail (courier collected cash is LEBAZ's after remittance)|🔴 B-9|
|COD failed delivery/RTO|Inspect → restock/quarantine|No customer refund (nothing paid); delivery-charge retention?|🔴 B-5/B-9 (OQ-20)|

---

## 5. Cross-document consistency verification (DB ↔ API ↔ business rules)

| # | Check | Verdict | Evidence |
|---|---|---|---|
| V-01 | Payment status enum: ORDER vs DATA-DICTIONARY vs DATABASE fork | ✅ Consistent (post-revision) | All three now exclude `partially_paid` from V1, note extensible ledger |
| V-02 | Reservation timing: INVENTORY vs ORDER vs PAYMENT-FLOW | ✅ Consistent (owner-preferred direction) | Checkout+TTL everywhere post-revision; VALUES still open |
| V-03 | Reservation timing: DECISIONS PD-06 + discovery `09` I-02 + `18` OQ-14 | ⚠️ Stale-by-design | Old timing survives in register/baselines as history; must be superseded in `DECISIONS.md` on approval (F-11) |
| V-04 | Unpaid auto-cancel 24h vs TTL | 🔴 Conflict unresolved | `18` OQ-26 + discovery propose 24h; technical docs flag alignment OPEN — two timers, one order: owner must reconcile (B-1) |
| V-05 | Schema fields for P-2/P-3 (expiry, allocation status, review flag, confirmedBy) | 🔴 Missing | Absent from `DATA-DICTIONARY` §2.9/§2.10, `DATABASE-DESIGN`, `API-SPECIFICATION` (F-01/F-02/F-09) |
| V-06 | BN language fields vs P-5 | 🔴 Conflict | Dictionary: `*Bn` *optional*; P-5: BN primary/required-source (F-08) |
| V-07 | SRS vs hybrid/checkout models | ⚠️ Partially stale | FR-ORD-03 still generic "verify, confirm"; FR-PAY-03 "partial/refund entries" ambiguous post-P-4 (F-12) |
| V-08 | API: webhook/idempotency/reconciliation endpoints | ⚠️ Outline only | Present as names; payloads, retry/expiry errors, locale, review transitions undefined — expected pre-freeze, must not be mistaken for frozen contract |
| V-09 | C-numbering | ✅ Fixed | ORDER-LIFECYCLE aligned to CURRENT-STATUS (C-05 prepaid, C-06 self-cancel) |
| V-10 | Security invariants (webhook truth, no PAN, RBAC) vs P-2/P-3 flows | ✅ Consistent | Hybrid auto-confirm still requires verified webhook + allocation; no client-trusted path introduced |
| V-11 | Testing strategy vs new risks | ⚠️ Incomplete | Race/idempotency tests required generically; delayed-callback, expiry-race, review-TTL scenarios not enumerated (F-13) |
| V-12 | Deployment (replica set, jobs singleton) vs P-2/P-6 | ✅ Consistent direction | Guide already requires replica set for transactions + leader-elected jobs; tier/region open (B-12) |

## 6. Findings register

| ID | Sev | Finding | Fix at freeze |
|---|---|---|---|
| F-01 | H | No `reservationExpiresAt`/allocation fields in DATA-DICTIONARY/DATABASE-DESIGN | Add per-order + per-item allocation fields & expiry index |
| F-02 | H | Allocation-commit vs fulfilment-confirm events conflated (review-held prepaid) | Separate states/fields; define both transitions |
| F-03 | H | Inventory diagram lacks Committed→release on post-commit cancel | Add transition + ledger `release` from committed |
| F-04 | H | Expiry-job vs webhook race has no single-writer rule | CAS transition on allocation status; loser no-ops |
| F-05 | M | Delayed-callback outcome (refund vs hold) undecided | B-2 decision linked to gateway refund capability |
| F-06 | H | Manual review vs TTL: paid order may expire while awaiting human | Owner picks: extend TTL in review, or commit allocation at payment & hold fulfilment only |
| F-07 | M | Risk thresholds absent; review queue staffing/SLA undefined | B-3 values + B-13 roles |
| F-08 | H | BN fields "optional" vs BN-primary P-5; no locale fields/templates | BN required-source model, EN fallback, locale on customer/content/notification |
| F-09 | M | Payment-initiation retry & API expiry semantics undefined | Define at API freeze (new attempt? extend? new order?) |
| F-10 | M | Reconciliation settlement references undefined | Add settlement/batch refs per provider (B-4/B-5 dependent) |
| F-11 | M | PD-06 (DECISIONS) + `18` OQ-14 + discovery baselines carry superseded timing | Supersede in register on approval; baselines stay frozen history |
| F-12 | L | Stale wording: PAYMENT-FLOW "schema tension" note; SRS FR-PAY-03 "partial" ambiguity | Editorial sweep of living docs at freeze |
| F-13 | M | TESTING lacks enumerated delayed-callback/expiry-race/review scenarios | Add scenario tests to strategy at freeze |
| F-14 | M | COD expiry customer comms/reorder/abuse counters undefined | B-1/B-3 + support script before launch |
| F-15 | M | Currency digit format per locale undefined | Checklist E5 decision |

## 7. Readiness gate — before requesting final approval

**Must be decided/answered by owner (values, not just direction):**

- ☐ B-1 TTL + COD SLA values · ☐ B-2 delayed-callback outcome · ☐ B-3 risk thresholds · ☐ B-11 language subs (default locale, digits, translation owner) · ☐ B-12 Atlas tier ceiling
- ☐ B-4 gateway selection started (longest lead) · ☐ B-5 courier + charges · ☐ B-6 catalogue/size inputs · ☐ B-7 auth/guest/checkout · ☐ B-9 returns policy · ☐ B-10 legal/tax list · ☐ B-13 roles/limits

**Must be added to docs at freeze (technical, after approval — not now):**

- ☐ Allocation schema (F-01/F-02/F-03/F-04) · ☐ API expiry/review/locale semantics (F-09) · ☐ Reconciliation references (F-10) · ☐ DECISIONS supersession (F-11) · ☐ Test scenarios (F-13)

**Safe to approve early (low risk):** P-1 process, P-4 removal.

**Recommended approval sequence:** P-1 + P-4 → gateway/courier selection kickoff (parallel, long lead) → P-2 values (B-1/B-2) → P-3 thresholds (B-3) → P-5 subs (B-11) → P-6 tier (B-12) → remaining B-6…B-10/B-13 inputs → freeze schema/API → implementation.

---

*This report verifies consistency and readiness only. It approves nothing, freezes nothing, and changes no application code or scaffold. Every [TECH-RECOMMENDATION] above requires explicit owner approval before adoption.*
