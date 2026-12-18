# LEBAZ — Complete Software Development Execution Roadmap (Copy-Ready Prompts)

| Field | Value |
|---|---|
| Document | DEVELOPMENT-ROADMAP-PROMPTS.md |
| Version | 0.1 (2026-12-18) — **roadmap only. No prompt below has been executed by this task; no feature is implemented** |
| **Superseded** | **2026-12-18:** execution prompts have moved to [`OPENCODE-EXECUTION-ROADMAP.md`](OPENCODE-EXECUTION-ROADMAP.md) (PROMPT-001…057 with full 13-field prompts + Git discipline). This file is retained as preliminary history — do not execute from it |
| How to use | Execute **one prompt per session, in order**. Copy the prompt block verbatim into a new session. Each prompt is self-contained (read-list + scope + constraints + acceptance + verify + stop conditions). **STOP at any gate marked ⛔** until the owner decision is recorded in `DECISIONS.md` |
| Companion docs | [`ROADMAP.md`](ROADMAP.md) (strategy/phases) · [`OWNER-DECISION-PACK.md`](OWNER-DECISION-PACK.md) (OD-01…OD-22) · [`CURRENT-STATUS.md`](CURRENT-STATUS.md) |

## Global rules (apply to every prompt)

1. Read root `AGENTS.md` + the app-specific `AGENTS.md` + files named in the prompt **before** editing.
2. **APPROVED (never change meaning):** A1 explicit-approval process · A2 individual approval/no blanket · B1 atomic checkout reservation (model only) · B4 prepaid commit/release rules · B6 valid-allocation-before-confirmation incl. `paid_but_unallocated`. Authoritative: `DECISIONS.md` AD-09…AD-13.
3. **OPEN (never assume/invent):** B2 TTL value (15 min = technical recommendation only) · B3 COD 24h semantics · B5 delayed-callback final policy (admin-led is a *preference*) · gateway/courier/hosting/media-provider *selection* · auth/OTP/guest · taxonomy/sizes/colours · coupon/return policies · reviews V1 · role matrix · retention/legal. If a prompt needs an OPEN value, use **config/settings seams** and stop/report — do not hard-code a business value.
4. No business logic in clients; server computes money/stock/payment state. Integer poisha only. Snapshots immutable (operational allocation fields excepted per DB-05 fix at freeze).
5. Each session ends by running its Verify commands, updating `CURRENT-STATUS.md` with a dated line, and stopping. One prompt = one session = one reviewable change.

## Phase map

| Phase | Prompts | Gate after phase |
|---|---|---|
| 0 — Decisions & repo baseline | P-00 → P-02 | ⛔ Group A owner decisions (OWNER-DECISION-PACK) recorded before P-04 |
| 1 — Backend foundation & DB models | P-03 → P-07 | ⛔ OD-21 schema package approved before models freeze |
| 2 — Backend commerce engine | P-08 → P-16 | ⛔ Gateway (OD-04) before P-11 live; courier (OD-05) before P-13 live |
| 3 — Contract freeze | P-17 | ⛔ OpenAPI freeze after backend modules stable |
| 4 — Web storefront | P-18 → P-24 | UI strategy approval before P-18 installs |
| 5 — Admin dashboard | P-25 → P-28 | Role matrix OD-14 approved before P-25 login/RBAC |
| 6 — Flutter app | P-29 → P-33 | Auth/session decision OD-07 before P-30 |
| 7 — Hardening & launch | P-34 → P-38 | Legal/retention (OD-17) before P-38 |

## Baseline state (inspected 2026-12-18 — actual, supersedes assumptions)

| Area | Actual state |
|---|---|
| Layout | Monorepo **already exists**: `apps/{api,web,mobile}`, `packages/{api-contracts,shared-config}`, `infrastructure/`, `.github/workflows/ci.yml`. Do **not** re-migrate/rename in future prompts |
| Git | **Not a git repository yet** (no `.git`) — P-01 handles init |
| API | Express+TS scaffold, `/health` only; deps = express only (no Mongoose/Zod yet) |
| Web | Next 16.5.3 + React 19 + Tailwind 4 stock scaffold; no UI/form/state/query libs installed |
| Mobile | Stock Flutter template (`cupertino_icons` only); no BLoC/Dio/GoRouter/Freezed/FCM/secure-storage/Hive |
| Docs | Complete baseline + audit NEEDS REVISION (DB-01…DB-30 tracked in DATABASE-AUDIT-TRACKING) |
| Verified building | API ✓ · Web ✓ · Mobile analyze/test/debug APK ✓ (earlier sessions) |

---

## Phase 0 — Decisions & repo baseline

### Prompt P-00 — Owner decision gate check (no code)

```text
Read: docs/11-project-management/DECISIONS.md, OWNER-DECISION-PACK.md (OD-01..OD-22), REVISED-APPROVAL-CHECKLIST.md, CURRENT-STATUS.md.
Task: Verify which Group A decisions (OD-01 semantics, OD-02 semantics, OD-03, OD-06, OD-07, OD-08, OD-09 fields, OD-10 inputs, OD-11 core, OD-14 catalogue, OD-18 field model, OD-20, OD-21) are explicitly APPROVED in DECISIONS.md §5 with dates.
Scope: Report only. Do NOT edit code/schema. Do NOT treat owner preferences (B2 15-min, B3 24h semantics, B5 admin-led) as approvals.
Acceptance: A table OD -> APPROVED/OPEN/DEFERRED with DECISIONS line refs; list of missing Group A items blocking P-04+.
Stop if: any Group A item is unclear — report, do not proceed.
Verify: quote the exact DECISIONS.md §5 rows you relied on.
```

### Prompt P-01 — Git baseline

```text
Read: AGENTS.md (root), README.md, .gitignore.
Task: Initialize Git at repo root (git init), verify .gitignore covers node_modules/dist/.next/.dart_tool/build/.env* (keep *.example committed), add .editorconfig check, create first commit containing docs + scaffolds. Do NOT force-add node_modules, .next, build, .env files, or keystores. No remotes/push.
Acceptance: git status clean except ignored artifacts; git log shows initial commit; ls-files contains no secrets/build output.
Verify: git status --short; git ls-files | grep -E "node_modules|\.env$|keystore" must be empty.
Stop if: .gitignore would commit secrets — fix .gitignore first, then commit.
```

### Prompt P-02 — Tooling baseline verification (no new features/deps)

```text
Read: apps/api/AGENTS.md, apps/web/AGENTS.md, apps/mobile/AGENTS.md, docs/03-architecture/TECHNOLOGY-STACK.md §5, docs/09-testing/TESTING-STRATEGY.md.
Task: From clean state verify each app independently: api (install, lint, typecheck, test, build), web (install, lint, typecheck, build), mobile (pub get, format-check, analyze, test). Fix ONLY broken config (no upgrades, no new deps, no source features).
Acceptance: all commands pass or failures are documented with root cause in CURRENT-STATUS update; no version bumps.
Verify: paste command outputs tail; update CURRENT-STATUS.md with dated verification line.
Stop if: a fix requires a decision (new dep/version) — report options, do not install.
```

## Phase 1 — Backend foundation & database models

### Prompt P-03 — API foundation (config, Zod, errors, health)

```text
Read: apps/api/AGENTS.md, docs/03-architecture/BACKEND-ARCHITECTURE.md, docs/05-api/API-SPECIFICATION.md §1/§7, docs/08-security/SECURITY-POLICY.md.
Task: In apps/api only: add zod (approved-by-prompt dependency for this task); env config loader validating process.env with Zod (.env.example stays placeholder-only — no real secrets); consistent error envelope {error:{code,message,requestId}} middleware; request-id + structured JSON logging (console-based, no new logging lib); GET /health and /ready (readiness = process up only until DB exists). Keep /health smoke test passing.
Do NOT: add routes/features, connect MongoDB, or invent business config values (PORT/CORS_ORIGINS from template only).
Acceptance: lint+typecheck+test+build pass; invalid env fails fast with clear message; error envelope covered by test.
Verify: npm run lint && npm run typecheck && npm test && npm run build (in apps/api).
```

### Prompt P-04 — Database connection & transaction test harness ⛔ GATE: OD-21 + OD-16 (replica-set env)

```text
Gate: STOP if DECISIONS.md does not record approval of OD-21 schema package and a replica-set-capable dev/test MongoDB (OD-16 interim: local replica set or Atlas dev cluster). Report and stop.
Read: apps/api/AGENTS.md, docs/04-database/DATABASE-DESIGN.md, ERD.md, DATA-DICTIONARY.md §1, DATABASE-REVIEW-REPORT.md (DB-01, DB-07, DB-09).
Task: Add mongoose dependency; connection module (env-driven URI, no hardcoded credentials); transaction helper with bounded retry on transient write conflicts and sorted-variant update helper; test harness using a replica-set-capable ephemeral MongoDB (choose mongodb-memory-server WITH replica set OR local docker replica set — record choice + rationale, no other new infra). Proof test: multi-doc transaction commits and aborts atomically.
Do NOT: create any business collections/models yet; do NOT use standalone (non-replica) test DB as evidence.
Acceptance: connection + abort/commit proof tests pass; lint/typecheck pass.
Verify: npm test (apps/api) showing transaction proof passes.
```

### Prompt P-05 — Identity models: roles, users, sessions, addresses

```text
Read: apps/api/AGENTS.md, docs/04-database/DATA-DICTIONARY.md §2-§5/§22, ERD.md, docs/08-security/SECURITY-POLICY.md, DATABASE-REVIEW-REPORT.md DB-07/DB-20/DB-26/DB-29.
Gate: Role×permission matrix catalogue (OD-14) needs owner approval for seeded permissions — if not approved, implement collections with EMPTY seed matrix + TODO(OD-14) and report; do not invent matrix values.
Task: Mongoose schemas for roles, users, sessions, addresses per dictionary (unified users; partial-unique indexes per DB-07 convention: omit nulls/partial filters; phone normalisation; passwordHash select:false; audit redaction blocklist hooks DB-04). Repositories + minimal services (create user/address only as needed for tests). No auth endpoints yet.
Acceptance: schema tests (unique phone, partial email/barcode-style nulls, session TTL index exists, default-address partial unique), lint/typecheck pass.
Verify: npm test in apps/api (DB integration tests on replica harness from P-04).
```

### Prompt P-06 — Catalogue models: categories, brands, products, variants

```text
Read: apps/api/AGENTS.md, docs/04-database/DATA-DICTIONARY.md §6-§9, DATABASE-REVIEW-REPORT.md DB-06/DB-18, docs/01-business-requirements/PROJECT-REQUIREMENTS-BASELINE.md §3.
Gate: OD-10 taxonomy/size/colour inputs — if absent, implement schema with normalized key fields (sizeCode/colourKey per DB-06) and NO seeded taxonomy; report missing inputs.
Task: Schemas + repositories for categories (self-parent, depth computed-not-stored per DB-24 recommendation), brands, products (BN required/EN optional, embedded images/sizeChart with sizeCode rows), variants (SKU immutable, compound unique on normalized keys, price/compareAt rules). No API routes yet (models+repos+tests only).
Acceptance: duplicate-variant (case/whitespace variants) rejected; slug/SKU uniques; publish-gate validation unit tests.
Verify: npm test in apps/api.
```

### Prompt P-07 — Inventory models & movement ledger

```text
Read: apps/api/AGENTS.md, docs/07-business-logic/INVENTORY-RULES.md (I-01..I-12), docs/04-database/DATA-DICTIONARY.md §10-§11, DATABASE-REVIEW-REPORT.md DB-08.
Task: inventories (1:1 variant, inventoryVersion) + inventory_movements (qtyDelta/reservedDelta sign rules per type, movementKey deterministic convention incl. sequence for repeat types, adjustment guard stockOnHand>=reservedQty, Committed->release transition). Repository functions only (no order integration yet): stockIn, adjust (reason required), with tests on replica harness.
Acceptance: invariant tests (available never negative via adjustments), duplicate movementKey rejected, ledger reconciles with counters.
Verify: npm test in apps/api.
```

## Phase 2 — Backend commerce engine

### Prompt P-08 — Cart, wishlist, coupons (models + services, no checkout yet)

```text
Read: apps/api/AGENTS.md, docs/04-database/DATA-DICTIONARY.md §12-§14, DATABASE-REVIEW-REPORT.md DB-15/DB-21.
Gate: OD-11 coupon core rules + OD-06 rounding — if unapproved, implement schema/services with rounding/release logic behind TODO(OD-06/OD-11) and NO invented defaults; report.
Task: carts (one active per user partial-unique, guest token hash), wishlists, coupons (atomic conditional redeemedCount increment protocol + per-customer guard inside transaction, redemption release transitions). Services tested incl. concurrent coupon-limit race.
Acceptance: race test (two concurrent placements, limit=1 -> one wins), cart merge NOT implemented (guest policy OD-08 gate) — mark TODO.
Verify: npm test in apps/api.
```

### Prompt P-09 — Order placement with atomic checkout reservation (B1)

```text
Read: apps/api/AGENTS.md, docs/07-business-logic/ORDER-LIFECYCLE.md, INVENTORY-RULES.md, PAYMENT-FLOW.md, docs/04-database/DATA-DICTIONARY.md §15, DATABASE-REVIEW-REPORT.md DB-01/DB-05/DB-09.
Gate: OD-21 approved (allocationStatus order-level claim surface, lineId, snapshot mutability carve-out). If not approved, STOP and report.
Task: Order placement transaction: server-computed totals (poisha ints), immutable snapshot fields + mutable allocation fields split, lineId per item, order-level allocationStatus mirroring, reservationExpiresAt set from settings TTL seam (value OPEN B2 — read from settings, never hardcode; if setting absent fail safe + TODO), atomic all-lines reserve (sorted variant ids), idempotency (actor-scoped key + payload hash, DB-10), atomic orderNumber generation (DB-09). COD and prepaid both reserve at checkout (AD-11). Payment not involved yet (orders start unpaid/cod_due, pending_confirmation).
Acceptance: final-unit race test (2 concurrent -> 1 success, 1 business 409, no payment path touched), duplicate-placement idempotent replay returns same order, rollback leaves no partial counters/ledger.
Verify: npm test in apps/api (replica harness).
```

### Prompt P-10 — Reservation lifecycle: commit / release / expiry job

```text
Read: apps/api/AGENTS.md, docs/07-business-logic/INVENTORY-RULES.md I-02..I-12, ORDER-LIFECYCLE.md (incl. paid_but_unallocated), DATABASE-REVIEW-REPORT.md §17 S2/S3/S7.
Task: Allocation transition service (CAS-guarded): reserved->committed (on verified prepaid success hook / COD confirm hook — hooks only, payment integration is P-11/P-12), reserved->released (fail/reject), reserved->expired via singleton expiry job querying order-level allocationStatus+reservationExpiresAt (DB-01 fix), committed->released (post-commit cancel). Each transition writes inventory movement with deterministic movementKey in same transaction. Expiry job must be leader-singleton safe (atomic claim), lag documented.
Do NOT: implement gateway calls or B5 final outcome. Delayed-success handling = enter paid_but_unallocated + alert (AD-13); resolution flow is P-11.
Acceptance: expiry-vs-commit race test (exactly one winner), expiry releases stock for resale, duplicate transitions are no-ops/rejected safely.
Verify: npm test in apps/api.
```

### Prompt P-11 — Payments: ledger, gateway adapter, prepaid flow ⛔ GATE: OD-04 gateway selected

```text
Gate: STOP live-provider wiring until gateway is selected in DECISIONS (OD-04). You MAY implement provider-agnostic ledger + adapter interface + webhook verify/dedupe using a TEST DOUBLE in tests only (clearly labelled, never shipped as fake production path).
Read: apps/api/AGENTS.md, docs/07-business-logic/PAYMENT-FLOW.md, DATA-DICTIONARY.md §16, DATABASE-REVIEW-REPORT.md DB-03/DB-10/DB-11/DB-22, SECURITY-POLICY §3.
Task: payments ledger (charge/refund/adjustment; terminal-state-aware one-successful-charge guard per DB-03; refund aggregate cap + requestedBy/authorizedBy maker-checker per DB-11), initiation with amount from order snapshot (string-arithmetic poisha formatting per DB-22), webhook receiver (persist -> verify signature/amount/ref -> dedupe by event key -> commit allocation + hybrid confirm-or-review flag per P-3 proposal seam), delayed success -> paid_but_unallocated (AD-13). No provider SDK secrets in code; env-only credentials.
Acceptance: duplicate/out-of-order webhook tests, forged-signature rejection, refund-overpay rejection, delayed-callback test (D1-D5 scenarios).
Verify: npm test in apps/api. STOP before enabling any real gateway credential.
```

### Prompt P-12 — COD flow & confirmation queue

```text
Read: apps/api/AGENTS.md, PAYMENT-FLOW.md §3, ORDER-LIFECYCLE.md, DATABASE-REVIEW-REPORT.md DB-12.
Gate: B3 semantics (OD-02) — if unconfirmed, read window from settings and TODO(OD-02); do not hardcode 24h semantics.
Task: COD order admin confirmation queue endpoints (confirm/reject with reason), confirmation commits allocation, rejection/expiry releases (P-10 transitions), cod_due tracking. No courier integration (P-13). Customer-visible status text stays generic (no promised SLA wording invented).
Acceptance: confirm/reject/expiry race tests; unauthorized role gets 403.
Verify: npm test in apps/api.
```

### Prompt P-13 — Shipments & courier adapter ⛔ GATE: OD-05 courier selected (manual-tracking fallback allowed before)

```text
Read: apps/api/AGENTS.md, docs/07-business-logic/10-shipping-rules.md, DATA-DICTIONARY.md §17, DATABASE-REVIEW-REPORT.md DB-12.
Task: shipments collection + dispatch flow (tracking capture mandatory), COD amount snapshot check, delivery status transitions fed by (a) manual admin entry and/or (b) courier adapter behind interface if provider selected. cod_collected ONLY on remittance-matched event (DB-12 recommendation pending owner confirm in OD-05 — if owner chose otherwise, follow DECISIONS). Failed-delivery -> re-attempt/RTO states.
Acceptance: dispatch without tracking rejected; COD amount mismatch rejected; RTO restock only via inspection path (P-14).
Verify: npm test in apps/api.
```

### Prompt P-14 — Returns, refunds, exchanges

```text
Read: apps/api/AGENTS.md, docs/07-business-logic/11-returns-refunds-exchanges.md, DATA-DICTIONARY.md §23 (returns), DATABASE-REVIEW-REPORT.md DB-16.
Gate: OD-12 policy values — implement workflow with policy values from settings; if policy unapproved, endpoints exist but public policy pages stay unpublished (TODO OD-12). Do NOT invent window/payer/rail values.
Task: returns lifecycle per lineId (DB-05), inspection outcomes driving movements (return_in/quarantine/write_off), refund creation via payments ledger (DB-11 guards, maker-checker with OD-14 limit from settings), exchange = new reservation+shipment linkage. No customer-facing policy text invented.
Acceptance: partial-line return refund math tests (poisha exact, no total overwrite), over-refund rejection, restock-on-resalable only.
Verify: npm test in apps/api.
```

### Prompt P-15 — Reviews, notifications, banners, settings, audit, analytics

```text
Read: apps/api/AGENTS.md, DATA-DICTIONARY.md §18-§22, DATABASE-REVIEW-REPORT.md DB-04/DB-26/DB-29/DB-30, SECURITY-POLICY.md.
Gate: OD-13 reviews activation — if deferred, implement module dormant (no public routes); OD-14 matrix for settings/audit access if unapproved, use deny-by-default super-admin only and TODO.
Task: modules for reviews (pending moderation, verifiedPurchase), notifications dispatch log + retry worker (providers behind adapters; SMS/push/email NOT selected — test double only), banners CRUD, settings allowlist service (DB-25), audit writer with allowlist/blocklist redaction (DB-04 — mandatory before any audited mutation ships), analytics read-models (sales/stock/reconciliation lists, CSV export).
Acceptance: audit redaction fixture test (secrets/PII never persisted), consent-gate test for marketing notifications, settings unknown-key rejection test.
Verify: npm test in apps/api.
```

### Prompt P-16 — Media module (ImgBB adapter) ⛔ GATE: OD-19 verification passed

```text
Gate: STOP provider wiring until ImgBB verification checklist (API key server-side, public/expiry/deletion behaviour, limits, cost) is recorded and owner approves selection (OD-19). Until then implement MediaPort interface + test double only.
Read: apps/api/AGENTS.md, docs/03-architecture/TECHNOLOGY-STACK.md §4, SECURITY-POLICY.md §8.
Task: server-mediated image upload (validate mime/size, backend holds API key from env/secret manager, clients never see key), store only URLs + metadata on products/variants/banners, deletion propagation hook. No direct browser->ImgBB uploads.
Acceptance: key absent from client responses/logs (test asserts), invalid file rejected, happy-path upload test doubles the provider.
Verify: npm test in apps/api.
```

### Prompt P-17 — OpenAPI contract freeze & client types ⛔ GATE: backend modules P-03..P-16 stable + OD-04/05 capability facts

```text
Read: docs/05-api/API-SPECIFICATION.md, apps/api/AGENTS.md, packages/api-contracts/README.md.
Task: Generate/maintain OpenAPI 3 spec as source of truth from implemented routes+DTOs (REST /api/v1 PROPOSED PD-02 — confirm still intended; if owner flipped API style, STOP and report). Regenerate packages/api-contracts types from spec; contract tests in apps/api (spec paths vs routes), breaking-change check in CI. Mark spec version; changelog entry.
Do NOT: freeze schemas not yet approved (OD-21) — spec covers implemented surface only, explicitly listed.
Acceptance: contract tests pass; web/flutter can later codegen clients from spec without hand-written duplicate types.
Verify: npm test in apps/api + packages/api-contracts.
```

## Phase 4 — Website & admin

### Prompt P-18 — Web foundation: UI system, API client, state rules

```text
Read: apps/web/AGENTS.md (incl. injected Next.js rules — check node_modules/next/dist/docs for v16 APIs), docs/03-architecture/WEB-ARCHITECTURE.md §9, TECHNOLOGY-STACK.md §2, docs/06-design-system/MOBILE-FIRST-DESIGN.md.
Gate: UI strategy = shadcn-style owned components (PROPOSED in WEB-ARCH §9) — if owner has not approved, STOP before installing anything and report.
Task: Install only approved deps (Radix primitives as needed, @tanstack/react-query, zustand, react-hook-form, zod) — one component system only, NO DaisyUI/HeroUI. Design tokens + base components (button/input/select/dialog/skeleton/toast), typed API client (fetch base from NEXT_PUBLIC_API_BASE_URL, error envelope handling, requestId surfacing), TanStack Query provider (client data only), Zustand reserved for ephemeral UI state. No business pages yet beyond a style-showcase route if needed for verification (remove before merge if unwanted — ask via report).
Acceptance: lint+typecheck+build pass; bundle sanity (no duplicate icon/component libs); mobile-first tokens at 320px.
Verify: npm run lint && npm run typecheck && npm run build (apps/web).
```

### Prompt P-19 — Web auth, account, addresses

```text
Read: apps/web/AGENTS.md, docs/03-architecture/WEB-ARCHITECTURE.md, docs/02-requirements/12-website-requirements.md, DECISIONS (OD-07/OD-08 status).
Gate: STOP if OD-07 session mechanism or OD-08 guest policy unapproved — implement only the approved subset; report the rest as TODO.
Task: login/OTP/password UI per approved mechanism (RHF+Zod forms mirroring backend schemas), account pages (profile, address book with BD area cascade from API reference data), protected route guards (UX only — API re-checks). Session storage per SECURITY-POLICY §8 (httpOnly cookie if chosen; never tokens in localStorage for admin).
Acceptance: login/logout/expiry flows tested vs staging API; cross-customer address/order access denied by API (test).
Verify: npm run lint && npm run typecheck && npm run build + manual flows vs API.
```

### Prompt P-20 — Web catalogue: home, categories, PLP, search

```text
Read: apps/web/AGENTS.md, docs/06-design-system/MOBILE-FIRST-DESIGN.md §9 checklist, docs/02-requirements/12-website-requirements.md, API spec (P-17 output).
Task: SSR/ISR home (hero/banners placement, categories, bestsellers/new), category PLP (filters size/colour/price/availability, sort, bottom-sheet filters on mobile), search results. RSC-first; images responsive+_lazy; skeleton/empty/error states. Prices from API in BDT formatted per locale seam (digits format OD-18 — read from config, do not hardcode final digit style if unapproved: TODO).
Acceptance: 320px layout verified, LCP budget spot-check, filters URL-driven and shareable.
Verify: build + Lighthouse spot check recorded in CURRENT-STATUS update.
```

### Prompt P-21 — Web product detail (PDP)

```text
Read: apps/web/AGENTS.md, MOBILE-FIRST-DESIGN §9, DATA-DICTIONARY §8/§9 (display labels), DATABASE-REVIEW DB-06.
Task: PDP with gallery/zoom, variant selector (size/colour normalized keys, live availability from API), size chart (BN+EN), delivery-charge preview by zone (backend quote), sticky mobile buy bar, related products, share/OG metadata. Out-of-stock variants disabled with clear state; inactive variants never purchasable.
Acceptance: variant switch updates price/stock correctly from API; no client-computed totals anywhere (grep audit).
Verify: build + manual matrix (in-stock/out-of-stock/size-required cases).
```

### Prompt P-22 — Web cart & wishlist

```text
Read: apps/web/AGENTS.md, SRS FR-CART-01, API spec.
Task: server cart integration (add/update/remove, guest handling per OD-08 gate), wishlist (account-gated per approved policy), cart price/stock revalidation display (prices always re-fetched; cart stores intent only). Zustand NOT authoritative for cart contents.
Acceptance: cart survives reload for logged-in user; stale-price/stock lines flagged at checkout entry.
Verify: build + flows vs API.
```

### Prompt P-23 — Web checkout & payment UX

```text
Read: apps/web/AGENTS.md, docs/07-business-logic/PAYMENT-FLOW.md, ORDER-LIFECYCLE.md (paid_but_unallocated customer view), OD-04 gateway status.
Gate: STOP live gateway wiring until OD-04 selected; sandbox/test mode only before that.
Task: checkout (address book/BD cascade, delivery quote, coupon entry, payment choice COD/prepaid per backend settings), placement with idempotency key, reservation-pending UX (server TTL display if API provides it; no invented countdown policy), gateway redirect return -> poll backend order state (never trust redirect params), paid_but_unallocated customer-safe message + support contact (no auto-refund promise invented — B5 open).
Acceptance: duplicate-submit test (one order), failure/expire messaging accurate vs backend state, totals breakup matches API exactly.
Verify: build + sandbox/manual end-to-end vs staging API.
```

### Prompt P-24 — Web orders, tracking, returns

```text
Read: apps/web/AGENTS.md, ORDER-LIFECYCLE.md, 11-returns-refunds-exchanges.md (policy OPEN — no invented windows in UI copy; render policy text from API/settings with TODO(OD-12) placeholders flagged in report, not published copy).
Task: order history/detail (snapshot-faithful display), tracking (status + courier tracking link when shipment exists), guest tracking per OD-08 credential, return/exchange request form (line-level, photo upload only if OQ-30 approved), reorder.
Acceptance: another customer's order inaccessible (API-enforced test), snapshot prices unchanged after catalogue edit (integration check).
Verify: build + flows vs API.
```

### Prompt P-25 — Admin shell, RBAC, overview

```text
Read: apps/web/AGENTS.md, docs/01-business-requirements/06-admin-workflow.md, DECISIONS OD-14 status.
Gate: STOP login/RBAC wiring until OD-14 matrix approved (or super-admin-only interim explicitly recorded).
Task: /admin subtree (noindex, auth guard), permission-gated navigation (hide != authorize), overview counts (today orders/sales BDT, pending confirm/review, low stock, returns pending), staff management UI if matrix approved.
Acceptance: packer-role test cannot reach price/refund/settings endpoints (API 403 evidence), admin not in sitemap.
Verify: build + RBAC matrix manual/API tests.
```

### Prompt P-26 — Admin catalogue & media

```text
Read: apps/web/AGENTS.md, BACKEND-ARCHITECTURE §9 modules 6-9/16(media), OD-10/OD-19 status.
Task: category/brand/product/variant CRUD forms (RHF+Zod mirroring API), BN/EN fields with fallback hints, image upload via backend media endpoint only (P-16), publish gates surfaced from API errors. No direct ImgBB calls from browser.
Acceptance: create draft->publish flow tested; SKU duplicate/case-variant rejected by API and shown inline.
Verify: build + flows vs staging API.
```

### Prompt P-27 — Admin operations: inventory, orders, shipments

```text
Read: apps/web/AGENTS.md, INVENTORY-RULES.md, ORDER-LIFECYCLE.md, 06-admin-workflow.md.
Task: inventory list/adjustments (reason required UI), stock-in, order queue (confirm COD, review prepaid holds, pack, dispatch with tracking capture, cancel with reason), shipment status updates. Confirm/cancel actions show allocation consequences (commit/release) from API responses.
Acceptance: expired-allocation order cannot be confirmed from UI and API rejects (AD-13 test), adjustment without reason rejected.
Verify: build + ops flows vs API.
```

### Prompt P-28 — Admin finance & governance

```text
Read: apps/web/AGENTS.md, PAYMENT-FLOW.md §5, SECURITY-POLICY.md.
Task: payments list + reconciliation views (gateway settlements, COD remittance matching, unmatched queue), refunds maker-checker UI (requester != authorizer enforced server-side), returns queue + inspection, reviews moderation (only if OD-13 activated), banners, coupons (OD-11 approved rules only), settings (typed forms over allowlisted keys — TTLs/charges/toggles from settings API, no hardcoded business numbers), audit log viewer, CSV reports.
Acceptance: over-refund and self-approval attempts rejected by API; settings values round-trip without code defaults invented.
Verify: build + finance flows vs staging.
```

## Phase 6 — Flutter app

### Prompt P-29 — Flutter foundation (clean architecture + core)

```text
Read: apps/mobile/AGENTS.md, docs/03-architecture/MOBILE-ARCHITECTURE.md §7, TECHNOLOGY-STACK.md §3.
Task: feature-first structure lib/core (network Dio+interceptors incl. locale+error envelope, secure storage wrapper, GoRouter app shell, error/loading widgets, l10n scaffolding BN default seam) + first feature skeleton with Cubit. Install ONLY: flutter_bloc, dio, go_router, flutter_secure_storage, freezed+json_serializable (+build_runner tooling). Hive NOT added (deferred). firebase_messaging only if Firebase project exists (OD-07/OQ-39 gate) — otherwise interface + TODO.
Acceptance: flutter analyze clean, widget tests for shell/router/error states pass, tokens never in plaintext prefs (grep).
Verify: flutter analyze && flutter test (apps/mobile).
```

### Prompt P-30 — Flutter auth, account, addresses

```text
Read: apps/mobile/AGENTS.md, OD-07/OD-08 status in DECISIONS.md.
Gate: implement only approved auth/guest subset; STOP unapproved parts and report.
Task: login/OTP UI per approved mechanism, secure token storage + refresh handling, account/profile, address book (BD cascade), logout wipes tokens+user cache. Deep-link readiness (app links config skeleton).
Acceptance: session expiry/refresh tested vs staging; TalkBack labels on login/account flows.
Verify: flutter analyze && flutter test + device run on reference Android.
```

### Prompt P-31 — Flutter catalogue & PDP

```text
Read: apps/mobile/AGENTS.md, MOBILE-FIRST-DESIGN §9 (apply to app), API spec from P-17.
Task: home (banners/categories/bestsellers), category browse+filters (bottom sheet), search, PDP (gallery, variant selector with live availability, size chart BN/EN, sticky buy bar, share/deep link). Cached images, list virtualisation, offline-cached browse with clear stale indicators; checkout/payment require network.
Acceptance: 320dp-wide layout check, low-end device scroll test recorded, prices only from API.
Verify: flutter analyze && flutter test + device run.
```

### Prompt P-32 — Flutter cart, wishlist, checkout

```text
Read: apps/mobile/AGENTS.md, PAYMENT-FLOW.md, OD-04 gateway status.
Gate: sandbox/test gateway only until OD-04 live selection; guest policy per OD-08.
Task: cart (server-backed), wishlist, checkout (address, quote, coupon, COD/prepaid), idempotency key per placement, gateway app-switch return -> poll backend state (never trust return intent), paid_but_unallocated safe messaging.
Acceptance: duplicate-tap single order test, app-switch interruption recovery test on device.
Verify: flutter analyze && flutter test + device/manual sandbox flow.
```

### Prompt P-33 — Flutter orders, tracking, returns, push/deep-links

```text
Read: apps/mobile/AGENTS.md, ORDER-LIFECYCLE.md, OD-12/OD-27 status.
Task: order history/detail/tracking, return request (line-level; photos only if approved), reorder, FCM push (consent-gated, tap routing to order/product), deep links product/order/campaign with web fallback.
Acceptance: push received on device (if Firebase provisioned) or adapter test-double evidence; tap opens correct order; no marketing push without consent flag.
Verify: flutter analyze && flutter test + device checks recorded.
```

## Phase 7 — Hardening & launch

### Prompt P-34 — Cross-client E2E & security test pass

```text
Read: docs/09-testing/TESTING-STRATEGY.md §3/§8, docs/08-security/SECURITY-POLICY.md, DATABASE-REVIEW-REPORT.md §17 scenarios S1-S8.
Task: execute (not just write) the mandatory scenarios across API+web+app against staging: final-item concurrent purchase, duplicate checkout, duplicate/out-of-order callbacks, expiry-vs-callback race, cancel-after-reserve (reserved+committed), refund-overpay attempt, unauthorized admin access, cross-customer order access, audit-log secret leakage scan (DB-04 fixtures).
Acceptance: evidence table (scenario -> result -> build/commit) in CURRENT-STATUS update; any failure = BLOCKING, stop and fix via new prompt, do not declare ready.
Verify: test commands + device/browser matrix notes.
```

### Prompt P-35 — Performance, accessibility, device pass

```text
Read: docs/06-design-system/MOBILE-FIRST-DESIGN.md §3 budgets, TESTING-STRATEGY §4.
Task: measure web Core Web Vitals on mid-range Android/throttled profile vs budgets (LCP/INP/CLS), fix only performance/accessibility defects (no features); Flutter cold-start + scroll on low-end reference device; TalkBack/VoiceOver pass on PDP->checkout; BN font/layout stress if OD-18 approved else record as pending.
Acceptance: budget table with before/after numbers filed in CURRENT-STATUS; regressions >10% flagged BLOCKING.
Verify: Lighthouse/web-vitals output + device notes attached to session report.
```

### Prompt P-36 — Staging deployment (Atlas + media + CI deploy)

```text
Gate: OD-16 tier/region/budget approved AND OD-19 media provider approved — otherwise STOP after dry-run plan.
Read: docs/10-deployment/DEPLOYMENT-GUIDE.md, infrastructure/README.md, .github/workflows/ci.yml.
Task: provision staging (managed replica-set MongoDB separate from prod, env vars via secrets manager refs only), deploy api+web to staging, configure ImgBB (or approved media) server-side keys in staging vault, point mobile staging build via --dart-define, enable deploy-on-tag CI jobs (staging only). Secrets never in repo/logs.
Acceptance: staging health + smoke order (sandbox payment or COD test order) on web and app; backup of staging DB taken and RESTORE rehearsed.
Verify: staging URLs (no secrets in report) + restore drill evidence.
```

### Prompt P-37 — Monitoring, backups, runbooks

```text
Read: docs/10-deployment/DEPLOYMENT-GUIDE.md §6-§8, SECURITY-POLICY §6.
Task: structured log/error alerting wired (provider choice recorded — do not invent vendor approval; use owner-approved tooling or in-repo docs if undecided: STOP and report choices), uptime+webhook-failure+expiry-job alerts, backup schedule + restore runbook, incident runbook (credential revoke, webhook replay safety, prepaid kill-switch toggle, courier/gateway outage comms). Tabletop-test one incident (lost webhook replay).
Acceptance: runbooks merged under infrastructure/ or docs/10-deployment/; alert test evidence; restore drill #2 passes.
Verify: drill timestamps + alert test results in CURRENT-STATUS.
```

### Prompt P-38 — Production launch readiness ⛔ GATE: OD-12/OD-17 legal+policy approved

```text
Gate: STOP if return/refund policy pages (OD-12), privacy/terms/VAT-invoice handling (OD-17) are unapproved — launch is blocked, report only.
Read: docs/11-project-management/ROADMAP.md, DEPLOYMENT-GUIDE §9 checklist, CURRENT-STATUS.md (all sections).
Task: execute pre-launch checklist end-to-end: prod provisioning (separate from staging), merchant live + webhook verification, courier contract live test parcel, SMS/push spend caps, store listings, support staffing rota, Eid/campaign load smoke at agreed multiple (OQ-53), rollback rehearsal. File evidence checklist signed by owner.
Acceptance: every DEPLOYMENT-GUIDE §9 item checked with evidence link; remaining unchecked item = NO-GO.
Verify: go/no-go table in CURRENT-STATUS; owner sign-off line present.
```

---

## Execution order summary

```text
P-00 gate check -> P-01 git -> P-02 tooling verify
  -> [OD Group A approvals] -> P-03 api foundation -> P-04 db harness
  -> P-05 identity -> P-06 catalogue -> P-07 inventory
  -> P-08 cart/coupon -> P-09 orders+reserve -> P-10 allocation lifecycle
  -> P-11 payments (gateway gate) -> P-12 COD ops -> P-13 shipments (courier gate)
  -> P-14 returns -> P-15 platform modules -> P-16 media (ImgBB gate) -> P-17 OpenAPI freeze
  -> P-18 web foundation -> P-19 auth -> P-20 catalogue -> P-21 PDP -> P-22 cart
  -> P-23 checkout -> P-24 orders/returns
  -> P-25 admin shell (OD-14 gate) -> P-26 catalogue admin -> P-27 ops admin -> P-28 finance/admin
  -> P-29 flutter foundation -> P-30 auth -> P-31 catalogue -> P-32 checkout -> P-33 orders/push
  -> P-34 E2E+security -> P-35 perf/a11y -> P-36 staging -> P-37 monitoring/runbooks
  -> P-38 launch (legal gate)
```

*This roadmap changes no decision status. Previously approved A1/A2/B1/B4/B6 are preserved verbatim; B2/B3/B5 remain OPEN owner inputs/preferences; providers remain unselected until their OD gates. Stop after owner review of this roadmap.*
