# LEBAZ API (`apps/api`)

Backend API — **Node.js + Express.js + TypeScript** (stack APPROVED in brief).

**Status: early implementation, schema/API not frozen.** Better Auth identity, catalogue, inventory, cart, pricing, and authenticated order placement are implemented against the current draft Data Dictionary. Delivery rates and timer durations have server-side admin config seams with no defaults; checkout requires explicit rates and timers. Guest checkout, gateway initiation, campaign rules, rejection-release behavior, and remaining policy values stay unimplemented/open. See `../../docs/11-project-management/CURRENT-STATUS.md` and `../../docs/11-project-management/DECISIONS.md`.

## Run (independent)

```bash
npm install
npm run build
npm start          # listens on PORT (default 4000), GET /health -> {"status":"ok"}
npm test           # build + unit/integration tests (Atlas replica-set tests if .env is configured)
npm run lint       # ESLint (flat config)
npm run typecheck  # tsc --noEmit
```

For development recompilation: `npm run dev` (tsc --watch), restart `node dist/server.js` after changes, or build on each iteration.

## Environment

Copy `.env.example` to `.env` for local values. Never commit secrets (`.env` is gitignored). The server loads `.env` via dotenv in development; production uses real environment/secret-manager values. When `MONGODB_URI` is set the server connects at startup (replica-set required for transactions); without it, it boots health-only with a warning. Transaction tests use a dedicated `lebaz_txn_test` database (dropped after run) — see `test/transaction.test.js` header for the harness choice.

`CORS_ORIGINS` is a comma-separated exact-origin allowlist (HTTP(S) scheme + host + optional port only); wildcard, paths, credentials and unlisted browser origins are rejected. Cross-origin cookies are not enabled while session transport remains OPEN. JSON request bodies are limited to 100 KiB. TLS/HSTS is owned by the eventual TLS-terminating deployment layer.

## Layout

| Path                                       | Purpose                                                                |
| ------------------------------------------ | ---------------------------------------------------------------------- |
| `src/app.ts`, `src/server.ts`              | App factory + process entrypoint (env validation, `/health`, `/ready`) |
| `src/config/env.ts`                        | Zod-validated environment (fail-fast)                                  |
| `src/lib/http-error.ts`, `src/middleware/` | Error envelope, request-id, central error handling                     |
| `src/health.ts`                            | Pure health payload (unit-smoke tested)                                |
| `test/`                                    | Node built-in test runner smoke tests (no extra test framework dep)    |
| `tsconfig*.json`                           | Extends `@lebaz/shared-config` base; strict mode                       |

## Implemented API areas (draft)

- Better Auth endpoints: `/api/auth/*`; identity: `/me`, `/me/addresses`, `/admin/roles`.
- Public catalogue reads: `/catalog/categories`, `/catalog/brands`, `/catalog/products`, `/catalog/products/:slug`.
- Permission-gated catalogue management: category/brand create/update (guarded category delete; brands archive to retain references), product create/update/publish/archive, and variant create/update under `/admin/catalog/*`.
- Admin inventory: `GET /admin/inventory`, `GET /admin/inventory/low-stock`, `POST /admin/inventory/stock-in`, `POST /admin/inventory/adjustments` (permission-gated).
- Authenticated cart/wishlist: `/me/cart`, `/me/cart/items`, `/me/wishlist`, `/me/wishlist/items`. Guest cart and merge are deliberately deferred while OQ-09 is OPEN.
- Pricing: permission-gated `/admin/coupons` CRUD (deletion archives), plus authenticated server-priced `POST /checkout/quote` using an owned saved address. Coupon math is integer poisha and follows AD-17/AD-18; quote fails closed until delivery-rate config exists.
- Orders: authenticated `POST /orders` requires `Idempotency-Key`, saved address, and payment choice. It recomputes current variant prices, resolves delivery rate by saved upazila, requires method-specific timer config, snapshots order/address/items/coupon, and atomically reserves every cart line with movements, audit, and coupon redemption. No payment initiation or cart clearing. Admin config endpoints: `/admin/checkout-config` (`settings:manage`) and `/admin/delivery-rates` (`shipping:manage`); no policy values are seeded.
- Allocation lifecycle: verified prepaid success commits stock; failed prepaid payment releases it; the expiry worker releases only due, unpaid prepaid reservations and coupon redemption atomically. COD expiry, post-commit cancellation, and order auto-cancel remain open/unimplemented. Worker interval is `allocationExpiryPollMs`; unset means worker stays off. Restart API after changing the interval. Multiple workers are safe through order-level CAS.
- Product/variant delete is modeled as archive/deactivation. Variant price changes and creation are audited transactionally. Stock mutations are audited transactionally; allocation commit/release/expiry lifecycle remains PROMPT-020.
