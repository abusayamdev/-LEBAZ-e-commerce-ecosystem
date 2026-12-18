# LEBAZ — System Architecture

| Field | Value |
|---|---|
| Document | SYSTEM-ARCHITECTURE.md |
| Version | 0.1 |
| Date | 2026-12-18 |
| Basis | Discovery `14`, `16`, `17`. Stack APPROVED by brief; internal architecture PROPOSED until OQ-49/OQ-50/OQ-51 are decided. |

## 1. Architecture overview

```mermaid
flowchart TB
    subgraph Clients["Clients"]
        WEB["Next.js Storefront<br/>mobile-first (APPROVED)"]
        ADM["Next.js Admin Dashboard<br/>protected routes"]
        APP["Flutter App<br/>Android v1 proposed OQ-38"]
    end
    subgraph API["Backend API — Node/Express/TypeScript (APPROVED stack)"]
        GW["API layer: routing, validation,<br/>authN/Z, rate-limit, error format"]
        DOM["Domain modules (PROPOSED modular monolith):<br/>auth · catalogue · inventory · cart · orders<br/>payments · shipping-config · returns<br/>promotions · content · notifications · reports"]
        INT["Integration adapters:<br/>gateway · courier · SMS/push/email · media storage"]
        GW --> DOM --> INT
    end
    subgraph Data["Data"]
        MON[("MongoDB via Mongoose<br/>APPROVED")]
        OBJ[("Object storage + CDN<br/>PROPOSED OQ-50")]
    end
    WEB --> GW
    ADM --> GW
    APP --> GW
    DOM --> MON
    INT --> OBJ
    INT -.-> EXT["External providers<br/>ALL OPEN: OQ-18/23/27/39/50"]
```

## 2. Approved vs proposed decisions

| Decision | Status |
|---|---|
| Three applications + shared backend; MongoDB/Mongoose; BDT; single vendor; mobile-first website | **APPROVED** (brief) |
| Modular monolith (not microservices) for v1 | PROPOSED — rationale: team size, single-vendor scope (`17`) |
| REST/JSON `/api/v1` + OpenAPI contract | PROPOSED (OQ-49) |
| Stateless API instances; tokens not server-memory-bound | PROPOSED (enables horizontal scaling/`16`) |
| Adapter interfaces for gateway/courier/SMS/media so providers can change | PROPOSED |
| Redis/BullMQ queues, dedicated search, read replicas | PROPOSED later phases only (OQ-51, `ROADMAP.md`) |
| Hosting provider/region, DB hosting (Atlas/self-host) | **OPEN OQ-50/OQ-54** |

## 3. Architectural principles

1. **Server is the rule engine** — prices, discounts, delivery charge, availability computed/validated server-side; clients never trusted for money/stock (`14`).
2. **Snapshots preserve history** — orders store line-item/price/address snapshots; later catalogue edits never rewrite history (see `07` discovery, `DATABASE-DESIGN.md`).
3. **Config-driven policy** — zones, charges, thresholds, toggles are data/settings, never hard-coded business numbers (OQ-20/21 values are data once decided).
4. **Idempotency at money/stock boundaries** — order creation, payment webhooks, stock commitment safe under retries.
5. **Audit everything sensitive** — price/stock/status/refund/permission changes with actor + timestamp.
6. **Module boundaries without network boundaries** — monolith modules may be extracted later only on proven need (`17`).

## 4. Cross-cutting concerns (PROPOSED)

Validation (schema on all input) · consistent error format + request IDs · structured logging · health/readiness endpoints · scheduled in-process jobs in v1 (notifications retry, reconciliation imports, unpaid-order expiry ⚠OQ-26) · media upload → storage/CDN with resized variants (no base64 in DB).

## 5. Environments (PROPOSED)

Dev / staging / production with separated databases and secrets via environment/secret manager. MongoDB multi-document transactions require a replica set — hosting choice (OQ-50) must satisfy this if transactions are used (see consistency item C-09 in `CURRENT-STATUS.md`).

## 6. Security architecture

See [`SECURITY-POLICY.md`](../08-security/SECURITY-POLICY.md). Summary: deny-by-default authorisation on every endpoint (dashboard route guards are UX only), hosted payment pages (no PAN handling), verified webhooks, encryption in transit/at rest.

## 7. Scalability path (PROPOSED)

Monolith → caching/index tuning → queued jobs (Redis) → dedicated search → extract integration services only → (separate programme) multi-vendor tenancy. Detail: [`ROADMAP.md`](../11-project-management/ROADMAP.md) and discovery `17`.

## 8. NFR targets (all PROPOSED — OQ-53/54/55)

Mobile web LCP ≤2.5s on mid-range Android/4G-class connection; API p95 ≤300ms reads / ≤800ms writes (excl. gateway); Flutter cold start ≤2s; availability 99.9% excl. provider outages; daily backups ≥14-day retention, restore-tested. Sources: discovery `16`.

## 9. Open architecture-affecting questions

OQ-49 (API style), OQ-50 (hosting/region/storage), OQ-51 (cache/queue timing), OQ-53 (volume forecast), OQ-54 (budget). Provider selections OQ-18/23/27 determine adapter contracts.

## 10. External services & actual repo state (2026-12-18 baseline)

| Service | Status |
|---|---|
| MongoDB Atlas / managed replica-set MongoDB | PROPOSED (P-6) — provider/tier/budget OPEN (B-12) |
| **ImgBB** (product media) | Owner-directed PROPOSED (2026-12-18) — verify API-key server-side handling, privacy/expiry/deletion, limits, cost before selection approval; supersedes earlier Cloudinary proposal |
| Payment gateway (BD) | **NOT SELECTED** (B-4) |
| Courier (BD) | **NOT SELECTED** (B-5) |
| Firebase Cloud Messaging | PROPOSED — project OPEN (OQ-39) |
| OpenAPI contract | Source of truth at freeze (PROPOSED PD-02); file does not exist yet |

Actual repo (inspected): monorepo layout `apps/{api,web,mobile}` + `packages/{api-contracts,shared-config}` already in place and independently building (scaffold only). This documentation task performed **no migration, rename, upgrade, or install** — target-stack gaps (Zod, Mongoose, UI libs, Flutter packages) are recorded in [`TECHNOLOGY-STACK.md`](TECHNOLOGY-STACK.md) §5.
