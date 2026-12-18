# LEBAZ — Database Review Report (Technical Design Audit)

| Field | Value |
|---|---|
| Document | `DATABASE-REVIEW-REPORT.md` |
| Version | **0.2 (2026-12-18 revision)** — restructured to the mandated audit deliverable (Documents Reviewed, collection-by-collection, 8 concurrency scenarios, priority lists, Final Audit Status). Findings DB-01…DB-25 carried forward unchanged; DB-26…DB-30 added. **Audit only. No schema frozen, no models implemented, no decision approved by this report.** |
| Audited | `ERD.md` · `DATA-DICTIONARY.md` v0.2 · `DATABASE-DESIGN.md` · `INVENTORY-RULES.md` · `ORDER-LIFECYCLE.md` · `PAYMENT-FLOW.md` · `SRS.md` · `DECISIONS.md` (paths corrected to reorganized layout: business logic is `07-business-logic/`, SRS is `02-requirements/`) |
| Method | Field-by-field review of all 21 collections (+3 supporting), simulated concurrency/payment/callback timelines, index-by-index analysis, cross-document consistency greps. Severity: 🔴 CRITICAL · 🟠 HIGH · 🟡 MEDIUM · ⚪ LOW |

## Executive summary (সহজ বাংলা)

Database-এর **সার্বিক কাঠামো ভালো** — collection ভাগ, snapshot পদ্ধতি, poisha-হিসাব, ledger ধারণা ঠিক দিকে আছে। কিন্তু এখনই অনুমোদন দিয়ে freeze করা যাবে না, কারণ **৫টি CRITICAL সমস্যা** আছে — যেমন reservation expiry আসলে কোন field দেখে চলবে সেটাই ঠিক নেই, percent discount-এর rounding নিয়ম নেই, refund-এর পর একই order-এ আবার টাকা নেওয়ার পথ খোলা আছে, এবং audit log-এ গোপন তথ্য (password hash, phone) ঢুকে যেতে পারে এমন কোনো নিয়ম নেই।

**রায়: Design টি মালিকের পর্যালোচনার জন্য প্রস্তুত, কিন্তু "অনুমোদনযোগ্য চূড়ান্ত নকশা" হিসেবে এখনো প্রস্তুত নয়।** CRITICAL findings (DB-01…DB-05) ডকুমেন্টে ঠিক করে, তারপর মালিকের মান-সংক্রান্ত সিদ্ধান্ত (TTL, refund outcome ইত্যাদি) নিয়ে তবেই freeze করা উচিত।

## Documents Reviewed

| Document | What was checked |
|---|---|
| [`ERD.md`](ERD.md) | Relationships, embedded-vs-referenced decisions, integrity strategy (CAS/movementKey claims), open points |
| [`DATA-DICTIONARY.md`](DATA-DICTIONARY.md) v0.2 | All 21 collections + supporting: fields, types, required/defaults, validation, indexes/uniques, business rules, enums |
| [`DATABASE-DESIGN.md`](DATABASE-DESIGN.md) | Principles, (superseded) v0.1 collection map, integrity/concurrency §3, environments §4, schema forks §5 |
| [`../07-business-logic/INVENTORY-RULES.md`](../07-business-logic/INVENTORY-RULES.md) | I-01…I-12, unit lifecycle diagram, concurrency obligations, C-02 open sub-decisions |
| [`../07-business-logic/ORDER-LIFECYCLE.md`](../07-business-logic/ORDER-LIFECYCLE.md) | Two-dimensional statuses, snapshot guarantees, transition policies, C-numbering |
| [`../07-business-logic/PAYMENT-FLOW.md`](../07-business-logic/PAYMENT-FLOW.md) | Prepaid/COD sequences, delayed-callback rule, refunds, reconciliation, failure modes |
| [`../02-requirements/SRS.md`](../02-requirements/SRS.md) | FR-CAT/AUTH/ORD/PAY/INV/RET requirements vs dictionary fields |
| [`../11-project-management/DECISIONS.md`](../11-project-management/DECISIONS.md) | AD/PD/OQ statuses — verified unchanged by this audit (PD-06 superseded-in-reports only) |
| [`../11-project-management/CURRENT-STATUS.md`](../11-project-management/CURRENT-STATUS.md) | §8 design record, §9 prior audit record, consistency register C-01…C-12 |

Path note: the audit request cited `docs/06-business-logic/…` and `docs/01-requirements/SRS.md`; actual reorganized paths are `07-business-logic/` and `02-requirements/` (used above).

## Findings register (summary)

| ID | Sev | Area | Finding (short) |
|---|---|---|---|
| DB-01 | 🔴 CRITICAL | Concurrency (§3) | Expiry job-এর ভিত্তি field নেই — embedded item status দিয়ে reliable expiry query হয় না |
| DB-02 | 🔴 CRITICAL | Monetary (§6) | Percent coupon rounding mode/level undefined; free-shipping-এর totals representation undefined |
| DB-03 | 🔴 CRITICAL | Payment (§4) | Succeeded-charge partial-unique, refund-এর পর slot খালি হয়ে যায় → এক order-এ দ্বিতীয় charge সম্ভব |
| DB-04 | 🔴 CRITICAL | Security (§8) | Audit `before/after` Mixed-এ redaction allowlist নেই — hash/PII immutable হয়ে জমা হতে পারে |
| DB-05 | 🔴 CRITICAL | Snapshots (§5) | "Immutable snapshot" বনাম mutable `allocationStatus` একই embedded item-এ; returns-এর জন্য stable lineId নেই |
| DB-06 | 🟠 HIGH | Variants (§2) | Size/colour normalization নেই — `M`/`m`/`Medium`, `Red`/`red` duplicate variant তৈরি করবে |
| DB-07 | 🟠 HIGH | Indexes (§7) | Optional unique field-এ explicit `null` default + sparse unique Mongo-তে duplicate-null violation দেবে |
| DB-08 | 🟠 HIGH | Inventory (§3) | Manual adjustment `reserved ≤ onHand` ভাঙতে পারে; Committed→release path diagram/rules-এ নেই |
| DB-09 | 🟠 HIGH | Concurrency (§3) | Multi-variant transaction lock-ordering/deadlock-retry ও orderNumber sequence generator অনির্দিষ্ট |
| DB-10 | 🟠 HIGH | Payment (§4) | Idempotency scope/payload-mismatch ও payment-retry-after-expiry semantics অনির্দিষ্ট |
| DB-11 | 🟠 HIGH | Payment (§4) | Refund aggregate guard নেই (মোট refund ≤ আসল charge); maker-checker-এ requester≠authorizer নয় |
| DB-12 | 🟠 HIGH | BD/COD (§9) | `cod_collected` event অস্পষ্ট ("remittance/delivery confirmation" slash) |
| DB-13 | 🟠 HIGH | Security (§8) | Guest tracking: sequential order number + phone index দিয়ে enumeration ঝুঁকি |
| DB-14 | 🟠 HIGH | Lifecycle (§10) | Immutable snapshot/audit বনাম privacy erasure — retention/anonymization policy নেই |
| DB-15 | 🟠 HIGH | Collections (§1) | Coupon per-customer limit race; cancel/expire-এ redemption release নিয়ম নেই |
| DB-16 | 🟠 HIGH | BD/Returns (§9) | `returns` supporting collection হিসেবে under-specified (line ref, inspection→movement linkage নেই) |
| DB-17 | 🟡 MEDIUM | Indexes (§7) | Product text/search index অনুপস্থিত; settlementRef index অনুপস্থিত |
| DB-18 | 🟡 MEDIUM | Variants (§2) | Variant deactivate/archive lifecycle (stock/carts থাকলে) ও SKU immutability অনির্দিষ্ট |
| DB-19 | 🟡 MEDIUM | BD (§9) | Upazila বাধ্যতামূলক + area→zone derivation process অনির্দিষ্ট |
| DB-20 | 🟡 MEDIUM | Security (§8) | User block/delete-এ session revocation নিয়ম নেই; `passwordHash` field-selection (select:false) অনির্দিষ্ট |
| DB-21 | ⚪ LOW | Collections (§1) | Unbounded embedded arrays (images/tags/cart items/permissions) — max guardrail নেই |
| DB-22 | 🟡 MEDIUM | Monetary (§6) | Gateway boundary-তে poisha→provider decimal রূপান্তর/rounding অনির্দিষ্ট |
| DB-23 | 🟡 MEDIUM | Lifecycle (§10) | Soft-deleted unique reuse (phone/slug/code) — re-register block হতে পারে |
| DB-24 | ⚪ LOW | Collections (§1) | Category `depth` stored derived field reparent-এ drift করবে |
| DB-25 | ⚪ LOW | Collections (§1) | Settings `Mixed` value-এর type-match শুধু service-নির্ভর; banner placement enum extensibility |
| DB-26 | 🟠 HIGH | Security (§8) | Permission-code catalogue undefined — any regex-valid string can be stored in `roles.permissions`; typo'd codes silently grant nothing, invented codes may grant unintended access if server checks are string-based |
| DB-27 | 🟡 MEDIUM | Indexes (§7) | ERD integrity table still phrases the charge guard as "one succeeded charge/order" without the DB-03 terminal-state correction — stale wording vs §4 recommendation |
| DB-28 | 🟡 MEDIUM | Collections (§1) | `DATABASE-DESIGN.md` §2 v0.1 map (customers/admins/content, separate `order_items (embedded or collection undecided)`) contradicts v0.2 dictionary (unified users, embedded items) — revision note mitigates but §2 remains readable as current |
| DB-29 | 🟡 MEDIUM | Security (§8) | Session refresh rotation/reuse-detection (token family) not designed; TTL deletion erases revoked-session evidence |
| DB-30 | 🟡 MEDIUM | Performance (§7/§10) | Append-only ledgers (movements, audit_logs, notifications) have no archival/partition/retention strategy — unbounded index growth |

---

## 1. COLLECTION DESIGN AUDIT

The 21-collection split is coherent: catalogue (categories/brands/products/variants), stock (inventories/movements), commerce (carts/wishlists/coupons/orders/payments/shipments), identity (users/sessions/roles/addresses), engagement (reviews/notifications/banners), platform (settings/audit_logs). Findings below are the exceptions.

### DB-15 🟠 HIGH — Coupon limit race + redemption release undefined
- **Problem:** `perCustomerLimit` is described as "enforced via orders query + transaction counter", but two concurrent orders for one customer can both read count < limit and both succeed. Cancel/expire after placement: does `redeemedCount` decrease? Unstated.
- **Technical consequence:** Limit bypass under concurrency (exactly during Eid spikes); leaked redemptions shrink usable codes.
- **Recommended solution:** In the placement transaction, first do an atomic conditional increment on the coupon document (`redeemedCount < totalLimit` and validity window check in the same update); per-customer enforcement via a coupon-redemption record keyed `{couponId,userId,orderId}` or counted from orders **inside the same transaction after locking the coupon doc**; define release transitions (cancel/expire/reject → decrement exactly once, guarded by order `couponRedemptionCounted` flag).
- **Affected collections:** coupons, orders.
- **Required document changes:** DATA-DICTIONARY §14/§15 (state the atomic protocol + release rule); INVENTORY/ORDER docs note coupon release on reservation expiry; TESTING add concurrency case.

### DB-21 ⚪ LOW — Unbounded embedded arrays
- **Problem:** `images[]`, `tags[]`, cart/wishlist `items[]`, `permissions[]`, `sizeChart.rows[]`, `authProviders[]` have no maximums.
- **Consequence:** Document bloat/write amplification; a pathological cart (10k lines) degrades the checkout transaction.
- **Recommended:** Technical guardrail maximums at freeze (values are engineering safeguards, set in shared-config/settings, not business policy).
- **Affected:** products, variants, carts, wishlists, roles, users. **Docs:** DATA-DICTIONARY field notes.

### DB-24 ⚪ LOW — Category `depth` drift
- **Problem:** `depth` is stored derived data; reparenting a subtree silently invalidates descendants' depths. No recompute process is defined.
- **Recommended:** Either drop stored `depth` (max depth is small — compute by walking ≤3 parents at write/query) or define subtree recompute in the reparent transaction.
- **Affected:** categories. **Docs:** DATA-DICTIONARY §6.

### DB-25 ⚪ LOW — Settings typed-key discipline
- **Problem:** `value: Mixed` + `valueType` can disagree; nothing prevents arbitrary new keys accumulating.
- **Recommended:** Key allowlist with per-key validator at service layer (already hinted "allowlist" — make it normative: unknown key = write rejection; `valueType` derived from validator, not client-supplied).
- **Affected:** settings. **Docs:** DATA-DICTIONARY §21.

## 2. FASHION VARIANT AUDIT

### DB-06 🟠 HIGH — Size/colour normalization missing; duplicate variants inevitable
- **Problem:** `size` and `colourBn` are free strings. MongoDB unique indexes are byte-exact: `M`, `m`, `Medium`, `Red`, ` red ` all coexist. The compound unique `{productId, size, colourBn}` therefore does not deliver its intended duplicate-variant guard. Cross-product size filtering ("show only size M") also fails if each product spells sizes differently. `sizeChart` rows are display strings with no canonical code to join against.
- **Technical consequence:** Duplicate/near-duplicate variants split stock and reviews; filter faceting fragments ("M (12), m (3), Medium (5)"); exchanges between products confuse size systems.
- **Recommended solution:** Two-layer attribute model — (i) **normalized keys** stored/unique-indexed: `sizeCode` (lowercase canonical code from a per-category size-scale config, e.g. `xs/s/m/l/xl`, `28/30/32`, `free`) and `colourKey` (slug, e.g. `maroon`); (ii) **display labels** `sizeLabelBn/En`, `colourBn/En` for UI/snapshots. Mongoose setters trim/lowercase the keys. Size-scale definitions become catalogue config data (owner supplies per category — B-6).
- **Affected collections:** variants, products (sizeChart rows gain `sizeCode`), orders (snapshot keeps display labels), carts/wishlists (ref only).
- **Required document changes:** DATA-DICTIONARY §8/§9 add `sizeCode`/`colourKey` + normalization rule; ERD note; SRS FR-CAT-02 filter semantics.

### DB-18 🟡 MEDIUM — Variant lifecycle and SKU mutability undefined
- **Problem:** Nothing states: SKU immutable after first stock movement / order; deactivating a variant that has `reservedQty > 0` or sits in carts; archiving a product cascading to variants.
- **Consequence:** Renamed SKUs split ledger history; deactivation mid-reservation strands allocations.
- **Recommended:** SKU immutable post-creation (correct via new variant + archive old); status transition to `inactive` blocked while `reservedQty > 0` (service guard); product archive freezes variant edits and hides all variants storefront-side; carts revalidate variant status at checkout (already implied — make normative).
- **Affected:** variants, products, carts, inventories. **Docs:** DATA-DICTIONARY §8/§9 business rules.

**Verified good:** SKU unique + barcode sparse-unique (subject to DB-07), price/compare-at rules, variant-level price/stock split, image override inheritance.

## 3. INVENTORY CONCURRENCY AUDIT

### Simulated race — final unit, two customers (both prepaid at checkout)

```mermaid
sequenceDiagram
    participant A as Customer A checkout
    participant B as Customer B checkout
    participant DB as MongoDB (txn)
    A->>DB: reserve variant V qty1 (available 1→0) COMMIT
    B->>DB: reserve variant V qty1 → available 0 → ABORT/409
    Note over A,B: Exactly one reservation exists; B never reaches payment
    A->>DB: webhook success → commit allocation (CAS reserved→committed)
    Note over DB: B's retry after A dispatch-out still finds 0 → sold out
```

| Step | Verified behavior of current design |
|---|---|
| Atomic reservation | ✅ Conditional `reservedQty` increment inside transaction, all-lines-or-none (INVENTORY §4) |
| No overselling | ✅ `available ≥ 0` invariant + atomic guard; loser gets 409-style business error |
| Commit/release | ✅ Prepaid commit = allocation-state transition; fail/expire = release (see DB-01/DB-08 for gaps) |
| Duplicate movement prevention | ⚠️ `movementKey` unique sparse planned, but key format per transition (esp. repeated release/return types) is only an example — see DB-08 note in findings §6 |
| Transaction rollback | ✅ By design (replica-set txn, P-6 pending approval); abort leaves no partial counters/ledger — **but** if P-6 lands on single-node hosting, this guarantee silently disappears (deployment must enforce replica set in every env, §10) |
| Concurrent expiry + payment callback | 🔴 Not safely specified — DB-01 |

### DB-01 🔴 CRITICAL — Expiry has no reliable query/state basis in schema
- **Problem:** Expiry is per-allocation (`items[].allocationStatus=reserved` + `reservationExpiresAt` at order level). The proposed expiry index is `{reservationExpiresAt, fulfilmentStatus}` partial. But: (a) a **paid, review-held** prepaid order is also `pending_confirmation` with a past `reservationExpiresAt` if TTL elapsed during review — a fulfilment-keyed sweep would wrongly expire it; (b) querying "orders containing any reserved item" over embedded arrays is a multikey scan with false positives needing per-item filtering; (c) `reservationExpiresAt` is documented "null after commit/release", so the sweep depends on writers never forgetting to null it.
- **Technical consequence:** Either paid orders get expired underneath review (data loss of allocation → forced refund path) or the job must scan broadly and filter in memory (operational cost, missed expiries). This is the single most implementation-critical gap.
- **Recommended solution:** Make expiry allocation-driven, not fulfilment-driven: add order-level `allocationStatus` (`reserved/committed/released/expired`) mirrored atomically with item statuses in the same transaction; expiry job queries `{allocationStatus: reserved, reservationExpiresAt < now}` (single compound index, no partial-filter fragility), then CAS-transitions order+items+counters+ledger. Item statuses remain the detailed truth; order-level field is the job's claim surface.
- **Affected collections:** orders, inventories, inventory_movements.
- **Required document changes:** DATA-DICTIONARY §15 (add `allocationStatus`, redefine expiry index), ERD integrity note, INVENTORY-RULES §4 (job claim rule), ORDER-LIFECYCLE §2 (pending_confirmation row).

### DB-08 🟠 HIGH — Adjustment can break the invariant; missing Committed→release path
- **Problem:** (i) Manual `adjustment` reducing `stockOnHand` below `reservedQty` makes `availableQty` negative — no guard stated. (ii) Unit lifecycle diagram has no exit from `Committed` on cancel/reject-after-commit (e.g. review-rejected prepaid, confirmed COD cancelled): counters would leak `reservedQty` forever.
- **Recommended:** Adjustment guard `stockOnHand ≥ reservedQty` post-adjustment else require paired release first; add `Committed → Released` transition (reservedDelta=−qty, movement `release` with reason `post_commit_cancel`) to diagram + rules.
- **Affected:** inventories, inventory_movements, orders. **Docs:** INVENTORY-RULES §2/§3, DATA-DICTIONARY §10/§11 sign-rule table.

### DB-09 🟠 HIGH — Lock ordering, retry, and order-number generation unspecified
- **Problem:** (i) Multi-variant orders touching variant docs in different orders can deadlock; transaction write-conflicts need bounded whole-transaction retry — neither is specified. (ii) `orderNumber` is "prefix+date+sequence" but no sequence mechanism exists in the design: concurrent placements can collide (unique-index violation surfaced to customers) or leak gaps if time/random-based.
- **Recommended:** Sort variant ids before applying updates inside every transaction; retry transient transaction errors with bounded attempts + jitter (backend design note); generate order numbers from an atomic counter document (`findOneAndUpdate $inc`, per-day key) inside the placement transaction, or use a non-sequential random segment with collision-retry — owner-visible format is a freeze-time choice, uniqueness mechanism is not optional.
- **Affected:** orders, inventories, (new counter mechanism — implementable via a `counters` supporting doc or settings-scoped atomic inc; decide at freeze). **Docs:** DATABASE-DESIGN §3, DATA-DICTIONARY §15, BACKEND-ARCHITECTURE concurrency note.

## 4. PAYMENT AUDIT

### DB-03 🔴 CRITICAL — Partial-unique succeeded-charge guard frees up after refund
- **Problem:** Partial unique `{orderId} where kind=charge AND status=succeeded`. When that charge is later refunded, its status becomes `refunded`/`partially_refunded` — it **leaves the partial index**, freeing the slot for a second `succeeded` charge on the same order.
- **Technical consequence:** A legitimately refunded order (e.g. review rejection) can be charged again by a duplicate/replayed initiation, creating a paid-but-unfulfillable duplicate unless allocation/order logic separately blocks it. The guard stops simultaneous duplicates but not sequential-after-refund duplicates.
- **Recommended solution:** Guard on *history*, not current status: e.g. partial-unique over `{orderId}` where `kind=charge AND status IN (succeeded, refunded, partially_refunded)` (terminal-success family), **plus** a payment-cycle concept: re-payment after refund requires a new cycle id (new order or explicit re-pay transition with fresh allocation). Choose at freeze; do not ship the naive filter.
- **Affected collections:** payments, orders. **Docs:** DATA-DICTIONARY §16 index definition, PAYMENT-FLOW §2/§4.

### DB-10 🟠 HIGH — Idempotency scope and retry semantics undefined
- **Problem:** Three idempotency layers are named (order placement key, initiation key, webhook event key) but: keys are globally unique (two users generating the same key collide); same-key/different-payload behavior undefined; retrying payment initiation after TTL expiry (same order? new attempt? new order?) undefined — this is the D2/D3 delayed-callback fork at API level.
- **Recommended:** Scope keys by actor (`{scopeKey, idempotencyKey}` compound unique, scope = userId or guestTokenHash); store a request hash with the key — payload mismatch → 409; define initiation-retry rules (valid allocation → new attempt on same order; expired allocation → new order required, old order cancelled/expired — customer-visible).
- **Affected:** orders, payments. **Docs:** API-SPECIFICATION §1/§2.3, DATA-DICTIONARY §15/§16.

### DB-11 🟠 HIGH — Refund aggregate guard missing
- **Problem:** Nothing caps Σ(refund amounts per original charge) ≤ charge amount, derives `partially_refunded`, or separates refund *requester* from *authorizer* (`authorizedBy` exists, no requester field, no ≠ rule).
- **Consequence:** Bug or compromised admin path can over-refund; maker-checker unenforceable as designed.
- **Recommended:** Refund creation transactionally checks remaining refundable = charge − Σ(succeeded refunds) ≥ refund amount; set charge `partially_refunded` iff 0 < Σ < charge, `refunded` iff equal; add `requestedBy` and enforce `requestedBy ≠ authorizedBy` above the (OPEN) limit; both actors audit-logged.
- **Affected:** payments, orders, returns. **Docs:** DATA-DICTIONARY §16, PAYMENT-FLOW §4.

**Verified good:** webhook-as-truth, signature verification, append-only ledger, no-PAN by design, COD amount snapshot on shipment.

## 5. ORDER SNAPSHOT AUDIT

### DB-05 🔴 CRITICAL — Immutable snapshot vs mutable allocation; no stable line identity
- **Problem:** `items[]` is declared immutable snapshot, yet `allocationStatus` mutates per item across its lifecycle — the dictionary never carves out this exception, so an implementer either freezes allocation (breaking P-2) or mutates "immutable" history (breaking auditability). Separately, returns/reviews need to reference a specific line forever; the design has no stable line id (array index is fragile if items ever reorder; `returns.items[].orderItemRef` is undefined).
- **Technical consequence:** Returns/refund-per-line and review verified-purchase linkage cannot be implemented reliably; snapshot-integrity tests will be ambiguous.
- **Recommended solution:** Split semantics explicitly in schema docs: snapshot fields (`sku, names, variantLabel, unitPricePoisha, qty, lineTotalPoisha`) immutable-after-create (no update path); operational fields (`allocationStatus`) mutable **only** via the allocation CAS transitions. Add immutable `lineId` (ObjectId) generated per item at placement; returns and reviews reference `lineId`.
- **Affected collections:** orders, returns, reviews, inventory_movements (orderId+lineId in movementKey).
- **Required document changes:** DATA-DICTIONARY §15 (lineId + mutability carve-out), §23 returns (lineId), §18 reviews (lineId), ORDER-LIFECYCLE §5 guarantee wording.

**Verified good (with DB-02 caveat):** catalogue edits/deletes cannot rewrite price/name/address/charge snapshots; coupon snapshot + totals stored; address snapshot includes area names; provenance refs nullable after archival.

## 6. MONETARY AUDIT

### DB-02 🔴 CRITICAL — Percent rounding and free-shipping representation undefined
- **Problem:** (i) `percent` coupons are basis points with **no rounding rule**: 10% of ৳333.33 subtotal = 33,333.3 poisha — round half-up? floor? per-line or on subtotal? (ii) `free_shipping` coupons: totals equation is `total = subtotal − discount + delivery`. Is the waived delivery inside `discountPoisha` (with gross `deliveryChargePoisha` retained) or is `deliveryChargePoisha` stored as 0? Both are defensible; mixing them breaks reconciliation and customer-facing breakup.
- **Technical consequence:** Off-by-one-poisha totals, gateway amount ≠ order total failures, refund arithmetic disputes (refund of discount portion), support-visible mismatches between quote and charge.
- **Recommended solution:** **[TECH-RECOMMENDATION]** Compute percent discount **once on the subtotal**, round **half-up to the nearest poisha**, then apply `maxDiscountPoisha` cap; for free shipping add explicit `shippingDiscountPoisha` to the breakup (equation: `total = subtotal − discount − shippingDiscount + deliveryChargePoisha`), keeping gross delivery charge visible. Owner must confirm rounding/representation (money policy, checklist-level).
- **Affected collections:** coupons, orders. **Docs:** DATA-DICTIONARY §14/§15, SRS pricing FRs, API quote shape, PAYMENT-FLOW refund math.

### DB-22 🟡 MEDIUM — Gateway poisha→decimal boundary rounding unspecified
- **Problem:** Gateways typically charge in taka decimal strings; conversion from integer poisha is exact (÷100) only if formatted carefully — float formatting can produce 333.3299999-type defects. Provider choice (B-4) determines format/rounding.
- **Recommended:** Adapter contract at freeze: format from integer poisha via string arithmetic (no floats), verify echoed amount equals order total before marking paid (already required — make the formatting rule explicit).
- **Affected:** payments (adapter), orders. **Docs:** PAYMENT-FLOW adapter note, API webhook section.

**Verified good:** integer-poisha everywhere, line-total and totals equations stated, compare-at excluded from totals, COD amount = total snapshot check.

## 7. INDEX AUDIT

| Index (collection) | Query supported | Unique / compound / partial verdict | Write overhead |
|---|---|---|---|
| `phoneE164` (users) | Login/lookup by phone | Unique ✅ correct | Low (point writes) |
| `email` (users) | Email lookup | ⚠️ sparse-unique + explicit nulls → DB-07 | Low |
| `refreshTokenHash` (sessions) | Token lookup per request | Unique ✅ | Low |
| `userId+expiresAt` + TTL `expiresAt` (sessions) | User session list; TTL purge | Compound ✅; TTL separate ✅ | Low |
| `{userId}` partial-default (addresses) | Default-address resolution | Partial ✅ direction; filter must use `deletedAt: {$exists:false}` consistently (see DB-07 family) | Low |
| `slug` (categories/brands/products) | SEO routing | Unique ✅ each | Low |
| `parentId+sortOrder+isPublished` (categories) | Tree/children listing | Compound ✅ | Low |
| `categoryId+status`, `brandId+status` (products) | PLP filters | Compound ✅ | Medium (catalogue writes are rare) |
| **(missing) text index** products `nameBn/En` | Search (FR-CAT-02) | 🔴 DB-17: regex/skip scans will not scale; add weighted text index or Atlas Search decision at freeze | Medium-high on product writes (acceptable, catalogue is write-rare) |
| `sku`, `barcode` sparse (variants) | SKU/barcode lookup | ⚠️ barcode null pitfall DB-07; compound `{productId,size,colourBn}` needs DB-06 normalized keys first | Low |
| `variantId` (inventories) | Txn point update | Unique ✅ | Low |
| `movementKey` sparse (movements) | Idempotent transition dedupe | ⚠️ DB-07 nulls; also key format per transition-type ambiguity (DB-08 family) | Medium (every stock change) |
| `variantId+createdAt`, `orderId` (movements) | Ledger audit/range | Compound ✅ | Medium — justified, append-only |
| `userId`/`guestTokenHash` sparse (carts) | Active-cart fetch | ⚠️ DB-07 nulls (the *other* field is null on every doc by design!) | Low |
| `code` (coupons) | Coupon lookup | Unique ✅ | Low |
| `orderNumber`, `idempotencyKey` (orders) | Tracking; placement dedupe | Unique ✅ (scope per DB-10) | Low |
| `customerSnapshot.phoneE164` (orders) | Admin phone search/guest lookup | Non-unique ✅ but PII index — see DB-13; recommend hashed-phone auxiliary index | **Highest on orders** (every order write maintains ~8 indexes) — justified for ops queues, but `fulfilmentStatus+createdAt` + `paymentStatus+createdAt` + `reviewState+createdAt` overlap partially; at freeze consider merging review into fulfilment compound `{fulfilmentStatus, reviewState, createdAt}` |
| `{reservationExpiresAt, fulfilmentStatus}` partial (orders) | Expiry sweep | 🔴 Wrong keys — DB-01 (must key allocation, not fulfilment) | Medium |
| `idempotencyKey`, `{provider,gatewayTxnId}` sparse, `orderId+createdAt`, `status+createdAt` (payments) | Dedupe; per-order ledger; reconciliation scans | ⚠️ sparse-null DB-07; `{provider,gatewayTxnId}` must also be partial (exists+non-null) | Medium (payment writes are money-critical paths; justified) |
| partial `{orderId}` succeeded-charge (payments) | One-successful-charge guard | 🔴 DB-03 (filter must include refunded terminal states) | Low |
| `settlementRef` (payments/shipments) | Settlement matching | 🔴 **Missing** — DB-17: add `{settlementRef}` non-unique (or `{provider,settlementRef}`) at freeze | Low |
| `orderId`, `{courierCode,consignmentId}` (shipments) | Order→shipment; courier lookup | Unique ✅ compound ✅ | Low |
| `{userId,orderId,productId}` (reviews) | One-review-per-purchase guard | Unique ✅ (semantics per DB-05 lineId — consider `{userId,lineId}` once lineId exists) | Low |
| `status+createdAt` (notifications) | Retry worker claim | Compound ✅; add `channel` if workers split per channel | Medium (high-volume collection) |
| `key` (settings) | Config read | Unique ✅ | Negligible |
| `{entityType,entityId,createdAt}` etc. (audit_logs) | Entity history; actor history | Compound ✅ | Medium; audit is append-only so overhead is inherent and accepted |

### DB-07 🟠 HIGH — Sparse-unique + explicit nulls will violate on the second null
- **Problem:** Dictionary sets optional unique fields' defaults to `null` and indexes them "unique sparse". In MongoDB, a **sparse** index skips documents *missing* the field — a document with the field **present as null is indexed**. Two users with `email: null` (explicit) collide on the second insert.
- **Technical consequence:** Registration/cart/session creation failures in patterns the dictionary itself prescribes. Affects `users.email`, `variants.barcode`, `carts.userId/guestTokenHash` (every cart has exactly one null of the pair!), `inventory_movements.movementKey`, `payments.gatewayTxnId`, `orders.guestTokenHash`.
- **Recommended solution:** Standardize: (i) **omit** unset optional-unique fields (no explicit nulls in stored docs), and/or (ii) use **partial unique indexes** with `filterExpression: {field: {$exists:true, $ne:null}}`. Pick one convention, state it in §1 conventions, apply to every sparse-unique above. (Compound `{provider,gatewayTxnId}` needs the partial filter on both fields.)
- **Affected collections:** users, variants, carts, inventory_movements, payments, orders.
- **Required document changes:** DATA-DICTIONARY §1 conventions + each affected index line; ERD integrity table.

### DB-17 🟡 MEDIUM — Missing search and settlement indexes
- **Problem:** No text/search index on products (BN/EN names) despite FR-CAT-02 search MUST; no index on `settlementRef` for reconciliation matching.
- **Recommended:** At freeze choose: weighted text index on `nameBn/nameEn/shortDescBn/En` (simple, write cost on catalogue only) vs Atlas Search (P-6 platform dependent); add `{settlementRef, status}` to payments.
- **Affected:** products, payments. **Docs:** DATA-DICTIONARY §8/§16, SRS FR-CAT-02 note.

## 8. SECURITY AUDIT

### DB-04 🔴 CRITICAL — Audit `before/after` can immutably store secrets/PII
- **Problem:** `before/after: Mixed` with only "redaction before write (service rule)" — no field list. `users` changes would copy `passwordHash`, `authProviders[].subject`, phone/address into an immutable, widely-readable (by admins) collection.
- **Technical consequence:** Credential/PII sprawl into the least-protected collection; erasure (DB-14) becomes impossible without breaking audit integrity; breach blast radius grows.
- **Recommended solution:** Define an audit **allowlist** per entity type (e.g. status/price/stock/role fields only), explicit **blocklist** (`passwordHash, refreshTokenHash, authProviders.subject, *Token*, rawWebhookRef, full phone/address — store masked or hashed refs`), and test fixtures asserting secrets never appear. `reason` required for sensitive actions stays.
- **Affected collections:** audit_logs, users, sessions, payments. **Docs:** DATA-DICTIONARY §22, SECURITY-POLICY audit section, SRS §3.7.

### DB-13 🟠 HIGH — Guest tracking enumeration surface
- **Problem:** `orderNumber` is human-readable (and likely sequential per DB-09 concern) + `customerSnapshot.phoneE164` is indexed for lookup. If guest tracking accepts phone+orderNumber (OQ-09 still OPEN), anyone knowing/guessing the pair reads another customer's address/phone/items.
- **Recommended:** Guest detail access requires the high-entropy guest token (hashed at rest, as designed) or OTP-verified phone — phone+orderNumber, if offered at all, returns only a masked summary (status + last-4 phone). Make order numbers non-sequential (random segment) regardless. Decide in OQ-09 — schema already supports either via `guestTokenHash`.
- **Affected:** orders, users (OTP). **Docs:** DATA-DICTIONARY §15 business rules, API tracking endpoint, SRS FR-ORD-04.

### DB-20 🟡 MEDIUM — Session lifecycle on account restriction unspecified
- **Problem:** Blocking/disabling a user or resetting credentials does not state that existing `sessions` are revoked; `passwordHash` field-selection (`select: false`) is not stated anywhere in the dictionary.
- **Recommended:** Normative rules: on block/disable/password-change → revoke all sessions (set `revokedAt`/delete) in the same transaction; credential fields excluded from queries by default at Mongoose schema level.
- **Affected:** users, sessions. **Docs:** DATA-DICTIONARY §2/§3.

**Verified good:** hash-only tokens (sessions/guest), no-PAN payments, deny-by-default RBAC intent, consent-gated notifications, audit actor+requestId correlation.

## 9. BANGLADESH E-COMMERCE AUDIT

### DB-12 🟠 HIGH — COD "collected" event is ambiguous in two documents
- **Problem:** SRS FR-PAY-01 says `cod_collected` on "courier remittance/delivery confirmation" (slash = two different events). PAYMENT-FLOW diagram sequences delivery+collect → remittance → `cod_collected`. The dictionary payment ledger doesn't state when the COD `charge` entry is created (at dispatch as receivable? at collection? at remittance?).
- **Consequence:** Reconciliation (DB-17) can't define "expected cash" — delivered-but-not-remitted cash looks missing, or remitted-but-unmatched cash looks extra; COD aging reports differ by interpretation.
- **Recommended:** **[TECH-RECOMMENDATION]** Define `cod_collected` ≡ courier **remittance received & matched** (finance event); parcel delivery is a *shipment* status only. COD payment ledger entry created at remittance matching (kind=charge, method=cod, settlementRef=shipment settlement). Owner/ops confirm (B-5 courier cycle).
- **Affected:** payments, shipments, orders. **Docs:** SRS FR-PAY-01, PAYMENT-FLOW §3/§5, DATA-DICTIONARY §16.

### DB-16 🟠 HIGH — `returns` is under-specified relative to its neighbours
- **Problem:** Returns live in the dictionary as a one-line supporting collection, while inventory_movements expect `returnId` linkage and payments expect refund linkage. Missing: stable line reference (DB-05), inspection→movement mapping (resalable→`return_in`, defective→quarantine path has no movement type `quarantine_out` counterpart rule — actually listed in enum, but who/when writes it undefined), exchange linkage (new shipment/order refs), cost fields already partially there (`costs{}`).
- **Recommended:** Promote `returns` to a full §-section with fields mirroring §18 rigor: `lineId+qty+reason` lines, `status` per §24, `inspectionOutcome`, `outcomeMovements[]` refs, `exchangeOrderId?`, `refundPaymentId?`, `requestedBy`, timestamps — policy values (window/payer/rail) stay OPEN OQ-29.
- **Affected:** returns, inventory_movements, payments, orders. **Docs:** DATA-DICTIONARY §23 → full section, ERD (already linked), INVENTORY-RULES return flows.

### DB-19 🟡 MEDIUM — Upazila requirement and zone derivation process
- **Problem:** `upazilaId` is required on every address with no escape hatch for areas the dataset models only to union/ward level; zone derivation (area→zone→charge) is asserted but the mapping's home (`area_refs.zoneCode` per level? district-level mapping table?) and its update process (re-zoning mid-flight orders — snapshot protects placed orders ✅) are undefined.
- **Recommended:** Dataset governance note at freeze: leaf level selectable is locality-appropriate per division (upazila **or** union/ward node with `level` recorded); zone assigned at the highest mapped ancestor, snapshotted onto the order's address (already `zoneCode` in snapshot ✅ — state the derivation source).
- **Affected:** addresses, area_refs, delivery_zones, orders. **Docs:** DATA-DICTIONARY §4/§23 (OQ-11/OQ-20 links already present — add process note).

**Verified good:** BD phone pattern covers 013–019; area chain + name snapshots; COD amount snapshot immutability; RTO/inspection stock paths exist conceptually.

## 10. DATA LIFECYCLE AUDIT

### DB-14 🟠 HIGH — Immutability vs privacy/erasure is unresolved (legal gate)
- **Problem:** Orders (name/phone/address snapshots), payments, movements, and audit logs are designed immutable/append-only — correctly for financial history — but no retention, anonymization, or erasure process exists (OQ-41 OPEN). A GDPR-style/DPO erasure request (or BD data-protection duty once advised) cannot be honored without corrupting financial history, and backups multiply the copies.
- **Technical consequence:** Freeze now locks in either unlawful retention or a future schema-breaking purge. Audit `before/after` (DB-04) widens the surface.
- **Recommended:** Owner/legal decision before freeze: retention schedule per collection + anonymization method (e.g. snapshot PII pseudonymized after statutory period, financial amounts/statuses retained) + backup expiry alignment. Schema impact is small if decided now (e.g. `piiAnonymizedAt` markers), large if retrofitted.
- **Affected:** orders, payments, audit_logs, users, notifications, backups (ops). **Docs:** DATA-DICTIONARY §25, SECURITY-POLICY §5, DEPLOYMENT-GUIDE backup section.

### DB-23 🟡 MEDIUM — Soft-delete vs unique reuse
- **Problem:** Global uniques (phone, slug, SKU, coupon code, barcode) on soft-deleted/archived docs block legitimate reuse (customer re-registers with same phone after account deletion; admin recreates a mistakenly archived category slug).
- **Recommended:** Decide per collection: partial-unique filters excluding soft-deleted for *reusable* identifiers (phone/slug) vs lifetime-unique for financial/provenance ids (SKU, gateway txn). State the choice per index at freeze.
- **Affected:** users, categories, brands, products, variants, coupons. **Docs:** DATA-DICTIONARY index lines + §1 conventions.

**Verified good:** archive-over-delete for catalogue; order snapshots survive referent deletion; sessions/guest-carts have TTL expiry; append-only ledgers preserve financial history.

---

## 11. Critical findings (must fix in documents before freeze)

| ID | Fix in one line |
|---|---|
| DB-01 | Order-level `allocationStatus` as expiry-job claim surface; job keys allocation, never fulfilment |
| DB-02 | Percent rounding rule + free-shipping representation (`shippingDiscountPoisha`) — owner confirms money policy |
| DB-03 | Succeeded-charge guard must cover refunded terminal states (or payment-cycle key) |
| DB-04 | Audit allowlist/blocklist redaction normative |
| DB-05 | Snapshot mutability carve-out + stable `lineId` on order items |

## 12. Recommended changes (HIGH/MEDIUM, grouped for the freeze edit)

1. **Normalization:** variant `sizeCode`/`colourKey` + setters (DB-06); sparse-unique convention → partial filters + omit-nulls (DB-07).
2. **Inventory guards:** adjustment floor, Committed→release transition, lock ordering + txn retry, order-number mechanism (DB-08/DB-09).
3. **Payments:** idempotency scoping + retry semantics (DB-10), refund aggregate + maker-checker (DB-11), COD-collected definition (DB-12).
4. **Security/privacy:** guest-tracking credential rule (DB-13), session revocation + credential field-selection (DB-20), retention/anonymization decision (DB-14).
5. **Commerce completeness:** coupon atomic limits + redemption release (DB-15), full `returns` spec (DB-16), search + settlement indexes (DB-17), variant lifecycle (DB-18), area/zone governance (DB-19), gateway amount formatting (DB-22), soft-delete unique reuse (DB-23).
6. **Editorial sweep at freeze:** DB-21/DB-24/DB-25 guardrails; stale wording (`PAYMENT-FLOW` "schema tension" note, SRS FR-PAY-03 "partial" ambiguity, DATABASE-DESIGN v0.1 map rows superseded).

## 13. Remaining business questions (owner decisions this audit cannot make)

| # | Question | Blocks |
|---|---|---|
| Q1 | Percent-discount rounding mode + free-shipping representation approval (DB-02) | Money math freeze |
| Q2 | Delayed-callback outcome: auto-refund vs ops hold (B-2) | Payment/refund flows |
| Q3 | TTL minutes + COD confirmation SLA + unpaid-timer alignment (B-1) | Expiry design values |
| Q4 | Risk thresholds for hybrid review (B-3) | reviewState triggers |
| Q5 | Gateway selection + refund capability + settlement format (B-4) | Payments/reconciliation fields |
| Q6 | Courier, COD remittance definition/cycle, delivery charges (B-5) | DB-12 event definition, shipments |
| Q7 | Size scales + colour vocabulary per category (B-6) | DB-06 normalized keys |
| Q8 | Retention/anonymization schedule + legal duties (DB-14, OQ-41) | Lifecycle design |
| Q9 | Reviews activation in V1 (OQ-31) | `reviews` collection go-live |
| Q10 | Coupon redemption-on-cancel business rule (DB-15 release semantics) | Coupon counters |
| Q11 | Soft-delete identifier reuse policy (DB-23) | Unique index filters |

## 14. Database readiness assessment

| Dimension | Rating | Basis |
|---|---|---|
| Collection structure (21 + supporting) | 🟢 Ready | Coherent boundaries; embedded/ref choices justified (ERD §2) |
| Fashion variant model | 🟡 Fixable | DB-06 normalization + DB-18 lifecycle needed |
| Inventory consistency design | 🟡 Fixable | Direction right; DB-01/DB-08/DB-09 must be written in before freeze |
| Payment integrity design | 🟡 Fixable | DB-03/DB-10/DB-11 guards required; provider facts pending (B-4) |
| Monetary correctness | 🔴 Not ready | DB-02 rounding/representation undecided |
| Index design | 🟡 Fixable | Mostly sound; DB-07 convention + DB-17 gaps |
| Security/privacy design | 🟡 Fixable | DB-04/DB-13/DB-14/DB-20 must be normative |
| BD-commerce fit | 🟡 Fixable | DB-12/DB-16/DB-19; policy values open (B-5/B-9) |
| Lifecycle/retention | 🔴 Not ready | DB-14 legal decision absent |

## 15. Additional findings from this revision (DB-26…DB-30)

### DB-26 🟠 HIGH — Permission-code catalogue undefined
- **Problem:** `roles.permissions[]` accepts any string matching `^[a-z]+:[a-z_]+$` (two examples given). No canonical catalogue, no versioning, no seed matrix (which of customer/super_admin/admin/packer gets which codes).
- **Technical consequence:** Typo'd codes silently deny access (fail-closed, confusing) or, worse, a future server check written against an invented code grants access nobody reviewed (fail-open). RBAC cannot be tested against an undefined catalogue.
- **Recommended solution:** Freeze-time permission catalogue as code-owned constant list + seed roles matrix (owner approves the matrix, B-13); store only catalogue codes (validate membership at write).
- **Affected collections:** roles, users. **Docs:** DATA-DICTIONARY §5, SECURITY-POLICY, SRS admin FRs. **Owner approval required:** Yes — role×permission matrix (business staffing decision).

### DB-27 🟡 MEDIUM — ERD integrity wording stale vs DB-03
- **Problem:** ERD §4 still describes the guard as "one succeeded charge/order" partial-unique without the terminal-state (refunded) correction required by DB-03.
- **Recommended:** Align ERD wording with the DB-03 fix when applied.
- **Affected:** payments (via ERD). **Docs:** ERD §4.

### DB-28 🟡 MEDIUM — DATABASE-DESIGN §2 contradicts v0.2 dictionary
- **Problem:** The v0.1 collection map still lists `customers`/`admins`, separate-or-embedded `order_items`, `content`, and EN-first product fields. A revision banner notes supersession, but §2 remains fully readable as current design.
- **Consequence:** Implementers/readers can follow the wrong map (split users, separate order items) — exactly the inconsistency this audit is meant to catch.
- **Recommended:** At freeze, replace §2 map with the v0.2 21-collection map (or move §2 into a clearly-labelled historical appendix). No schema decision implied — editorial alignment only, after owner approval of v0.2.
- **Affected:** all collections (documentation). **Docs:** DATABASE-DESIGN §2.

### DB-29 🟡 MEDIUM — Session rotation/reuse detection not designed
- **Problem:** Sessions storecurrent refresh hash + expiry; rotation, reuse-of-old-token detection (token-family revocation), and post-revocation evidence retention are unspecified. TTL deletion also erases revoked-session records at expiry.
- **Recommended:** At freeze define rotation semantics (each refresh mints new hash, old hash retained briefly as spent marker or family id), reuse → revoke family; audit-log revocations (DB-04 allowlist applies).
- **Affected:** sessions, users. **Docs:** DATA-DICTIONARY §3, SECURITY-POLICY.

### DB-30 🟡 MEDIUM — No archival strategy for append-only growth
- **Problem:** `inventory_movements`, `audit_logs`, `notifications` grow unboundedly with per-collection indexes; no archival/partition/cold-storage or retention-tier design (retention *periods* are Q8/B-legal, but the *mechanism* is a design gap independent of values).
- **Recommended:** Design note at freeze: archival mechanism (e.g. nightly export + move to object storage, indexes on hot window only) once retention values are approved; never TTL-delete financial ledgers.
- **Affected:** inventory_movements, audit_logs, notifications, payments. **Docs:** DATABASE-DESIGN §4 lifecycle, DEPLOYMENT-GUIDE backups.

## 16. Collection-by-collection findings

| Collection | Verdict | Findings |
|---|---|---|
| users | 🟡 Fixable | DB-07 email-null, DB-20 session-revocation/select:false, DB-23 phone reuse; auth fork OQ-08 open |
| sessions | 🟡 Fixable | DB-29 rotation/reuse undefined |
| addresses | 🟢 Sound* | DB-19 upazila/zone process (*values OPEN OQ-11/20) |
| roles | 🟠 Fix needed | DB-26 permission catalogue/matrix undefined |
| categories | 🟢 Sound | DB-24 depth drift (LOW) |
| brands | 🟢 Sound | — |
| products | 🟡 Fixable | DB-06 size-chart keys, DB-17 text index missing, DB-21 image/tag bounds |
| variants | 🟡 Fixable | DB-06 normalization (HIGH), DB-07 barcode nulls, DB-18 lifecycle |
| inventories | 🟡 Fixable | DB-08 adjustment guard |
| inventory_movements | 🟡 Fixable | DB-07 movementKey nulls, DB-30 archival; sign rules otherwise sound |
| carts | 🟡 Fixable | DB-07 dual-null sparse uniques (both fields null on every doc by design) |
| wishlists | 🟢 Sound | DB-21 bounds only |
| coupons | 🟠 Fix needed | DB-02 rounding (CRITICAL), DB-15 limit race/release |
| orders | 🔴 Not ready | DB-01 expiry surface, DB-02 totals representation, DB-05 snapshot/lineId, DB-09 number generation, DB-10 idempotency scope, DB-13 tracking |
| payments | 🔴 Not ready | DB-03 charge guard (CRITICAL), DB-07 txn nulls, DB-10/DB-11 retry+refund aggregates, DB-17 settlement index |
| shipments | 🟡 Fixable | DB-12 COD event/settlement ownership clarification |
| reviews | 🟡 Fixable | DB-05 lineId linkage; activation OPEN OQ-31 |
| notifications | 🟢 Sound | DB-30 growth/archival (MEDIUM) |
| banners | 🟢 Sound | DB-25 placement extensibility (LOW) |
| settings | 🟢 Sound | DB-25 typed-key allowlist (LOW) |
| audit_logs | 🔴 Not ready | DB-04 redaction (CRITICAL) |
| *(supporting)* area_refs / delivery_zones / returns | 🟡 Fixable | DB-16 returns under-specified (HIGH), DB-19 zone process |

## 17. Required concurrency scenarios — evaluation

| # | Scenario | Handled safely today? | Missing safeguard (finding) |
|---|---|---|---|
| S1 | Two customers buy final item simultaneously | ✅ **Yes, by design** — atomic conditional reserve inside txn; loser aborts/409 before payment; no oversell | Lock-ordering + txn retry still to specify (DB-09) |
| S2 | Customer reserves, never completes payment | 🟡 **Mostly** — TTL expiry releases (job), order → cancelled | Job claim surface (DB-01), scan interval/lag, customer notice + reorder path (Readiness F-14) |
| S3 | Reservation expires while payment callback arrives | 🔴 **No** — outcome depends on which writer wins; paid-but-expired path exists (D3) but expiry-vs-webhook CAS + claim surface undefined | DB-01 (+ B-2 outcome Q2) |
| S4 | Same payment callback received multiple times | ✅ **Yes, directionally** — signature verify + event-key dedupe + one-commitment invariant | Initiation-retry keys (DB-10); dedupe key source provider-dependent (B-4) |
| S5 | Same inventory movement attempted twice | 🟡 **Partially** — `movementKey` unique planned | Key format must be deterministic per transition incl. sequence for repeat types (return_in); null-collapse DB-07; allocation CAS is primary guard (DB-01) |
| S6 | Order transaction fails halfway | ✅ **Yes if replica-set txn (P-6) is actually provisioned** — abort rolls back order+counters+ledger atomically | On single-node hosting the guarantee silently vanishes; env parity required (P-6/B-12) + orderNumber collision retry (DB-09) |
| S7 | Order cancelled after reservation | 🟡 **Partially** — reserved→release described; committed→release missing | DB-08 (diagram + rules), coupon release DB-15, customer notice |
| S8 | Refund requested after successful payment | 🟡 **Directionally, not safely** — ledger refund entry + approval sketched | Aggregate cap + maker-checker (DB-11), charge-guard-after-refund (DB-03), rail/timeline OPEN (Q2/B-4/B-9) |

## 18. Priority lists (consolidated)

**🔴 CRITICAL (fix in documents before any freeze):** DB-01 expiry claim surface · DB-02 rounding/free-shipping representation · DB-03 charge guard after refund · DB-04 audit redaction · DB-05 snapshot mutability + lineId.

**🟠 HIGH (fix in same freeze revision):** DB-06 normalization · DB-07 sparse-unique/null convention · DB-08 adjustment guard + committed-release · DB-09 lock ordering/retry + order numbers · DB-10 idempotency scope/retry · DB-11 refund aggregates + maker-checker · DB-12 COD-collected definition · DB-13 guest-tracking credential · DB-14 retention/anonymization decision · DB-15 coupon atomic limits · DB-16 returns full spec · DB-26 permission catalogue/matrix.

**🟡 MEDIUM:** DB-17 search/settlement indexes · DB-18 variant lifecycle/SKU immutability · DB-19 area/zone governance · DB-20 session revocation on block · DB-22 gateway amount formatting · DB-23 soft-delete unique reuse · DB-27 ERD stale guard wording · DB-28 DATABASE-DESIGN §2 alignment · DB-29 session rotation/reuse · DB-30 ledger archival mechanism.

**⚪ LOW:** DB-21 embedded-array bounds · DB-24 category depth drift · DB-25 settings/banner extensibility wording.

## 19. Final Audit Status

### NEEDS REVISION

The v0.2 design is **ready to present to the owner for review** (this report + checklist `REVISED-APPROVAL-CHECKLIST.md` + Q1–Q11), but it **needs revision before it can be approved as a frozen schema or implemented**: CRITICAL findings DB-01…DB-05 must be written into the design documents, HIGH findings fixed in the same revision, and owner values/policies (Q1–Q11, §13) supplied or explicitly deferred-as-config. Until then: **no freeze, no Mongoose models, no implementation.**

*No APPROVED/PROPOSED/OPEN status was changed by this audit. Owner preferences (P-1…P-6) and technical recommendations in this report remain distinct and unapproved until explicit owner sign-off.*

## 20. Re-audit (PROMPT-003, 2026-12-18)

Re-audit of the v0.3-draft revised design (ERD 0.2-draft + Data Dictionary 0.3-draft, post PROMPT-002). Method: re-read revised sections, grep consistency sweeps (stale expiry index, charge-guard filter, `sizeCode`/`colourKey`, `lineId`, terminal states), scenario re-check S1–S8 against revised text.

| ID | Re-audit verdict | Evidence in revised docs |
|---|---|---|
| DB-01 | 🟢 RESOLVED-IN-DESIGN | Order-level `allocationStatus` + compound `{allocationStatus, reservationExpiresAt}` claim surface (Dictionary §15); ERD §4 aligned |
| DB-02 | 🟡 PARTIALLY RESOLVED | `shippingDiscountPoisha` seam + equation written; rounding mode still OPEN (Q1/OD-06) |
| DB-03 | 🟢 RESOLVED-IN-DESIGN | Terminal-state guard filter in Dictionary §16 |
| DB-04 | 🟢 RESOLVED-IN-DESIGN | Normative allowlist/blocklist in Dictionary §22 |
| DB-05 | 🟢 RESOLVED-IN-DESIGN | `lineId` + mutability carve-out (§1/§15), returns/reviews references updated |
| DB-06 | 🟢 RESOLVED-IN-DESIGN | `sizeCode`/`colourKey` normalized keys + compound unique (§9); vocabulary values remain owner input OD-10 |
| DB-07 | 🟢 RESOLVED-IN-DESIGN | Omit-nulls/partial-filter convention (§1), applied to listed indexes |
| DB-08 | 🟢 RESOLVED-IN-DESIGN | Adjustment guard + Committed→Released (§10/§11) |
| DB-09 | 🟡 PARTIALLY RESOLVED | Sorted-update + bounded-retry convention stated (transaction helper implemented PROMPT-009); order-number mechanism still to specify at freeze (OD-22) |
| DB-15 | 🟡 PARTIALLY RESOLVED | Atomic protocol written (§14); release-on-cancel choice still OPEN (Q10/OD-11) |
| DB-16 | 🟡 PARTIALLY RESOLVED | Returns lineId/outcomeMovements/exchange refs written (§23); policy values OPEN (OD-12) |
| DB-17…DB-30 (others) | 🟡 OPEN / DEFERRED-AT-FREEZE | Unchanged by revision; tracked in DATABASE-AUDIT-TRACKING.md |

**Re-audit outcome: READY FOR OWNER FREEZE APPROVAL REVIEW** — i.e. the revised design may be presented for the owner's freeze decision (OD-21 sign-off at item level). It is **not frozen** by this re-audit: freeze still requires explicit owner approval of the v0.3-draft documents as-is (with Q1 rounding and B2/B3/B5 values either decided or explicitly deferred-as-config). Scenario re-check: S1/S4/S6 safe-by-design (unchanged); S2/S3/S5/S7/S8 now have specified safeguards (claim surface, CAS, movement keys, terminal guard) whose *implementation* is verified in PROMPT-020/021/033 tests, not by this paper audit.

## 21. Owner approval addendum (2026-12-18)

Subsequent explicit approvals AD-17/AD-18 resolve the owner-policy portions of DB-02 and DB-15: percent coupon discount is subtotal-level, half-up to nearest poisha, then capped; free shipping is a separate `shippingDiscountPoisha` while gross delivery remains visible; V1 permits one coupon/order with no stacking and releases redemption on cancellation/expiry exactly once. The release-on-rejection policy remains OPEN. PROMPT-018 implements pure pricing math and transaction-ready counter/release helpers; order-level integration and full transaction race coverage remain PROMPT-019 work. This addendum does not freeze the schema or resolve delivery-zone values (OQ-20).
