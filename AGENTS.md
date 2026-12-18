# LEBAZ — Root Agent Instructions

> Applies to the whole workspace `D:\LEBAZ\`. Component folders have their own `AGENTS.md` — read the nearest one before working in that component.

## 1. Workspace map

| Path | What it is | Stack (APPROVED) |
|---|---|---|
| `apps/api/` | Backend API (scaffold only — no business features yet) | Node.js + Express.js + TypeScript; MongoDB via Mongoose (not yet connected) |
| `apps/web/` | Customer website **and** admin dashboard (stock Next.js scaffold, moved intact) | Next.js + TypeScript (website mobile-first) |
| `apps/mobile/` | Customer mobile app (stock Flutter template, moved intact) | Flutter + Dart (verify before assuming anything) |
| `packages/api-contracts/` | Shared API contract types — **draft, not frozen** | TypeScript |
| `packages/shared-config/` | Shared tsconfig/prettier config | JSON/JS |
| `infrastructure/` | Environment/deployment notes (nothing provisioned) | — |
| `.github/workflows/` | Per-app independent CI | GitHub Actions |
| `docs/` | Documentation (see structure below; start at `docs/README.md` central index) | — |

### Documentation structure (`docs/`)

| Folder | Contents |
|---|---|
| `00-project-overview/` | Vision, business plan, discovery baseline index, glossary/traceability |
| `01-business-requirements/` | Customers/market, catalogue, operations, customer journey, admin workflow (discovery) |
| `02-requirements/` | SRS + website/Flutter/backend/NFR requirements (discovery) |
| `03-architecture/` | System, backend, web, mobile architecture |
| `04-database/` | Database design + data dictionary |
| `05-api/` | API specification (outline; OpenAPI file does not exist yet) |
| `06-design-system/` | Mobile-first design standard (standalone design-system doc: **does not exist yet**) |
| `07-business-logic/` | Order lifecycle, payment flow, inventory, shipping, returns (technical + discovery baselines) |
| `08-security/` | Security policy + security requirements |
| `09-testing/` | Testing strategy |
| `10-deployment/` | Deployment guide |
| `11-project-management/` | Roadmap, decisions register, current status, decision approval report, OQ log |
| `README.md` (docs root) | **Central documentation index** — start here |

## 2. Documentation-first rule (critical)

1. **Read before editing.** Nearest component `AGENTS.md`, then the relevant docs in `docs/` (start: `docs/README.md`, then `docs/11-project-management/CURRENT-STATUS.md`, `docs/11-project-management/DECISIONS.md`, `docs/02-requirements/SRS.md`).
2. **Decision tags are law:**
   - `APPROVED` / `AD-xx` (`docs/11-project-management/DECISIONS.md` §1) — decided by owner brief. Safe to build on.
   - `PROPOSED` / `PD-xx` — recommendation, **not decided**. Never present or implement as settled policy without owner approval recorded in `docs/11-project-management/DECISIONS.md` §5.
   - `OPEN OQ-xx` — undecided. **Never invent the rule** (prices, charges, timers, windows, fees, eligibility, providers). Use config/data seams from the docs and flag the gap.
3. **Gate:** discovery/technical docs self-declare DRAFT with empty approval log (consistency item C-01 in `docs/11-project-management/CURRENT-STATUS.md`). Do not claim "approved" status for proposed items — in docs, code comments, PR text, or conversation.
4. When a decision is approved, update `docs/11-project-management/DECISIONS.md` §5 + every affected doc in the same change. Never silently edit a decision.

## 3. System invariants (all components)

- One backend rule engine: prices, discounts, delivery charge, stock availability, payment state are **server-computed**; clients display, never decide.
- Money = integer poisha internally, BDT display; order snapshots immutable; payments are ledger entries (see `docs/04-database/DATA-DICTIONARY.md`).
- Stock per variant; ordering can never oversell (atomic commitment) — see `docs/07-business-logic/INVENTORY-RULES.md`.
- Payment truth = verified gateway webhook; browser redirect is never proof. LEBAZ never stores card data.
- Business numbers (charges, zones, thresholds, timers) are config/DB data — never hard-code invented values.
- Audit-log sensitive mutations (price/stock/order-status/refund/permissions).
- Website is mobile-first; dashboard is desktop-oriented responsive (same Next.js app).

## 4. Cross-component contract

- API contract (OpenAPI, `/api/v1` PROPOSED per OQ-49) is the single integration truth for web + Flutter. Breaking change ⇒ version bump + app forced-update consideration.
- Providers (gateway OQ-18, courier OQ-23, SMS/push OQ-27, hosting OQ-50) are **unselected** — code against adapter interfaces; keep provider specifics isolated and sandbox-first.

## 5. Working conventions

- No application code was to be generated during documentation phases; once implementation is explicitly requested, follow the component `AGENTS.md` + `docs/09-testing/TESTING-STRATEGY.md` (money/stock/payment tests are mandatory gates).
- Keep changes consistent with decisions in `docs/`; if docs conflict, **stop and report** using the C-xx register in `docs/11-project-management/CURRENT-STATUS.md` (add a new C item rather than silently picking a side).
- Secrets never in repo (env/secret manager; `.env.example` keys only). No real-money/real-SMS calls except in production config.
- Language of user-facing copy: OPEN (OQ-05). Externalise strings; do not hard-code copy or invent translations as final content.

## 6. Where to look first (by task)

| Task | Read |
|---|---|
| Any business rule | `docs/02-requirements/SRS.md`, then the topic doc (`PAYMENT-FLOW`, `ORDER-LIFECYCLE`, `INVENTORY-RULES`) |
| API/schema | `docs/05-api/API-SPECIFICATION.md`, `docs/04-database/DATA-DICTIONARY.md`, `docs/04-database/DATABASE-DESIGN.md` |
| Architecture | `docs/03-architecture/SYSTEM-ARCHITECTURE.md` + component architecture doc |
| Status/consistency | `docs/11-project-management/CURRENT-STATUS.md`, `docs/11-project-management/DECISIONS.md` |
| Roadmap/scope questions | `docs/11-project-management/ROADMAP.md`, discovery `18` (OQ source of truth) |
