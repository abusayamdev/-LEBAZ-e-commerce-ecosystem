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

For development recompilation: `npm run dev` (tsc --watch), restart `node dist/main.js` after changes, or build on each iteration.

## Environment

Copy `.env.example` to `.env` for local values. Never commit secrets. `MONGODB_URI` is a placeholder — no database connection exists in scaffold code yet.

## Layout

| Path             | Purpose                                                             |
| ---------------- | ------------------------------------------------------------------- |
| `src/main.ts`    | Express entrypoint + `/health` (infrastructure only)                |
| `src/health.ts`  | Pure health payload (unit-smoke tested)                             |
| `test/`          | Node built-in test runner smoke tests (no extra test framework dep) |
| `tsconfig*.json` | Extends `@lebaz/shared-config` base; strict mode                    |
