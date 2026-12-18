# LEBAZ — Documentation Consistency Report

| Field | Value |
|---|---|
| Document | DOCUMENTATION-CONSISTENCY-REPORT.md |
| Version | 0.1 (2026-12-18 documentation baseline task) |
| Scope | `docs/` (46 files before this task) + actual repo state (`apps/`, `packages/`, manifests) |
| Rule | Review only — contradictions are **reported, not silently resolved**. APPROVED/PROPOSED/OPEN statuses preserved |

## 1. Missing requirements / documents

| # | Gap | Impact |
|---|---|---|
| M-1 | No machine-readable OpenAPI contract (`05-api/` outline only) | Clients cannot codegen; freeze blocked on OQ-49 + B-items |
| M-2 | No standalone design-system doc (tokens/components) in `06-design-system/` | Only mobile-first standard exists; UI strategy now proposed in TECHNOLOGY-STACK §2 |
| M-3 | Permission catalogue + role×permission matrix undefined (DB-26) | RBAC untestable until B-13 decided |
| M-4 | Retention/anonymization schedule absent (DB-14/Q8) | Lifecycle design cannot freeze |
| M-5 | Gateway/courier contracts, fees, settlement formats unknown (B-4/B-5) | Payment/shipment schema details unfrozen |
| M-6 | Catalogue taxonomy, size scales, colour vocabulary, opening stock (B-6) | Variant normalization (DB-06) blocked on owner input |
| M-7 | Web test framework not chosen; mobile packages (BLoC/Dio/GoRouter/Freezed/FCM/secure-storage) not installed | Documented as proposed stack; install only at implementation phase |
| M-8 | ImgBB unverified (owner-directed PROPOSED 2026-12-18; account, API-key handling server-side, privacy/expiry/deletion, limits, cost unconfirmed) — supersedes earlier Cloudinary proposal | Media architecture provisional until verification + approval |

## 2. Conflicting documents (visible, unresolved by design)

| # | Conflict | Evidence | Disposition |
|---|---|---|---|
| C-A | `DATABASE-DESIGN.md` §2 v0.1 map (customers/admins, separate order_items, EN-first) vs v0.2 Data Dictionary (unified users, embedded items, BN-primary) | DB-28 | §2 superseded by revision banner; alignment edit queued for freeze |
| C-B | SRS FR-PAY-01 "remittance/delivery confirmation" slash vs PAYMENT-FLOW sequence (remittance→cod_collected) | DB-12 | Q6 owner/ops definition required |
| C-C | SRS FR-PAY-03 wording "partial/refund entries" vs P-4 (no partial payments in V1) | DB-12 family | Editorial clarification at freeze |
| C-D | `DECISIONS.md` PD-06 old reservation timing vs AD-11 checkout reservation | PD-06 marked superseded-in-register (history retained) | Resolved by annotation; PD-06 text intentionally preserved |
| C-E | ERD §4 "one succeeded charge" wording vs DB-03 terminal-state correction | DB-27 | Align with DB-03 fix at freeze |
| C-F | Discovery baselines (`07-order-lifecycle` etc.) contain pre-revision proposals (e.g. `partially_paid`, old timing) | Frozen v0.1 baseline policy | Intentional: baselines are history; technical docs are authoritative |

## 3. Outdated decisions / statements

| # | Item | Note |
|---|---|---|
| O-1 | PD-06 reservation timing | Superseded by AD-11 (B1); annotated in register |
| O-2 | "24h auto-cancel" proposals (discovery `18` OQ-26, `07`) | Predate TTL reservations; alignment OPEN under B-1/Q3 (owner input: COD 24h preferred, semantics unconfirmed) |
| O-3 | `PAYMENT-FLOW` §1 "schema tension" note re `partially_paid` | Stale after P-4 removal; editorial sweep at freeze (DB-12 family) |

## 4. Unresolved technical dependencies

| Dependency | Blocks |
|---|---|
| MongoDB Atlas tier/region/replica-set provisioning (B-12/OQ-50) | Transaction-based checkout design (P-2/DB-01) |
| Gateway webhook/refund/settlement semantics (B-4) | DB-03/DB-10/DB-11/DB-22 closure |
| Courier API/settlement semantics (B-5) | DB-12, shipment status mapping |
| Zod→OpenAPI tooling choice | API contract source-of-truth generation (M-1) |
| Firebase project (FCM) (OQ-39) | Mobile push (P-5/OQ-27) |
| BN search/tokenization approach (text index vs Atlas Search) | DB-17 |

## 5. Business decisions blocking implementation

B-1 TTL/COD SLA values · B-2 delayed-callback final policy · B-3 risk thresholds · B-4 gateway · B-5 courier/charges · B-6 catalogue/size/colour/stock seed · B-7 auth/guest/checkout fields · B-8 promotions incl. rounding (Q1) · B-9 returns/refunds · B-10 legal/VAT/retention · B-11 language sub-decisions · B-12 hosting/budget · B-13 roles/refund limits. Owner inputs recorded (not approvals): B2 15-min technical recommendation, B3 24h preferred COD duration, B5 admin-led preference — all remain OPEN per `DECISIONS.md` §5 note.

## 6. Database audit findings not yet resolved

DB-01…DB-30 all remain **UNRESOLVED** in schema documents (by instruction: ERD/Data Dictionary untouched this task). Tracking: [`../04-database/DATABASE-AUDIT-TRACKING.md`](../04-database/DATABASE-AUDIT-TRACKING.md). Approved-decision interplay: B1/B4/B6 (AD-11…AD-13) confirm direction for DB-01/DB-08 family but do not resolve schema mechanics.

## 7. Repository-vs-target differences (documented, no migration performed)

| Area | Actual | Target in docs | Recommendation |
|---|---|---|---|
| Layout | Monorepo already implemented in an earlier task (`apps/*`, `packages/*`, CI) | Same layout | **No migration in this task** (per instruction); layout is the documented actual state |
| Web UI libs | None installed (Tailwind only) | shadcn-style owned components proposed | Install incrementally at feature implementation, after approval |
| Mobile packages | None installed | BLoC/Dio/GoRouter/Freezed/secure-storage/FCM proposed; Hive deferred | Install at mobile implementation phase |
| API libs | Express only | + Mongoose/Zod at schema/API freeze | Install after freeze approval |

*No contradictions were hidden: items above require owner decisions or freeze-time edits, recorded in `DECISIONS.md`/`CURRENT-STATUS.md`.*
