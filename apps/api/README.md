# LEBAZ API (`apps/api`)

Backend API — **Node.js + Express.js + TypeScript** (stack APPROVED in brief).

**Status: scaffold only.** No business features, no database models, no routes beyond `GET /health`. Schema/API decisions remain PROPOSED (see `../../docs/11-project-management/DECISIONS.md`); Mongoose is intentionally **not** installed until the schema is explicitly approved. Architecture direction: `../../docs/03-architecture/BACKEND-ARCHITECTURE.md`.

## Run (independent)

```bash
npm install
npm run build
npm start          # listens on PORT (default 4000), GET /health -> {"status":"ok"}
npm test           # build + node:test smoke
npm run lint       # ESLint (flat config)
npm run typecheck  # tsc --noEmit
```

For development recompilation: `npm run dev` (tsc --watch), restart `node dist/server.js` after changes, or build on each iteration.

## Environment

Copy `.env.example` to `.env` for local values. Never commit secrets (`.env` is gitignored). The server loads `.env` via dotenv in development; production uses real environment/secret-manager values. When `MONGODB_URI` is set the server connects at startup (replica-set required for transactions); without it, it boots health-only with a warning. Transaction tests use a dedicated `lebaz_txn_test` database (dropped after run) — see `test/transaction.test.js` header for the harness choice.

## Layout

| Path                                       | Purpose                                                                |
| ------------------------------------------ | ---------------------------------------------------------------------- |
| `src/app.ts`, `src/server.ts`              | App factory + process entrypoint (env validation, `/health`, `/ready`) |
| `src/config/env.ts`                        | Zod-validated environment (fail-fast)                                  |
| `src/lib/http-error.ts`, `src/middleware/` | Error envelope, request-id, central error handling                     |
| `src/health.ts`                            | Pure health payload (unit-smoke tested)                                |
| `test/`                                    | Node built-in test runner smoke tests (no extra test framework dep)    |
| `tsconfig*.json`                           | Extends `@lebaz/shared-config` base; strict mode                       |
