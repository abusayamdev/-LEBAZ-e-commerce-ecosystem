# LEBAZ — Technology Stack & Rationale

| Field | Value |
|---|---|
| Document | TECHNOLOGY-STACK.md |
| Version | 0.1 (2026-12-18) |
| Status rule | Stack items from the owner brief (AD-03…AD-06) are APPROVED. Items below marked **Owner-specified (PROPOSED)** were directed in the 2026-12-18 documentation brief but are **not** entered as AD decisions — they remain PROPOSED until explicit approval per AD-09/AD-10. Nothing here was installed by the documentation task (verified against actual `package.json`/`pubspec.yaml`, §5) |

## 1. Backend API (`apps/api`)

| Technology | Purpose | Status |
|---|---|---|
| Node.js + Express + TypeScript | API runtime/framework/language | **APPROVED** (brief) — present in scaffold |
| MongoDB + Mongoose | Database/ODM | **APPROVED stack** — not yet installed/connected (schema unfrozen) |
| REST API, versioned `/api/v1` | Client contract | PROPOSED (PD-02/OQ-49) |
| Modular monolith | Architecture | PROPOSED (PD-01) |
| Zod | Runtime request/response validation; candidate source for OpenAPI generation | Owner-specified PROPOSED — **installed** (PROMPT-008) |
| Better Auth + `@better-auth/mongo-adapter` | Authentication (MongoDB adapter on Mongoose-managed client) | **APPROVED technology (AD-15, 2026-12-18)** — factory scaffold installed (`src/lib/auth.ts`), endpoints mount in PROMPT-013; mechanism sub-decisions OPEN (OD-07) |

## 2. Website + Admin (`apps/web`)

| Technology | Purpose | Status |
|---|---|---|
| Next.js App Router + React + TypeScript | Storefront + admin (separate route structures/access control) | **APPROVED stack**; App Router in existing scaffold |
| Tailwind CSS | Utility styling | Present in scaffold (Tailwind 4 via `@tailwindcss/turbopack`) |
| Zod + React Hook Form | Form/contract validation | Owner-specified PROPOSED — not installed |
| TanStack Query | Server-state fetching/caching **where appropriate** | Owner-specified PROPOSED — not installed; use only for client-fetched data, RSC-first for public pages (see WEB-ARCHITECTURE §9) |
| Zustand | Client UI state **where appropriate** (e.g. UI prefs, ephemeral UI) — never authoritative cart/money state (server cart wins) | Owner-specified PROPOSED — not installed |

### UI component strategy (selected — APPROVED for `apps/web`, initial setup installed 2026-12-18)

Actual scaffold originally: **Tailwind only, no UI library**. Installing DaisyUI + HeroUI + shadcn/ui together would duplicate primitives and bloat bundles against the mobile performance budget.

**Owner-approved 2026-12-18 (AD-14):** one component strategy for the entire web app — **shadcn/ui owned components** (Radix-based primitives in-repo, Tailwind-themed). DaisyUI/HeroUI are **not** adopted alongside it. Flutter keeps native widgets (shadcn is React/web-only).

Initial setup installed at approval time (no business pages changed): `components.json`, `src/lib/utils.ts` (`cn`), Tailwind v4 theme tokens in `globals.css` (neutral palette, dark variant), and core components `Button`/`Input`/`Card` under `src/components/ui/`, with deps `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `@radix-ui/react-slot`, `tw-animate-css`. Verified: lint + typecheck + `next build` pass. Remaining components are added per approved feature prompts (P-18+).

## 3. Mobile (`apps/mobile`)

| Technology | Purpose | Status |
|---|---|---|
| Flutter + Dart | App framework/language | **APPROVED** — stock template present |
| Feature-first Clean Architecture (Core / Features: Data/Domain/Presentation) | Structure | PROPOSED (MOBILE-ARCHITECTURE §7) |
| BLoC/Cubit | State management | Owner-specified PROPOSED — not installed |
| Dio | HTTP client + interceptors (auth refresh, error envelope) | Owner-specified PROPOSED — not installed |
| GoRouter | Declarative routing/deep links | Owner-specified PROPOSED — not installed |
| Freezed + JSON serialization | Immutable models/codegen | Owner-specified PROPOSED — not installed |
| Flutter Secure Storage | Token storage (keystore/keychain) | Owner-specified PROPOSED — not installed |
| Firebase Cloud Messaging | Push notifications | Owner-specified PROPOSED — Firebase project OPEN (OQ-39) |
| Hive | Local cache candidate | **Deferred by recommendation:** introduce only when a proven offline/cache use-case exists; scaffold stage needs none (secure storage + image cache suffice). **[TECH-RECOMMENDATION] defer** |

## 4. Infrastructure & external services

| Service | Role | Status |
|---|---|---|
| MongoDB Atlas (or equivalent managed replica-set MongoDB) | Database with transaction support | PROPOSED (PD-14/P-6) — provider/tier/budget OPEN (B-12) |
| **ImgBB** | Product media hosting (owner statement 2026-12-18: "image gulo host hbe" — images will be hosted there) | **Owner-directed PROPOSED — verify before approval; not selected/frozen.** Supersedes the earlier Cloudinary proposal in this table's history. Verification required: API upload flow (API key must stay server-side only — uploads proxied/signed by backend, never exposed to clients), image privacy/expiry/deletion behaviour, hotlink/terms, size limits, and cost. No account/key provisioned by documentation tasks |
| Payment gateway (BD) | Prepaid collection/refunds | **NOT SELECTED** (B-4/OQ-18) |
| Courier (BD) | Delivery + COD settlement | **NOT SELECTED** (B-5/OQ-23) |
| Firebase (FCM) | Push | Project OPEN (OQ-39) |
| Git/GitHub + CI/CD | Version control, per-app CI (`.github/workflows/ci.yml` exists) | Present (scaffold) |

No unapproved provider above is treated as selected anywhere in the documentation set.

## 5. Actual repository state (inspected 2026-12-18 — differs from target stack)

| Area | Actual | Target (proposed) | Gap action |
|---|---|---|---|
| `apps/api` | Express + TS scaffold (`/health` only); no Mongoose/Zod deps | + Mongoose, Zod at implementation phase | Install only after schema/API approval |
| `apps/web` | Next 16.5.3 + React 19 + Tailwind 4 scaffold; no UI lib/form/query/state libs | + shadcn-style components, RHF+Zod, TanStack/Zustand where appropriate | Install incrementally per approved feature |
| `apps/mobile` | Stock template (`cupertino_icons` only) | + bloc/dio/go_router/freezed/secure_storage/FCM | Install when mobile implementation phase opens |
| `packages/api-contracts` | Draft types only, not consumed | OpenAPI source of truth at freeze | Generate/freeze after OQ decisions |
| Monorepo layout | **Already migrated** in an earlier task (`apps/`, `packages/`, root tooling present and verified building) | Same layout retained | No migration performed in this documentation task (per §14 instruction); layout documented here as the actual state |

## 6. Rationale summary

- **One backend, thin clients:** all money/stock/payment rules server-side; clients never connect to MongoDB and never compute authoritative totals (AD-08 system invariant).
- **Independent buildability:** per-package lockfiles/managers preserved (npm per JS package, pub for Flutter); root scripts only orchestrate.
- **Minimum necessary dependencies:** this documentation task installed nothing; each proposed library above enters only with its feature's approval (documented in the relevant architecture doc).
