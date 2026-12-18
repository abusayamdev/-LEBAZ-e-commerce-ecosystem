# 19 — Glossary, Assumptions & Traceability

> Status: DRAFT v0.1 · Reference companion to `01`–`18`. Assumptions below are **working assumptions for discovery only** — each maps to an OQ in `18` that can overturn it.

## 1. Glossary

| Term | Meaning in LEBAZ docs |
|---|---|
| BDT / ৳ / Tk | Bangladeshi Taka, the sole v1 currency (amounts stored as integer poisha internally — PROPOSED `14`) |
| COD | Cash on Delivery — customer pays courier at delivery; amounts in BDT |
| SKU / Variant | Purchasable unit (size × colour …) with its own price/stock (`03`, `09`) |
| SPU / Product | Parent product grouping variants (name, images, description) |
| PLP / PDP | Product listing page / product detail page |
| OTP | One-time passcode (SMS) for login/verification — mechanism OPEN OQ-08/27 |
| Aggregator/gateway | Licensed payment processor (e.g. bKash/Nagad/card access) — selection OPEN OQ-18 |
| Zone | Delivery-charge geography (proposed inside-Dhaka vs outside — `10`) |
| RTO | Return-to-origin (parcel returns to LEBAZ) |
| Reservation | Stock committed to an order but not yet dispatched (`09`) |
| Reconciliation | Matching gateway settlements / courier COD remittances to orders (`08`) |
| RBAC | Role-based access control for admin (`06`, `15`) |

## 2. Assumption register (each = proposed default, not fact)

| # | Working assumption | Source | Overturned by |
|---|---|---|---|
| A-01 | Single-vendor, BDT, Bangladesh-only fulfilment v1 | Brief (CONFIRMED — not an assumption) | — |
| A-02 | Mobile-first website; Android-first app | Brief + BD market (`02`) | OQ-38 (iOS priority) |
| A-03 | COD offered in v1 alongside prepaid | Market practice (`08`) | OQ-17 |
| A-04 | Third-party courier, not own fleet | Cost/scope (`10`) | OQ-23 |
| A-05 | Single warehouse | Simplest ops (`04`) | OQ-43 |
| A-06 | Fashion size-exchange is a primary return driver | Category nature (`11`) | OQ-29 policy |
| A-07 | Phone number is primary customer identifier | BD practice (`02`, `05`) | OQ-08 |
| A-08 | Modular-monolith REST backend suffices for launch volume | Team/scale realism (`14`, `17`) | OQ-49/53 |
| A-09 | EN-first or bilingual UI feasible within budget | Unknown — **flagged, not assumed settled** | OQ-05 (owner must choose) |

## 3. Traceability matrix (18 requested areas → docs → downstream artefacts when built)

| # | Area | Discovery doc | Feeds (next phase) |
|---|---|---|---|
| 1 | Business Vision | `01` | Roadmap `17`, goals G-01… |
| 2 | Business Goals | `01` | KPIs/analytics OQ-35, capacity OQ-53 |
| 3 | Target Customers | `02` | Personas, i18n OQ-05, catalogue OQ-06 |
| 4 | Product Categories | `03` | Data model (Product/Variant/SKU), seed OQ-07 |
| 5 | Business Operations | `04` | Admin modules `06`, staffing OQ-44 |
| 6 | Customer Journey | `05` | Storefront/app flows `12`/`13`, checkout OQ-11 |
| 7 | Admin Workflow | `06` | Dashboard modules, RBAC OQ-44 |
| 8 | Order Lifecycle | `07` | Order state machine, notifications OQ-26/27 |
| 9 | Payment Workflow | `08` | Gateway integration OQ-18, reconciliation |
| 10 | Inventory Rules | `09` | Stock model, reservation OQ-14 |
| 11 | Shipping Rules | `10` | Zone config OQ-20/22, courier OQ-23 |
| 12 | Return/Refund | `11` | Returns module, policy OQ-29 |
| 13 | Website Requirements | `12` | Next.js IA, SEO/mobile budgets |
| 14 | Flutter Requirements | `13` | App scope, store release OQ-38/39 |
| 15 | Backend Requirements | `14` | API contract OQ-49, integrations |
| 16 | Security Requirements | `15` | Auth design OQ-08, hardening OQ-52 |
| 17 | Non-functional Reqs | `16` | Perf/availability targets OQ-53/54/55 |
| 18 | Future Scalability | `17` | Phasing, guardrails |
| — | Open Questions | `18` | **Approval gate for implementation** |

## 4. Document control

| Version | Date | Author role | Change |
|---|---|---|---|
| 0.1 | 2026-12-18 | Principal Software Architect & Business Analyst | Initial discovery set `docs/00-project-overview/DISCOVERY-INDEX.md` + `01`–`19`. No application code. All non-brief business rules marked PROPOSED/OPEN. |

**Next gate:** owner reviews `18-open-questions-decisions.md` (blocking items A–D first), records decisions in §G, then architecture/data-model phase begins. Implementation remains prohibited until then.
