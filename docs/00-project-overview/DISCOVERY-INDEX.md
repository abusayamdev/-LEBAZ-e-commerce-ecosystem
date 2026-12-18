# LEBAZ — Discovery Documentation

| Field | Value |
|---|---|
| Project | LEBAZ fashion e-commerce ecosystem (Bangladesh, BDT) |
| Document set | Discovery / Business Analysis — **v0.1 DRAFT** |
| Date | 2026-12-18 |
| Status | **No application code written. No business rule is final until owner approval (§18).** |
| Business model (confirmed) | Single vendor |
| Applications (confirmed) | (1) Backend API — Node.js / Express / TypeScript · (2) Customer Website + Admin Dashboard — Next.js / TypeScript (mobile-first website) · (3) Mobile app — Flutter / Dart |
| Database (confirmed) | MongoDB with Mongoose |

## How to read this set — legend used in every file

| Tag | Meaning |
|---|---|
| **CONFIRMED** | Stated in the owner brief. Safe to build on. |
| **PROPOSED DEFAULT** | Architect's recommendation for Bangladesh fashion e-commerce. **Not decided.** Requires owner approval (see `18-open-questions-decisions.md`). |
| **OPEN QUESTION `OQ-xx`** | Unclear / missing business decision. Never invented as a rule. |
| **OUT OF SCOPE (v1)** | Explicitly deferred; noted only for future scalability. |

> Rule applied throughout: *where the brief is silent on a money-, stock-, delivery-, or customer-affecting rule, this set records a question and a proposed default — it does not present the default as LEBAZ policy.*

## Index (mapped to the 18 requested analysis areas)

| # | Requested area | Document |
|---|---|---|
| 1–2 | Business Vision · Business Goals | [`01-business-vision-and-goals.md`](01-business-vision-and-goals.md) |
| 3 | Target Customers | [`02-target-customers-and-market.md`](../01-business-requirements/02-target-customers-and-market.md) |
| 4 | Product Categories | [`03-product-categories.md`](../01-business-requirements/03-product-categories.md) |
| 5 | Business Operations | [`04-business-operations.md`](../01-business-requirements/04-business-operations.md) |
| 6 | Customer Journey | [`05-customer-journey.md`](../01-business-requirements/05-customer-journey.md) |
| 7 | Admin Workflow | [`06-admin-workflow.md`](../01-business-requirements/06-admin-workflow.md) |
| 8 | Order Lifecycle | [`07-order-lifecycle.md`](../07-business-logic/07-order-lifecycle.md) |
| 9 | Payment Workflow | [`08-payment-workflow.md`](../07-business-logic/08-payment-workflow.md) |
| 10 | Inventory Rules | [`09-inventory-rules.md`](../07-business-logic/09-inventory-rules.md) |
| 11 | Shipping Rules | [`10-shipping-rules.md`](../07-business-logic/10-shipping-rules.md) |
| 12 | Return & Refund Requirements | [`11-returns-refunds-exchanges.md`](../07-business-logic/11-returns-refunds-exchanges.md) |
| 13 | Website Requirements | [`12-website-requirements.md`](../02-requirements/12-website-requirements.md) |
| 14 | Flutter App Requirements | [`13-flutter-app-requirements.md`](../02-requirements/13-flutter-app-requirements.md) |
| 15 | Backend Requirements | [`14-backend-requirements.md`](../02-requirements/14-backend-requirements.md) |
| 16 | Security Requirements | [`15-security-requirements.md`](../08-security/15-security-requirements.md) |
| 17 | Non-functional Requirements | [`16-non-functional-requirements.md`](../02-requirements/16-non-functional-requirements.md) |
| 18 | Future Scalability | [`17-future-scalability-and-roadmap.md`](../11-project-management/17-future-scalability-and-roadmap.md) |
| — | Open Questions & Decision Log | [`18-open-questions-decisions.md`](../11-project-management/18-open-questions-decisions.md) |
| — | Glossary, Assumptions, Traceability | [`19-glossary-assumptions-traceability.md`](19-glossary-assumptions-traceability.md) |

## Verified starting state (inspected 2026-12-18, before writing these docs)

| Path | Actual state |
|---|---|
| `D:\LEBAZ\lebaz-server\` | Empty directory |
| `D:\LEBAZ\lebaz-user\` | Empty directory |
| `D:\LEBAZ\lebazapp\` | Stock `flutter create` template only (`lib/main.dart` default counter app, default `pubspec.yaml`, no LEBAZ code, no dependencies beyond `cupertino_icons`) |
| `D:\LEBAZ\docs\` | Did not exist — created by this discovery task |

## Approval gate

Implementation must **not** start until the owner marks each `OQ-xx` in `18-open-questions-decisions.md` as *Approved default / Changed / Deferred*. Blocking questions (`B` priority) gate architecture and data modelling; non-blocking (`N`) questions may be resolved during build.
