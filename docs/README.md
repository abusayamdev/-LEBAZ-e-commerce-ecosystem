# LEBAZ — Central Documentation Index

| Field | Value |
|---|---|
| Document | `docs/README.md` (central index, created during reorganization 2026-12-18) |
| Organization | 12 categories below. **No document was deleted, rewritten, or shortened during reorganization — files were moved and only relative Markdown links were updated.** Decision statuses (APPROVED / PROPOSED / OPEN) and all Mermaid diagrams are preserved verbatim. |
| Status reminder | Discovery set is v0.1 **DRAFT baseline**; technical set is v0.1. Only brief-confirmed items are APPROVED — see [`11-project-management/DECISIONS.md`](11-project-management/DECISIONS.md). |

## How the two generations relate (authoritative-copy rule)

| Generation | Role |
|---|---|
| Discovery (`01`–`19`) | Frozen v0.1 baseline, preserved for traceability. Do not edit as living docs. |
| Technical set (UPPERCASE names) | Living authoritative copy for architecture/schema/flows. Where a topic exists in both (e.g. order lifecycle), the technical doc wins for current proposals; the discovery doc remains the historical source. |
| `DECISION-APPROVAL-REPORT.md` | Owner approval pack for the 6 blocking consistency issues. No decision in it is approved. |

## 00 — Project Overview

| Document | Purpose |
|---|---|
| [`PROJECT-VISION.md`](00-project-overview/PROJECT-VISION.md) | Vision, principles, ecosystem diagram |
| [`BUSINESS-PLAN.md`](00-project-overview/BUSINESS-PLAN.md) | Business summary, goals G-01…G-07, cost structure (amounts OPEN) |
| [`01-business-vision-and-goals.md`](00-project-overview/01-business-vision-and-goals.md) | Discovery: vision & goals |
| [`19-glossary-assumptions-traceability.md`](00-project-overview/19-glossary-assumptions-traceability.md) | Discovery: glossary, assumption register, traceability |
| [`DISCOVERY-INDEX.md`](00-project-overview/DISCOVERY-INDEX.md) | Original discovery `README.md` (preserved verbatim except link paths) |

## 01 — Business Requirements

| Document | Purpose |
|---|---|
| [`PROJECT-REQUIREMENTS-BASELINE.md`](01-business-requirements/PROJECT-REQUIREMENTS-BASELINE.md) | Complete requirements baseline (synthesis; APPROVED/PROPOSED/OPEN preserved) |
| [`02-target-customers-and-market.md`](01-business-requirements/02-target-customers-and-market.md) | Target customers, BD market context |
| [`03-product-categories.md`](01-business-requirements/03-product-categories.md) | Catalogue/category model (taxonomy OPEN OQ-06/07) |
| [`04-business-operations.md`](01-business-requirements/04-business-operations.md) | Operating model, actors |
| [`05-customer-journey.md`](01-business-requirements/05-customer-journey.md) | Customer journey, mobile-first |
| [`06-admin-workflow.md`](01-business-requirements/06-admin-workflow.md) | Admin workflow & dashboard modules |

## 02 — Requirements

| Document | Purpose |
|---|---|
| [`SRS.md`](02-requirements/SRS.md) | Software Requirements Specification (FR-CAT/AUTH/ORD/PAY/INV/RET) |
| [`12-website-requirements.md`](02-requirements/12-website-requirements.md) | Discovery: website requirements |
| [`13-flutter-app-requirements.md`](02-requirements/13-flutter-app-requirements.md) | Discovery: Flutter requirements |
| [`14-backend-requirements.md`](02-requirements/14-backend-requirements.md) | Discovery: backend requirements |
| [`16-non-functional-requirements.md`](02-requirements/16-non-functional-requirements.md) | Discovery: NFRs (targets PROPOSED) |

## 03 — Architecture

| Document | Purpose |
|---|---|
| [`SYSTEM-ARCHITECTURE.md`](03-architecture/SYSTEM-ARCHITECTURE.md) | System overview, principles, scalability path |
| [`BACKEND-ARCHITECTURE.md`](03-architecture/BACKEND-ARCHITECTURE.md) | Backend (`lebaz-server`) modular monolith design (PROPOSED) |
| [`WEB-ARCHITECTURE.md`](03-architecture/WEB-ARCHITECTURE.md) | Web (`lebaz-user`) storefront + dashboard design |
| [`MOBILE-ARCHITECTURE.md`](03-architecture/MOBILE-ARCHITECTURE.md) | Flutter (`lebazapp`) layering & release rules |
| [`TECHNOLOGY-STACK.md`](03-architecture/TECHNOLOGY-STACK.md) | Stack & rationale per app (actual vs target; ImgBB/UI-library strategy) |
| [`REFERENCE-STYLE-NOTES.md`](03-architecture/REFERENCE-STYLE-NOTES.md) | Organization/style patterns adapted from Programming Hero railway project (pagination, module layout, AI-support structure) — reference only |

## 04 — Database

| Document | Purpose |
|---|---|
| [`DATABASE-DESIGN.md`](04-database/DATABASE-DESIGN.md) | MongoDB collections, integrity, schema forks (PROPOSED) |
| [`DATA-DICTIONARY.md`](04-database/DATA-DICTIONARY.md) | Field-level dictionary for 21 collections & enums (PROPOSED, v0.2) |
| [`ERD.md`](04-database/ERD.md) | ER diagram, embedded-vs-referenced decisions, integrity strategy (PROPOSED) |
| [`DATABASE-REVIEW-REPORT.md`](04-database/DATABASE-REVIEW-REPORT.md) | Technical audit of v0.2 design: findings DB-01…DB-30 (5 CRITICAL); Final Audit Status — **NEEDS REVISION** (not frozen) |
| [`DATABASE-AUDIT-TRACKING.md`](04-database/DATABASE-AUDIT-TRACKING.md) | DB-01…DB-30 disposition tracker (all UNRESOLVED in schema docs until freeze revision) |

## 05 — API

| Document | Purpose |
|---|---|
| [`API-SPECIFICATION.md`](05-api/API-SPECIFICATION.md) | API contract **outline** (REST PROPOSED, OQ-49); frozen OpenAPI is a build-phase deliverable — **no OpenAPI file exists yet** |

## 06 — Design System

| Document | Purpose |
|---|---|
| [`MOBILE-FIRST-DESIGN.md`](06-design-system/MOBILE-FIRST-DESIGN.md) | Mobile-first standard & performance budgets |

> **Gap (not invented):** no standalone design-system document (tokens, components, typography, brand assets) exists yet. Only the mobile-first standard above. Create it in the design phase — see 11-project-management/CURRENT-STATUS.md reorganization note.

## 07 — Business Logic

| Document | Purpose |
|---|---|
| [`ORDER-LIFECYCLE.md`](07-business-logic/ORDER-LIFECYCLE.md) | Technical: order/payment status model (authoritative) |
| [`07-order-lifecycle.md`](07-business-logic/07-order-lifecycle.md) | Discovery baseline: order lifecycle |
| [`PAYMENT-FLOW.md`](07-business-logic/PAYMENT-FLOW.md) | Technical: prepaid/COD/refund flows (authoritative) |
| [`08-payment-workflow.md`](07-business-logic/08-payment-workflow.md) | Discovery baseline: payment workflow |
| [`INVENTORY-RULES.md`](07-business-logic/INVENTORY-RULES.md) | Technical: stock rules I-01…I-10 (authoritative) |
| [`09-inventory-rules.md`](07-business-logic/09-inventory-rules.md) | Discovery baseline: inventory |
| [`10-shipping-rules.md`](07-business-logic/10-shipping-rules.md) | Shipping zones/charges (values OPEN OQ-20) |
| [`11-returns-refunds-exchanges.md`](07-business-logic/11-returns-refunds-exchanges.md) | Returns/refund requirements (policy OPEN OQ-29) |

## 08 — Security

| Document | Purpose |
|---|---|
| [`SECURITY-POLICY.md`](08-security/SECURITY-POLICY.md) | Technical security policy (authoritative) |
| [`15-security-requirements.md`](08-security/15-security-requirements.md) | Discovery baseline: security requirements |

## 09 — Testing

| Document | Purpose |
|---|---|
| [`TESTING-STRATEGY.md`](09-testing/TESTING-STRATEGY.md) | Test pyramid, money/stock/payment gates (⚠ blocked expectations listed) |

## 10 — Deployment

| Document | Purpose |
|---|---|
| [`DEPLOYMENT-GUIDE.md`](10-deployment/DEPLOYMENT-GUIDE.md) | Environments, pipeline, backup/rollback (hosting OPEN OQ-50) |

## 11 — Project Management

| Document | Purpose |
|---|---|
| [`ROADMAP.md`](11-project-management/ROADMAP.md) | Phased roadmap (technical, authoritative) |
| [`BACKEND-LEARNING-ROADMAP.md`](11-project-management/BACKEND-LEARNING-ROADMAP.md) | Owner's self-reported backend learning areas and step-by-step practice plan (personal learning aid; not product approval) |
| [`STOREFRONT-UX-REFERENCE.md`](11-project-management/STOREFRONT-UX-REFERENCE.md) | AliExpress-style generic shopping UX reference for LEBAZ's confirmed single-seller store |
| [`FUTURE-MARKETPLACE-DISCOVERY.md`](11-project-management/FUTURE-MARKETPLACE-DISCOVERY.md) | Future multi-seller discovery questions (OPEN; no effect on current single-seller scope) |
| [`17-future-scalability-and-roadmap.md`](11-project-management/17-future-scalability-and-roadmap.md) | Discovery baseline: scalability |
| [`DECISIONS.md`](11-project-management/DECISIONS.md) | Decisions register AD/PD/OQ + approval log |
| [`18-open-questions-decisions.md`](11-project-management/18-open-questions-decisions.md) | Discovery: full OQ list (source of truth for question text) |
| [`CURRENT-STATUS.md`](11-project-management/CURRENT-STATUS.md) | Status, consistency review C-01…C-12, missing-info register |
| [`DECISION-APPROVAL-REPORT.md`](11-project-management/DECISION-APPROVAL-REPORT.md) | Bengali approval report for C-01/C-02/C-05/C-04/C-07/C-09 + owner-preferred revisions (v0.2) |
| [`REVISED-APPROVAL-CHECKLIST.md`](11-project-management/REVISED-APPROVAL-CHECKLIST.md) | Revised owner approval checklist (A1/A2/B1/B4/B6 APPROVED 2026-12-18; rest PROPOSED/OPEN) |
| [`DOCUMENTATION-CONSISTENCY-REPORT.md`](11-project-management/DOCUMENTATION-CONSISTENCY-REPORT.md) | Documentation consistency report (gaps, conflicts, outdated items, blockers) |
| [`OWNER-DECISION-PACK.md`](11-project-management/OWNER-DECISION-PACK.md) | **Consolidated owner decision pack** — all remaining decisions deduped as OD-01…OD-22 (groups A–D); nothing newly approved |
| [`DEVELOPMENT-ROADMAP-PROMPTS.md`](11-project-management/DEVELOPMENT-ROADMAP-PROMPTS.md) | Preliminary roadmap P-00…P-38 — **superseded** by OPENCODE-EXECUTION-ROADMAP (history) |
| [`OPENCODE-EXECUTION-ROADMAP.md`](11-project-management/OPENCODE-EXECUTION-ROADMAP.md) | **Execution roadmap (authoritative): 57 copy-ready prompts PROMPT-001…057**, phases A–I, ⛔ gates + Git discipline per prompt |
| [`ARCHITECTURE-READINESS-REPORT.md`](11-project-management/ARCHITECTURE-READINESS-REPORT.md) | Readiness review of P-1…P-6 / B-1…B-13: verdict NOT READY to freeze; findings F-01…F-15 |

## Documents that do not exist yet (gaps — deliberately not invented)

| Missing | Why |
|---|---|
| Standalone design-system doc (tokens/components) in `06-design-system/` | No such content was ever written; only mobile-first standard exists |
| OpenAPI machine-readable contract in `05-api/` | `API-SPECIFICATION.md` is an outline; contract freezes after Blocking OQs |
| Provider runbooks (gateway/courier/SMS) | Providers unselected (OQ-18/23/27) |
| Test plans/cases in `09-testing/` | Strategy exists; plans are build-phase artifacts |
| Hosting-specific deployment runbook in `10-deployment/` | Hosting unselected (OQ-50) |

## Reorganization record

- **2026-12-18:** 41 pre-existing `docs/*.md` files moved into the 12 categories above (filenames unchanged, except original `README.md` → `00-project-overview/DISCOVERY-INDEX.md` so this central index can live at `docs/README.md`). All relative Markdown links updated; link check: **0 broken**. Mermaid blocks before/after: **18 → 18** (preserved). No content rewritten/shortened; no application code touched. Details: [`11-project-management/CURRENT-STATUS.md`](11-project-management/CURRENT-STATUS.md).
