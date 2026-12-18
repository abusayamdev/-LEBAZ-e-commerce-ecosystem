# LEBAZ — Project Vision

| Field | Value |
|---|---|
| Document | PROJECT-VISION.md |
| Version | 0.1 (technical documentation set, derived from discovery v0.1) |
| Date | 2026-12-18 |
| Owner | TBD — see Open Questions |

## Decision tags used in this documentation set

| Tag | Meaning |
|---|---|
| **APPROVED** | Stated in the original owner brief. Only items with this tag are treated as decided. |
| **PROPOSED** | Architect recommendation recorded for review. **Not approved.** |
| **OPEN `OQ-xx`** | Undecided. Tracked in [`18-open-questions-decisions.md`](../11-project-management/18-open-questions-decisions.md) and [`DECISIONS.md`](../11-project-management/DECISIONS.md). |
| **DISCOVERY** | Carried forward from discovery docs `01`–`19` without change of status. |

> **Consistency warning (read first):** The request for this set describes the discovery documents as "approved", but those documents self-describe as **DRAFT v0.1**, state "No business rule is final until owner approval", and contain an empty decision log (`18` §G). Therefore this set does **not** upgrade any discovery proposal to APPROVED. See [`CURRENT-STATUS.md`](../11-project-management/CURRENT-STATUS.md) §Consistency Review, item C-01.

## 1. Vision

**APPROVED (brief facts):** LEBAZ is a fashion e-commerce business for **Bangladesh**, operating as a **single vendor**, pricing in **BDT**, through a mobile-first website, an admin dashboard, Flutter mobile apps, and a shared backend API.

**PROPOSED vision statement (OQ-01 — owner to approve/edit):**
> "LEBAZ makes buying everyday and occasion fashion simple, trustworthy, and affordable for Bangladeshi customers on their phones — clear pricing in Taka, cash-on-delivery and local mobile payments, honest product photos/sizing, and reliable home delivery across Bangladesh."

This wording is a proposal. Brand positioning (budget/mid/premium), target gender/age, and own-label vs sourced brands are **OPEN (OQ-03/OQ-04)** and may replace this statement.

## 2. Product ecosystem (APPROVED)

```mermaid
flowchart LR
    subgraph Clients["Confirmed applications"]
        W["Customer Website<br/>Next.js + TypeScript<br/>mobile-first"]
        A["Admin Dashboard<br/>Next.js + TypeScript<br/>(same repo/app as website)"]
        M["Mobile App<br/>Flutter + Dart"]
    end
    subgraph Backend["Shared backend (APPROVED stack)"]
        API["Backend API<br/>Node.js + Express + TypeScript"]
        DB[("MongoDB<br/>via Mongoose")]
        API --> DB
    end
    W --> API
    A --> API
    M --> API
    API --> PG{"Payment gateway<br/>OPEN OQ-18"}
    API --> CR{"Courier partner<br/>OPEN OQ-23"}
    API --> NT{"SMS / Push / Email<br/>OPEN OQ-27"}
```

## 3. Vision principles

| # | Principle | Status |
|---|---|---|
| V-01 | Mobile-first website — most customers browse/order on smartphones | **APPROVED** (brief strategy) |
| V-02 | One backend, three clients; business rules live server-side, never only in a client | PROPOSED (architecture, `14`) |
| V-03 | Single vendor in v1 — no marketplace/seller layer | **APPROVED** model; non-goal list PROPOSED (OQ-40) |
| V-04 | BDT everywhere (display, orders, payments, refunds, reports) | **APPROVED** (brief currency) |
| V-05 | Configurable business policy (charges, zones, toggles) — no hard-coded money/stock numbers | PROPOSED |
| V-06 | No invented business policy: undecided money/stock/delivery/return rules stay OPEN | Process rule for this documentation set |

## 4. Goals (PROPOSED targets — OQ-02)

See [`BUSINESS-PLAN.md`](BUSINESS-PLAN.md) §2. No numeric KPI was provided in the brief; all targets in this set are PROPOSED placeholders.

## 5. Out of scope for v1 (PROPOSED — confirm OQ-40)

Multi-vendor marketplace, seller onboarding/commission, physical POS, international shipping, B2B/wholesale portal, own delivery fleet. Adding any of these is a scope change requiring re-discovery, not a configuration change. See [`ROADMAP.md`](../11-project-management/ROADMAP.md).

## 6. Ecosystem & approved-decision anchors (2026-12-18 baseline)

Applications: `apps/api` (Node/Express/TypeScript + MongoDB/Mongoose stack APPROVED; modular monolith + REST `/api/v1` PROPOSED) · `apps/web` (Next.js App Router storefront + admin, mobile-first APPROVED strategy) · `apps/mobile` (Flutter). External services: managed replica-set MongoDB PROPOSED (P-6); **ImgBB** media owner-directed PROPOSED (verify before selection); gateway/courier **NOT SELECTED**. Full stack table: [`../03-architecture/TECHNOLOGY-STACK.md`](../03-architecture/TECHNOLOGY-STACK.md). Requirements synthesis: [`../01-business-requirements/PROJECT-REQUIREMENTS-BASELINE.md`](../01-business-requirements/PROJECT-REQUIREMENTS-BASELINE.md).

Explicit owner approvals recorded (authoritative: `DECISIONS.md` AD-09…AD-13): A1 approval process, A2 individual-only approval, B1 atomic checkout reservation (model only), B4 prepaid commit/release rules, B6 valid-allocation-before-confirmation incl. `paid_but_unallocated`. Everything else in this vision remains PROPOSED/OPEN exactly as tagged above.

## 7. Source traceability

Discovery: `01` (vision/goals), `02` (market), `17` (scalability). Open: OQ-01, OQ-02, OQ-03, OQ-04, OQ-40.
