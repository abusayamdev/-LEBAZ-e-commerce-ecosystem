# LEBAZ Server — Agent Instructions (`apps/api/`)

> Read root `../../AGENTS.md` and `../../docs/11-project-management/DECISIONS.md` first. This file adds backend-specific rules. Current reality: **scaffold only** (Express + TypeScript hello-health server, no business features, no DB connection) — see `README.md` in this folder.

## Stack (APPROVED)

Node.js Â· Express.js Â· TypeScript Â· MongoDB via Mongoose. Architecture style (modular monolith, REST `/api/v1`) is **PROPOSED** (PD-01/PD-02, OQ-49) — see `../../docs/03-architecture/BACKEND-ARCHITECTURE.md`.

## Module boundaries (PROPOSED map)

`auth Â· catalogue Â· inventory Â· cart Â· pricing Â· orders Â· payments Â· shipping-config Â· returns Â· content Â· notifications Â· reports Â· admin` — services own rules; routes stay thin; provider access only through adapters (gateway/courier/SMS/push/media). No provider SDK calls from routes/handlers directly.

## Hard rules

1. **Server decides money & stock.** Recompute totals, discounts, delivery charge; validate availability atomically at commitment. Reject client-supplied prices/totals.
2. Money fields are integer `*Poisha`; no floats for money anywhere.
3. Order creation writes immutable snapshots in the same transaction/atomic flow as stock commitment; failures roll back wholly (409-style business error, no half orders).
4. Payment webhooks: persist â†’ verify signature/amount/reference â†’ dedupe by idempotency key â†’ apply. Redirect params prove nothing. No PAN/CVV ever accepted or stored.
5. Every price/stock/order-status/payment/refund/permission mutation writes an `AuditLog` (actor, before/after, reason, requestId).
6. Business numbers from config/DB: delivery zones/charges, free-shipping threshold, timers (unpaid expiry, cancel windows), toggles, refund limits. **If a value is OPEN (OQ-xx), seed no invented default** — fail safe + flag it. (Developer convenience defaults like pagination sizes are fine; policy numbers are not.)
7. Validation on all input (BD phone normalisation `+880…`, address refs, positive integer quantities); reject NoSQL operator injection shapes; parameterised queries only.
8. Deny-by-default RBAC on every admin endpoint (roles per OQ-44 — currently PROPOSED super_admin/admin/packer); rate-limit auth/OTP/checkout endpoints.
9. Consistent error envelope `{ error: { code, message, requestId } }`; structured logs; `/health` + readiness endpoints.
10. Secrets via env/secret manager only; `.env.example` lists keys, never values. Sandbox provider endpoints in dev/staging.

## Data

Follow `../../docs/04-database/DATA-DICTIONARY.md` + `DATABASE-DESIGN.md`. Do not freeze `customers` identity fields until OQ-08, guest fields until OQ-09, `partially_paid` until OQ-17 (C-04), BN fields until OQ-05. Transactions need a replica-set MongoDB — verify hosting (OQ-50) before relying on them (C-09).

## Testing gates (mandatory for money/stock/payment changes)

Unit: pricing/transition/validation logic. Integration: idempotent order create, webhook verify+dedupe+forgery rejection, last-unit concurrency race, RBAC 403 matrix, snapshot immutability. See `../../docs/09-testing/TESTING-STRATEGY.md`. No PR touching payments/stock merges without its race/idempotency tests.

## Forbidden

Microservices/Kafka/GraphQL without a recorded decision flip Â· multi-vendor tenancy fields Â· base64 media in MongoDB Â· storing card data Â· hard-coded charges/fees/timers Â· trusting client totals Â· logging PII/secrets/webhook raw payloads beyond secured audit refs.
