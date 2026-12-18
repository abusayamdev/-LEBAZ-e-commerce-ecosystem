# LEBAZ — Testing Strategy

| Field | Value |
|---|---|
| Document | TESTING-STRATEGY.md |
| Version | 0.1 |
| Basis | Discovery `14` §6, `16` §8. Test *targets/coverage* numbers PROPOSED (no targets were provided in the brief). |
| Rule | ⚠ marks tests whose expected results **cannot be written** until the linked OQ is decided — collection of such tests is itself a tracked gap (see `CURRENT-STATUS.md`). |

## 1. Test pyramid (PROPOSED)

```mermaid
flowchart TB
    E2E["E2E journeys (few, critical)<br/>buy COD · buy prepaid · admin fulfil · return/refund"]
    API["API/integration (core)<br/>orders · webhooks · stock races · auth/RBAC"]
    UNIT["Unit (many, fast)<br/>pricing · transitions · validation · money math"]
    E2E --> API --> UNIT
```

| Layer | Scope | Gate |
|---|---|---|
| Unit | Pricing/poisha math, discount & charge computation (once OQ-20/33 decided ⚠), state-transition guards, phone/address validation, stock-counter logic | Every PR (CI) |
| API integration | Order creation snapshots/idempotency, webhook verification+dedupe (sandbox gateway ⚠OQ-18), last-unit concurrency race, RBAC matrix, cart merge ⚠OQ-09 | Every PR (CI) |
| E2E (web+app) | Mobile checkout COD & prepaid-sandbox, tracking, admin confirm→dispatch, return request→inspection→refund record | Pre-release; smoke on staging per deploy |
| Contract | OpenAPI drift checks web/app consumers; webhook payload fixtures per provider version | CI |
| Performance | Web budgets (`MOBILE-FIRST-DESIGN.md`) on mid/low Android lab/throttled; API p95 smoke; **load test before first campaign/Eid peak** (spike multiple ⚠OQ-53) | Pre-launch + pre-campaign |
| Security | Auth/OTP abuse, RBAC bypass attempts, webhook forgery, injection probes; dependency audit; pre-launch review ⚠OQ-52 | Pre-launch (pen-test if funded) |
| Device/store | Low-end Android reference device, smallest widths 320px; Play pre-launch report; iOS only if OQ-38 includes it | Per release |

## 2. Environments & data (PROPOSED)

Dev/staging with seeded demo catalogue and area reference data; **sandbox** gateway/courier/SMS endpoints only (no real money/SMS spend in tests — provider sandboxes ⚠OQ-18/23/27); test accounts per role. Production data never copied to lower environments without explicit owner-approved anonymisation (PII rule, OQ-41).

## 3. Money/stock/payment test obligations (PROPOSED, non-negotiable)

1. Idempotent order creation under client retries (double-submit → one order).
2. Duplicate/replayed webhook → one payment effect; forged signature → zero effect + alert path.
3. Concurrent purchases of last unit → exactly one commitment; loser gets clean business error (and, for prepaid race, defined refund/ops path ⚠OQ-14/OQ-18 — test written once policy exists).
4. Snapshot immutability: edit product price/name after order → order unchanged.
5. Refund ledger: partial refunds sum correctly; totals never overwritten.
6. RBAC: packer/ops roles cannot reach price/refund/settings endpoints (403), dashboard hiding is not relied upon.

## 4. Accessibility & localisation testing (PROPOSED)

WCAG 2.1 AA checks on storefront critical flows; screen-reader pass (TalkBack) for PDP→checkout; BN pseudo-localisation/layout stress **only if OQ-05 bilingual** ⚠ — test suite scope forks on that decision.

## 5. Release gates (PROPOSED)

CI green (unit+API+contract) → staging smoke (COD + sandbox-prepaid journeys) → device/perf spot checks → security checklist → owner go/no-go recorded in `CURRENT-STATUS.md`. Rollback plan per `DEPLOYMENT-GUIDE.md`.

## 6. Metrics (PROPOSED)

Flaky-test budget (quarantine with owner, never silent skip), defect escape rate by layer, webhook/stock-race tests mandatory in every payment/stock change PR (review checklist).

## 7. Blocked test design (awaiting OQ)

Pricing/discount expected values (OQ-20/21/33), auth flows (OQ-08), guest journeys (OQ-09), return-window/refund-rail expectations (OQ-29), notification content/channel assertions (OQ-27), iOS suites (OQ-38). Until decided, these areas get structure/fixtures with `TODO(OQ-xx)` markers — **not** invented expectations.

## 8. Acceptance criteria & mandatory scenarios (2026-12-18 baseline)

**Rule:** every feature ships with written acceptance criteria (linked FR IDs in SRS) before implementation; a feature without acceptance criteria is not done. Mandatory scenario tests (in addition to §3):

- Two customers purchase the final item simultaneously → exactly one reservation/commit, loser 409, no oversell, no payment taken from loser.
- Duplicate checkout request (same idempotency key) → one order; same key + different payload → conflict (DB-10 semantics once frozen).
- Payment callback received multiple times / out of order → single commit, dedupe verified.
- Reservation expiry racing payment callback → exactly one of commit/release wins (CAS); delayed success with no allocation → `paid_but_unallocated`, never auto-confirmed (AD-13).
- Order cancellation after reservation (reserved and committed states) → allocation released exactly once; coupon redemption released iff Q10 rule says so.
- Refund exceeding original payment → rejected by aggregate guard (DB-11 once implemented).
- Unauthorized admin access (each permission code) → 403; customer accessing another customer's order → 404/403 without data leak.
- Transaction abort mid-placement (forced failure) → no partial order/counters/ledger (replica-set txn test env required, DB-09/P-6).

Database transaction & concurrency tests require replica-set-backed dev/staging (P-6) — single-node test runs do not count as evidence for these scenarios.

### API security-foundation checks

The API foundation suite verifies security headers, exact-origin CORS allow/deny behavior, constrained preflight methods/headers, request-ID correlation, and safe malformed/oversized JSON responses. It does not replace auth/RBAC, CSRF/session, injection, or pre-launch penetration testing.
