# @lebaz/api-contracts

Shared API contract types for the LEBAZ web and Flutter clients.

**Status: DRAFT scaffold.** The API contract is **not frozen** — decisions OQ-49 (REST proposed), OQ-08/09 (auth/guest), OQ-17/18 (payments) are still open. See `../../docs/05-api/API-SPECIFICATION.md`. Nothing in this package approves a schema or endpoint.

Currently exported: `API_CONTRACT_VERSION` marker, `ApiErrorEnvelope`, `HealthResponse` (proposed conventions only).

## Build / test (independent)

```bash
npm install
npm run build   # tsc -> dist/
npm test        # build + node:test smoke
npm run lint
```
