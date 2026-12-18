# LEBAZ — OpenCode Execution Roadmap (Copy-Ready Development Prompts)

| Field | Value |
|---|---|
| Document | OPENCODE-EXECUTION-ROADMAP.md |
| Version | 0.1 (2026-12-18) — **planning only. No prompt in this file has been executed; no code, schema, dependency, or decision was changed to create it** |
| Supersedes | `DEVELOPMENT-ROADMAP-PROMPTS.md` (P-00…P-38 preliminary roadmap — retained as history, do not execute from it) |
| Companion | [`ROADMAP.md`](ROADMAP.md) (strategy) · [`OWNER-DECISION-PACK.md`](OWNER-DECISION-PACK.md) (OD-01…OD-22) · [`DECISIONS.md`](DECISIONS.md) (authoritative register) · [`CURRENT-STATUS.md`](CURRENT-STATUS.md) |

## A. Project Completion Strategy

LEBAZ is executed **decision-first, contract-second, code-third**:

1. **Decide (Phase A):** close Group A owner decisions and revise the database design (DB-01…DB-05 fixes) **on paper first**, re-audit, then freeze schema + OpenAPI. No Mongoose model or endpoint is built against an unfrozen design.
2. **Foundation (Phase B):** repository hygiene (Git is now initialized — one commit pushed; shadcn setup is currently **uncommitted**), backend/web/mobile tooling at the *already-scaffolded* monorepo layout. No re-migration.
3. **Backend vertical slices (Phase C):** identity → catalogue → inventory → cart/coupon → orders/reservation (approved B1/B4/B6) → payments (gated) → shipments (gated) → returns/platform. Each module = route/controller/service/presenter/repository/model + Zod + tests, per BACKEND-ARCHITECTURE §9 and REFERENCE-STYLE-NOTES.
4. **Contract (Phase D):** OpenAPI finalized from implemented endpoints; clients consume it (no hand-duplicated types).
5. **Clients (Phases E–G):** web storefront, admin, then Flutter — each against the frozen API, mobile-first/BN-primary seams preserved.
6. **Providers & launch (H–I):** gateway/courier/media/SMS/FCM live wiring only after selection+verification; then E2E/security/perf/device hardening, staging, monitoring/backups, and a legal-gated launch.

**Dependency spine:** OD-21 schema approval → P-009 DB harness → models (P-012…) → orders/reservation → payments adapter → OpenAPI freeze (P-033) → clients. Provider gates (OD-04/05/19) never block provider-independent work (ledger, adapters, test doubles).

## B. Total Prompt Count

**57 prompts (PROMPT-001 … PROMPT-057)** — determined by splitting the existing documentation into reviewable deliverables (one module/layer per prompt where risk or approval gates require it; foundation prompts combined where already scaffolded). Count by phase in §C.

## C. Phase Summary

| Phase | Objective | Prompts | Dependencies | Completion criteria | Owner approvals required |
|---|---|---|---|---|---|
| A — Decision & documentation finalization | Close Group A decisions; revise DB design (DB-01…05); re-audit; approve freeze; draft OpenAPI | 6 (001–006) | OWNER-DECISION-PACK | Revised ERD/Dictionary approved-recorded; re-audit verdict; OpenAPI draft | **OD Group A** (001–003, 005) |
| B — Repository & dev foundation | Git hygiene, backend/web/mobile tooling at existing layout | 5 (007–011) | Phase A partially (007–008, 010–011 independent) | All apps lint/typecheck/test/build clean; deps installed per prompts | Stack deps in 010/011 are owner-specified in brief §1 (record, don't re-ask) |
| C — Backend API development | All 24 modules, incremental | 19 (012–030) | B + freeze (models) | Module tests green per prompt; money/stock invariants tested | OD-04 (022), OD-05 (025), OD-12 values (026), OD-19 (029) |
| D — API documentation & verification | OpenAPI freeze, contract + txn/concurrency suites | 3 (031–033) | Phase C | OpenAPI frozen; contract tests in CI | Freeze sign-off (033) |
| E — Next.js website | Storefront flows | 6 (034–039) | Phase D contract | Mobile-first flows vs staging API; vitals spot-check | OD-07/08 subsets (034) |
| F — Admin dashboard | Ops/finance/governance UIs | 4 (040–043) | OD-14 matrix (040) | RBAC evidence; reconciliation flows | OD-14 (040) |
| G — Flutter application | Feature-first app parity | 6 (044–049) | Phase D contract; OD-07 (044) | Device-verified flows; analyze/test green | FCM project (049) |
| H — External integrations (live) | Live SMS/FCM, reconciliation ops, failure drills | 3 (050–052) | Provider selections | Live sandbox→prod checks; drill evidence | Provider approvals (050–052) |
| I — Quality, security & production | E2E/security/perf, staging, monitoring, launch | 5 (053–057) | All prior + OD-17 legal | Launch checklist all-checked; owner GO | Legal/policy (057) |

## D. Master Prompt Index

Status key: **READY** = executable now (with owner copying the prompt) · **BLOCKED-OWNER** = needs recorded OD decision first · **BLOCKED-PREV** = needs earlier prompt · **DEFERRED** = intentionally later phase feature · **COMPLETED** = future tracking only (none marked completed by this roadmap).

| ID | Title | App | Depends | Deliverable | Gate / Status |
|---|---|---|---|---|---|
| PROMPT-001 | Record Group A owner decisions | Docs | OD pack review | DECISIONS §5 rows | BLOCKED-OWNER (is the owner session) |
| PROMPT-002 | Revise DB design for DB-01…DB-05 | Docs/DB | 001 (OD-21) | Revised ERD + Dictionary (docs only) | BLOCKED-OWNER |
| PROMPT-003 | Database re-audit & freeze approval record | Docs/DB | 002 | Re-audit verdict recorded | BLOCKED-PREV |
| PROMPT-004 | Draft OpenAPI from module inventory | API/Docs | 002 | openapi.yaml draft in docs/05-api | BLOCKED-PREV |
| PROMPT-005 | Record legal/retention inputs (OD-17) | Docs | Owner+legal input | Retention/legal decisions recorded | BLOCKED-OWNER |
| PROMPT-006 | Baseline verification (no changes) | All | — | Verification report in CURRENT-STATUS | **READY** |
| PROMPT-007 | Commit existing shadcn + docs changes | Git | 006 | Clean tree, conventional commits | **READY** |
| PROMPT-008 | Backend foundation: Zod, config, errors, logging | api | 007 | Zod boundary + error envelope + health/ready | **READY** |
| PROMPT-009 | DB connection + transaction test harness | api | 008, OD-21/16 interim env | Mongoose connect + txn proof tests | BLOCKED-OWNER (env) |
| PROMPT-010 | Web deps + API client foundation | web | 007 | TanStack/Zustand/RHF/Zod installed per rules | **READY** |
| PROMPT-011 | Flutter foundation deps + clean-arch skeleton | mobile | 007 | Packages + core layers compile | **READY** |
| PROMPT-012 | Identity models/repos (roles/users/sessions/addresses) | api | 009 | Schemas + repos + schema tests | BLOCKED-PREV |
| PROMPT-013 | Auth endpoints + RBAC middleware | api | 012, OD-07 | Login/session/refresh + require-permission | BLOCKED-OWNER (OD-07) |
| PROMPT-014 | Categories & brands module | api | 009 | CRUD + tests | BLOCKED-PREV |
| PROMPT-015 | Products & variants module | api | 014, OD-10 | Products/variants + normalization tests | BLOCKED-PREV |
| PROMPT-016 | Inventory & movement ledger module | api | 015 | Counters + ledger + guard tests | BLOCKED-PREV |
| PROMPT-017 | Cart & wishlist module | api | 013, OD-08 subset | Cart/wishlist services + tests | BLOCKED-OWNER (guest subset) |
| PROMPT-018 | Coupons & pricing module | api | 009, OD-06/11 | Pricing engine + atomic limits | BLOCKED-OWNER |
| PROMPT-019 | Order placement + checkout reservation (B1) | api | 016–018 | Placement txn + snapshots + allocation | BLOCKED-PREV |
| PROMPT-020 | Allocation lifecycle: commit/release/expiry (B4) | api | 019, B2/B3 config seams | CAS transitions + expiry job | BLOCKED-PREV |
| PROMPT-021 | Payments ledger + adapter + fake-double webhooks | api | 019 | Ledger, dedupe, refund guards (test double) | BLOCKED-PREV |
| PROMPT-022 | Live gateway integration (prepaid) | api | 021, OD-04 | Real provider wiring + sandbox→live checks | BLOCKED-OWNER |
| PROMPT-023 | COD confirmation queue & records | api | 020, OD-02 semantics | Confirm/reject flows + tests | BLOCKED-OWNER |
| PROMPT-024 | Shipments with manual tracking | api | 019 | Dispatch/tracking/RTO states | BLOCKED-PREV |
| PROMPT-025 | Live courier integration | api | 024, OD-05 | Courier adapter + COD remittance | BLOCKED-OWNER |
| PROMPT-026 | Returns & refunds workflow | api | 021, OD-12 | Return/inspection/refund flows | BLOCKED-OWNER (policy values) |
| PROMPT-027 | Reviews module (dormant unless activated) | api | 013 | Moderation queue (activation OD-13) | DEFERRED (by OD-13 decision) |
| PROMPT-028 | Notifications module (providers behind adapters) | api | 013 | Dispatch log + retry; test doubles | BLOCKED-PREV |
| PROMPT-029 | Media module: ImgBB adapter | api | 008, OD-19 | Server-mediated uploads | BLOCKED-OWNER (verification) |
| PROMPT-030 | Banners, settings, audit, analytics modules | api | 012 | Platform modules + redaction (DB-04) | BLOCKED-PREV |
| PROMPT-031 | OpenAPI freeze + client type generation | api/contracts | 012–030 | Frozen spec + generated types | BLOCKED-PREV |
| PROMPT-032 | API hardening: pagination, errors, validation sweep | api | 031 | Uniform envelopes + list contracts | BLOCKED-PREV |
| PROMPT-033 | DB transaction & concurrency test suite | api | 019–021 | Race/idempotency/expiry suites in CI | BLOCKED-PREV |
| PROMPT-034 | Web auth, account, addresses | web | 031, OD-07/08 subset | Auth/account UI flows | BLOCKED-OWNER (subset) |
| PROMPT-035 | Web home, category PLP, search | web | 031 | SSR catalogue browsing | BLOCKED-PREV |
| PROMPT-036 | Web product detail | web | 035 | PDP variant/stock/size-chart | BLOCKED-PREV |
| PROMPT-037 | Web cart & wishlist | web | 031 | Server-cart UI | BLOCKED-PREV |
| PROMPT-038 | Web checkout & payment UX | web | 037, sandbox gateway | Checkout + redirect-return polling | BLOCKED-PREV/OWNER (live) |
| PROMPT-039 | Web orders, tracking, returns | web | 038 | History/tracking/return flows | BLOCKED-PREV |
| PROMPT-040 | Admin shell, RBAC, overview | web+api | OD-14 | Guarded admin + counts | BLOCKED-OWNER |
| PROMPT-041 | Admin catalogue & media UI | web | 040 | Product/variant CRUD + uploads | BLOCKED-PREV |
| PROMPT-042 | Admin inventory, orders, shipments | web | 041 | Ops queue UIs | BLOCKED-PREV |
| PROMPT-043 | Admin finance & governance | web | 042 | Reconciliation/returns/settings/audit/reports | BLOCKED-PREV |
| PROMPT-044 | Flutter core + auth | mobile | 011, OD-07 subset | Clean arch core + login/account | BLOCKED-OWNER (subset) |
| PROMPT-045 | Flutter home, listing, search | mobile | 044 | Catalogue browsing | BLOCKED-PREV |
| PROMPT-046 | Flutter product details | mobile | 045 | PDP parity | BLOCKED-PREV |
| PROMPT-047 | Flutter cart, wishlist, checkout | mobile | 046 | Checkout parity (sandbox gateway) | BLOCKED-PREV |
| PROMPT-048 | Flutter orders, tracking, returns | mobile | 047 | Order flows parity | BLOCKED-PREV |
| PROMPT-049 | Flutter push, deep links, profile polish | mobile | 044, FCM project | FCM + links (gated) | BLOCKED-OWNER (Firebase) |
| PROMPT-050 | Live SMS/OTP provider wiring | api+mobile+web | OD-07/08, provider chosen | Real OTP (if selected) | BLOCKED-OWNER |
| PROMPT-051 | Live FCM wiring + consent ops | all | 049, provider ready | Real push + opt-out proof | BLOCKED-OWNER |
| PROMPT-052 | Reconciliation & failure-recovery drills | api | 022/025 live | Settlement drills + replay safety | BLOCKED-PREV |
| PROMPT-053 | E2E + security test pass | all | 039/043/048 | Scenario evidence table (TESTING §8) | BLOCKED-PREV |
| PROMPT-054 | Performance, accessibility, device pass | web+mobile | 053 | Vitals/a11y/device evidence | BLOCKED-PREV |
| PROMPT-055 | Staging deployment | infra | OD-16, 054 | Staging live + restore drill | BLOCKED-OWNER |
| PROMPT-056 | Monitoring, backups, runbooks | infra | 055 | Alerts + restore + incident runbooks | BLOCKED-PREV |
| PROMPT-057 | Production launch readiness | all | OD-12/17 legal | Go/no-go checklist signed | BLOCKED-OWNER (legal) |

## E. Complete Copy-Ready Prompt Library

> **Git discipline in every prompt:** inspect `git status` first; never stage unrelated files or secrets; run the named checks; one Conventional-Commit in English per prompt (`feat/fix/test/docs/chore/refactor(scope): …`); never amend/force-push; never push without explicit owner instruction in that session; if checks fail, **do not commit** — report and stop.
> **Execution protocol in every prompt:** read → inspect → verify prerequisites → brief plan → implement only scope → tests → diff review → docs update → one commit (if green) → report (changed files, tests, hash, remaining issues) → update CURRENT-STATUS.md → stop. Never auto-continue to the next prompt.

### PROMPT-001 — Record Group A owner decisions (documentation session)

```text
Role: Senior Software Architect acting as decision record keeper (no coding).
Context: LEBAZ docs baseline is complete. OWNER-DECISION-PACK.md consolidates OD-01..OD-22. Only A1, A2, B1, B4, B6 are APPROVED (DECISIONS.md AD-09..AD-13) — preserve their meaning exactly.
Objective: In this session the owner reviews Group A items (OD-01 semantics, OD-02 semantics, OD-03, OD-06, OD-07, OD-08, OD-09 fields, OD-10 inputs, OD-11 core, OD-14 catalogue, OD-18 field model, OD-20, OD-21) and for each records Approved / Changed / Deferred with values where required. Values that are Group C (exact TTL minutes, COD hours) may be deferred-as-config explicitly.
Read first: AGENTS.md; docs/11-project-management/DECISIONS.md; OWNER-DECISION-PACK.md; REVISED-APPROVAL-CHECKLIST.md; docs/04-database/DATABASE-REVIEW-REPORT.md §13 (Q1-Q11).
Scope: Update DECISIONS.md §5 approval log rows + §1 AD entries ONLY for items the owner explicitly approves in this session; update checklist marks; update CURRENT-STATUS.md. No other files.
Technical constraints: B2 15-min and B3 24h are inputs, not approvals — record semantics decisions separately from values. B5 admin-led preference must not be recorded as approval.
Existing code preservation: N/A (docs only) — change no code/config.
Acceptance criteria: every Group A OD has a dated row or explicit Deferred mark; no item marked APPROVED without owner words quoted/paraphrased in log.
Tests to run: markdown link check over docs/ (validator if available); git diff --stat review.
Documentation to update: DECISIONS.md, REVISED-APPROVAL-CHECKLIST.md, CURRENT-STATUS.md.
Git commit: docs(decisions): record owner decisions for group A items (only if owner approved at least one item; else no commit — report only).
Final report format: decisions recorded (ID -> status), still-open list, commit hash or "no commit (no approvals)".
Stop and ask if: owner wording is ambiguous for any item, or approval would contradict A1/A2/B1/B4/B6 — quote the conflict and stop.
```

### PROMPT-002 — Revise database design documents for DB-01…DB-05 (docs only)

```text
Role: Senior Database Architect (documentation revision; no models).
Context: DATABASE-REVIEW-REPORT.md verdict NEEDS REVISION. Critical: DB-01 expiry claim surface, DB-02 rounding/free-shipping, DB-03 charge guard, DB-04 audit redaction, DB-05 snapshot mutability + lineId. Approved inputs: B1/B4/B6 (AD-11..AD-13); B2/B3/B5 values OPEN.
Objective: Produce the REVISED design on paper: update ERD.md and DATA-DICTIONARY.md (plus DATABASE-DESIGN.md §2 alignment DB-28, INVENTORY-RULES/ORDER-LIFECYCLE/PAYMENT-FLOW cross-refs) implementing DB-01..DB-05 fixes and HIGH items DB-06/07/08/15/16 as design text, keeping every unresolved value as config/OPEN. Mark doc version 0.3-draft-for-approval (NOT frozen).
Read first: docs/04-database/ERD.md; DATA-DICTIONARY.md; DATABASE-DESIGN.md; DATABASE-REVIEW-REPORT.md (DB-01..DB-30); DATABASE-AUDIT-TRACKING.md; DECISIONS.md §5; INVENTORY-RULES.md; ORDER-LIFECYCLE.md; PAYMENT-FLOW.md.
Scope: design documents only. No Mongoose code, no schema file, no migration.
Technical constraints: MongoDB/Mongoose (approved stack); integer poisha; order-level allocationStatus claim surface per DB-01; lineId per order item; terminal-state charge guard per DB-03; audit allowlist/blocklist per DB-04; sparse-unique -> partial-filter convention per DB-07. Money representation follows OD-06 if decided, else TODO(OD-06) markers — never invent rounding.
Existing code preservation: apps/* untouched.
Acceptance criteria: every DB-01..DB-05 has a visible design resolution or explicit OPEN marker; ERD/dictionary/design docs mutually consistent (grep for stale terms: partially_paid in V1 model, old reservation timing); links valid.
Tests to run: docs link validation; grep sweeps listed in acceptance (no code tests — none exist for docs).
Documentation to update: ERD.md, DATA-DICTIONARY.md, DATABASE-DESIGN.md, DATABASE-AUDIT-TRACKING.md (status per finding), INVENTORY-RULES.md/ORDER-LIFECYCLE.md/PAYMENT-FLOW.md cross-refs only where design changed.
Git commit: docs(database): revise allocation, snapshot and payment guard design.
Final report format: DB item -> resolution summary; items still blocked on owner values; commit hash.
Stop and ask if: a fix requires a business value (TTL, rounding, refund rail) that is OPEN — design the seam, mark OPEN, and list it in the report; do not choose the value.
```

### PROMPT-003 — Database re-audit & freeze-approval record

```text
Role: Principal Database Architect (independent re-audit).
Context: PROMPT-002 produced revised design docs (draft). Audit verdict currently NEEDS REVISION (DB-01..DB-30).
Objective: Re-audit the REVISED ERD/Data Dictionary against DATABASE-REVIEW-REPORT findings and the 8 concurrency scenarios. Produce a dated re-audit section (append revision log to DATABASE-REVIEW-REPORT.md or new RE-AUDIT note referenced from it — follow existing doc pattern) with verdict per finding: RESOLVED-IN-DESIGN / PARTIALLY / OPEN.
Read first: all docs from PROMPT-002 plus DATABASE-AUDIT-TRACKING.md and DECISIONS.md.
Scope: audit documentation only. No schema edits in this prompt (findings only).
Technical constraints: verify DB-01 claim-surface queryability (index exists for expiry sweep), DB-03 guard filter text, DB-04 blocklist completeness, snapshot/lineId consistency, index list vs queries (DB-17 settlement/text deferred explicitly if still open), BN-required fields consistency (P-5 proposal status preserved).
Existing code preservation: N/A (docs only).
Acceptance criteria: verdict table DB-01..DB-30; explicit READY-FOR-FREEZE-APPROVAL or NEEDS-REVISION outcome; remaining items listed with owners (owner vs technical).
Tests to run: docs link validation; grep consistency sweeps.
Documentation to update: DATABASE-REVIEW-REPORT.md (revision section), DATABASE-AUDIT-TRACKING.md, CURRENT-STATUS.md.
Git commit: docs(database): add re-audit verdict for revised design.
Final report format: verdict, resolved/open counts, blockers for freeze approval, commit hash.
Stop and ask if: re-audit passes design-wise but owner freeze approval (OD-21) is still absent — record "ready for owner freeze approval", do NOT mark schema frozen.
```

### PROMPT-004 — Draft OpenAPI specification from module inventory (docs only)

```text
Role: Senior Backend Engineer (contract drafting; no routes implemented).
Context: API-SPECIFICATION.md is an outline (PD-02 REST /api/v1 PROPOSED). BACKEND-ARCHITECTURE §9 lists 24 modules. OpenAPI file does not exist yet.
Objective: Create docs/05-api/openapi.yaml DRAFT covering the module inventory: paths per module, security schemes as OPEN placeholders (OD-07), request/response schemas referencing Data Dictionary fields (not Mongoose internals), error envelope, pagination shape (page/pageSize/items/totalItems per REFERENCE-STYLE-NOTES), idempotency headers on placement/payment initiation. Mark every provider-dependent path (gateway/courier/OTP) as draft-with-provider-pending.
Read first: docs/05-api/API-SPECIFICATION.md; docs/03-architecture/BACKEND-ARCHITECTURE.md; docs/04-database/DATA-DICTIONARY.md; docs/03-architecture/REFERENCE-STYLE-NOTES.md; DECISIONS.md.
Scope: docs/05-api/openapi.yaml + API-SPECIFICATION.md status note only. No code, no packages/api-contracts changes (that is PROMPT-031).
Technical constraints: REST/JSON only as labelled PROPOSED; money fields *Poisha integers; locale bn/en params where relevant; no invented provider payloads (use generic placeholder schemas + TODO(OD-04/05)).
Existing code preservation: apps/* untouched.
Acceptance criteria: yaml parses; every §9 module has at least its primary paths stubbed with TODOs for gated ones; no path implies an unapproved business value (no TTL numbers, charges, windows).
Tests to run: yaml parse (node/python one-liner); docs link validation.
Documentation to update: docs/05-api/openapi.yaml (new), API-SPECIFICATION.md (status), CURRENT-STATUS.md.
Git commit: docs(api): draft OpenAPI specification from module inventory.
Final report format: coverage count (paths per module), gated placeholders list, commit hash.
Stop and ask if: an endpoint design requires an OPEN decision (auth mechanism, provider payload) — placeholder + report, never invent.
```

### PROMPT-005 — Record legal, retention and launch-policy inputs (OD-17/OD-12)

```text
Role: Documentation maintainer with owner (+ legal/accountant inputs as provided by owner).
Context: OD-17 retention/anonymization + legal/invoice/VAT/privacy OPEN (DB-14/Q8); OD-12 returns policy OPEN. No values may be invented by the agent.
Objective: Record whatever the owner supplies in this session into DECISIONS.md (§5 rows or options note if not approvals), DATA-DICTIONARY retention section proposal, SECURITY-POLICY retention, and returns policy doc structure — each value labelled APPROVED only if owner explicitly approves it, else OPEN with the input noted as preference.
Read first: DECISIONS.md; docs/08-security/SECURITY-POLICY.md; docs/07-business-logic/11-returns-refunds-exchanges.md; DATABASE-REVIEW DB-14/DB-16.
Scope: documentation recording only. No policy-page publishing, no code.
Technical constraints: anonymization markers design (piiAnonymizedAt) may be drafted as PROPOSED schema text only if OD-21 revision (PROMPT-002) includes it; otherwise list as freeze-revision input.
Existing code preservation: N/A.
Acceptance criteria: each supplied legal/retention/returns item appears exactly once with status; nothing marked APPROVED without explicit owner words.
Tests to run: docs link validation.
Documentation to update: DECISIONS.md, SECURITY-POLICY.md (retention §), returns doc §6 status, CURRENT-STATUS.md.
Git commit: docs(policy): record owner legal and retention inputs. (No commit if owner supplied nothing — report only.)
Final report format: recorded items, still-open list, commit hash or none.
Stop and ask if: owner has not provided legal input on an item — leave OPEN, list as blocker for PROMPT-057.
```

### PROMPT-006 — Baseline verification: builds & tests (read-only fixes report)

```text
Role: DevOps Engineer (verification only).
Context: Monorepo scaffold exists (apps/api, apps/web, apps/mobile, packages/*) and previously verified building; shadcn setup added deps for web after that. Uncommitted changes exist (see git status).
Objective: Verify current state without changing features: apps/api (lint, typecheck, test, build), apps/web (lint, typecheck, build), apps/mobile (pub get, format check, analyze, test), packages/api-contracts (lint, typecheck, test), packages/shared-config (test). Record exact results (versions: node, npm, flutter) in CURRENT-STATUS.md verification line.
Read first: AGENTS.md (root + per-app), docs/10-deployment/DEPLOYMENT-GUIDE.md §11, TECHNOLOGY-STACK.md §5.
Scope: verification + CURRENT-STATUS record ONLY. Fix nothing; if a check fails, document root cause (do not upgrade/install wholesale — report options).
Technical constraints: no dependency upgrades/removals; no code edits.
Existing code preservation: full — this prompt must leave the tree byte-identical except CURRENT-STATUS.md.
Acceptance criteria: result table per target (pass/fail + command tails); failures classified (pre-existing warning vs blocker).
Tests to run: the verification commands above.
Documentation to update: CURRENT-STATUS.md only.
Git commit: none by default (report-only). Commit the status record only if owner instruction in-session says so: docs(status): record baseline verification results.
Final report format: pass/fail table, versions, blockers, commit hash or none.
Stop and ask if: verification requires installing/upgrading anything — report, do not install.
```

### PROMPT-007 — Commit current shadcn + docs changes (Git hygiene)

```text
Role: DevOps Engineer.
Context: Working tree has uncommitted shadcn/ui setup (apps/web deps/components/globals) and documentation revisions, on top of pushed commit 7ee428f "first commit". Remote origin exists; branch main tracks origin/main.
Objective: Inspect git status + diff stat; ensure .gitignore covers all generated/secret paths (verify no node_modules/.next/dist/build/.env/keystore staged); commit in ONE reviewable unit: "feat(web): adopt shadcn ui foundation" (code+config) — if docs changes are unrelated to shadcn, split into a second commit "docs: update architecture and decision records". All messages English Conventional Commits. Do NOT push (owner pushes separately unless this session's instruction says push).
Read first: .gitignore, AGENTS.md §5 (working conventions), git log.
Scope: git operations + .gitignore micro-fixes only if a leak is found. No code edits.
Technical constraints: never stage secrets; never amend/force; if checks (lint/typecheck/build) fail, do not commit — report.
Existing code preservation: commit exactly the reviewed diff, nothing else.
Acceptance criteria: clean git status after commit(s); git ls-files contains no forbidden paths; commit subjects explain actual changes.
Tests to run: apps/web lint+typecheck+build before committing web changes.
Documentation to update: CURRENT-STATUS.md line with commit hashes (in the docs commit if split, else report only).
Git commit: feat(web): adopt shadcn ui foundation / docs: update architecture and decision records (as applicable).
Final report format: hashes, files per commit, pushed? (expected: no), remaining dirty files.
Stop and ask if: diff contains unrelated/suspicious files or secrets — stop, list them, ask owner.
```

### PROMPT-008 — Backend foundation: env config (Zod), errors, logging, health

```text
Role: Senior Backend Engineer.
Context: apps/api is an Express+TS scaffold (health only). Zod is owner-specified PROPOSED stack (TECHNOLOGY-STACK §1) — this prompt is its installation point. No DB connection, no business routes in this prompt.
Objective: Add zod dependency; typed env loader (Zod schema over process.env, fail-fast, .env.example unchanged placeholder-only); request-id middleware; consistent error envelope {error:{code,message,requestId}} + central error handler; structured JSON console logging (no new logging lib); GET /health (liveness) and GET /ready (readiness: process up; DB readiness added in PROMPT-009). Split app factory (src/app.ts) from listen (src/server.ts) mirroring REFERENCE-STYLE-NOTES layout. Keep existing health test green (adjust import path only if needed).
Read first: apps/api/AGENTS.md; docs/03-architecture/BACKEND-ARCHITECTURE.md; REFERENCE-STYLE-NOTES.md §1; docs/08-security/SECURITY-POLICY.md §2.
Scope: apps/api src/config, src/lib (http-error), middleware, app/server restructure. Nothing else.
Technical constraints: CommonJS build stays (tsconfig unchanged style); no MongoDB imports yet; secrets never logged (redact env values in errors).
Existing code preservation: /health response shape {status:"ok"} unchanged.
Acceptance criteria: invalid env exits with clear message (tested); unknown route returns error envelope with requestId; lint/typecheck/test/build pass.
Tests to run: npm run lint && npm run typecheck && npm test && npm run build (apps/api); add env-validation + error-envelope tests.
Documentation to update: apps/api/README.md (config/health), CURRENT-STATUS.md.
Git commit: feat(api): add zod env validation and standard error handling.
Final report format: changed files, test results, commit hash, remaining issues.
Stop and ask if: zod major version conflicts with current TS/module settings — report options, do not downgrade TS.
```

### PROMPT-009 — MongoDB connection + transaction test harness ⛔ GATE

```text
Gate: STOP if OD-21 schema package is not approved in DECISIONS.md OR no replica-set-capable MongoDB is available for dev/test (OD-16 interim). A standalone single-node DB is NOT acceptable evidence for transaction tests.
Role: Senior Backend Engineer / DBA.
Context: PROMPT-008 done. Mongoose is APPROVED stack but not installed yet. Transactions required by B1/B4 design.
Objective: Add mongoose dependency; connection module (URI from validated env, retry/backoff, graceful shutdown); transaction helper (bounded retry on transient write conflicts, sorted-key update convention documented in code comment); ephemeral replica-set test harness (choose mongodb-memory-server with replica set OR docker replica set — record choice, pin versions); proof tests: multi-doc commit and mid-transaction abort roll back fully.
Read first: apps/api/AGENTS.md; docs/04-database/DATABASE-DESIGN.md §3; ERD.md §4; docs/09-testing/TESTING-STRATEGY.md (txn/concurrency); PROMPT-008 outputs.
Scope: apps/api config/db + lib/transaction helper + test harness setup. No business models yet (PROMPT-012+).
Technical constraints: credentials env/secret-manager only; connection errors never leak URI; test harness must expose replica set name in logs for CI parity.
Existing code preservation: health endpoint behaviour unchanged (/ready may now report db: up/down once connected — update its test accordingly and say so).
Acceptance criteria: proof tests pass on replica harness; abort test leaves zero partial writes; lint/typecheck pass.
Tests to run: npm test (apps/api) including harness proof tests.
Documentation to update: apps/api/README.md (db test setup), DATABASE-DESIGN environment note if harness choice recorded there, CURRENT-STATUS.md.
Git commit: feat(api): add mongodb connection and transaction test harness.
Final report format: harness choice + rationale, proof results, commit hash, blockers.
Stop and ask if: replica-set test env cannot be provisioned locally/CI — report options (Atlas dev tier vs docker) with costs, do not fall back to standalone silently.
```

### PROMPT-010 — Web dependencies & API client foundation

```text
Role: Senior Frontend Engineer.
Context: apps/web has Next 16.5.3 + Tailwind 4 + shadcn foundation (Radix Slot/CVA/clsx/tailwind-merge/lucide/tw-animate-css). NOT yet installed: react-hook-form, zod, @tanstack/react-query, zustand (owner-specified PROPOSED in TECHNOLOGY-STACK §2 — this prompt is their installation point under owner instruction to use the documented stack).
Objective: Install react-hook-form, zod, @tanstack/react-query, zustand. Add typed API client (base URL from NEXT_PUBLIC_API_BASE_URL, error-envelope parsing with requestId, locale header seam bn/en), React Query provider (client data only), dev-only usage rules documented in code comments (Zustand = ephemeral UI state only, never authoritative cart/money). No pages changed beyond removing nothing/existing stock page stays.
Read first: apps/web/AGENTS.md (incl. injected Next rules — check node_modules/next/dist/docs for v16 in ANY code you write), WEB-ARCHITECTURE §9, docs/05-api/API-SPECIFICATION.md.
Scope: apps/web deps + src/lib/api client + providers wiring in layout only if required by TanStack (minimal). No feature pages/components beyond client scaffolding.
Technical constraints: server components remain default; no secrets in NEXT_PUBLIC_*; no direct MongoDB access (none).
Existing code preservation: stock page/layout behaviour unchanged apart from provider wrapper; shadcn components untouched.
Acceptance criteria: lint+typecheck+build pass; API client unit test (mock fetch: envelope parse + error mapping) passes — add minimal test runner ONLY if a framework is approved in-session; otherwise verify via typecheck+build and say so (do not add vitest silently).
Tests to run: npm run lint && npm run typecheck && npm run build (apps/web); client unit test if runner exists.
Documentation to update: apps/web/README.md (client/state rules), CURRENT-STATUS.md.
Git commit: chore(web): add form, validation and data-fetching dependencies.
Final report format: deps+versions, files changed, test results, commit hash.
Stop and ask if: Next 16 APIs differ from assumptions (read bundled docs first) or a dep conflicts — report, do not downgrade Next.
```

### PROMPT-011 — Flutter foundation: packages + clean-architecture skeleton

```text
Role: Senior Flutter Engineer.
Context: apps/mobile is a stock template (cupertino_icons only; analyzes/tests/builds pass). Owner-specified stack: BLoC/Cubit, Dio, GoRouter, Freezed/JSON, secure storage, FCM (TECHNOLOGY-STACK §3) — this prompt installs the non-Firebase subset.
Objective: Add deps flutter_bloc, dio, go_router, flutter_secure_storage, freezed_annotation, json_annotation; dev: freezed, json_serializable, build_runner. Create lib/core (network Dio factory + interceptors: error envelope, locale header seam, auth attach seam — NO token logic yet beyond storage wrapper; router with placeholder home route; error/loading widgets; l10n skeleton bn default seam) and ONE example feature folder structure (features/example/{data,domain,presentation} with Cubit) proving codegen works. Do NOT add Hive, Firebase, or business features. Keep stock counter accessible or replace main deliberately — replace app entry with the router shell (template counter may be removed; say so in report).
Read first: apps/mobile/AGENTS.md; MOBILE-ARCHITECTURE §7; pubspec.yaml (keep package name lebazapp).
Scope: apps/mobile pubspec + lib/core + skeleton feature + tests. No API calls to real backend yet (backend /health exists — a manual curl-equivalent dart check is optional, not required).
Technical constraints: Dart SDK ^3.13.5 as-is; no upgrades beyond adding listed packages (latest compatible unless conflict — report conflicts); tokens never in plaintext prefs.
Existing code preservation: platform folders untouched except pubspec.lock regeneration via pub get.
Acceptance criteria: flutter analyze clean; flutter test passes (update widget test to shell); codegen runs (build_runner) clean; dart format clean.
Tests to run: flutter pub get && dart run build_runner build (or flutter pub run build_runner build) && flutter analyze && flutter test.
Documentation to update: apps/mobile/README.md (structure + run), CURRENT-STATUS.md.
Git commit: chore(mobile): add bloc dio router core scaffolding.
Final report format: packages+versions, structure created, test results, commit hash.
Stop and ask if: codegen/dependency conflict cannot be resolved without downgrades — report options with versions.
```

### PROMPT-012 — Identity models: roles, users, sessions, addresses

```text
Role: Senior Backend Engineer + DBA.
Context: PROMPT-009 harness passes. OD-21 schema package approved (incl. DB-07 partial-unique convention, DB-20 select:false, DB-29 session fields). Auth mechanism (OD-07) may still be OPEN — models must support the approved subset only; passwordHash/authProviders stay optional per dictionary.
Objective: Mongoose schemas + repositories for roles, users, sessions, addresses exactly per DATA-DICTIONARY §2-§5 (post-PROMPT-002 revision): unified users, BD phone normalization, partial-unique indexes (omit-nulls/partial filters), default-address partial unique, session TTL index, role refs. Seed NOTHING except (if OD-14 matrix approved) catalogue roles; otherwise empty roles collection + TODO(OD-14). Services minimal: createUser/address CRUD used by tests only (no HTTP routes yet — PROMPT-013).
Read first: apps/api/AGENTS.md; DATA-DICTIONARY §2-§5; ERD §3; DATABASE-REVIEW DB-07/DB-20/DB-26; SECURITY-POLICY §1-§2.
Scope: apps/api/src/modules/identity (+ roles under platform or identity per §9 map — follow BACKEND-ARCHITECTURE §9 ownership), models+repos+tests. No routes.
Technical constraints: Zod only at future boundary (none here); credential fields select:false; audit redaction blocklist applied if audit writer exists else TODO(PROMPT-030) explicit.
Existing code preservation: health/ep scores untouched.
Acceptance criteria: duplicate phone rejected; two users with omitted email coexist; second default address per user rejected; session TTL index verified via listIndexes in test.
Tests to run: npm test (apps/api) incl. new schema/index integration tests on replica harness.
Documentation to update: apps/api/README module notes; DATABASE-AUDIT-TRACKING stays (schema now implemented — note in CURRENT-STATUS only).
Git commit: feat(identity): add user role session and address models.
Final report format: schemas/indexes created, test results, commit hash, OD-14 seed status.
Stop and ask if: OD-21 revision text and dictionary conflict — quote both lines and stop (do not pick silently).
```

### PROMPT-013 — Authentication endpoints + RBAC middleware ⛔ GATE OD-07

```text
Gate: STOP (report only) if OD-07 auth/session mechanism is not APPROVED in DECISIONS.md. Do not default to JWT/password/OTP by preference.
Role: Senior Backend Engineer (security-sensitive).
Context: PROMPT-012 models exist. PD-09 proposes phone-OTP primary + guest (PROPOSED only).
Objective: Implement ONLY the approved mechanism: auth routes (request/verify or login per decision), session create/refresh/revoke (hash-only storage, rotation per DB-29 design if included in OD-21 revision), require-permission middleware (deny-by-default, catalogue from OD-14), rate limits on auth endpoints, audit-logged auth events (redacted per DB-04). Token format exactly as approved in OD-07 record — quote it in report.
Read first: apps/api/AGENTS.md; DECISIONS OD-07 row; SECURITY-POLICY §1-§3/§8; DATA-DICTIONARY §2/§3/§5; DATABASE-REVIEW DB-20/DB-26/DB-29.
Scope: modules/identity auth routes/controllers/services + middleware. No user-facing business features beyond auth/account endpoints needed by tests.
Technical constraints: Zod schemas per route; no tokens/passwords in logs; OTP (if selected) expiry/attempt caps + spend-alarm seam (provider behind adapter, test double in tests).
Existing code preservation: public catalogue endpoints (none yet) stay public; only new auth surface added.
Acceptance criteria: login->refresh->revoke lifecycle tests; revoked/old token reuse rejected; RBAC matrix tests per permission (403 evidence); rate-limit test.
Tests to run: npm test (apps/api) + lint + typecheck.
Documentation to update: API-SPECIFICATION status note (endpoints implemented), apps/api/README, CURRENT-STATUS.
Git commit: feat(auth): implement approved session authentication and rbac guards.
Final report format: approved mechanism implemented (quote DECISIONS), test evidence, commit hash, blockers.
Stop and ask if: OD-07 approval text is ambiguous about token storage/transport — ask, do not choose.
```

### PROMPT-014 — Categories & brands module

```text
Role: Senior Backend Engineer.
Context: PROMPT-009 done. OD-10 taxonomy inputs may be absent — implement structure without seeded taxonomy.
Objective: categories (self-parent tree, slug unique, depth computed at read or maintained per DB-24 resolution in OD-21 revision — follow revised dictionary) + brands (slug unique) modules: model/repo/service/presenter/routes/controller, admin CRUD endpoints behind RBAC (permission codes from OD-14 catalogue if approved; else super-admin-only interim + TODO), public read endpoints for published only. Zod validation, pagination envelope for lists (page/pageSize/items/totalItems target shape per REFERENCE-STYLE-NOTES §2 — final envelope per PROMPT-004 draft/OpenAPI).
Read first: apps/api/AGENTS.md; DATA-DICTIONARY §6/§7; BACKEND-ARCHITECTURE §9; SRS FR-CAT.
Scope: modules/catalog (categories+brands parts). No products yet (PROMPT-015).
Technical constraints: cycle prevention on parent change; archived brand/category cannot be assigned to new products (service rule when PROMPT-015 lands — enforceable here as validation helper).
Existing code preservation: none affected.
Acceptance criteria: tree CRUD + cycle rejection + publish visibility tests pass.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README module list, CURRENT-STATUS.
Git commit: feat(catalog): add category and brand management.
Final report format: endpoints, tests, commit hash.
Stop and ask if: OD-10 taxonomy seed expected but missing — implement empty-structure + report; do not invent categories.
```

### PROMPT-015 — Products & variants module

```text
Role: Senior Backend Engineer.
Context: PROMPT-014 done. DB-06 normalization design (OD-21 revision) must be implemented exactly: sizeCode/colourKey normalized keys + BN/EN display labels.
Objective: products (BN required/EN optional, embedded images/sizeChart with sizeCode rows, status lifecycle gates) + variants (immutable SKU, compound unique on normalized keys, price/compareAt rules, barcode sparse-partial per DB-07) modules with presenter DTOs, admin CRUD + public published read (PDP payload incl. variant availability join stub → real inventory join in PROMPT-016 via inventory service read). Image fields store URL strings only (provider wiring PROMPT-029).
Read first: apps/api/AGENTS.md; DATA-DICTIONARY §8/§9; DATABASE-REVIEW DB-06/DB-18; REFERENCE-STYLE-NOTES §1.
Scope: modules/catalog products+variants. No inventory counters logic here beyond read seam.
Technical constraints: Mongoose setters trim/lowercase normalized keys; SKU setter uppercase+trim; price integers >0; compareAt >= price when present.
Existing code preservation: categories/brands endpoints unchanged.
Acceptance criteria: duplicate variant via case/space/Language variants rejected; archived product hidden publicly but order-history refs intact (unit-level); publish without image/category rejected per revised rules.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README, DATA-DICTIONARY implementation deviations if any (report, don't silently diverge — update dictionary in same commit only if design text was wrong and OD-21 revision anticipated it; else report).
Git commit: feat(products): add product and variant management.
Final report format: endpoints, normalization tests, commit hash.
Stop and ask if: OD-10 size scales/colours absent — schema supports config-driven codes; do NOT seed invented vocabularies; report missing inputs.
```

### PROMPT-016 — Inventory & movement ledger module

```text
Role: Senior Backend Engineer.
Context: PROMPT-015 done. INVENTORY-RULES I-01..I-12 (with B1/B4/B6 approvals noted) + DB-08 guards.
Objective: inventories 1:1 service + movements ledger: stockIn, adjust (reason required, guard stockOnHand>=reservedQty), movement sign rules per type, deterministic movementKey convention (order+line+type+sequence where repeatable), inventoryVersion increments. Admin endpoints: stock-in + adjustment (RBAC), inventory read with derived availableQty. No reservation logic yet (PROMPT-019/020).
Read first: apps/api/AGENTS.md; INVENTORY-RULES.md; DATA-DICTIONARY §10/§11; DATABASE-REVIEW DB-08.
Scope: modules/inventory. No order/payment coupling yet beyond movement refs.
Technical constraints: all counter changes transactional with ledger entry; append-only (no update/delete paths); actor from auth context or system.
Existing code preservation: product/variant availability read now joins real counters (update presenter seam, keep response shape).
Acceptance criteria: adjustment below reserved rejected; duplicate movementKey rejected; counters reconcile to ledger in test; negative available impossible.
Tests to run: npm test (apps/api) incl. ledger reconciliation invariant test.
Documentation to update: apps/api/README, CURRENT-STATUS.
Git commit: feat(inventory): add variant stock and movement ledger.
Final report format: endpoints, invariant tests, commit hash.
Stop and ask if: OD-21 revision's movement sign table differs from INVENTORY-RULES — quote conflict, follow revised dictionary (newer) and report.
```

### PROMPT-017 — Cart & wishlist module

```text
Role: Senior Backend Engineer.
Context: PROMPT-013 auth status known. Guest policy OD-08 may be OPEN — implement logged-in cart fully; guest cart only if OD-08 approved, else userId-required with TODO(OD-08) and report.
Objective: carts (embedded items, merged duplicate lines, qty>=1, no stock reservation, live price/stock NOT stored), wishlists (unique per user, no duplicates). Endpoints: get cart, add/update/remove item, wishlist CRUD. Cart reads enrich variant display from catalogue service (presenter), prices always fresh from variants.
Read first: apps/api/AGENTS.md; DATA-DICTIONARY §12/§13; SRS FR-CART-01; DECISIONS OD-08 status.
Scope: modules/cart (+wishlist). No checkout (PROMPT-019).
Technical constraints: actor-scoped queries (userId from token, never client-supplied owner); max-lines technical guardrail from settings/shared-config seam (DB-21) if OD-21 set one, else TODO.
Existing code preservation: catalogue endpoints unchanged.
Acceptance criteria: cross-user cart access denied (test), merge-on-login ONLY if OD-08 approved (tested), stale variant (inactive) flagged not purchasable at read.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README, CURRENT-STATUS.
Git commit: feat(cart): add server cart and wishlist services.
Final report format: guest handling implemented-or-deferred, tests, commit hash.
Stop and ask if: OD-08 unapproved and guest cart is required to proceed — stop that subset, ship logged-in only, report.
```

### PROMPT-018 — Coupons & pricing module ⛔ GATE OD-06 + OD-11

```text
Gate: STOP (report only) if discount rounding/free-shipping representation (OD-06) or coupon core rules (OD-11) are unapproved. Do not choose rounding silently.
Role: Senior Backend Engineer.
Context: Money = integer poisha. DB-02 (rounding) + DB-15 (atomic limits/release) define the work.
Objective: coupons module (percent basis-points/flat/free_shipping per approved representation, validity, atomic conditional redeemedCount increment + per-customer guard inside placement-ready transaction helper, redemption release exactly once on cancellation/expiry per AD-18). **Release on rejection remains OPEN and must not be implemented** until separately approved. Pricing service follows the OD-06 subtotal/discount/shippingDiscount/delivery/total equation; delivery charge via zones seam from settings/zones data — values OPEN, read config never hardcode. Admin coupon CRUD behind RBAC.
Read first: apps/api/AGENTS.md; DATA-DICTIONARY §14/§15 totals; DATABASE-REVIEW DB-02/DB-15; DECISIONS OD-06/OD-11 rows.
Scope: modules/pricing (coupons+quote computation). Quote endpoint POST /checkout/quote per API spec draft; NO order placement yet (PROMPT-019 consumes it).
Technical constraints: all math integer poisha; percent rounding exactly as approved (quote the DECISIONS line in code comment); no floats.
Existing code preservation: catalogue/cart reads unchanged.
Acceptance criteria: rounding table tests (half-up/floor cases per approval), concurrent limit race test (limit=1, parallel -> 1 success), free-shipping breakup test, min-order/cap tests.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README, API-SPECIFICATION status, CURRENT-STATUS.
Git commit: feat(pricing): add coupons and server price computation.
Final report format: approved rounding rule implemented (quoted), race evidence, commit hash.
Stop and ask if: OD-06/OD-11 approval text is silent on release-on-cancel — implement increment+guard, leave release as TODO flag defaulting to NO release? No — STOP on that sub-rule and report; do not guess.
```

### PROMPT-019 — Order placement + atomic checkout reservation (B1/AD-11)

```text
Role: Senior Backend Engineer (money/stock-critical).
Context: PROMPT-016/017/018 done. B1 APPROVED: reserve atomically at checkout COD+prepaid, anti-oversell. B6/AD-13 applies at confirmation later (PROMPT-020/021), not placement.
Objective: POST /orders placement transaction: auth/guest actor per OD-07/08 subset, server price recompute via pricing service, immutable snapshots (names BN/EN resolved at purchase, unit prices, address+zone snapshot, coupon snapshot), lineId per item, order-level allocationStatus mirror + per-item allocationStatus (both reserved), reservationExpiresAt = now + TTL from settings (B2 value OPEN — if setting absent use short safety default ONLY as explicit TODO(OD-01) with report flag, never silent business value... preferred: fail placement with config-missing error if owner wants strictness — follow DECISIONS OD-01 row if it defines fallback), atomic all-lines reserve (sorted variant ids, conditional increments, movements reserve), idempotency actor-scoped + payload-hash (DB-10), atomic orderNumber generation (DB-09 mechanism), coupon redemption increment in same txn (DB-15). Response includes order summary + expiresAt.
Read first: apps/api/AGENTS.md; ORDER-LIFECYCLE.md; INVENTORY-RULES I-02/I-03; DATA-DICTIONARY §15; DATABASE-REVIEW DB-01/DB-05/DB-09/DB-10; DECISIONS AD-11/AD-13.
Scope: modules/orders placement only (+ pricing/inventory service calls). No payment initiation (P-021), no COD confirm (P-023).
Technical constraints: single transaction across order+inventories+movements+coupon counter; transient-conflict bounded retry whole txn; deadlocks avoided by sorted updates.
Existing code preservation: cart is NOT cleared automatically unless OD-08/placement design says so — follow revised dictionary; report choice.
Acceptance criteria: final-unit race (1 success/1x409, no oversell, no payment), duplicate placement same key -> same order, different payload same key -> 409, rollback leaves zero partial writes, snapshot immutability test (later catalogue price change does not alter order).
Tests to run: npm test (apps/api) incl. the race/idempotency/rollback suites.
Documentation to update: apps/api/README, API-SPECIFICATION status, CURRENT-STATUS.
Git commit: feat(orders): implement atomic checkout inventory reservation.
Final report format: txn boundaries, race evidence, TTL seam status, commit hash.
Stop and ask if: OD-21 fields (order-level allocationStatus/lineId) not in revised dictionary — STOP (PROMPT-002 prerequisite), do not improvise schema.
```

### PROMPT-020 — Allocation lifecycle: commit, release, expiry job (B4)

```text
Role: Senior Backend Engineer.
Context: PROMPT-019 done. B4/AD-12 APPROVED (prepaid commit/release). B6/AD-13 APPROVED (never confirm paid without allocation; paid_but_unallocated path). TTL/COD-SLA values OPEN (settings seam).
Objective: Allocation transition service + expiry job: reserved->committed (hook functions commitAllocation(orderId) for P-021/P-023 to call), reserved->released (payment fail hook + reject), reserved->expired (singleton job claiming via order-level allocationStatus+reservationExpiresAt CAS, poll interval from settings seam), committed->released (post-commit cancel). Each transition: CAS on allocationStatus, counters+movements in same txn, movementKey deterministic. Expiry of prepaid unpaid -> order cancelled(expired) per lifecycle; COD expiry -> cancelled(confirmation timeout) with settings-driven window (no invented semantics beyond config read).
Read first: apps/api/AGENTS.md; INVENTORY-RULES I-03/I-04/I-11/I-12; ORDER-LIFECYCLE §2/§6; DATABASE-REVIEW §17 S2/S3/S7.
Scope: modules/orders allocation + jobs/expiry. No gateway/courier calls.
Technical constraints: job must be singleton-safe (atomic claim), lag documented; server clock only; transitions idempotent under duplicate invocation.
Existing code preservation: placement response/order shape unchanged (expiry fields already present from P-019).
Acceptance criteria: expiry-vs-commit race test (exactly one winner), expired stock becomes reservable, committed-cancel releases exactly once, duplicate transition calls safe.
Tests to run: npm test (apps/api) + job tests with controllable clock (inject clock, no sleeps).
Documentation to update: apps/api/README (job ops), CURRENT-STATUS (TTL/SLA still OPEN values).
Git commit: feat(orders): add allocation commit release and expiry lifecycle.
Final report format: race evidence, job interval seam, commit hash, OPEN values list.
Stop and ask if: B2/B3 settings absent — transitions must still work with injected test TTL; production enablement stays TODO(OD-01/02), report that.
```

### PROMPT-021 — Payments ledger + gateway adapter interface + webhook core (test double)

```text
Role: Senior Backend Engineer (payments).
Context: PROMPT-019/020 done. Gateway NOT SELECTED (OD-04) — this prompt builds provider-agnostic core with a clearly-labelled TEST-DOUBLE adapter used in tests/dev only. DB-03/DB-10/DB-11 guards are mandatory design inputs.
Objective: payments module: ledger entries (charge/refund/adjustment; terminal-state charge guard per DB-03 fix; refund aggregate cap + requestedBy/authorizedBy per DB-11), PaymentProvider interface (initiate/verifyWebhook/refund/getSettlement), webhook receiver pipeline (persist raw ref -> verify signature via adapter -> verify amount=currency BDT=order total -> dedupe event key -> commit allocation + hybrid confirm-or-review seam (reviewState set, thresholds from settings TODO OD-15) -> delayed success with expired allocation -> paid_but_unallocated + alert (AD-13), duplicate/out-of-order safe), COD record seam (entry created at remittance matching in PROMPT-023/025 — here only method=cod booking). NO real provider SDK/keys.
Read first: apps/api/AGENTS.md; PAYMENT-FLOW.md; DATA-DICTIONARY §16; DATABASE-REVIEW §4/§17 S4/S8; SECURITY-POLICY §3.
Scope: modules/payments + orders hooks (commitAllocation from PROMPT-020). No live gateway.
Technical constraints: amount formatting via string arithmetic (DB-22); secrets env-only; no PAN fields anywhere; webhook route excluded from generic auth (signature only) + rate-limited.
Existing code preservation: order placement unpaid/cod_due states unchanged.
Acceptance criteria: duplicate callback (single commit), forged signature (reject+alert), amount mismatch (hold, never paid), refund-overpay rejected, delayed-success -> paid_but_unallocated tests.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README, PAYMENT-FLOW implementation-status note, CURRENT-STATUS.
Git commit: feat(payments): add idempotent payment ledger and webhook core.
Final report format: adapter interface, guard evidence, commit hash, OD-04 dependency for live wiring.
Stop and ask if: OD-21 charge-guard filter text unavailable — implement per DATABASE-REVIEW DB-03 recommendation verbatim and flag for freeze approval; do not invent alternative.
```

### PROMPT-022 — Live prepaid gateway integration ⛔ GATE OD-04

```text
Gate: STOP if gateway not selected/approved in DECISIONS.md (OD-04) or merchant sandbox credentials are not provisioned via secret manager. Report verification checklist instead (hosted checkout, signed webhook, refund API, settlement format, idempotency keys per provider docs — fetched live, not from memory).
Role: Senior Backend Engineer.
Objective: Replace/augment test double with real provider adapter (initiate hosted session from order snapshot total, webhook signature verify per provider, refund execution, settlement ingestion seam), sandbox end-to-end (initiate -> pay in sandbox -> webhook -> allocation commit -> hybrid confirm/review), failure/expiry paths per PROMPT-021. Amount formatting per provider contract (DB-22).
Read first: provider official docs (fetched this session), PAYMENT-FLOW.md, PROMPT-021 outputs, SECURITY-POLICY §3.
Scope: modules/payments provider adapter + env templates (names only). No courier/COD changes.
Technical constraints: credentials env/secret-manager only; never log secrets/webhook payloads beyond secured ref; redirect params never trusted.
Existing code preservation: test-double remains for CI (no network in unit tests).
Acceptance criteria: sandbox paid order commits correctly; duplicate sandbox webhook safe; refund sandbox round-trip; amount mismatch held.
Tests to run: npm test (unit/contract with doubles) + recorded sandbox manual verification steps (no live money without owner instruction in-session).
Documentation to update: PAYMENT-FLOW provider status, apps/api/README env names, CURRENT-STATUS.
Git commit: feat(payments): integrate selected gateway for prepaid checkout.
Final report format: provider + capabilities verified list, sandbox evidence, commit hash.
Stop and ask if: provider docs contradict PROMPT-021 assumptions (event keys, refund semantics) — STOP, report diff, update PAYMENT-FLOW design first.
```

### PROMPT-023 — COD confirmation queue & COD records

```text
Role: Senior Backend Engineer.
Context: PROMPT-020 allocation transitions exist. B3 semantics OPEN (settings seam). DB-12 cod_collected definition pending OD-05.
Objective: COD admin endpoints: queue (pending_confirmation COD orders with reservationExpiresAt), confirm (commit allocation; fulfilment -> confirmed), reject (reason required -> release), unreachable/expire handling via PROMPT-020 job. COD paymentStatus stays cod_due until PROMPT-025 remittance creates the cod charge ledger entry (this prompt creates NO payment entry at dispatch/confirm — state that choice in report per DB-12 recommendation, flag OPEN).
Read first: apps/api/AGENTS.md; PAYMENT-FLOW §3; ORDER-LIFECYCLE §6; DECISIONS B3 input note.
Scope: modules/orders COD endpoints + modules/payments cod seam stub (method enum only).
Technical constraints: RBAC permission orders:confirm (catalogue from PROMPT-013/OD-14 — if matrix unapproved, super-admin interim + TODO); every transition audit-logged (PROMPT-030 writer may be stubbed then completed there — if audit module not ready, write via audit service interface defined here and completed in P-030, report dependency).
Existing code preservation: prepaid paths untouched.
Acceptance criteria: confirm-after-expiry rejected (allocation gone), reject releases stock, non-permitted role 403, race confirm-vs-expire single winner.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README, CURRENT-STATUS (B3 semantics still OPEN).
Git commit: feat(orders): add cod confirmation queue and records.
Final report format: flows, race evidence, commit hash.
Stop and ask if: DB-12 definition was decided differently in OD-05 records — follow DECISIONS text and quote it; else implement remittance-matched recommendation and flag OPEN.
```

### PROMPT-024 — Shipments with manual tracking

```text
Role: Senior Backend Engineer.
Context: PROMPT-019 orders exist. Courier NOT SELECTED (OD-05) — manual tracking is the launchable subset (PD-08).
Objective: shipments module: dispatch (booking entry: courierCode from settings/allowlist seam — no invented provider list; consignmentId required, COD amount snapshot check), status transitions (booked/picked_up/in_transit/out_for_delivery/delivered/failed/returned_to_origin) via admin endpoints, order fulfilmentStatus mirroring (dispatched/delivered/delivery_failed/returned), tracking read for customer (owner-scoped).
Read first: apps/api/AGENTS.md; DATA-DICTIONARY §17; 10-shipping-rules.md; ORDER-LIFECYCLE §2.
Scope: modules/shipments + order mirrors. No courier API calls (PROMPT-025).
Technical constraints: one active shipment per order (unique), COD amount immutable after booking, delivered does NOT create cod_collected (remittance event only, PROMPT-025/DB-12 seam).
Existing code preservation: COD/prepaid order flows unchanged.
Acceptance criteria: dispatch without consignment rejected; delivered mirrors correctly; RTO only via inspection path stub (no auto-restock here — PROMPT-026 owns stock return).
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README, CURRENT-STATUS.
Git commit: feat(shipments): add manual tracking and dispatch flow.
Final report format: endpoints, mirror tests, commit hash.
Stop and ask if: order -> shipment cardinality in revised dictionary differs (multi-shipment) — follow dictionary, report.
```

### PROMPT-025 — Live courier integration + COD remittance ⛔ GATE OD-05

```text
Gate: STOP live wiring until courier selected+approved (OD-05) with charges/coverage/settlement terms recorded. Until then only manual tracking (PROMPT-024) is live.
Role: Senior Backend Engineer.
Objective: Courier adapter (booking, tracking webhook/polling per provider docs fetched this session, status mapping table in code), COD remittance matching -> payments cod charge entry + order paymentStatus cod_collected (DB-12 definition as recorded in OD-05), settlementRef capture on payments+shipments, failed-delivery re-attempt/RTO flows into PROMPT-026 inspection seam. Provider fees recorded as data fields only (values from contract, not invented).
Read first: provider docs; PAYMENT-FLOW §3/§5; DATA-DICTIONARY §16/§17; DATABASE-REVIEW DB-12/DB-17.
Scope: modules/shipments adapter + payments remittance intake. No customer UI (web/admin prompts consume APIs).
Technical constraints: webhook signature/idempotency like payments; manual fallback remains available behind settings toggle.
Existing code preservation: manual tracking endpoints keep working.
Acceptance criteria: sandbox/dry-run booking + status sync + remittance match tests; duplicate courier callbacks safe; COD amount mismatch held for ops.
Tests to run: npm test (apps/api, doubles) + provider sandbox evidence recorded.
Documentation to update: PAYMENT-FLOW/10-shipping status notes, apps/api/README env names, CURRENT-STATUS.
Git commit: feat(shipments): integrate selected courier and cod settlement.
Final report format: provider capabilities verified, sandbox evidence, commit hash.
Stop and ask if: provider settlement format cannot support DB-12 definition — report conflict before coding remittance matching.
```

### PROMPT-026 — Returns & refunds workflow ⛔ GATE OD-12 policy values (structure may proceed with settings seams)

```text
Role: Senior Backend Engineer.
Objective: returns module per DATA-DICTIONARY §23 full spec (PROMPT-002 revision): request (lineId+qty+reason, photo refs only if OQ-30 approved), admin approve/reject, pickup seam (manual/courier per OD-05), inspection outcomes driving movements (return_in on resalable, quarantine/write-off paths), refund creation via payments DB-11 guards + maker-checker (limit from settings OD-14), exchange linkage (new reservation via orders service — never bypass allocation). Policy VALUES (window/payer/rail/timeline) read from settings; if unapproved, endpoints function with settings absent = feature disabled by config + TODO(OD-12) report. No customer-facing policy copy invented.
Read first: apps/api/AGENTS.md; 11-returns-refunds-exchanges.md; DATA-DICTIONARY returns; PAYMENT-FLOW §4; DATABASE-REVIEW DB-16.
Acceptance criteria: partial-line refund exactness, over-refund rejection, defective item never auto-restocked, exchange requires fresh allocation.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README, CURRENT-STATUS (OD-12 still open values).
Git commit: feat(returns): implement return inspection and refund workflow.
Final report format: policy seams used, tests, commit hash.
Stop and ask if: OD-12 policy approved text contradicts revised dictionary fields — quote conflict, implement dictionary + TODO, report.
```

### PROMPT-027 — Reviews module (activation-gated)

```text
Role: Senior Backend Engineer.
Gate: OD-13 decides activation. If DEFERRED: implement models+repos+moderation endpoints ONLY (dormant, no public read), report dormant status. If ACTIVATED: pending->approved/rejected/hidden moderation + verifiedPurchase derivation required.
Objective: reviews per DATA-DICTIONARY §18 with lineId linkage (DB-05): create (verified purchase check via delivered order line), moderation queue endpoints (RBAC), public listing only approved (when activated), helpfulCount counter seam.
Read first: apps/api/AGENTS.md; DATA-DICTIONARY §18; DECISIONS OD-13 row.
Scope: modules/reviews. No web/app UI (PROMPT-039/048 later if activated).
Technical constraints: unique per user+order+product (or lineId per revised dictionary); images moderation-held (no instant public display).
Existing code preservation: dormant means zero public surface — verify by route list test.
Acceptance criteria: unverified purchase cannot be marked verified; rejected review invisible publicly; duplicate review rejected.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README (activation state), CURRENT-STATUS.
Git commit: feat(reviews): add moderated product reviews module. (Omit commit if fully deferred with no code — then docs-only commit or none; report.)
Final report format: activation state implemented, tests, commit hash/none.
Stop and ask if: OD-13 is unapproved — implement dormant subset only and stop; do not ask owner again in-session beyond reporting.
```

### PROMPT-028 — Notifications module (adapters + test doubles)

```text
Role: Senior Backend Engineer.
Context: Providers OPEN (OQ-27). This prompt builds the dispatch core, not live sending.
Objective: notifications module: enqueue from order/payment events (transactional) with locale bn/en templateCode seam, dispatch log, retry worker (singleton-safe), consent gate for marketing channels (users.marketingConsent), provider interfaces for SMS/push/email with TEST DOUBLE implementations in tests. Live wiring is PROMPT-050/051. Notification failure never rolls back order state (existing invariant — test it).
Read first: apps/api/AGENTS.md; DATA-DICTIONARY §19; SECURITY-POLICY §5; SRS FR-ORD notifications.
Scope: modules/notifications + event hooks from orders/payments (outbox-style rows created in same txn as state change where feasible — design choice recorded in report).
Technical constraints: recipient PII minimised (userId preferred; phone only for guest OTP/order notices); template rendering with missing-translation fallback to bn source (OD-18 seam, no invented copy beyond test fixtures).
Existing code preservation: order/payment flows gain enqueue calls only (no behaviour change on failure).
Acceptance criteria: consent-skip test, retry-then-fail test, transactional notice survives provider double failure without order rollback.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README, CURRENT-STATUS.
Git commit: feat(notifications): add dispatch log and retry core.
Final report format: adapters/doubles, tests, commit hash, live-provider blockers.
Stop and ask if: event templates require copy decisions (wording/SLA) — use templateCode constants only, report copy gaps.
```

### PROMPT-029 — Media module: ImgBB adapter ⛔ GATE OD-19 verification

```text
Gate: STOP provider wiring until OD-19 verification recorded (API-key server-side handling, public/expiry/deletion behaviour, limits, cost) and owner approves selection. Interface+double work may proceed only if labelled interim and reported.
Role: Senior Backend Engineer.
Objective: MediaPort adapter for the APPROVED provider (expected ImgBB per owner direction): backend-mediated upload endpoint (RBAC: product/banner managers only), mime/size validation, re-encode seam if provider lacks transforms, store URL+metadata only, delete propagation hook. API key from env/secret manager; never in responses/logs/tests fixtures (fake keys in tests).
Read first: provider official docs (fetched this session); TECHNOLOGY-STACK §4; SECURITY-POLICY §8; DATA-DICTIONARY image fields.
Scope: modules/media (or products helper) + upload route. No client direct-to-provider paths.
Technical constraints: large-file streaming limits from settings seam; upload failures surface as error envelope, never partial product saves (product create references media only after success).
Existing code preservation: product image URL fields unchanged.
Acceptance criteria: invalid type/size rejected; key-leak test (grep responses/logs in test); double-based happy path; deletion hook test-double verified.
Tests to run: npm test (apps/api).
Documentation to update: TECHNOLOGY-STACK §4 status (verified facts only), apps/api/README env names, CURRENT-STATUS.
Git commit: feat(media): add server-mediated image hosting adapter.
Final report format: verification evidence summary, adapter behaviour, commit hash.
Stop and ask if: verification fails any criterion (privacy/expiry/key exposure) — STOP, present alternatives (Cloudinary/S3-compatible) with comparison, do not select silently.
```

### PROMPT-030 — Platform modules: banners, settings, audit, analytics

```text
Role: Senior Backend Engineer.
Context: DB-04 (audit redaction), DB-25 (settings allowlist), DB-26 (permission catalogue from PROMPT-013/OD-14) are inputs.
Objective: banners CRUD (placement/schedule/active window), settings service (typed allowlist keys incl. TTLs/charges/thresholds/toggles — values remain OPEN data, no defaults invented beyond test fixtures), audit writer implementation used by ALL prior modules' sensitive mutations retroactively at service seams (allowlist/blocklist per DB-04 — passwordHash/tokens/full PII never persisted; reason required where dictionary says), analytics read endpoints (sales summary, stock alerts, reconciliation unmatched lists, CSV export with role-gated PII masking).
Read first: apps/api/AGENTS.md; DATA-DICTIONARY §20-§22; SECURITY-POLICY §6; DATABASE-REVIEW DB-04/DB-25/DB-30.
Scope: modules/platform (banners/settings) + audit service + reports. No new business policy values.
Technical constraints: audit writes in same txn as audited mutation where feasible; settings unknown-key writes rejected; CSV export permission-gated + audit-logged.
Existing code preservation: prior modules gain audit calls additively; behaviour otherwise unchanged.
Acceptance criteria: redaction fixture test (secrets absent), settings allowlist tests, banner window visibility test, reconciliation list test with doubles.
Tests to run: npm test (apps/api).
Documentation to update: apps/api/README, CURRENT-STATUS.
Git commit: feat(platform): add banners settings audit and reports.
Final report format: modules, redaction evidence, commit hash.
Stop and ask if: OD-14 permission catalogue still absent — ship audit/settings behind super-admin interim + TODO, report explicitly.
```

### PROMPT-031 — OpenAPI freeze + contract package generation ⛔ GATE: stable backend surface

```text
Role: Senior Backend Engineer + API Designer.
Context: PROMPT-004 draft + implemented modules P-012..P-030. OpenAPI becomes source of truth (PD-02 proposed — if owner flipped style, STOP).
Objective: Finalize docs/05-api/openapi.yaml to match implemented routes exactly (paths, schemas from presenters/DTOs, security, pagination envelope {items,totalItems,page,pageSize}, error envelope, idempotency headers), mark version + changelog; regenerate packages/api-contracts types from spec (replace draft hand types, keep version marker updated intentionally); contract tests asserting spec paths == registered routes.
Read first: docs/05-api/API-SPECIFICATION.md + openapi.yaml draft; apps/api routes; packages/api-contracts/README.
Scope: docs/05-api + packages/api-contracts + contract tests in apps/api. No endpoint behaviour changes (report mismatches as defects instead of silently changing behaviour — fix only doc/spec errors in this prompt).
Technical constraints: no internal Mongoose fields leak (passwordHash, tokens, raw webhook refs absent from schemas — test by grep on spec).
Existing code preservation: runtime behaviour identical; contract package API may break draft consumers (none yet — verify by grep).
Acceptance criteria: spec parses + contract test green; generated types compile in contracts package; breaking-change note in spec changelog.
Tests to run: npm test (apps/api + packages/api-contracts) + spec lint/parse command recorded.
Documentation to update: API-SPECIFICATION status (FROZEN 1.0 only if owner approval recorded for freeze — else "frozen-candidate"), CURRENT-STATUS.
Git commit: docs(api): freeze openapi contract and generate client types. (If freeze approval absent: docs(api): draft openapi from implemented routes.)
Final report format: path count, breaking items, freeze status wording, commit hash.
Stop and ask if: implementation and draft spec disagree on money/status semantics — STOP, list conflicts; owner/architect decides, do not paper over.
```

### PROMPT-032 — API hardening sweep: pagination, validation, errors

```text
Role: Senior Backend Engineer.
Context: PROMPT-031 contract exists. REFERENCE-STYLE-NOTES §2 pagination pattern is the target shape.
Objective: Sweep all list endpoints to one envelope (page/pageSize/items/totalItems, whitelisted sort keys, capped pageSize from settings seam), Zod validation on every route (unknown fields rejected or stripped per spec — follow frozen spec), uniform error codes, RBAC matrix tests for every admin route, rate-limit coverage on auth/checkout/search. No new features.
Read first: docs/05-api/openapi.yaml; API-SPECIFICATION §1; SECURITY-POLICY §2-§3; TESTING-STRATEGY §3.
Scope: apps/api routes/controllers/services list queries + tests. Frontend unaffected.
Technical constraints: pagination via repository findPage+count parallel pattern; no skip/limit without count; sort injection impossible (allowlist).
Existing code preservation: response shapes only change where spec already promised the new envelope (report any breaking diff).
Acceptance criteria: list-contract tests green; unauthenticated admin routes 401/403 matrix; validation fuzz cases (bad types/operators) 4xx envelope.
Tests to run: npm test (apps/api).
Documentation to update: API-SPECIFICATION implementation notes, apps/api/README, CURRENT-STATUS.
Git commit: refactor(api): standardize pagination validation and error responses.
Final report format: endpoints swept, breaking changes (if any), commit hash.
Stop and ask if: a list needs cursor pagination for correctness at expected scale — report with data-volume reasoning instead of silently switching.
```

### PROMPT-033 — Database transaction & concurrency test suite

```text
Role: QA Lead + Senior Backend Engineer.
Context: TESTING-STRATEGY §3/§8. Replica harness from PROMPT-009 mandatory.
Objective: Dedicated integration suite (separate test file group, still node:test — no new framework without approval): final-unit simultaneous checkout (N parallel), duplicate placement retry, expiry-vs-commit race, expiry-vs-COD-confirm race, duplicate webhook x5, out-of-order webhook (failure after success), refund-overpay attempt, coupon limit race, transaction abort mid-placement (forced error injection), cross-customer order read denial, unauthorized admin matrix spot checks. Flaky-quarantine rule: failures block, never skip silently.
Read first: docs/09-testing/TESTING-STRATEGY.md; DATABASE-REVIEW §17 scenarios S1-S8; INVENTORY-RULES §4.
Scope: apps/api tests only (+ tiny testability seams in services if strictly required — report them).
Technical constraints: deterministic clocks (injected), parallel workers bounded, replica-set harness only.
Existing code preservation: production paths unchanged except approved testability seams.
Acceptance criteria: suite green 3 consecutive runs (flakiness evidence), each S1-S8 mapped to a named test.
Tests to run: npm test (apps/api) x3 runs recorded.
Documentation to update: TESTING-STRATEGY status, CURRENT-STATUS (evidence table).
Git commit: test(api): add transaction and concurrency scenario suite.
Final report format: scenario->test mapping, run results, commit hash, defects found (if any — stop, do not fix features here beyond reporting; fixes get own prompt/commit).
Stop and ask if: a scenario cannot be reproduced deterministically — report harness limitation, do not weaken assertion.
```

### PROMPT-034 — Web auth, account, addresses ⛔ GATE OD-07/OD-08 subsets

```text
Read first: apps/web/AGENTS.md (incl. Next v16 injected rules + bundled docs), WEB-ARCHITECTURE §9, DECISIONS OD-07/OD-08 rows, API spec auth paths.
Gate: implement only approved auth/guest subsets; unapproved parts = TODO report, no invented flows.
Objective: login/logout (mechanism per OD-07), session handling per SECURITY-POLICY §8 (httpOnly cookie if chosen; Bearer only if approved for web), account profile, address book (BD cascade from API ref data), protected account routes. RHF+Zod forms mirroring API schemas; TanStack Query for account data; Zustand only for ephemeral UI (language switcher state) — never tokens/cart authority.
Scope: apps/web app/(auth), app/account, lib API client auth + components. No storefront/checkout yet.
Technical constraints: RSC default; client islands only for forms/interaction; no secrets in NEXT_PUBLIC_*; CSRF handling per chosen mechanism.
Existing code preservation: shadcn foundation + stock home until PROMPT-035.
Acceptance criteria: login->account->logout vs staging API; expired session returns to login cleanly; cross-user data impossible via UI (API evidence).
Tests to run: npm run lint && npm run typecheck && npm run build (apps/web) + manual/API flow evidence recorded.
Documentation to update: apps/web/README, CURRENT-STATUS (OD subsets implemented).
Git commit: feat(web): add authentication and account pages.
Final report format: mechanism implemented (quoted), flows tested, commit hash, deferred subsets.
Stop and ask if: bundled Next v16 docs contradict standard patterns used — follow bundled docs, note delta in report.
```

### PROMPT-035 — Web home, category listing, search (SSR catalogue)

```text
Read first: apps/web/AGENTS.md, MOBILE-FIRST-DESIGN §3/§9, API spec catalogue paths, WEB-ARCHITECTURE §2.
Objective: home (banner placements, category tiles, bestsellers/new via API), category PLP at /category/[slug] (filters size/colour/price/availability, sort, bottom-sheet on mobile, URL-driven state), /search with suggestions seam (backend basic search per spec). RSC fetching, ISR/revalidation for catalogue, skeleton/empty/error states, responsive images (aspect boxes, lazy below-fold).
Technical constraints: prices/availability ONLY from API; Bengali-primary display with EN fallback per API payload (digit format per OD-18 decision if recorded, else TODO flag in report — do not hardcode final digit style silently); no client-side business math.
Existing code preservation: auth/account from PROMPT-034 untouched.
Acceptance criteria: 320px no h-scroll; filter combination correctness vs API fixtures; LCP spot-check recorded.
Tests to run: lint+typecheck+build; filter/state manual matrix recorded.
Documentation to update: apps/web/README, CURRENT-STATUS (perf notes).
Git commit: feat(web): add home category and search browsing.
Final report format: routes, perf spot-check, commit hash.
Stop and ask if: API lacks a needed catalogue capability — report gap (backend prompt needed), do not fake data client-side.
```

### PROMPT-036 — Web product detail page

```text
Read first: apps/web/AGENTS.md, MOBILE-FIRST-DESIGN §9, DATA-DICTIONARY §8/§9 display fields, API PDP schema.
Objective: /product/[slug]: gallery+zoom, variant selector (normalized keys from API; size required before buy), live availability + price per variant, size chart BN/EN, delivery preview (quote endpoint; charges from API settings/zones — no hardcoded amounts), sticky mobile buy bar, related products, OG/Twitter meta + Product structured data, share links.
Technical constraints: RSC PDP + client island only for gallery/variant state; out-of-stock/inactive variants unpurchasable; compare-at only if API provides (honesty rule DB-06 family).
Existing code preservation: PLP/home untouched except linking.
Acceptance criteria: variant matrix manual test (in-stock, out-of-stock, size-missing, inactive) recorded; SEO meta verified in build output; 320px sticky bar usable.
Tests to run: lint+typecheck+build.
Documentation to update: apps/web/README, CURRENT-STATUS.
Git commit: feat(web): add product detail with variant selection.
Final report format: flows tested, commit hash.
Stop and ask if: size-chart data shape from API is insufficient — report backend gap, do not invent chart content.
```

### PROMPT-037 — Web cart & wishlist

```text
Read first: apps/web/AGENTS.md, API cart/wishlist paths, SRS FR-CART-01.
Objective: cart page/drawer (server cart as authority), add/update/remove, wishlist toggle on PDP/PLP, guest handling ONLY per OD-08 approved subset, stale price/stock flags from API revalidation, empty states.
Technical constraints: Zustand must NOT hold authoritative cart (server fetch + TanStack cache only; invalidate on mutation); optimistic updates only for wishlist heart UI, never money/stock.
Existing code preservation: PDP/PLP gains wishlist/cart actions additively.
Acceptance criteria: logged-in persistence across reload; cross-user isolation via API evidence; inactive variant in cart flagged.
Tests to run: lint+typecheck+build + manual flows vs staging API.
Documentation to update: apps/web/README, CURRENT-STATUS.
Git commit: feat(web): add cart and wishlist flows.
Final report format: flows, commit hash.
Stop and ask if: guest subset unapproved — ship logged-in only, report guest TODO.
```

### PROMPT-038 — Web checkout & payment UX ⛔ live gateway gated by OD-04

```text
Read first: apps/web/AGENTS.md, PAYMENT-FLOW.md, ORDER-LIFECYCLE.md (paid_but_unallocated copy rules: no invented promises), API checkout/quote/order/payment paths.
Gate: sandbox/test gateway only until OD-04 live selection; COD checkout may proceed when OD-02 semantics recorded (else settings-driven with TODO flag).
Objective: checkout flow (address select/book, delivery quote display EXACT from API breakup, coupon entry, payment choice per backend settings, placement with idempotency key) -> prepaid redirect to gateway (return handling polls backend order state; success screen only on backend paid status) / COD confirmation screen stating only approved facts (no invented delivery day/SLA copy beyond API-provided text), reservation-pending state, paid_but_unallocated safe message + support contact (B5 copy from settings/API if provided, else generic contact CTA without refund promises).
Technical constraints: RHF+Zod mirroring API; totals displayed = API response verbatim (format per locale seam); autofill attributes; interruption-safe (state survives gateway round-trip).
Existing code preservation: cart/PDP untouched except navigation.
Acceptance criteria: sandbox checkout E2E (prepaid commit path), COD placement path, duplicate-submit single order, failed payment retry messaging accurate.
Tests to run: lint+typecheck+build + sandbox/manual evidence vs staging.
Documentation to update: apps/web/README, CURRENT-STATUS (gateway status).
Git commit: feat(web): add checkout and payment outcome flows.
Final report format: sandbox evidence, copy sources for status texts, commit hash.
Stop and ask if: status copy would require inventing B5/refund promises — use neutral contact-support text and report the gap.
```

### PROMPT-039 — Web orders, tracking, returns

```text
Read first: apps/web/AGENTS.md, ORDER-LIFECYCLE.md, 11-returns-refunds-exchanges.md (policy OPEN — UI renders API/settings text only), API order/return paths.
Objective: order history + detail (snapshot-faithful), tracking page (fulfilment + payment status separately, courier link when shipment exists, guest credential per OD-08), return/exchange request (line-level from order lineIds, reason, photo upload ONLY if OQ-30 approved — else no photo UI), reorder action (fresh availability/price from API).
Technical constraints: no client recomputation of refund amounts (display API values); return window text from API/settings or omitted with TODO(OD-12) — never hardcoded days.
Existing code preservation: checkout/auth untouched.
Acceptance criteria: cross-customer order access denied (API evidence), snapshot display unchanged after catalogue edit (integration spot-check), return request creates backend record correctly.
Tests to run: lint+typecheck+build + flows vs staging.
Documentation to update: apps/web/README, CURRENT-STATUS.
Git commit: feat(web): add order tracking and return requests.
Final report format: flows, policy-copy sources, commit hash.
Stop and ask if: OD-12 unapproved and UI needs policy copy — ship functional UI with settings-driven text slots + report; do not publish invented policy.
```

### PROMPT-040 — Admin shell, RBAC, overview dashboard ⛔ GATE OD-14

```text
Gate: STOP admin login wiring until OD-14 role×permission matrix approved (interim super-admin-only only if owner explicitly records that interim in-session).
Read first: apps/web/AGENTS.md, 06-admin-workflow.md, BACKEND PROMPT-013 outputs, SECURITY-POLICY §1.
Objective: protected /admin subtree (server-side guard + API RBAC re-check, noindex, excluded from sitemap), permission-filtered navigation, overview counts (today orders/sales BDT, pending confirmation, review queue, low stock, returns pending) from analytics endpoints. Desktop-oriented responsive (mobile-first standard applies mainly to storefront).
Technical constraints: hiding != authorizing (every action API-checked); destructive/bulk actions confirm + reason capture.
Existing code preservation: storefront/auth untouched.
Acceptance criteria: role matrix test evidence (each role x sample endpoint allow/deny), admin routes absent from sitemap/build public output.
Tests to run: lint+typecheck+build (web) + API RBAC spot tests reference.
Documentation to update: apps/web/README, CURRENT-STATUS.
Git commit: feat(web): add admin shell and role-gated overview.
Final report format: matrix implemented (quote OD-14), evidence, commit hash.
Stop and ask if: permission catalogue from backend lacks a needed code — report gap, do not invent codes in frontend.
```

### PROMPT-041 — Admin catalogue & media management

```text
Read first: apps/web/AGENTS.md, PROMPT-015/016/029 backend outputs, DATA-DICTIONARY §6-§9.
Objective: admin CRUD UIs: categories tree, brands, products (BN/EN fields, fallback hints), variants (normalized size/colour pickers from API config — no free-text normalization client-side), image upload via backend media endpoint only (PROMPT-029; if OD-19 unapproved, upload UI disabled with TODO and URL-field fallback only if API already supports URLs), publish/archive actions with API publish-gate errors surfaced inline.
Technical constraints: RHF+Zod mirroring API; SKU immutable in UI after creation (disabled field + explanation); inactive-with-stock guard messages from API.
Existing code preservation: storefront untouched.
Acceptance criteria: create draft -> add variant -> upload (double) -> publish flow vs staging; duplicate SKU/normalized-variant errors shown correctly.
Tests to run: lint+typecheck+build + manual flow evidence.
Documentation to update: apps/web/README, CURRENT-STATUS.
Git commit: feat(web): add admin catalogue management.
Final report format: flows, upload path status, commit hash.
Stop and ask if: OD-10 vocabularies absent — pickers render API-provided options only (empty state + report), never hardcode size/colour lists.
```

### PROMPT-042 — Admin inventory, orders, shipments operations

```text
Read first: apps/web/AGENTS.md, INVENTORY-RULES.md, ORDER-LIFECYCLE.md, 06-admin-workflow.md.
Objective: inventory list (available derived from API), stock-in + adjustment forms (reason required), low-stock alerts, order queue (filter by fulfilment/payment/review), order detail (snapshots, allocation status, payment summary), actions: confirm COD, clear/reject review (prepaid hold), pack, dispatch (tracking capture mandatory), cancel (reason), delivery-failed handling, RTO receive -> inspection link (PROMPT-043 returns).
Technical constraints: allocation-aware confirm (paid_but_unallocated orders show resolution panel: contact outcome + re-reserve action calling backend — never a frontend confirm bypass); every mutation reason/audit via API.
Existing code preservation: finance/governance pages untouched (PROMPT-043).
Acceptance criteria: expired-allocation confirm attempt shows API rejection correctly; adjustment without reason blocked client+server; dispatch without tracking blocked.
Tests to run: lint+typecheck+build + ops flows vs staging.
Documentation to update: apps/web/README, CURRENT-STATUS.
Git commit: feat(web): add admin inventory order and shipment operations.
Final report format: flows, commit hash.
Stop and ask if: OD-02 semantics absent — COD queue shows settings-driven window text or neutral text; report gap.
```

### PROMPT-043 — Admin finance & governance (reconciliation, returns, settings, audit, reports)

```text
Read first: apps/web/AGENTS.md, PAYMENT-FLOW §4/§5, SECURITY-POLICY §4-§6, DATA-DICTIONARY §16/§21/§22.
Objective: payments list + reconciliation unmatched queue (gateway settlement + COD remittance, amounts/status from API), refund maker-checker UI (requester != authorizer enforced server-side; UI hides approve for requester as UX only), returns queue + inspection forms (outcome -> stock/refund effects from API), reviews moderation (only if OD-13 activated), banners CRUD, coupons admin (only if OD-11 approved rules), settings forms over allowlisted keys (typed inputs; TTL/charges/thresholds editable as values WITHOUT inventing defaults — empty = unset state shown), audit log viewer (redacted fields as stored), CSV reports export (role-gated, PII masked per API).
Technical constraints: no business numbers hardcoded in UI; settings unknown keys impossible via UI allowlist.
Existing code preservation: ops pages (PROMPT-042) untouched except links.
Acceptance criteria: self-approve refund blocked (API evidence), unmatched settlement drill with doubles, settings save round-trip, CSV permission test.
Tests to run: lint+typecheck+build + flows vs staging.
Documentation to update: apps/web/README, CURRENT-STATUS.
Git commit: feat(web): add admin finance returns and governance.
Final report format: modules, guard evidence, commit hash.
Stop and ask if: OD-11/OD-13 unapproved — corresponding sections ship disabled with TODO badges and report entries; do not fake functionality.
```

### PROMPT-044 — Flutter core + authentication ⛔ GATE OD-07 subset

```text
Read first: apps/mobile/AGENTS.md, MOBILE-ARCHITECTURE §7, DECISIONS OD-07/OD-08 rows, API spec auth (PROMPT-031 output).
Gate: implement only approved auth/guest subset; OTP live wiring waits PROMPT-050 (test double / sandbox here).
Objective: lib/core completion (Dio factory+interceptors: auth attach seam, refresh-on-401 queue, error envelope mapping, locale header; secure-storage token wrapper; GoRouter shell with auth redirect; l10n bn default + en, externalized strings), features/auth (login flow per approved mechanism, session restore, logout wipe), features/account + addresses (BD cascade from API). Hive NOT added.
Technical constraints: tokens only in flutter_secure_storage; no business math in app; network-required messaging for auth/account mutations.
Existing code preservation: platform folders untouched; stock counter entry replaced by router shell (report it).
Acceptance criteria: flutter analyze clean; widget+unit tests (router guard, token storage mock, dio error mapping); device login flow vs staging API (sandbox OTP double if live not ready — labelled).
Tests to run: flutter analyze && flutter test (apps/mobile) + device run evidence.
Documentation to update: apps/mobile/README, CURRENT-STATUS.
Git commit: feat(mobile): add core architecture and authentication.
Final report format: mechanism implemented, device evidence, commit hash.
Stop and ask if: OD-07 subset ambiguous — implement approved subset only, list deferred parts.
```

### PROMPT-045 — Flutter home, categories, listing, search

```text
Read first: apps/mobile/AGENTS.md, MOBILE-FIRST-DESIGN §9 (apply dp-equivalents), API catalogue paths.
Objective: home (banners, categories, bestsellers/new), category listing (filters bottom sheet: size/colour/price/availability; sort), search (query + suggestions seam from API). Cached images (flutter_cache_manager is NOT in stack — use built-in Image.network caching behaviour or report need; do not add packages beyond PROMPT-011 list without approval note), skeleton/empty/error/offline-cached states, pagination via API envelope (pull/append correctly, no duplicates on refresh).
Technical constraints: availability/price from API only; locale fallback BN->EN from payloads (digit format per OD-18 seam).
Existing code preservation: auth/core untouched.
Acceptance criteria: analyze+tests pass; 320dp layout check on device; filter URL/state survives navigation back.
Tests to run: flutter analyze && flutter test + device run.
Documentation to update: apps/mobile/README, CURRENT-STATUS.
Git commit: feat(mobile): add home catalogue and search.
Final report format: flows, device evidence, commit hash.
Stop and ask if: image caching gap needs a package — report options, do not add silently.
```

### PROMPT-046 — Flutter product details & variants

```text
Read first: apps/mobile/AGENTS.md, API PDP schema, DB-06 normalized keys (display labels from API).
Objective: PDP parity with web: gallery, variant selector (sizeCode/colourKey from API, display labels BN/EN), availability + price per variant, size chart view, delivery preview via quote API, sticky buy bar, share/deep-link to product, wishlist toggle (per OD-08 subset).
Technical constraints: size must be selected before add-to-cart when product has sizes (client guard mirrors API validation); no price math beyond display formatting of API integers (poisha -> BDT string via shared formatter seam).
Existing code preservation: listing/search untouched except navigation.
Acceptance criteria: variant matrix tested on device (in/out-of-stock, inactive hidden), talkback labels on selector/buy actions.
Tests to run: flutter analyze && flutter test.
Documentation to update: apps/mobile/README, CURRENT-STATUS.
Git commit: feat(mobile): add product details and variant selection.
Final report format: matrix evidence, commit hash.
Stop and ask if: PDP payload lacks sizeChart/availability fields — report API gap, do not fake.
```

### PROMPT-047 — Flutter cart, wishlist, checkout ⛔ live gateway gated OD-04

```text
Read first: apps/mobile/AGENTS.md, PAYMENT-FLOW.md, API checkout paths, PROMPT-038 outputs (web parity reference).
Gate: sandbox/test-double gateway only until OD-04 live; guest subset per OD-08.
Objective: server cart UI (add/update/remove, revalidation flags), wishlist, checkout (address book/BD cascade, quote display verbatim from API, coupon entry, COD/prepaid choice per backend settings, placement with idempotency key, gateway handoff via browser/custom tab per provider docs + return polling of backend state (never trust return intent), paid_but_unallocated safe messaging, reservation-pending display from API expiry if provided).
Technical constraints: Dio interceptors handle 401 refresh once then logout; duplicate-tap protection via idempotency + disabled submit while in-flight.
Existing code preservation: catalogue/PDP untouched except navigation.
Acceptance criteria: sandbox prepaid E2E on device (commit path), COD placement path, duplicate-submit single order, app-switch interruption recovery.
Tests to run: flutter analyze && flutter test + device sandbox evidence.
Documentation to update: apps/mobile/README, CURRENT-STATUS.
Git commit: feat(mobile): add cart wishlist and checkout flows.
Final report format: sandbox evidence, commit hash, live-gateway blocker status.
Stop and ask if: provider requires SDK/browser specifics not in docs — fetch official docs this session; if still ambiguous, stop and report.
```

### PROMPT-048 — Flutter orders, tracking, returns, profile

```text
Read first: apps/mobile/AGENTS.md, ORDER-LIFECYCLE.md, returns doc §6 baseline (policy OPEN), API order/return paths.
Objective: order history/detail (snapshot-faithful), tracking (fulfilment + payment separately, courier link), return/exchange request (line-level via lineId, photos only if OQ-30 approved), reorder, profile/settings (locale switcher bn/en, consent toggles for push/marketing per OD-18/27 seams).
Technical constraints: refund amounts/windows displayed only from API/settings text (no invented policy copy — TODO(OD-12) slots); cross-session cache cleared on logout (user-scoped wipe).
Existing code preservation: checkout/catalogue untouched except navigation.
Acceptance criteria: another user's order inaccessible (API evidence), return request creates correct backend record, locale switch re-renders without restart.
Tests to run: flutter analyze && flutter test + device flows.
Documentation to update: apps/mobile/README, CURRENT-STATUS.
Git commit: feat(mobile): add orders tracking and returns.
Final report format: flows, commit hash.
Stop and ask if: OD-12 copy needed in UI — use neutral API-driven slots + report gap.
```

### PROMPT-049 — Flutter push (FCM), deep links, polish ⛔ GATE Firebase project (OQ-39)

```text
Gate: STOP live FCM wiring if Firebase project/accounts not provisioned (report checklist). Interface + permission UX may be built behind TODO gate.
Read first: apps/mobile/AGENTS.md, MOBILE-ARCHITECTURE §2/§4, OD-27 consent decisions.
Objective: FCM integration (token registration to backend via existing notification/device seam — backend endpoint may need PROMPT-050 coordination: if endpoint absent, report and stop live part), notification permission contextual request, tap routing (order/product/campaign deep links via GoRouter), App Links/Universal Links config skeleton for web URLs, forced-update floor check (backend config seam).
Technical constraints: marketing push only with recorded consent; transactional push = order events; no token logging (hash/mask in logs).
Existing code preservation: all feature flows untouched except entry routing.
Acceptance criteria: device receives test push (if provisioned) and tap routes correctly; opt-out stops marketing (server flag evidence); deep link opens PDP from browser when app installed.
Tests to run: flutter analyze && flutter test + device evidence (or explicit BLOCKED report).
Documentation to update: apps/mobile/README (Firebase setup steps), CURRENT-STATUS.
Git commit: feat(mobile): add push notifications and deep links. (If gated out: no commit, report only.)
Final report format: provisioned-or-blocked status, evidence, commit hash/none.
Stop and ask if: Firebase account ownership unclear — stop; never create accounts under personal credentials without owner instruction.
```

### PROMPT-050 — Live SMS/OTP provider wiring ⛔ GATE OD-07 + provider selection

```text
Gate: STOP if OTP not selected or provider not chosen/approved (OD-07/OD-27). No provider is pre-selected by docs.
Read first: SECURITY-POLICY §2/§8, PAYMENT-FLOW not relevant, provider official docs (fetched this session), apps/api/AGENTS.md.
Objective: SMS adapter (send OTP + transactional notices) behind Notifications/Auth interfaces from PROMPT-013/028: template codes bn/en, expiry/attempt caps from settings (values OPEN B2-family — config only), spend-cap alarms seam, rate limiting, provider receipt mapping to notification logs. Wire web+mobile flows only via existing backend endpoints (no client SMS code).
Technical constraints: credentials env/secret-manager only; OTP codes hashed at rest, never logged; sandbox numbers only in dev/staging.
Existing code preservation: auth flows gain real sender only; test doubles remain for CI.
Acceptance criteria: sandbox OTP round-trip (request->verify->session), abuse caps enforced (test), cost-cap alert seam demonstrated.
Tests to run: npm test (apps/api, doubles) + sandbox evidence recorded (no real-money sends without in-session owner instruction).
Documentation to update: SECURITY-POLICY provider status, apps/api/README env names, CURRENT-STATUS.
Git commit: feat(notifications): integrate sms otp provider. (Exact provider name in report, generic in commit if sensitive.)
Final report format: provider capabilities verified, evidence, commit hash.
Stop and ask if: provider cannot support hashing/expiry/attempt controls — report alternatives, do not weaken security defaults.
```

### PROMPT-051 — Live FCM + consent operations (cross-client)

```text
Gate: STOP if Firebase project not provisioned under owner entity (OQ-39) or backend device-token endpoint missing (coordinate PROMPT-049/028 outputs).
Role: Senior Backend + Mobile Engineer.
Objective: Backend device-token register/unregister endpoints (authenticated, user-scoped), FCM send adapter (transactional order events + approved marketing only with consent flags), token cleanup on invalid tokens, web push explicitly OUT of scope unless owner asks (web uses in-app polling/notifications channel only).
Read first: SECURITY-POLICY §5, DATA-DICTIONARY §19, PROMPT-049 outputs.
Scope: apps/api notifications live-send + apps/mobile token lifecycle glue (no new UI beyond permission prompt already in P-049).
Technical constraints: never log device tokens; consent checked server-side at send time.
Existing code preservation: SMS/email channels untouched.
Acceptance criteria: device receives live transactional push; opt-out blocks marketing; invalid token pruned.
Tests to run: npm test (doubles) + device evidence.
Documentation to update: apps/mobile/README, apps/api/README, CURRENT-STATUS.
Git commit: feat(notifications): enable live push delivery.
Final report format: evidence, commit hash.
Stop and ask if: account ownership/secrets custody unclear — stop.
```

### PROMPT-052 — Reconciliation & failure-recovery drills

```text
Read first: PAYMENT-FLOW §5/§6, DATA-DICTIONARY §16/§17, TESTING-STRATEGY §8.
Objective: Operationalize reconciliation: scheduled settlement ingestion (gateway file/API + courier remittance per selected providers — formats fetched this session, never assumed), unmatched/partial/duplicate/short-settled queues with admin resolution actions (via PROMPT-043 APIs), webhook replay safety drill (replay old event -> dedupe no-op), expiry-job lag drill, backup-restore drill #1 on staging. Fix only defects found, each fix its own subsequent commit/prompt — this prompt primarily drills + reports.
Technical constraints: no live-money movements in drills (sandbox); replay uses stored event keys only.
Acceptance criteria: drill evidence table (scenario -> expected -> observed) in CURRENT-STATUS; defects filed as follow-up prompts list (do not silently expand scope).
Tests to run: npm test (apps/api) + drill scripts/procedures recorded.
Documentation to update: PAYMENT-FLOW reconciliation status, DEPLOYMENT runbook notes, CURRENT-STATUS.
Git commit: test(ops): add reconciliation and recovery drills. (Or no commit if report-only — state which.)
Final report format: drill results, defects, commit hash/none.
Stop and ask if: provider settlement format unavailable (provider not live) — drill with doubles and mark live drill BLOCKED-OWNER (provider).
```

### PROMPT-053 — End-to-end + security test pass (all clients)

```text
Read first: docs/09-testing/TESTING-STRATEGY.md §3/§8, SECURITY-POLICY.md, DATABASE-REVIEW §17 (S1-S8).
Objective: Execute the full mandatory scenario list E2E across API+web+mobile on staging: final-unit race, duplicate checkout, duplicate/out-of-order callbacks, expiry race, cancel-after-reserve (reserved+committed), refund-overpay attempt, unauthorized admin matrix, cross-customer order access, audit secret-leak scan, session revocation on block (DB-20), settings allowlist attacks. Tooling: use existing test setups; ADDING an E2E framework (e.g. Playwright) requires in-session owner-recorded choice — default to API integration tests + scripted manual device/browser passes and report framework decision as follow-up if needed.
Scope: tests + evidence only. Defect fixes belong to separate follow-up prompts (list them).
Technical constraints: staging only, sandbox providers, no prod data.
Acceptance criteria: scenario evidence table in CURRENT-STATUS (pass/fail per scenario with build/commit refs); any FAIL = release blocked list.
Tests to run: backend/npm test, web build-check flows, mobile analyze/test/device passes as applicable.
Documentation to update: TESTING-STRATEGY status, CURRENT-STATUS evidence.
Git commit: test(e2e): record end-to-end and security scenario evidence. (Test-code only; never commit secrets/test data with PII — synthetic data only.)
Final report format: evidence table, defects filed, commit hash.
Stop and ask if: scenario needs live provider money movement — use sandbox or mark BLOCKED-OWNER with exact prerequisite.
```

### PROMPT-054 — Performance, accessibility, device pass

```text
Read first: MOBILE-FIRST-DESIGN §3 budgets, TESTING-STRATEGY §4, WEB-ARCHITECTURE §9.
Objective: Measure and fix within budget: web Core Web Vitals (LCP/INP/CLS) on mid-range Android throttled profile for home/PLP/PDP/checkout; Flutter cold start + scroll on low-end reference device; accessibility pass (contrast, focus, labels, TalkBack/VoiceOver PDP->checkout, 200% text scaling web); BN layout stress IF OD-18 approved (else record pending). Fixes limited to perf/a11y (images, code-splitting, query tuning, label additions) — no features.
Technical constraints: budgets are PROPOSED (OQ-53) — report actuals vs budget, flag misses as risks with owner decision needed (more perf work vs accept).
Acceptance criteria: before/after numbers table; no budget regression >10% unreported; a11y checklist signed per flow.
Tests to run: Lighthouse/web-vitals runs, flutter profile-mode spot checks, screen-reader passes recorded.
Documentation to update: MOBILE-FIRST-DESIGN evidence note, TESTING-STRATEGY status, CURRENT-STATUS.
Git commit: perf(web): meet mobile-first budgets for catalogue flows. (Split per app if needed: perf(web)/perf(mobile) separate commits.)
Final report format: metrics table, fixes, commit hash(es).
Stop and ask if: budget miss requires infra spend (CDN/images tier) — report cost options, do not provision.
```

### PROMPT-055 — Staging deployment ⛔ GATE OD-16 tier/budget + OD-19 media

```text
Gate: STOP provisioning until hosting tier/region/budget approved (OD-16) and media provider verified (OD-19). Report plan + cost estimates instead.
Read first: DEPLOYMENT-GUIDE.md, infrastructure/README.md, .github/workflows/ci.yml, SECURITY-POLICY §6.
Objective: Provision staging: managed replica-set MongoDB (separate DB, automated backups), API+web deploy via CI (staging-only jobs), env via secret manager refs, ImgBB (or approved media) staging keys server-side, mobile staging build via --dart-define, smoke: health, catalogue read, COD test order (sandbox), prepaid sandbox checkout. Restore drill #1 from backup.
Technical constraints: replica set in staging mandatory (transaction parity with prod intent); no prod data in staging; secrets never in repo/logs.
Existing code preservation: deploy config only (infrastructure/, workflows); app code changes only if a deploy defect is proven (else separate prompt).
Acceptance criteria: staging URLs reachable (no secrets in report), smoke evidence, restore drill passed with timestamps.
Tests to run: CI pipeline green + smoke scripts recorded.
Documentation to update: DEPLOYMENT-GUIDE status, infrastructure/README (actuals, redacted), CURRENT-STATUS.
Git commit: chore(infra): add staging deployment configuration.
Final report format: staging topology (redacted), drill evidence, commit hash, monthly cost actual vs approved ceiling.
Stop and ask if: approved ceiling exceeded by cheapest viable tier — STOP, present options.
```

### PROMPT-056 — Monitoring, backups, operational runbooks

```text
Read first: DEPLOYMENT-GUIDE §6-§8, SECURITY-POLICY §6, PROMPT-052 drill outputs.
Objective: production-grade ops on staging (then same config promoted by PROMPT-057): structured log aggregation + error alerting (tooling choice must be owner-approved if new vendor — default: platform-native/health + structured logs only, report vendor options separately), alerts (webhook failures, expiry backlog, payment mismatches, SMS spend, backup failures), backup schedule + restore runbook rehearsal #2, incident runbooks (credential revoke, webhook replay, prepaid kill-switch via settings toggle, courier/gateway outage comms templates with NO invented policy promises — templates from approved policy docs only).
Technical constraints: alert thresholds from settings (values OPEN — use sentinel defaults flagged TODO(OD-16 ops values) in staging only, never present as owner policy).
Acceptance criteria: alert test fires (synthetic), restore drill #2 timed, runbooks merged linked from DEPLOYMENT-GUIDE.
Tests to run: drill scripts + restore verification queries.
Documentation to update: infrastructure/ runbooks, DEPLOYMENT-GUIDE, CURRENT-STATUS.
Git commit: chore(infra): add monitoring backups and incident runbooks.
Final report format: alert/backup evidence, commit hash.
Stop and ask if: monitoring vendor requires new contract/spend — stop, present options.
```

### PROMPT-057 — Production launch readiness ⛔ GATE legal/policy (OD-12/OD-17) + owner GO

```text
Gate: STOP (report NO-GO table only) if return/refund policy, privacy/terms, VAT/invoice handling, or retention schedule are unapproved, or any PROMPT-053 scenario fails, or backup restore is unproven.
Read first: DEPLOYMENT-GUIDE §9 checklist, CURRENT-STATUS.md (all), DECISIONS.md, OWNER-DECISION-PACK sign-off block.
Objective: Execute launch checklist: prod provisioning (separate from staging), live merchant + webhook verification, live courier test parcel end-to-end, SMS/push spend caps on, store listings, support rota + comms templates (approved copy only), Eid/campaign load smoke at owner-agreed multiple (OQ-53 value recorded), rollback rehearsal, feature-flag/settings final values audit (no invented defaults remain), go/no-go table signed by owner.
Technical constraints: no launch-day feature work; fixes only via new prompts/commits.
Existing code preservation: release branch/tag discipline per repo convention established in PROMPT-007 era (follow it; if none, propose in report, do not invent silently).
Acceptance criteria: every DEPLOYMENT-GUIDE §9 item checked with evidence; unchecked item = NO-GO explicitly.
Tests to run: full CI + smoke suite on prod candidate build + restore drill on prod-like backup.
Documentation to update: CURRENT-STATUS go/no-go, DECISIONS final launch approvals (per-item), runbook links.
Git commit: chore(release): prepare production launch configuration. (Only config/docs; app code frozen unless defect fix prompt.)
Final report format: GO/NO-GO table, evidence links, commit hash, residual risks accepted by owner signature.
Stop and ask if: any gate item lacks evidence or approval — declare NO-GO with the exact missing items; never launch on verbal assurance inside the prompt.
```

## Execution order (one line)

```text
001 decisions -> 002 db revise -> 003 re-audit -> 004 openapi draft -> 005 legal inputs -> 006 verify -> 007 git commit existing
-> 008 api foundation -> 009 db harness -> 010 web deps -> 011 flutter foundation
-> 012 identity models -> 013 auth -> 014 categories/brands -> 015 products/variants -> 016 inventory
-> 017 cart/wishlist -> 018 coupons/pricing -> 019 orders+reserve -> 020 allocation lifecycle
-> 021 payments core -> 022 live gateway -> 023 COD ops -> 024 shipments manual -> 025 courier live
-> 026 returns -> 027 reviews -> 028 notifications -> 029 media -> 030 platform modules
-> 031 openapi freeze -> 032 api hardening -> 033 txn/concurrency suite
-> 034 web auth -> 035 web catalogue -> 036 web PDP -> 037 web cart -> 038 web checkout -> 039 web orders
-> 040 admin shell -> 041 admin catalogue -> 042 admin ops -> 043 admin finance
-> 044 flutter core/auth -> 045 flutter catalogue -> 046 flutter PDP -> 047 flutter checkout
-> 048 flutter orders -> 049 flutter push/links
-> 050 live SMS -> 051 live FCM -> 052 reconciliation drills
-> 053 e2e/security -> 054 perf/a11y/device -> 055 staging -> 056 monitoring/runbooks -> 057 launch gate
```

*Supersession note: DEVELOPMENT-ROADMAP-PROMPTS.md (P-00…P-38) is retained as history and superseded by this file for execution. No APPROVED/PROPOSED/OPEN status was changed by this roadmap; B2/B3/B5 remain OPEN owner inputs, providers remain unselected until their OD gates.*




