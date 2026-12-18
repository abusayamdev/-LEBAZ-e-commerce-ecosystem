# LEBAZ App — Agent Instructions (`apps/mobile/`)

> Read root `../../AGENTS.md` and `../../docs/11-project-management/DECISIONS.md` first. **Current reality: stock `flutter create` template only** (`lib/main.dart` counter app, no LEBAZ dependencies). Verify the tree before assuming structure; replace template code rather than building on the counter app.

## Stack (APPROVED)

Flutter Â· Dart. Platform scope PROPOSED: Android v1, iOS Phase 1.1 (OQ-38, incl. OPEN min-API/device matrix). See `../../docs/03-architecture/MOBILE-ARCHITECTURE.md`.

## Architecture rules (PROPOSED layering)

Presentation â†’ state management (package choice is an architecture-phase decision — don't freeze without recording it) â†’ repositories â†’ typed API client (OpenAPI contract, same as web) + local cache.

1. **No business rules in widgets.** Prices/discounts/delivery charge/availability always from backend; revalidate at checkout. The app must never be able to dictate an order total.
2. Tokens in platform secure storage (keystore/keychain); refresh handling; logout wipes tokens + user-scoped cache. Never store tokens in plaintext prefs/logs.
3. Idempotency key on order creation; safe retry on flaky networks; checkout interruption (gateway app-switch) resumes by polling backend order/payment state — never assume success from return intent data.
4. Images cached/resized, lists virtualised; cold-start budget â‰¤2s interactive on low-end Android (PROPOSED target). Cached browsing offline is fine; cart/checkout/payment require network with clear messaging; **no offline order queue**.
5. Deep links (product/order/campaign) + push-tap routing; graceful web/store fallback when app absent.
6. Backend-configurable forced-update floor for breaking API/security changes.
7. All strings externalised (Flutter l10n) — language scope OPEN (OQ-05); do not hard-code copy or ship invented translations as final.
8. Push (FCM) only with consent + preference control (OQ-27); marketing sends honour opt-out recorded server-side.

## Release rules

Play release (LEBAZ entity account âš OQ-39): signing keys held by owner + named dev, never in repo; privacy-policy URL + accurate Data Safety (phone/address/payment refs/push IDs); current target-API at release. iOS only if/when OQ-38 includes it (Apple account, review, keys). Physical-goods payment via gateway — re-verify store IAP rules at build time, don't assume.

## Testing gates

Widget/unit for pricing-display/state logic; integration (sandbox gateway âš OQ-18) for checkout/payment-return paths; TalkBack pass on PDPâ†’checkout; low-end Android device check; Play pre-launch report review. See `../../docs/09-testing/TESTING-STRATEGY.md`.

## Forbidden

Admin features in the customer app Â· client-computed totals/stock decisions Â· offline queued orders Â· plaintext token storage Â· hard-coded business numbers (charges/thresholds) Â· silent analytics (only per OQ-35) Â· committing keystores/secrets.
