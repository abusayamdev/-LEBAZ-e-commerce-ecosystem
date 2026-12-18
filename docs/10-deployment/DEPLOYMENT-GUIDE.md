# LEBAZ — Deployment Guide

| Field | Value |
|---|---|
| Document | DEPLOYMENT-GUIDE.md |
| Version | 0.1 |
| Status | **PROPOSED operational baseline.** Hosting provider/region/budget OPEN (OQ-50/OQ-54) — provider-specific console steps are intentionally not invented here. |
| Applies to | Backend API (`apps/api`), Web (`apps/web`), Flutter releases (`apps/mobile`), MongoDB |

## 1. Environments (PROPOSED)

| Env | Purpose | Data |
|---|---|---|
| dev | Local + shared dev | Seeded demo catalogue, sandbox providers |
| staging | Pre-release verification with sandbox gateway/courier/SMS | Production-like config, no real money |
| production | Live trading | Real providers, real PII — access restricted (named operators) |

Separate databases + secrets per environment; secrets via env/secret manager, never in repo (`.env.example` with keys only, values injected).

## 2. Pipeline (PROPOSED)

```mermaid
flowchart LR
    PR["Merge to main"] --> CI["CI: lint · typecheck · unit/API/contract tests"]
    CI --> STG["Deploy staging + smoke COD/sandbox journeys"]
    STG --> APPR["Owner/staff approval"]
    APPR --> PROD["Deploy production<br/>backend → web → app rollout"]
    PROD --> VER["Verify: health · webhook test order · logs"]
```

Database migrations: versioned, backward-compatible-first (expand → migrate → contract) so rolling deploys and old app versions survive; seed/reference-data loads are explicit operations, never automatic in prod.

## 3. Runtime topology (PROPOSED, ⚠OQ-50)

- API: stateless instances (≥2 in prod behind load balancer, or platform-equivalent supervision) — sessions/tokens never pinned to one process.
- Web: Next.js production build served via platform/CDN; image CDN in front of object storage.
- MongoDB: **replica set required** if multi-document transactions are used (`INVENTORY-RULES.md`) — Atlas or self-managed equivalent MUST provide this; verify before committing to a hosting tier.
- Scheduled jobs (expiry, retries, reconciliation) run as leader-elected/singleton tasks (mechanism in arch. phase).

## 4. Configuration (PROPOSED)

All business numbers (delivery charges, thresholds, timers, toggles, provider keys) are environment/DB settings — see `DATA-DICTIONARY.md` Settings entity. Deploy runbook must list every production setting owner-approved under its OQ; a missing setting = deploy blocker, not a developer guess.

## 5. Release train per component

| Component | Cadence (PROPOSED) | Notes |
|---|---|---|
| Backend API | On merge after staging smoke | Versioned `/api/v1`; monitor error-rate post-deploy |
| Web (storefront+admin) | With backend or independently | Cache purge/revalidation checklist; admin changes need staff comms |
| Flutter app | Store review lead time built into roadmap | Staged rollout; forced-update floor only for breaking/security (backend setting) |

## 6. Backup & restore (PROPOSED targets ⚠OQ-55)

Daily automated MongoDB backups, ≥14-day retention, encrypted, **restore rehearsed before launch** and quarterly thereafter. Media storage versioning/lifecycle per provider. RPO/RTO numeric targets OPEN (OQ-55) — record chosen values here when approved; until then the proposed defaults stand as PROPOSED.

## 7. Observability & incident ops (PROPOSED)

Health/readiness endpoints probed by platform; structured logs + error tracking (web/app/API); alerts: webhook-processing failures, payment/stock invariant violations, API error/latency burn, SMS-spend thresholds (⚠OQ-27 caps), backup failures. Runbooks: rollback backend/web, replay webhook safely (idempotent), disable prepaid toggle (kill-switch setting) while COD continues, courier/gateway outage comms to customers.

## 8. Rollback (PROPOSED)

Backend/web: redeploy previous artifact (DB migrations backward-compatible by design). App: halt staged rollout (store console) + backend compatibility floor. Data incidents: restore point + ledger reconciliation procedure (owner-approved, rehearsed).

## 9. Pre-launch checklist (gates — all must be ✅)

☐ Blocking OQs decided (`DECISIONS.md`) ☐ Gateway merchant live + webhook verified (OQ-18) ☐ Courier contract + COD settlement tested (OQ-23) ☐ SMS/push live with spend caps (OQ-27) ☐ Policy pages published (OQ-29/41) ☐ Backup restore rehearsed ☐ Load smoke (OQ-53) ☐ Security review (OQ-52) ☐ Store listings + privacy URL (OQ-39) ☐ Support channels staffed (OQ-46)

## 10. Open deployment decisions

OQ-50 hosting/region/DB/storage · OQ-54 budget envelope · OQ-55 RPO/RTO/retention · OQ-53 volume/load targets · provider sandbox→live promotion steps per OQ-18/23/27.

## 11. Actual repo & CI state (2026-12-18 baseline)

- Layout: monorepo `apps/{api,web,mobile}` + `packages/{api-contracts,shared-config}` + `infrastructure/` (notes only) — already in place from the earlier scaffold task and independently building; **this documentation task performed no migration, installs, or upgrades**.
- CI: `.github/workflows/ci.yml` exists with independent per-app jobs (install → lint → typecheck → test/build; mobile adds format-check/analyze + debug APK locally). No deploy jobs exist (hosting unselected, B-12).
- External services status: MongoDB Atlas/managed replica-set **PROPOSED** (tier/budget open) · **ImgBB** media **APPROVED (AD-25)** — API key server-side only via `IMGBB_API_KEY`, staging key in secret manager · gateway/courier **NOT SELECTED** · FCM project OPEN.
