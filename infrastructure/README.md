# LEBAZ Infrastructure

Environment and deployment notes for the monorepo scaffold. **Nothing is provisioned yet** — hosting provider/region/budget are OPEN (OQ-50/OQ-54), and the managed replica-set MongoDB direction is PROPOSED (owner-preferred P-6, awaiting explicit approval + budget review). Full guidance: [`../docs/10-deployment/DEPLOYMENT-GUIDE.md`](../docs/10-deployment/DEPLOYMENT-GUIDE.md).

## Environments (intended)

| Env | Purpose | Notes |
|---|---|---|
| dev | Local development | Per-app `.env.example` templates; sandbox providers only |
| staging | Pre-release verification | Production-like config, no real money |
| production | Live trading | Real providers/PII; access restricted to named operators |

## Principles (from deployment guide — PROPOSED until approved)

- Secrets live in a secret manager / platform environment variables — **never in the repo**. Only `*.example` templates are committed.
- MongoDB must support **replica-set transactions** if the transaction-based inventory design is approved (dev/staging therefore also need replica-set-like instances for faithful tests).
- API runs stateless; scheduled jobs (expiry, retries, reconciliation) must run leader-elected/singleton.
- Backups: daily automated, retention and RPO/RTO values are OPEN (OQ-55) — `../docs/10-deployment/DEPLOYMENT-GUIDE.md` records proposals.

## CI

GitHub Actions workflow: [`../.github/workflows/ci.yml`](../.github/workflows/ci.yml) — independent per-app jobs (install → lint → typecheck → test → build). No deploy jobs exist yet (no hosting selected).

## Local infrastructure

No Docker/hosting files are committed at scaffold stage (no unnecessary dependencies, no invented topology). When hosting is approved, add versioned environment definitions here (with secrets only via manager references).
