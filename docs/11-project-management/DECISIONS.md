# LEBAZ — Decisions Register (ADR-style)

| Field | Value |
|---|---|
| Document | DECISIONS.md |
| Version | 0.8 (2026-12-18: OD-19 media host ImgBB selected as AD-25; see §1/§5) |
| Date | 2026-12-18 |
| Rule | **APPROVED** only where the original brief decides it **or the owner explicitly approves it in §5**. Everything else marked PROPOSED remains PROPOSED until explicit owner approval is recorded here. Technical recommendations are never approval (AD-09). |

## 1. Approved decisions (brief-confirmed + explicitly owner-approved)

| ID | Decision | Source |
|---|---|---|
| AD-01 | Business: fashion e-commerce, **single-vendor** model | Brief |
| AD-02 | Market **Bangladesh**, currency **BDT** | Brief |
| AD-03 | Backend: **Node.js + Express.js + TypeScript** | Brief |
| AD-04 | Database: **MongoDB with Mongoose** | Brief |
| AD-05 | Web + Admin: **Next.js + TypeScript** (one application per brief wording) | Brief |
| AD-06 | Mobile app: **Flutter + Dart** | Brief |
| AD-07 | Customer website follows a **mobile-first** strategy | Brief |
| AD-08 | Three independent applications sharing one backend/API system | Brief (system structure) |
| AD-09 | **A1 — Explicit approval process:** no decision becomes APPROVED without explicit owner approval; architect/agent recommendations are never owner approval | Owner-approved 2026-12-18 (checklist A1) |
| AD-10 | **A2 — Individual approval only:** PD-01…PD-15 and other proposals reviewed individually; **no blanket approval**; each classified APPROVED / PROPOSED / OPEN | Owner-approved 2026-12-18 (checklist A2) |
| AD-11 | **B1 — Atomic inventory reservation at checkout** for COD and prepaid; must prevent overselling under simultaneous purchase attempts. **Scope limit:** reservation TTL, COD confirmation SLA, expiry policy, and delayed-callback outcome are **not** decided by this approval (checklist B2/B3/B5 OPEN) | Owner-approved 2026-12-18 (checklist B1; component of P-2/C-02 only) |
| AD-12 | **B4 — Prepaid allocation rules:** verified successful prepaid → commit existing reservation; failed prepaid → release; expired prepaid → release per approved expiry/concurrency rules. **Scope limit:** COD allocation-commit timing and delayed-callback-after-expiry handling are **not** decided by this approval (checklist B5 OPEN) | Owner-approved 2026-12-18 (checklist B4; component of P-2/C-02 only) |
| AD-13 | **B6 — Valid inventory allocation required for order confirmation:** successful payment alone must never automatically confirm an order; a valid allocation is mandatory before confirmation. If payment succeeds after the original reservation expires → order enters `paid_but_unallocated`; admin must contact the customer; if the customer accepts waiting for stock or an alternative product, backend must perform a **new atomic reservation** before confirming. Never bypass inventory validation or permit overselling. **Scope limit:** the final delayed-callback resolution policy (B5) remains OPEN — the owner's admin-led communication/product-resolution preference does **not** approve B5 | Owner-approved 2026-12-18 (checklist B6; component of P-2/C-02 only) |
| AD-14 | **UI component strategy (web):** shadcn/ui (owned components on Tailwind) is the single UI system for the **entire `apps/web`** application (storefront + admin). DaisyUI/HeroUI are not adopted alongside it. Flutter keeps native widgets (shadcn is web-only by nature) | Owner-approved 2026-12-18 ("shadcn ui ei puro project e use krben ok") |
| AD-16 | **OD-21 — Schema revision package (DB-01…DB-05 fixes) approved as revision direction:** order-level allocationStatus expiry claim surface (DB-01), snapshot mutability carve-out + stable lineId (DB-05), terminal-state charge guard (DB-03), audit allowlist/blocklist redaction (DB-04), money representation hooks (DB-02 with OD-06). **Scope limit:** this approves writing the revised ERD/Data Dictionary (PROMPT-002) — schema freeze still requires re-audit (PROMPT-003) + item values (OD-01/02/03/06) | Owner-approved 2026-12-18 (owner confirmed prerequisite "1.2.3 ready": OD-21 + Atlas replica-set env + BETTER_AUTH_SECRET provisioned) |
| AD-15 | **Authentication technology: Better Auth** (https://better-auth.com/) for backend + web client (MongoDB adapter on the Mongoose-managed client). **Scope limit:** this selects the technology only — mechanism sub-decisions (email/password enablement, OTP plugin/provider, social providers, web cookie vs Flutter bearer session transport) remain **OPEN under OD-07** until recorded; endpoints mount in PROMPT-013 after DB harness (PROMPT-009) | Owner-approved 2026-12-18 ("https://better-auth.com/ use krbo next") |
| AD-17 | **OD-06 — Discount rounding + free-shipping representation:** percent coupon discount is computed once on eligible order subtotal, rounded half-up to nearest poisha, then capped by `maxDiscountPoisha`; free shipping uses separate `shippingDiscountPoisha`, while gross `deliveryChargePoisha` remains visible. **Scope limit:** no campaign-discount rules or delivery-charge values are approved here. | Owner-approved 2026-12-18 by explicit selection of the recommended OD-06 option |
| AD-18 | **OD-11 — V1 coupon core:** coupons are included in V1; one coupon per order, no stacking; types are percent, flat, and free-shipping; validity and usage limits are supported as per-coupon data (no numeric defaults invented); redemption is released exactly once on order cancellation or expiry. **Scope limit:** campaign discounts are excluded; release on rejection remains OPEN; numeric limit values are configured per coupon. | Owner-approved 2026-12-18 by explicit selection of the simple-coupon V1 option |
| AD-19 | **OQ-17 — Payment methods:** V1 checkout supports both COD and prepaid; the customer selects one per order. This does not select a gateway/provider or approve payment initiation. | Owner-approved 2026-12-18 |
| AD-20 | **OD-01/OD-02 — Timer semantics:** prepaid reservation expiry and COD confirmation expiry each use one server-configured elapsed-time timer; numeric durations are configuration only, with no default. If required duration config is absent, placement fails closed. COD duration preference/value is not set by this approval. | Owner-approved 2026-12-18 |
| AD-21 | **OQ-20 — Delivery configuration seam:** delivery charges are server-side configuration, resolved from the saved address; no zones, mappings, monetary amounts, thresholds, or cancellation/return refund rules are approved. Missing mapping/config must fail closed. | Owner-approved 2026-12-18 |
| AD-22 | **OD-07 / OQ-08 — V1 customer authentication subset:** Better Auth email/password sign-in; sign-up collects required name, email, phone number, and password. Phone is profile/contact data, not an OTP/login factor; OTP is deferred. Web/API session transport is Better Auth Bearer token; web stores the token in `localStorage` (owner-selected). **Scope limit:** social login, OTP/provider, phone-only login, token rotation/revocation/expiry policy, and production XSS/security acceptance remain OPEN or require review; this does not freeze the draft database design. | Owner-approved 2026-12-18 |
| AD-23 | **OD-14 — Admin dashboard UX routing subset:** after authentication, exact backend roles `admin` and `super_admin` route to `/admin`; other roles receive no admin-dashboard access. This is UX routing only, grants no permissions, and approves no role-permission matrix, staff provisioning, MFA, or admin operation policy. API-side deny-by-default authorization remains mandatory. | Owner-approved 2026-12-18 |
| AD-24 | **OD-14 — Catalogue permission subset:** the roles `admin` and `super_admin` are granted the backend permissions `catalog:read` and `catalog:manage` (view + create/update/publish/archive categories, brands, products, and variants). **Scope limit:** no other permission code (inventory, coupons, roles, settings, shipping, orders, refunds), role, staff provisioning, or MFA is approved here; the rest of the permission matrix remains OPEN under OD-14/OQ-44. | Owner-approved 2026-12-18 |
| AD-25 | **OD-19 — Media hosting: ImgBB** (https://imgbb.com/) selected as the V1 image host using its API v1 (`POST https://api.imgbb.com/1/upload`). Uploads are **backend-mediated only**: the API holds `IMGBB_API_KEY` from env/secret manager (never exposed to clients, logs, or responses), validates the file signature/size, and proxies the upload; clients receive and store only resulting public URLs. Product media stays URL references in MongoDB (no base64/binary in DB). **Scope limit:** account tier/cost/quota, image expiration/retention/deletion automation (OD-17; no auto-expiration flag set), transforms/CDN policy, and direct client→ImgBB calls are not approved; the adapter boundary (MediaPort) remains mandatory. | Owner-approved 2026-12-18 |

## 2. Proposed decisions (awaiting owner approval — do not treat as approved)

| ID | Proposal | Rationale (short) | Linked OQ |
|---|---|---|---|
| PD-01 | Modular-monolith backend (no microservices v1) | Team size, single-vendor scope | OQ-49 context |
| PD-02 | REST/JSON `/api/v1` + OpenAPI contract | Simplicity, Flutter/Next parity | OQ-49 |
| PD-03 | Product→Variant/SKU; stock/price per variant | Fashion variants (size×colour) | OQ-06/07 |
| PD-04 | Separate fulfilment & payment statuses on orders | COD/prepaid asymmetry | OQ-17/18 |
| PD-05 | Money as integer poisha; snapshots on orders; payment ledger | Float safety, history integrity | — (tech.) |
| PD-06 | Reservation: prepaid→payment success, COD→confirmation | Discovery `09` recommendation — **timing superseded by AD-11 (B1 checkout reservation); PD-06 as written is NOT approved, retained as history** | **OQ-14** |
| PD-07 | COD + prepaid (customer choice), one aggregator | BD market fit | OQ-17/OQ-18 |
| PD-08 | Third-party courier, manual tracking acceptable at launch | Cost/scope; API phase 1.1 | OQ-23 |
| PD-09 | Phone-OTP-primary auth; guest checkout allowed | BD identity norms | OQ-08/OQ-09 |
| PD-10 | Config-driven zones/charges/thresholds/timers (data, not code) | Policies stay undecided safely | OQ-20/21/26 |
| PD-11 | Hosted gateway pages; LEBAZ stores no card data; webhook = truth | Security/PCI scope | OQ-18 |
| PD-12 | Android-first Flutter; iOS Phase 1.1 | BD device share, budget | OQ-38 |
| PD-13 | Reviews, PWA, partial advance, loyalty → later phases | MVP scope protection | OQ-31/37/17 |
| PD-14 | Managed hosting near BD (e.g. SG region), replica-set MongoDB | Latency + transaction support | OQ-50 |
| PD-15 | Stateless API, deny-by-default RBAC, audit-everything-sensitive | Security/scale baseline | OQ-44/52 |

## 3. Open questions (blocking `B` / non-blocking `N`)

Full text of every question, options and proposed defaults lives in discovery [`18-open-questions-decisions.md`](18-open-questions-decisions.md) and is **not duplicated** here (single source of truth). Blocking set: OQ-01–05, OQ-06/07, OQ-08/09, OQ-11, OQ-14, OQ-17–OQ-23, OQ-26, OQ-27, OQ-29, OQ-38, OQ-40, OQ-41, OQ-44. OQ-33 coupon core is resolved by AD-18; release on rejection remains OPEN. Non-blocking: OQ-10, OQ-12/13/15, OQ-21, OQ-24/25, OQ-28, OQ-30–32, OQ-34–37, OQ-39, OQ-42, OQ-43, OQ-45–48, OQ-49–55.

**Language fork (OQ-05)** deserves explicit owner attention: EN-only v1 vs bilingual EN+BN changes `SRS` acceptance, web/app i18n architecture, content production, and test scope. Discovery proposes bilingual-if-budget with EN-ready guardrails — still a proposal.

## 4. Decisions explicitly rejected/deferred in discovery (PROPOSED non-goals)

Marketplace tenancy fields "just in case" · timed cart stock holds · manual wallet-transfer as systemised flow · microservices/GraphQL/Kafka in v1 · offline order queue · multi-warehouse stock dimensionality · reviews/PWA in v1. Revisit only via new decision entries.

## 5. Approval log (owner completes)

| Date | ID(s) | Owner decision (own words) | New status | Docs to update |
|---|---|---|---|---|
| 2026-12-18 | A1 (AD-09) | No decision may become APPROVED unless the project owner explicitly approves it. Technical recommendations must never be treated as owner approval. | **APPROVED** | DECISIONS §1/§5, checklist A1, CURRENT-STATUS §11 |
| 2026-12-18 | A2 (AD-10) | PD-01…PD-15 and other proposed decisions reviewed individually. No blanket approval. Each classified APPROVED / PROPOSED / OPEN. | **APPROVED** | DECISIONS §1/§5, checklist A2, CURRENT-STATUS §11 |
| 2026-12-18 | B1 (AD-11) | Inventory atomically reserved during checkout for COD and prepaid; must prevent overselling under simultaneous attempts. (TTL, COD SLA, expiry policy, delayed-callback outcome NOT decided.) | **APPROVED (model only)** | DECISIONS §1/§5, checklist B1, CURRENT-STATUS §11 |
| 2026-12-18 | B4 (AD-12) | Verified successful prepaid → commit existing reservation; failed prepaid → release; expired prepaid → release per approved expiry/concurrency rules. (COD commit timing + delayed-callback handling NOT decided.) | **APPROVED (prepaid rules only)** | DECISIONS §1/§5, checklist B4, CURRENT-STATUS §11 |
| 2026-12-18 | B6 (AD-13) | Successful payment alone must never automatically confirm an order; valid inventory allocation is mandatory before confirmation. Payment succeeding after reservation expiry → `paid_but_unallocated`; admin contacts customer; if customer accepts waiting/alternative product, backend performs a new atomic reservation before confirming. Never bypass inventory validation or permit overselling. (Final delayed-callback resolution policy B5 remains OPEN.) | **APPROVED** | DECISIONS §1/§5, checklist B6, CURRENT-STATUS §11 |
| 2026-12-18 | UI / AD-14 | "shadcn ui ei puro project e use krben ok" — use shadcn/ui across the whole project (scope: `apps/web` storefront + admin; Flutter unaffected) | **APPROVED (web scope)** | DECISIONS §1/§5, WEB-ARCHITECTURE §9, TECHNOLOGY-STACK §2, CURRENT-STATUS §15 |
| 2026-12-18 | Auth / AD-15 | "https://better-auth.com/ use krbo next" — Better Auth selected as the authentication technology (backend + web client). Mechanism/session sub-decisions remain OPEN (OD-07); no endpoint mounting until PROMPT-009/013 gates | **APPROVED (technology only)** | DECISIONS §1/§5, TECHNOLOGY-STACK §1/§2, checklist G4, CURRENT-STATUS §16 |
| 2026-12-18 | OD-21 / AD-16 | Owner prerequisites confirmed ready ("1.2.3 ready": OD-21 approval + Atlas replica-set env provisioned in `apps/api/.env` + BETTER_AUTH_SECRET set — verified: replica set writable primary, secret length 32, values not recorded here). DB-01…DB-05 revision package approved as revision direction; freeze still after PROMPT-002 revision + PROMPT-003 re-audit | **APPROVED (revision direction)** | DECISIONS §1/§5, OWNER-DECISION-PACK OD-21, CURRENT-STATUS §16 |
| 2026-12-18 | OD-06 / AD-17 | Owner selected percent-on-subtotal once, half-up nearest poisha, then max-discount cap; free-shipping stored separately as `shippingDiscountPoisha` while gross delivery charge remains visible | **APPROVED** | DECISIONS §1/§5, OWNER-DECISION-PACK OD-06, DATA-DICTIONARY §14/§15, DATABASE-REVIEW DB-02, audit tracking DB-02, API-SPEC, SRS, CURRENT-STATUS |
| 2026-12-18 | OD-11 / AD-18 | Owner selected simple coupon V1: one coupon/order, no stacking; percent/flat/free-shipping; validity + usage limits; release redemption exactly once on cancellation or expiry. Numeric limits remain per-coupon data; campaign discounts excluded; rejection-release behavior not decided | **APPROVED (core; rejection-release remains OPEN)** | DECISIONS §1/§3/§5, OWNER-DECISION-PACK OD-11, DATA-DICTIONARY §14/§15, DATABASE-REVIEW DB-15, audit tracking DB-15, SRS, API-SPEC, CURRENT-STATUS |
| 2026-12-18 | OQ-17 / AD-19 | V1 checkout supports COD + prepaid; customer selects one per order. No gateway/provider or payment initiation selected | **APPROVED (method mix only)** | DECISIONS §1/§5, OQ log, SRS, API-SPEC, DATA-DICTIONARY, CURRENT-STATUS |
| 2026-12-18 | OD-01/02 / AD-20 | Use one elapsed server-configured expiry timer for prepaid reservation and one for COD confirmation; durations are config-only, no defaults, fail closed if missing. No numeric duration approved | **APPROVED (semantics only)** | DECISIONS §1/§5, OWNER-DECISION-PACK, ORDER-LIFECYCLE, INVENTORY-RULES, DATA-DICTIONARY, API-SPEC, CURRENT-STATUS |
| 2026-12-18 | OQ-20 / AD-21 | Build a server-side delivery config seam resolved using saved address; no zone/mapping/charge values or refund policy approved; fail closed if config is missing | **APPROVED (config seam only)** | DECISIONS §1/§5, OQ log, DATA-DICTIONARY, API-SPEC, CURRENT-STATUS |
| 2026-12-18 | OD-07 / AD-22 | "email password but phone number must be taken" — V1 uses email/password login; signup requires name, email, phone, and password; OTP is not needed now and is deferred. Owner selected Bearer session token and localStorage persistence for the web client. | **APPROVED (specified subset only)** | DECISIONS §1/§5, OWNER-DECISION-PACK OD-07, WEB-ARCHITECTURE, SECURITY-POLICY, API-SPECIFICATION, DATA-DICTIONARY; session token/security and DB mapping remain subject to audit |
| 2026-12-18 | OD-14 / AD-23 | "admin + super_admin" — after login route these exact roles to the separate admin dashboard. | **APPROVED (dashboard routing only)** | DECISIONS §1/§5, OWNER-DECISION-PACK OD-14, WEB-ARCHITECTURE, SECURITY-POLICY; permissions matrix and staff policy remain OPEN |
| 2026-12-18 | OD-14 / AD-24 | "admin + super_admin" — grant these two roles the catalogue permissions `catalog:read` and `catalog:manage` so they can add/manage products. | **APPROVED (catalogue permission subset only)** | DECISIONS §1/§5, OWNER-DECISION-PACK OD-14; all other permission codes/roles/matrix remain OPEN |
| 2026-12-18 | OD-19 / AD-25 | "image host er jnno image https://imgbb.com/ use krbo api" — use ImgBB API v1 for product image hosting; server-side key, backend-mediated uploads, only URLs stored. | **APPROVED (ImgBB + server-mediated upload only)** | DECISIONS §1/§5, OWNER-DECISION-PACK OD-19, TECHNOLOGY-STACK §4, SECURITY-POLICY, API-SPECIFICATION, CURRENT-STATUS §20; quota/cost, retention/deletion (OD-17) and transforms remain OPEN |

> **Partial-approval note (2026-12-18, updated for B6):** Parent decision **P-2 / C-02 (inventory policy) is NOT approved as a whole.** Only components **B1, B4 and B6** are approved (AD-11/AD-12/AD-13 above). Still **OPEN/PROPOSED**: **B2** prepaid reservation TTL, **B3** COD confirmation SLA, **B5** delayed payment callback resolution policy (owner preference for admin-led communication/product resolution noted — **not** an approval of B5). Approving B1/B4/B6 approves no other PD, OQ, business policy, or technical recommendation.

> **Owner preferences recorded 2026-12-18 (preferences are not approvals):**
> - **B2:** 15 minutes was technically recommended for prepaid TTL; owner has **not** formally approved it. Gateway timeout compatibility must be checked before finalizing.
> - **B3:** Owner selected **24 hours as the preferred** COD confirmation duration; exact timer semantics (24 elapsed calendar hours vs another operational interpretation) **not yet confirmed**.
> - **B5:** Owner preference is **admin-led customer communication and product resolution** rather than automatic refund for delayed callbacks; exact final refund/consent/delivery/settlement rules remain OPEN.
> - **Media hosting:** owner statement (2026-12-18) that images will be hosted on **ImgBB** — now approved as **AD-25** (ImgBB API v1, server-side key, backend-mediated uploads). Verification notes: ImgBB API accepts JPEG/PNG/WebP/GIF up to 32 MB (our backend caps raw uploads at 5 MiB and sniffs file signatures); `expiration` is optional and **not set** (no auto-expiry); deletion requires the returned `delete_url`, which is intentionally not persisted yet — retention/deletion automation (OD-17), quota/cost, and transforms remain OPEN. Gateway/courier/FCM providers remain NOT SELECTED.
>
> **Owner approvals recorded 2026-12-18:** AD-19 approves COD + prepaid customer choice (no gateway/payment initiation); AD-20 approves elapsed timer semantics with config-only durations and fail-closed behavior (no numeric values); AD-21 approves only a server-side address-resolved delivery-config seam (no zone/mapping/charge/refund values).

## 6. Change rule

Any future flip of an AD requires a new entry superseding it (never silent edit), with impact analysis on dependent documents listed in `CURRENT-STATUS.md` traceability.
