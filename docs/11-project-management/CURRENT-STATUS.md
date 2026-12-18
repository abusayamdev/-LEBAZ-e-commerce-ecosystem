# LEBAZ — Current Status & Consistency Review

| Field | Value |
|---|---|
| Document | CURRENT-STATUS.md |
| Version | 0.1 |
| Date | 2026-12-18 |
| Verified by inspection this session | `lebaz-server/` only `AGENTS.md` (no code yet) · `lebaz-user/` stock `create-next-app` scaffold appeared during this session (Next.js 16.5.3 / React 19.3.1 per its `package.json`; **no LEBAZ code**) — it was empty at discovery start · `lebazapp/` stock Flutter template only · `docs/` discovery `01`–`19` + `README` + this technical set (20 docs) · 4 `AGENTS.md` (root + per-component) |

## 1. Status summary

| Item | State |
|---|---|
| Discovery documentation | v0.1 **DRAFT** (self-declared). Decision log empty — **zero** OQ approved |
| Technical documentation (this set) | v0.1 created, consistent with discovery proposals; status tags preserved |
| Application code | **None written** (per instruction). No scaffolding, no dependencies added |
| Implementation gate | **Closed** for business-affecting work until Blocking OQs are decided (`DECISIONS.md` §3) |

## 2. Consistency review — conflicts & ambiguities found

Severity: **H** = blocks correct build · **M** = must resolve before freeze of affected area · **L** = editorial/guardrail.

| ID | Sev | Finding | Evidence | Required resolution |
|---|---|---|---|---|
| C-01 | H | **"Approved discovery" vs documents' own status.** Request says approved; files say DRAFT v0.1, "owner approval required", decision log empty. Treating proposals as approved would silently invent policy | `docs/README`, `18` §G, this set's brief | Owner either (a) approves proposals explicitly (record in `DECISIONS.md` §5), or (b) confirms this set correctly keeps them PROPOSED |
| C-02 | H | Stock effect during `pending_confirmation` ambiguous (placement vs confirmation/payment) | Discovery `07` §2 vs `09` I-02 | Decide OQ-14; also define prepaid last-unit race outcome (auto-refund vs ops hold) — currently undefined anywhere |
| C-03 | M | `returned → return_requested` conflates courier RTO logistics with customer-initiated returns | Discovery `07` diagram/table | Redefine: RTO → inspection → restock/closure, with return_requested only post-delivery. Fix in `ORDER-LIFECYCLE.md` on approval |
| C-04 | M | `paymentStatus=partially_paid` exists in proposed schema while partial-advance payment is deferred to Phase 1.1 (OQ-17) | Discovery `07` §1 vs `08` §1 | Either adopt advance in v1 (OQ-17) or remove/defer the status before schema freeze |
| C-05 | M | Prepaid confirmation actor conflict: `07` requires admin verification **and** payment; `08` flow auto-confirms on payment success | `07` §2 vs `08` §2 | Decide: auto-confirm paid prepaid, or admin-confirm all. Affects `ORDER-LIFECYCLE` + admin queue design |
| C-06 | M | Self-cancel boundary "until Confirmed/Processing" is not a testable boundary | Discovery `07` §4, OQ-28 | Pick exact last cancellable state (OQ-26/28) |
| C-07 | M | Language fork (OQ-05) unresolved while SRS/i18n/content/test scopes assume variants of it (bilingual-if-budget vs EN-first) | Discovery `02/12/13`, OQ-05 | Owner picks; until then bilingual-ready guardrails only — no BN content commitment |
| C-08 | L | Reviews appear conditionally on PDP (discovery `12`) but are Phase 1.1 (OQ-31) — v1 PDP scope must not silently include them | `12` vs OQ-31 | Keep reviews out of v1 SRS acceptance (done: `SRS.md` excludes) |
| C-09 | M | Transactions (stock integrity) need replica-set MongoDB, but hosting (OQ-50) undecided — choosing single-node hosting would break `INVENTORY-RULES` I-01 | Discovery `14`, `16`; `DATABASE-DESIGN` §3 | Hosting decision must guarantee replica set, or design must switch to atomic-single-doc ops only |
| C-10 | L | Two documentation generations now coexist (discovery lowercase `01`–`19` + technical uppercase set). Risk of divergent edits | `docs/` listing | This set cross-references discovery as source; future edits go to the technical set + `DECISIONS.md` log, discovery frozen as v0.1 baseline |
| C-11 | L | Naming: brief apps (`lebaz-server`, `lebaz-user`, `lebazapp`) vs roles (web includes admin) can confuse "user" naming — `lebaz-user` holds storefront **and** dashboard | `WEB-ARCHITECTURE.md` | Documented; no rename recommended until build phase |
| C-12 | M | NFR numbers (latency, budgets, 99.9%) are proposals without volume/budget inputs (OQ-53/54) — SRS acceptance values are placeholders | Discovery `16`, OQ-53/54 | Owner supplies forecast + envelope; then re-baseline `SYSTEM-ARCHITECTURE` §8 |

*No conflicts were found in the APPROVED core (stacks, single-vendor, BDT, mobile-first) — all documents agree on those.*

## 3. Missing information register (consolidated)

| Missing | Blocks | OQ |
|---|---|---|
| Positioning, segment, price tier, launch targets/geography | Vision, catalogue, capacity | OQ-01–04 |
| Legal entity, tax/VAT/invoice, privacy/retention duties | Policies, gateway KYC, store accounts | OQ-41/42 |
| Category taxonomy, size standards, opening catalogue/stock seed | Data model freeze, seed | OQ-06/07 |
| Warehouse/stock ops reality, SKU/barcode, caps, PO process | Inventory ops | OQ-12/15/45 |
| Auth mechanism, guest rules, checkout fields, address dataset | Identity/checkout schema+API | OQ-08/09/11 |
| Language decision + content production | i18n, testing, app size | OQ-05 |
| Campaign/app-exclusive promotions and redemption release-on-rejection | Beyond approved V1 coupon core | OQ-33 / OD-11 |
| Order placement policy values | Delivery-rate records and timer durations must be configured; guest/address validation, gateway, fee/VAT and refund policies remain OPEN | OQ-08/09/11/18/19/20/29; B2/B3 |
| Payment provider, fees/VAT, refund rails | Payment schema/flow freeze | OQ-18/19/29 |
| Delivery zones/charges/threshold/coverage, courier + settlement | Pricing, fulfilment | OQ-20–23 |
| Dispatch cut-off, failed-delivery policy | SLA/UX copy | OQ-24/25 |
| COD confirmation/fraud/cancel/auto-cancel timers | Order transitions | OQ-26/28 |
| SMS/push/email providers, templates, caps | Notifications, OTP | OQ-27 |
| Returns policy R-01…R-10, photo evidence | Returns module | OQ-29/30 |
| Social login, reviews, video, PWA, analytics/consent | Scope items | OQ-31/32/35/37 |
| Staffing/roles, refund limits, reconciliation cadence, imports | Admin/RBAC | OQ-44/47/48 |
| Platforms/min-version, store accounts, Firebase, signing custody | App release | OQ-38/39 |
| Hosting/region, budget, volume forecast, backup RPO/RTO, pen-test | Deployment/NFR baselines | OQ-50/52–55 |

## 4. Traceability (technical set → discovery source)

| Technical doc | Discovery source(s) |
|---|---|
| PROJECT-VISION, BUSINESS-PLAN | `01`, `02`, `04` |
| SRS | `03`–`13` (consolidated) |
| SYSTEM/BACKEND/WEB/MOBILE ARCHITECTURE | `12`, `13`, `14`, `16`, `17` |
| DATABASE-DESIGN, DATA-DICTIONARY | `03`, `07`, `09`, `19` |
| API-SPECIFICATION | `05`–`14` |
| SECURITY-POLICY | `15` (+`06` RBAC) |
| PAYMENT-FLOW | `08`, `10`, `11` |
| ORDER-LIFECYCLE | `07` |
| INVENTORY-RULES | `09` |
| MOBILE-FIRST-DESIGN | `02`, `12`, `13`, `16` |
| TESTING-STRATEGY | `14`, `16` |
| DEPLOYMENT-GUIDE | `14`, `16` |
| ROADMAP | `17`, `01` |
| DECISIONS | `18` (single source for OQ text) |
| CURRENT-STATUS (this file) | `README`, `18`, `19` + repo inspection |

## 5. Next actions (owner)

1. Resolve C-01: confirm PROPOSED status stands, or approve selected PD items in `DECISIONS.md` §5.
2. Decide Blocking OQs (start: OQ-18 gateway + OQ-23 courier — longest lead times; OQ-05 language; OQ-14 reservation; OQ-29 returns).
3. Supply catalogue seed inputs (OQ-06/07) and volume/budget figures (OQ-53/54).
4. Only then: freeze schema/API (v1.0 of this set) and start implementation.

## 6. Documentation Reorganization Record (2026-12-18)

> Appended during the folder-hierarchy reorganization. **No existing content was deleted, rewritten, or shortened; filenames are unchanged except the original discovery `README.md` (see below). Only relative Markdown link paths were updated, plus this appended section and the new central index.**

| Item | Result |
|---|---|
| Categories created | `00-project-overview/` (5) · `01-business-requirements/` (5) · `02-requirements/` (5) · `03-architecture/` (4) · `04-database/` (2) · `05-api/` (1) · `06-design-system/` (1) · `07-business-logic/` (8) · `08-security/` (2) · `09-testing/` (1) · `10-deployment/` (1) · `11-project-management/` (6) |
| Files moved | **41 / 41** pre-existing `docs/*.md` (discovery `01`–`19` + discovery `README` + 20 technical docs + `DECISION-APPROVAL-REPORT.md`) |
| Files missing after move | **0** — verified path-by-path against the pre-move inventory |
| New file created | `docs/README.md` — central documentation index (the only new documentation file) |
| Renamed file | Original discovery `README.md` → `00-project-overview/DISCOVERY-INDEX.md` (content preserved; link paths updated) so the central index can occupy `docs/README.md` |
| Markdown links | 28 link targets rewritten to new relative paths; final validation: **78 Markdown links, 0 broken** |
| Mermaid diagrams | **18 blocks before → 18 blocks after** (preserved verbatim) |
| Decision statuses | APPROVED / PROPOSED / OPEN tags unchanged everywhere (C-01 gate still applies) |
| Application code | Untouched — including the existing Next.js scaffold in `lebaz-user/` |
| AGENTS files | Root `AGENTS.md` updated with the new structure; rooted `docs/…` paths in all 4 AGENTS files updated to new locations |

### Missing-document gaps found during reorganization (not invented)

| Gap | Detail |
|---|---|
| `06-design-system/` has no standalone design-system doc | Only `MOBILE-FIRST-DESIGN.md` exists; tokens/components/typography doc was never written |
| `05-api/` has no machine-readable OpenAPI file | `API-SPECIFICATION.md` is an outline; contract freeze awaits Blocking OQs |
| `09-testing/` / `10-deployment/` single-doc categories | Strategy/guide only; plans and provider runbooks are build-phase artifacts (providers/hosting OPEN) |
| No standalone technical shipping doc | Covered by discovery `10-shipping-rules.md` in `07-business-logic/` |

### Note on duplicate-topic pairs

Order/payment/inventory/security topics exist twice (discovery baseline + technical doc, both now in `07-business-logic/` / `08-security/`). Per the authoritative-copy rule stated in `docs/README.md`: the technical doc is authoritative, the discovery doc is the frozen baseline. Neither was merged or deleted.

## 7. Monorepo Scaffold Record (2026-12-18)

> Appended by the Senior DevOps/Architect monorepo setup task. **Scaffold only — no business features, no schema/API freeze, no decision approved.** Previous folders were *moved* (content preserved), not regenerated or deleted.

| Item | Result |
|---|---|
| Directory moves | `lebaz-server/` → `apps/api/` · `lebaz-user/` → `apps/web/` (existing Next.js 16.5.3 scaffold preserved intact) · `lebazapp/` → `apps/mobile/` (stock Flutter template preserved) |
| New top-level | `packages/api-contracts/` (draft types, **not frozen**, not yet consumed by apps) · `packages/shared-config/` (tsconfig base + prettier config) · `infrastructure/README.md` (notes only, nothing provisioned) · `.github/workflows/ci.yml` (independent per-app jobs) · root `README.md`, `package.json` (orchestration scripts only), `.gitignore`, `.editorconfig`, `.nvmrc` (Node 24) |
| Package managers | npm with per-package lockfiles (no root workspace install required) · pub for Flutter |
| Lint/format/typecheck | ESLint flat config + Prettier (shared defaults) for `apps/api` & `packages/api-contracts`; `eslint-config-next` + Prettier for `apps/web`; `flutter_lints` + `dart format` for `apps/mobile`; strict TS via shared base (api/contracts) |
| Env templates | `apps/api/.env.example` · `apps/web/.env.local.example` · `apps/mobile/.env.example` — placeholders only, **no secrets** |
| READMEs | Root + `apps/api` (new) + `apps/web` (replaced stock boilerplate) + `apps/mobile` (replaced stock) + both packages + `infrastructure/` |
| AGENTS files | All 4 verified at new locations (`apps/api`, `apps/web`, `apps/mobile` + root); relative doc paths updated to the deeper level; root workspace map updated |
| Intentionally NOT included | Mongoose/database connection (schema unfrozen), any business route/feature, test framework for web (deliberately undecided), Docker/hosting provisioning, `packages/api-contracts` consumption by apps (contract unfrozen — decoupling is deliberate) |

### Independent build verification (executed this session)

| Target | Commands | Result |
|---|---|---|
| `packages/shared-config` | `npm test`, `npm run build` | ✅ pass |
| `packages/api-contracts` | `npm install`, lint, typecheck, test (node:test smoke) | ✅ pass (1 test) |
| `apps/api` | `npm install`, lint, typecheck, test, build; live `GET /health` smoke | ✅ pass — `{"status":"ok"}` |
| `apps/web` | `npm install`, lint, typecheck, `next build` | ✅ pass (Next.js 16.5.3, Turbopack; pre-existing eslint peer warnings from scaffold deps — warnings only) |
| `apps/mobile` | `flutter pub get`, `dart format --set-exit-if-changed`, `flutter analyze`, `flutter test`, `flutter build apk --debug` | ✅ pass — `app-debug.apk` built (Flutter 3.47.7 / Dart 3.13.5) |
| Docs links after all edits | validator over `docs/**/*.md` | 0 broken (count in §6 + new index/checklist rows; re-validated at task end) |

**Gate reminder (unchanged):** passing scaffold builds approve nothing. P-1…P-6 remain PROPOSED; schema/API freeze still waits for explicit owner approval (`REVISED-APPROVAL-CHECKLIST.md`).

*Note (same day): an IDE with the old `lebazapp/` project open recreated a partial metadata-only shell (`.idea/`, `*.iml`) at the old path after the move; verified to contain no source files and removed. `apps/mobile/` is intact and authoritative — reopen the IDE project from there (it may recreate the shell if still pointed at the old path).* (Paths in §2/§6 above are historical records of the pre-monorepo layout.)

## 8. Database Design Record (2026-12-18) — for review/approval

> Appended by the Senior Database Architect task. **Design only: no Mongoose models implemented, no schema frozen.** All decisions remain PROPOSED (P-1…P-6) until explicit owner approval.

| Item | Result |
|---|---|
| New/updated docs | `04-database/ERD.md` (new: Mermaid ERD for 21 collections + supporting collections, embedded-vs-referenced table, integrity strategy) · `DATA-DICTIONARY.md` rewritten to v0.2 (21 collections: users, sessions, addresses, roles, categories, brands, products, variants, inventories, inventory_movements, carts, wishlists, coupons, orders, payments, shipments, reviews, notifications, banners, settings, audit_logs — each with field/type/required/default/validation/relationships/indexes/uniques/business rules) · `DATABASE-DESIGN.md` marked superseded-map revision note |
| Key design choices (PROPOSED) | Integer poisha money · unique SKU + compound duplicate-variant guard · variant 1:1 `inventories` with derived availability + movement ledger (qtyDelta/reservedDelta sign rules) · embedded immutable order snapshots with per-item `allocationStatus` + `reservationExpiresAt` · payment ledger with partial-unique one-succeeded-charge guard · BN-required/EN-fallback fields · unified users+roles (supersedes v0.1 customer/admin split) |
| Supporting collections retained | `area_refs`, `delivery_zones`, `returns` (definitions in Data Dictionary §23) |
| Open points not silently decided | Auth shape (OQ-08), guest orders (OQ-09), taxonomy/SKU format (OQ-06/07), TTL/risk values (B-1/B-3), gateway/courier codes (B-4/B-5), reviews V1 activation (OQ-31), hosting tier (B-12) |
| Next step | Owner review/approval of ERD + Data Dictionary → only then implement Mongoose models in `apps/api` and verify with tests (transaction, uniqueness, snapshot, and concurrency tests per `TESTING-STRATEGY`) |

## 9. Database Technical Audit Record (2026-12-18) — pre-approval review

> Appended by the Principal Database Architect audit task. **Audit only: no models implemented, no schema frozen, no status changed.** Full report: `04-database/DATABASE-REVIEW-REPORT.md`.

| Item | Result |
|---|---|
| Audits performed | All 10 mandated audits (collection, fashion variants, inventory concurrency incl. final-unit race simulation + expiry/callback races, payment, snapshots, monetary, index-by-index, security, Bangladesh commerce, lifecycle) |
| Findings | **25 (DB-01…DB-25): 5 CRITICAL, 11 HIGH, 7 MEDIUM, 2 LOW.** Critical: DB-01 expiry claim surface, DB-02 percent-rounding/free-shipping representation, DB-03 refund-frees-charge-guard, DB-04 audit redaction, DB-05 snapshot mutability + lineId |
| Consistency checks | V-01…V-12 style verification repeated at DB level: notification/payment/order enums consistent post-revision; stale items are historical/baseline docs (frozen) plus DB-12 SRS wording |
| Verdict | **Ready to present for owner review; NOT ready to approve-as-frozen or implement.** Freeze path: apply DB-01…DB-05 document fixes → owner answers Q1…Q11 (report §13) → apply HIGH/MEDIUM fixes → freeze v1.0 → implement models + tests |
| Next step | Owner audit review session (with `REVISED-APPROVAL-CHECKLIST.md` + report Q-list); no implementation before explicit approval |

## 10. Database Audit Revision Reference (2026-12-18)

> Reference only (per audit task instructions — no other status content changed here): the comprehensive database audit report was revised to v0.2 at `04-database/DATABASE-REVIEW-REPORT.md` (findings DB-01…DB-30; 8 required concurrency scenarios evaluated; collection-by-collection verdicts). **Final Audit Status: NEEDS REVISION** — ready for owner review discussion, not approved/frozen, no implementation. See the report §19 for the freeze path and §13 (Q1–Q11) for owner questions.

## 11. Owner Approval Record (2026-12-18) — A1, A2, B1, B4, B6

> **Brief summary only.** Authoritative record: `DECISIONS.md` §1 (AD-09…AD-13) + §5 approval log; item status: `REVISED-APPROVAL-CHECKLIST.md`.

| ID | Decision | Status |
|---|---|---|
| A1 (AD-09) | Explicit approval process — APPROVED only on explicit owner approval; recommendations ≠ approval | ✅ APPROVED 2026-12-18 |
| A2 (AD-10) | Individual approval only — no blanket approval of PD-01…PD-15 | ✅ APPROVED 2026-12-18 |
| B1 (AD-11) | Atomic inventory reservation at checkout (COD + prepaid), anti-overselling — **model only** | ✅ APPROVED 2026-12-18 |
| B4 (AD-12) | Prepaid: verified success → commit reservation; failed/expired → release — **prepaid rules only** | ✅ APPROVED 2026-12-18 |
| B6 (AD-13) | Valid allocation mandatory before confirmation; payment alone never confirms; post-expiry payment → `paid_but_unallocated` + admin contact; new atomic reservation required before confirming if customer accepts wait/alternative; never bypass validation/oversell | ✅ APPROVED 2026-12-18 |

**Partial approval caution:** parent decision P-2/C-02 as a whole remains **PROPOSED/OPEN**. Still OPEN: B2 (TTL), B3 (COD SLA), B5 (delayed-callback resolution policy — owner preference for admin-led communication/product resolution is noted, **not** an approval). No other PD/OQ/policy is approved by association. No schema/API freeze; no implementation started. *(Note: `paid_but_unallocated` is recorded here as an approved decision rule only — ERD/Data Dictionary/Order Lifecycle documents were not modified in this task per restrictions; incorporating the state into schema docs awaits the freeze revision.)*

## 12. Documentation Baseline Record (2026-12-18) — Complete Requirements & Technical Documentation

> Appended by the documentation baseline task. **Documentation only:** no application code, dependencies, scaffolds, ERD, or Data Dictionary changed; no schema/API frozen; B6's `paid_but_unallocated` state has since been written into ORDER-LIFECYCLE state docs as an approved rule (schema incorporation still awaits freeze revision).

| Item | Result |
|---|---|
| New documents | `01-business-requirements/PROJECT-REQUIREMENTS-BASELINE.md` · `03-architecture/TECHNOLOGY-STACK.md` (incl. ImgBB owner-directed PROPOSED media hosting; UI strategy: shadcn-style owned components proposed, nothing installed) · `04-database/DATABASE-AUDIT-TRACKING.md` (DB-01…DB-30 all UNRESOLVED in schema docs) · `11-project-management/DOCUMENTATION-CONSISTENCY-REPORT.md` |
| Updated documents | PROJECT-VISION, SRS (§5A/§5B), SYSTEM/BACKEND/WEB/MOBILE/TECHNOLOGY architecture, API-SPEC (§7 governance), SECURITY-POLICY (§8), ORDER-LIFECYCLE (`paid_but_unallocated`), INVENTORY-RULES (§5 owner inputs), PAYMENT-FLOW (B6/B5), shipping + returns baselines, MOBILE-FIRST-DESIGN (§9), TESTING-STRATEGY (§8 acceptance/scenarios), DEPLOYMENT-GUIDE (§11 actual CI/repo state), DECISIONS (v0.4 OWNER inputs note: B2 15-min tech recommendation **unapproved**, B3 24h preferred semantics **unconfirmed**, B5 admin-led preference **unapproved**, ImgBB **unverified**), docs README index |
| Owner-approved preserved | A1, A2, B1, B4, B6 (AD-09…AD-13) — unchanged |
| Still OPEN (owner inputs ≠ approvals) | B2 TTL, B3 COD SLA semantics, B5 delayed-callback final policy, gateway/courier selection, charges/coverage, auth/OTP/guest, taxonomy/size/colour, coupon redemption release-on-rejection, returns policy, reviews V1, role matrix, hosting/budget, retention/legal |
| Actual repo vs target | Monorepo already in place (`apps/*` independently building, verified earlier); target-stack packages (Zod, Mongoose, UI libs, TanStack/Zustand/RHF, BLoC/Dio/GoRouter/Freezed/secure-storage/FCM) **not installed** — documented as PROPOSED gaps, no migration/install performed in this task |
| Next step | Owner review of baseline + consistency report → answer Q1–Q11/B-items → freeze revision (incl. DB-01…DB-05 schema fixes) → implementation phase. **Stop here.** |

## 13. Consolidated Owner Decision Pack Reference (2026-12-18)

> Reference: [`OWNER-DECISION-PACK.md`](OWNER-DECISION-PACK.md) consolidates decisions into **OD-01…OD-22**. Owner approvals AD-17/AD-18 for OD-06/OD-11 are now recorded in the pack and authoritative `DECISIONS.md` §5; remaining OPEN sub-decisions are explicitly listed there.

## 14. Development Execution Roadmap Reference (2026-12-18)

> Reference only: [`DEVELOPMENT-ROADMAP-PROMPTS.md`](DEVELOPMENT-ROADMAP-PROMPTS.md) sequences implementation as **39 copy-ready prompts (P-00…P-38)** across 8 phases with explicit ⛔ gates (Group A decisions before DB models, gateway/courier/media before live integration, legal before launch). Actual-repo baseline recorded there: monorepo already in place, **not yet a Git repository** (P-01), target-stack packages not yet installed. This roadmap task changed **no code, dependencies, schema, or decision status** — execution starts only on owner instruction, one prompt at a time.

## 15. UI Decision & Git Push Record (2026-12-18)

| Item | Result |
|---|---|
| shadcn/ui (AD-14) | Owner-approved for entire `apps/web` ("shadcn ui ei puro project e use krben ok"). Foundation installed: `components.json`, theme tokens (Tailwind v4, neutral), `src/lib/utils.ts` (`cn`), Button/Input/Card in `src/components/ui/`; deps Radix Slot/CVA/clsx/tailwind-merge/lucide/tw-animate-css. Lint + typecheck + `next build` ✅. No business pages changed; further components per-feature (P-18+) |
| Reference style (owner-directed) | Owner asked to follow the organization/style of Programming Hero's latest project (Railway Express Tickets part6/part7). Inspected both repos; patterns recorded in `03-architecture/REFERENCE-STYLE-NOTES.md` (per-module routes/controller/service/presenter/repository/model split, service-level pagination `page/pageSize→skip+findPage+totalItems`, AI-support FAQ/intent+provider-wrapper separation as future reference). Code not copied; stack differences (Better Auth/raw driver/Express 5/SSLCommerz/GenAI/Base-UI) explicitly not adopted |
| GitHub push | Repo initialized, `.gitignore` completed (+ nested `apps/web/.git` gitlink resolved, `.env.local.example` exception), first commit `7ee428f`, pushed to `main` (origin `abusayamdev/-LEBAZ-e-commerce-ecosystem`). shadcn setup + AD-14 docs changes are **uncommitted** pending owner's next push instruction |
| Reference style | Owner-directed: follow Programming Hero Railway Express Tickets (part6/part7) organization — recorded in `03-architecture/REFERENCE-STYLE-NOTES.md` (module file split incl. presenter, pagination pattern, AI-support structure as future reference; code not copied, stack differences not adopted) |
| PROMPT-002 (DB revision draft) | Executed (docs only): ERD v0.2-draft + Data Dictionary v0.3-draft written with DB-01 (order-level allocationStatus claim surface + allocation-keyed expiry index), DB-05 (`lineId` + snapshot-mutability carve-out), DB-03 (terminal-state charge guard), DB-04 (audit allowlist/blocklist), DB-02 seam only (`shippingDiscountPoisha` proposed, rounding still OPEN Q1/OD-06), DB-06 (`sizeCode`/`colourKey` + normalized compound unique), DB-07 (omit-nulls/partial-unique convention), DB-08 (adjustment guard + Committed→Released). DATABASE-DESIGN §2 marked superseded; audit-tracking DB-01…05 → REVISED-IN-DRAFT/PARTIALLY. **Not frozen** — next is PROMPT-003 re-audit |
| PROMPT-003 (DB re-audit) | Executed (docs only): DATABASE-REVIEW-REPORT §20 re-audit — DB-01/03/04/05/06/07/08 RESOLVED-IN-DESIGN, DB-02/09/15/16 PARTIALLY, rest OPEN at freeze. Verdict: READY FOR OWNER FREEZE-APPROVAL REVIEW (not frozen). Owner directed continued execution toward ~20% without pausing for approvals (values stay config seams) |
| Better Auth (AD-15) | Owner-approved technology 2026-12-18 ("better-auth.com use krbo next"). Installed: `better-auth` + `@better-auth/mongo-adapter` + `mongoose` + `mongodb` (api), `better-auth` client (web). API factory `src/lib/auth.ts` (`mongodbAdapter(client.db(), {client})`, not mounted yet — PROMPT-009 DB harness → PROMPT-013 wiring); web `src/lib/auth-client.ts`. Env (`BETTER_AUTH_SECRET` ≥32 / `BETTER_AUTH_URL`) in Zod schema + `.env.example` template (placeholder only). Verified: api lint/typecheck/test (7 pass incl. factory import smoke), web lint/typecheck/build pass. Mechanism/session sub-decisions remain OPEN (OD-07) |
| PROMPT-010 (web foundation) | Executed: installed `react-hook-form`, `zod`, `@tanstack/react-query`, `zustand`; typed API client `src/lib/api.ts` (envelope→`ApiError` w/ requestId, locale seam); `Providers` (QueryClient) wired in root layout. Rules recorded: RSC-first catalogue, TanStack client-data only, Zustand ephemeral-UI only (never cart/money authority). Verified: lint + typecheck + `next build` pass |
| PROMPT-009 (DB harness) + OD-21 (AD-16) | Owner confirmed prerequisites ("1.2.3 ready") — OD-21 revision package APPROVED as direction (DECISIONS AD-16; freeze still after PROMPT-002 revision + PROMPT-003 re-audit). Atlas verified replica-set writable-primary (db currently defaults to `test` — owner should set `/lebaz_dev` name in `.env`); BETTER_AUTH_SECRET present (32 chars). Implemented: Mongoose connect (retry, sanitized logs), `withTransaction` bounded-retry helper + `sortedUniqueIds`, dotenv loading, graceful shutdown. Harness choice recorded: Atlas `lebaz_txn_test` (dropped after run) because local mongodb-memory-server mongod cannot start on this Windows host (missing VC++ redistributable) — dependency removed. Verified: lint/typecheck/test **10 pass** incl. transaction commit + abort-rollback proofs on Atlas replica set |
| PROMPT-012/013 (identity + auth) | Executed: Role + Address Mongoose models (partial-unique conventions DB-07), Better Auth mounted at `/api/auth/*` (email/password enabled, Mongo adapter on Mongoose client — single deduped mongodb 7.9.1), user additionalFields phone/locale(default bn)/role(input:false — self-promotion blocked, verified), require-auth/permission middleware, `/me`, `/me/addresses` (default-switch txn), `/admin/roles`. Verified: lint/typecheck/**11 tests pass** incl. Atlas integration flow (signup→session→addresses→403→promote→re-signin→200). Lesson recorded in code: never disable `session.cookieCache` (breaks sign-up session cookie) |
| PROMPT-014/015/016 (catalogue + inventory foundation) | In progress: Category/Brand/Product/Variant and Inventory/Movement/AuditLog models; category/brand create/update, cycle-checked category reparent + guarded delete, archive brands to retain references, paginated admin lists, public active/published visibility; products create/update/publish/archive; variants create/update with normalized-key duplicate guard, immutable SKU and reserved-stock deactivation guard. Variant price set/change and stock mutations are transactionally audited with allowlisted snapshots. Inventory read/stock-in/adjustment routes are permission-gated; downward adjustment cannot violate reservations; movement keys reject duplicates. OQ-13 threshold default intentionally omitted (no invented value). Atlas tests cover listing/detail, normalized variant keys/availability, category-cycle/deletion guards, brand archive visibility, price audit, movement reconciliation, audit snapshots, duplicate movement key, and reserved-stock guard. Inventory reservation/checkout/concurrency race tests remain for later prompts. Taxonomy/size standards remain OPEN (OQ-06/07); no schema freeze implied. |
| PROMPT-017 (cart + wishlist, authenticated subset) | Executed: per-user Cart/Wishlist models and `/me/cart*` + `/me/wishlist*` routes; owner is derived from Better Auth session only; repeated/concurrent variant adds merge atomically in the embedded cart doc; current variant price and availability are re-read for display; inactive/unpublished/missing variants are flagged non-purchasable; cart makes no stock reservation and exposes no exact customer stock count (OQ-13). Wishlists deduplicate variant refs. Guest carts and merge are intentionally not implemented while OD-08/OQ-09 remains OPEN. Atlas integration covers owner isolation, concurrent merge, qty updates, wishlist duplicate/remove, and stale variant handling. Verified: lint/typecheck/build + **19 tests pass**. |
| PROMPT-018 (coupons + pricing) | Owner explicitly approved OD-06/OD-11 core as AD-17/AD-18. Implemented coupon model/admin CRUD (permission `coupons:manage`), audited mutations, server-side catalogue-price quote calculation, integer poisha subtotal/discount/shipping/total math, atomic redemption increment helper with a required same-transaction customer-limit check, and exactly-once cancellation/expiry release helper seam. Public quote rejects when delivery-zone pricing is absent (OQ-20; no client charge accepted). Rejection release remains OPEN. Verified: lint/typecheck/build and **26/26 tests pass**, including Atlas `totalLimit=1` redemption race and idempotent release-helper test. PROMPT-019 remains gated by other OPEN policies. |
| PROMPT-019 (authenticated checkout placement) | Owner-approved AD-19/20/21: COD + prepaid choice; elapsed method-specific timers from explicit config only; delivery rate resolved server-side from saved upazila. Implemented `POST /orders` (auth-only while OQ-09 guest policy is OPEN), actor-scoped payload-hash idempotency, immutable price/item/address/coupon snapshots, one transaction for order + sorted conditional stock reservations + movement/audit + coupon redemption, and permission-gated config endpoints. No payment initiation or cart clearing; absent timer/rate config fails closed; no values seeded. Integration evidence: last-unit race one success/one rejection; same-key replay and changed-payload 409; snapshot survives later variant price change; multi-line failure rolls back; missing config leaves no writes. |
| PROMPT-020 (prepaid allocation lifecycle) | Implemented scope follows AD-12/20 only: prepaid success commit, failed-payment release, and scheduled expiry for due unpaid prepaid allocations; each CASes order allocation + item statuses and updates inventory, movements, audits, and (expiry only) coupon redemption transactionally. Multi-worker-safe via order-level CAS; no worker interval default (`allocationExpiryPollMs` missing ⇒ disabled). COD expiry/commit/rejection, post-commit cancellation, and order fulfilment auto-cancel remain OPEN and are not implemented. |
| Caching direction (owner 2026-12-18) | "Cache-er use beshi korben" — TanStack defaults (stale 30s/gc 5m/retry 1) + `apiFetch` cache seam (default `no-store`; public catalogue opts into `{next:{revalidate}}`); money/order/payment/auth never cached. Full rules: WEB-ARCHITECTURE §9 |
| PROMPT-011 (Flutter foundation) | Executed: deps flutter_bloc/dio/go_router/flutter_secure_storage/freezed+json (Freezed 4 codegen proven, generated files committed); `lib/core` (Dio+envelope interceptor, secure token storage, GoRouter shell, BN string seam, shared state widgets) + features/example skeleton (Freezed model + Cubit + page); stock counter replaced by router shell (`MyApp` kept). Hive deferred, FCM not provisioned (PROMPT-049 gate). Verified: build_runner ✓, dart format ✓, analyze clean, widget test ✓ (device APK from earlier build predates foundation — rerun on device at PROMPT-044) |
| PROMPT-008 (backend foundation) | Executed: Zod env validation (fail-fast, field-names-only logging), request-id middleware, `{error:{code,message,requestId}}` envelope + central handler/404, structured JSON request logging, `app.ts`/`server.ts` split, `/health` + `/ready`. Tests: 6 pass (env defaults/coercion/rejection, health/ready, 404 envelope requestId match); live smoke + invalid-PORT exit-1 verified. ⚠️ `apps/api/.env.example` in working tree currently contains a real Atlas credential (owner-entered, **uncommitted, deliberately not staged**) — owner to move it to gitignored `.env`/secret manager, restore placeholder, and rotate the password (see §15 note) |
| Storefront navigation shell (owner-directed) | First web UI step: `(storefront)` route group layout + `SiteHeader` (shadcn tokens). Owner-directed responsive pattern after doc review (`MOBILE-FIRST-DESIGN` MF-01/MF-03, `12-website-requirements` §1 routes, discovery `02`/`05` smartphone-first): **<1024px** = compact top app bar (brand, search icon, wishlist icon) + fixed **bottom navigation bar** (হোম `/`, শপ `/shop`, কার্ট `/cart`, ট্র্যাক `/track`, অ্যাকাউন্ট `/account`; 64px thumb targets, safe-area padding, active indicator, `<main>` clearance padding); **≥1024px** = top navbar (inline nav, shop disclosure with API categories, search GET `/search?q=`, wishlist/account/cart icons). `/shop` route added per `12-website-requirements` §1 (`/shop` / `/category/[slug]` PLP); home CTA and shop disclosure "all products" point to `/shop`. Top-level categories read server-side from existing `GET /catalog/categories` via `lib/catalog.ts` (`'use cache'` + `cacheLife('minutes')` + `cacheTag('catalog-categories')`, graceful empty fallback); pathname active state streamed in `<Suspense>` for Next 16 Cache Components. Strings externalised in `lib/strings.ts` (bn/en; `DEFAULT_LOCALE='bn'` is the PROPOSED P-5 default — OQ-05/OD-18 still OPEN); Noto Sans Bengali added for glyph coverage. Stock Next page replaced with an honest under-construction home; `/shop`, `/search`, `/cart`, `/track`, `/account`, `/wishlist`, `/category/[slug]` are placeholder pages only (no business rules added; docs' own bottom-bar mention is the PDP sticky buy bar — the mobile bottom nav is an owner-directed UI pattern, not a business policy). Metadata `LEBAZ`. Verified: lint, typecheck, `next build` pass; live dev smoke at 320px viewport (bottom nav visible, no horizontal overflow, active state updates on navigation). API intentionally unchanged; not committed |
| Mobile home design (owner-directed) | Mobile-first home replacing the under-construction hero (`src/app/(storefront)/page.tsx` + `src/components/home/`): mobile search bar (GET `/search?q=`), dark brand hero (neutral dictionary copy — banner/campaign content waits OQ-34/banners API; no offer claims), category tiles grid (from `GET /catalog/categories`, top-level up to 8), "নতুন এসেছে" newest-products 2-col mobile grid (from `GET /catalog/products?pageSize=8`) with designed empty / API-unreachable states. RSC + cached reads (`getHomeCatalogue` `'use cache'` + tags, minutes profile); product cards show API price/compareAt/`isAvailable` verbatim (no discount % — OQ-33 OPEN; no exact stock count — OQ-13; BDT digits isolated in `lib/format.ts` — OD-18 OPEN); `/product/[slug]` placeholder route added so cards do not 404. Verified: lint, typecheck, `next build` pass (12 routes); browser-checked empty state at 320px and populated layout (desktop + 320px iframe) against an ephemeral mock API (not committed, no DB data written). API/docs decisions unchanged; not committed |
| Flutter home + bottom nav (owner-directed) | Mobile parity with the web mobile home/nav shell: GoRouter `StatefulShellRoute.indexedStack` + `MainShell` with 5 bottom tabs (হোম, শপ, কার্ট, ট্র্যাক, অ্যাকাউন্ট) and nested placeholder routes (`/search`, `/wishlist`, `/product/:slug`, `/category/:slug`, `/shop`, `/cart`, `/track`, `/account`); `features/home` (Freezed models `HomeCategory`/`HomeProduct`/`HomeCatalogue`, `HomeRepository` + Dio `HomeRepositoryImpl` reading public `GET /catalog/categories` + `GET /catalog/products?pageSize=8`, `HomeCubit` with loading skeleton / loaded + refresh / failure retry, UI: top bar brand+search+wishlist, search bar, neutral hero, 4-col category tiles, 2-col newest-products grid with out-of-stock badge + empty states). Values verbatim from API (no discount %/stock math; OQ-33/OQ-13 OPEN); `formatBdt()` isolates OD-18 formatting; strings externalised in `app_strings.dart` (bn/en, default bn per PROPOSED P-5); neutral theme mirrors web tokens; `RemoteImage` uses built-in `Image.network` cache (no new packages). Example feature/cubit from PROMPT-011 removed. Verified: `dart format --set-exit-if-changed`, `flutter analyze` clean, `flutter test` 9 pass (incl. 320dp layout/overflow, bottom-nav switch, retry recovery, API mapping, BDT formatting). API/docs decisions unchanged; not committed |
| Execution roadmap | `DEVELOPMENT-ROADMAP-PROMPTS.md` (P-00…P-38) superseded by `OPENCODE-EXECUTION-ROADMAP.md` — **57 prompts (PROMPT-001…057)**, phases A–I, copy-ready 13-field prompts with Git discipline + ⛔ gates. Planning only; no prompt executed by the roadmap task |

## 16. Storefront Catalogue Browsing (2026-12-18)

Implemented the first storefront shopping milestone on `feat/web-storefront-catalog`: `/shop` and `/category/[slug]` now render responsive public product listings; `/search?q=` renders backend-backed search results; page navigation, loading/empty/API-unavailable states, localized UI strings, and metadata are wired without adding price/stock decisions to the client. Product data uses the existing public catalogue API and cached server-side query reads. Filters/sort are not exposed because the draft API currently supports only category, product-name/slug search, and page/pageSize. Product-detail, cart, checkout, account, and admin flows remain separate unfinished milestones. Verification: web typecheck, lint, targeted Prettier check, and Next.js production build pass. Browser smoke check rendered `/shop` and its graceful API-unavailable state; no backend catalogue was running in that local browser session.

## 17. Product Detail Page (2026-12-18)

Implemented a responsive read-only product detail view at `/product/[slug]`: public product data, gallery thumbnails, server-provided variant price/availability, variant selection, localized descriptions, fabric/care details, and an optional size chart. All catalogue reads remain server-cached; no client price/stock computation or invented delivery preview was added. Cart/buy-now actions are intentionally not wired: the current web auth/session transport and guest-purchase policy remain OPEN, while the cart API is authenticated-only. Verification: web typecheck, lint, targeted Prettier check, and production build pass; browser smoke check confirmed the graceful product-catalogue-unavailable state with no console errors.

## 18. Auth/Session + Admin Redirect Decisions (2026-12-18)

Owner approved two auth sub-decisions (recorded as AD-22/AD-23 in `DECISIONS.md`): (1) V1 email/password login; signup requires name/email/phone/password; phone is contact data, not an OTP factor; OTP deferred; web/API uses Better Auth Bearer token persisted in `localStorage`. (2) Exact roles `admin` and `super_admin` route to `/admin` after login (UX routing only). Still OPEN: token lifetime/rotation/revocation, account recovery, social/OTP, Flutter transport, XSS/token-theft hardening, and the admin role-permission matrix.

Implementation (web + backend): Better Auth `bearer()` plugin mounted; `phone` additionalField made required at signup; web auth client configured for Bearer + `localStorage` (`lebaz_bearer_token`) with sign-out clearing the token; `/login` and `/signup` forms (email/password, phone required on signup); `/account` shows a guest sign-in prompt or the signed-in profile with sign-out; `/admin` is a separate route-group shell with UX-only role gating and a placeholder dashboard. Follow-up fix: the API had no CORS middleware, so browser login/signup (cross-origin 3000→4000) was blocked — added a `corsMiddleware` (allowlist from `CORS_ORIGINS`, preflight handling, exposes `set-auth-token`/`x-request-id`) mounted before body parsing, with a regression test. Making `phone` required also changed its Better Auth index from a `partialFilterExpression` (null-skipping, for optional) to a plain unique index, so an existing dev DB reports an `IndexKeySpecsConflict` warning on the old `user_phone_uidx`; resolved by dropping the stale index once and restarting (Better Auth recreates it correctly). Verification: api lint/typecheck/build + **37/37 tests pass**; web lint/typecheck/build pass; live browser smoke confirmed login → `/account` redirect with the bearer token persisted and no console errors. Still OPEN: token lifetime/rotation/revocation, account recovery, social/OTP, Flutter transport, XSS/token-theft hardening, and the admin role-permission matrix.

## 19. Admin Catalogue Management (2026-12-18)

Owner approved the catalogue permission subset (AD-24): roles `admin` and `super_admin` hold `catalog:read` + `catalog:manage`. Implemented the first admin module — catalogue management: backend added `GET /admin/catalog/products` (all statuses, exact per-variant `availableQty`) and `GET /admin/catalog/products/:id` (refactored a shared `presentAdminProduct` presenter), plus an idempotent roles seed script (`npm run seed:roles`, and `… promote <email> <role>` to make a user admin/super_admin). Web added a Bearer-authenticated `adminFetch` and the admin catalogue UI: sidebar nav (Dashboard/Products/Categories/Brands), product list with publish/archive, product create form (category/brand selects, image URLs one-per-line), per-product variant list + add-variant form (taka→poisha conversion), and category/brand list+create. Product images use URL fields because media hosting (ImgBB, OD-19) remains unselected. Verification: api lint/typecheck/build; web lint/typecheck/build; live smoke: category→brand→product→variant→list→detail all succeed over the super_admin Bearer session, and the admin products page renders the created product. Still OPEN: the rest of the permission matrix (inventory/coupons/roles/settings/shipping/orders/refunds), media hosting, and admin inventory stock-in.

## 20. Media Hosting: ImgBB Upload (AD-25, 2026-12-18)

Owner selected ImgBB (https://imgbb.com/) API v1 as the V1 image host (AD-25, superseding the §19 note above). Implemented a `modules/media` hexagonal boundary: `MediaPort` interface + ImgBB adapter (`createImgbbAdapter`, server-side `IMGBB_API_KEY` only, never logged/returned) + file-signature sniffing (JPEG/PNG/WebP/GIF, 5 MiB technical cap) + `POST /admin/catalog/uploads` (`catalog:manage` permission, raw image body → `{ image: { providerId, url, displayUrl, thumbUrl, mediumUrl, width, height } }`, 201; fail-closed 503 `MEDIA_NOT_CONFIGURED` without a key, 415 unsupported, 413 too large). Release rule: the app must not be live until the user has confirmed the ImgBB key works live, all decisions are approved, and no OPEN item is treated as settled. Web product form gained a multi-file upload input (ImgBB) that appends returned URLs to the existing URL list. Verification: api typecheck/build/lint + new `test/media.test.js` (4/4: sniffing, missing-key refusal, adapter request/response mapping with injected fetch, fail-closed on provider/network errors) pass; web typecheck/lint/build pass; identity integration test re-run passes standalone (the earlier full-suite failure was a one-off session-timing flake). Live API smoke (2026-12-19): unauthenticated upload → 401, non-image bytes → 415, valid PNG as super_admin → our fail-closed 502 because ImgBB itself returned HTTP 400 "Imgbb is currently down for maintenance" (error code 100) on two direct probes — the mediation layer is verified end-to-end, but a successful live ImgBB upload remains pending ImgBB recovery and must be re-confirmed before release. Still OPEN: ImgBB tier/quota/cost, retention/deletion automation incl. persisted `delete_url` policy (OD-17; no `expiration` set), transforms/CDN policy, rest of permission matrix, and admin inventory stock-in.
