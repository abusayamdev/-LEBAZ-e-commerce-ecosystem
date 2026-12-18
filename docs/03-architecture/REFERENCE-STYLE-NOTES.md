# LEBAZ — Reference Style Notes (Programming Hero "Railway Express Tickets")

| Field | Value |
|---|---|
| Document | REFERENCE-STYLE-NOTES.md |
| Version | 0.1 (2026-12-18) |
| Sources inspected | `ProgrammingHero1/railway-express-tickets-part7-pagination` (latest) and `…-part6-ai-customer-support` — cloned to temp and structure-read (not vendored into this repo) |
| Rule | **Patterns adapted, code not copied.** Reference uses some different libraries (Better Auth, raw MongoDB driver, Express 5 ESM, SSLCommerz, Google GenAI, Base UI shadcn variant) — LEBAZ keeps its documented stack (Mongoose, Zod, Radix-slot shadcn, approved decisions). Nothing here is adopted as a dependency without the normal approval gates |

## 1. Backend organization pattern (adopt as style reference)

Per domain module, one folder with separated files — matches LEBAZ's planned layering (BACKEND-ARCHITECTURE §9) with one addition:

```
modules/<domain>/
  <domain>.routes.ts       route registration only
  <domain>.controller.ts   HTTP in/out, calls service
  <domain>.service.ts      business rules, pagination math, transactions
  <domain>.repository.ts   all Mongoose queries (findPage, counts, updates)
  <domain>.model.ts        schema definition
  <domain>.presenter.ts    entity -> API DTO mapping (hides internal fields)
```

Supporting layout observed and **recommended as LEBAZ style reference**: `config/` (db, env), `lib/` (http-error envelope, roles helpers), `middleware/` (e.g. require-role/permission guard), `routes/index.ts` (single module registry), `infrastructure/` (db/email/payment adapters behind interfaces), `platform/` (config/loggingcross-cutting), `app.ts` vs `server.ts` split (app factory vs listen).

**LEBAZ adaptation:** keep Routes→Controllers→Services→**Presenters**→Repositories→Mongoose Models; presenter layer is the one addition worth adopting (snapshot/DTO shaping, locale fallback display). Zod schemas live at the route boundary per module (no zod in reference repo — LEBAZ difference, already planned).

## 2. Pagination pattern (from part7 — adopt for LEBAZ lists)

As implemented in the reference booking service: request query carries `page` + `pageSize` (and filters/sort) → service computes `skip = (page - 1) * pageSize` → repository runs **data query and count in parallel** (`Promise.all([findPage(filter, skip, pageSize), countDocuments(filter)])`) → response `{ items, totalItems }` (+ page/pageSize in LEBAZ envelope proposal). Web side builds URL query strings so list state is shareable/back-button-safe.

**LEBAZ application:** standardize this shape for catalogue PLP, admin order/payment/movement lists, and search results in the API spec at freeze (response envelope PROPOSED — not frozen yet). Sorting always whitelisted server-side; pageSize capped by settings (engineering guardrail, not business value).

## 3. AI customer-support pattern (from part6 — future reference only)

Reference structure: `modules/chat/` with `chat.routes/controller/service`, a provider wrapper (`gemini.ts`, Google GenAI), plus deterministic `faq.ts` + `data-intent.ts` (rule-based answers first, AI second); web: dashboard chat page + chat panel + markdown renderer (react-markdown + GFM).

**LEBAZ status:** no support-chatbot scope decision exists (support channels OPEN OQ-46). Recorded as a *future pattern only*: if approved later, LEBAZ should mirror the separation — FAQ/intent layer (deterministic, testable) in front of an AI provider adapter, answers grounded in order/catalogue services, never inventing policy (prices/refunds) the backend hasn't decided. **Not in current roadmap prompts.**

## 4. Documentation organization pattern (reference repo `docs/`)

The reference keeps docs by concern: `api/` (design + openapi.yaml), `architecture/` (system + numbered ADRs 0001–0010), `database/` (collection schemas, DB design, index strategy, transaction strategy), `design/` (prompts, screen specs, user flows), `domain/` (business rules, domain model), `planning/` (dependency map, epics, milestones, timeline, task breakdown), `product/`, `requirements/` (SRS, use cases, acceptance criteria, traceability).

LEBAZ's existing 12-category docs layout already covers these concerns (see `docs/README.md`). Worthwhile adoptions at freeze time (no restructuring now): (a) a real `openapi.yaml` beside API-SPECIFICATION.md (already planned, P-17); (b) index/transaction strategy as explicit DB doc sections (already largely in DATABASE-REVIEW/INVENTORY docs — no duplicate files); (c) acceptance-criteria traceability per feature (adopted in TESTING-STRATEGY §8). LEBAZ keeps its AD/PD decision register instead of renumbering to ADR-0001 style.

## 5. What NOT to copy

| Reference choice | LEBAZ position |
|---|---|
| Better Auth + mongo adapter | Auth mechanism OPEN (OD-07) — do not adopt by imitation |
| Raw `mongodb` driver (no Mongoose in reference api deps) | LEBAZ stack is Mongoose (APPROVED) |
| Express 5 ESM + `tsx watch` dev | LEBAZ scaffold is Express 4 + tsc build; ESM migration is a separate future decision, not by imitation |
| SSLCommerz / Google GenAI providers | Gateway not selected (OD-04); AI support not decided (OD-13-adjacent/OQ-46) |
| Base UI (`@base-ui/react`) shadcn variant | LEBAZ AD-14 uses Radix-slot owned components already installed |
| `test` script placeholder (`exit 1`) | LEBAZ keeps real node:test smokes; reference tests are not a model here |
