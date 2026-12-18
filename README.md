# LEBAZ

Fashion e-commerce ecosystem for Bangladesh (BDT, single vendor) — monorepo scaffold.

> **Status: scaffolding only.** Applications build and test independently, but **no business features exist yet** and no architecture/schema/API decision is frozen by this scaffold. Stacks are APPROVED in the brief; everything else follows `docs/11-project-management/DECISIONS.md` (PROPOSED/OPEN until explicit owner approval). Start with [`docs/README.md`](docs/README.md).

## Structure

| Path | What | Stack |
|---|---|---|
| [`apps/api`](apps/api) | Backend API | Node.js · Express.js · TypeScript |
| [`apps/web`](apps/web) | Customer website + admin dashboard | Next.js · TypeScript (mobile-first) |
| [`apps/mobile`](apps/mobile) | Customer mobile app | Flutter · Dart |
| [`packages/api-contracts`](packages/api-contracts) | Shared API contract types (**draft, not frozen**) | TypeScript |
| [`packages/shared-config`](packages/shared-config) | Shared tsconfig/prettier config | JSON/JS config |
| [`docs`](docs) | Discovery + technical documentation (start: `docs/README.md`) | Markdown |
| [`infrastructure`](infrastructure) | Environment/deployment notes (no provisioning yet) | — |
| [`.github/workflows`](.github/workflows) | CI (per-app independent jobs) | GitHub Actions |

Former folders `lebaz-server/`, `lebaz-user/`, `lebazapp/` were **moved** into `apps/` (content preserved, not regenerated).

## Quickstart (each app independently)

```bash
# API (Node 24)
cd apps/api && npm install && npm run build && npm test && npm start   # :4000/health

# Web
cd apps/web && npm install && npm run build && npm run dev             # :3000

# Mobile (Flutter 3.47 / Dart 3.13 in the dev environment)
cd apps/mobile && flutter pub get && flutter analyze && flutter test

# Shared packages
cd packages/api-contracts && npm install && npm run build && npm test
cd packages/shared-config && npm test
```

Package managers: **npm** (lockfiles committed per JS package — no root workspace install required) and **pub** (Flutter). Each app can be installed/built/tested without the others; `packages/api-contracts` is not yet consumed by any app (contract unfrozen by design).

## Conventions

- Secrets never in the repo: copy each app's `.env.example` locally; production values come from a secret manager (`infrastructure/README.md`).
- Lint/format: ESLint + Prettier (shared defaults in `packages/shared-config`), `dart format`/`flutter_lints` for mobile.
- Node version: see `.nvmrc` (24). Flutter version used for scaffold verification is recorded in `docs/11-project-management/CURRENT-STATUS.md`.
- Decision tags are law: APPROVED vs PROPOSED vs OPEN — see root `AGENTS.md` and `docs/11-project-management/DECISIONS.md`.
