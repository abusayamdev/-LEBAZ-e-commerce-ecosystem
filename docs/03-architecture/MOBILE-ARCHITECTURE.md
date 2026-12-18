# LEBAZ — Mobile Architecture (Flutter)

| Field | Value |
|---|---|
| Document | MOBILE-ARCHITECTURE.md |
| Version | 0.1 |
| Applies to | `apps/mobile/` (stock `flutter create` template moved here intact — no LEBAZ code/dependencies) |
| Stack | **APPROVED:** Flutter, Dart |

## 1. Scope & platform status

| Platform | Status |
|---|---|
| Android phones | PROPOSED v1 (OQ-38); minimum API level OPEN (proposed API 24+) |
| iOS | PROPOSED Phase 1.1 unless budget confirms v1 together (OQ-38) |
| Flutter web/desktop | Not a target — Next.js owns web |

The app is a **customer channel with web parity** (`05` journey), not an admin tool and not a second rule engine.

```mermaid
flowchart TB
    UI["Presentation<br/>screens · widgets · navigation · l10n"] --> ST["State management<br/>PROPOSED: choose in arch. phase"]
    ST --> RP["Repository layer<br/>catalogue · cart · orders · auth"]
    RP --> API["API client<br/>typed vs OpenAPI contract · token handling"]
    RP --> CACHE["Local cache<br/>images · visited catalogue"]
    API --> BE["Backend API /api/v1 PROPOSED"]
    UI --> PUSH["Push (FCM) + deep links"]
    PUSH -.->|"order/product/campaign"| UI
```

## 2. Layering rules (PROPOSED)

1. **No business rules in widgets**: prices, discounts, delivery charge, stock validity always from backend responses; app may cache display values but must revalidate at checkout.
2. **Secure token storage** via platform keystore/keychain; refresh-token rotation handling; logout clears tokens + user cache.
3. **Images**: cached, resized, list virtualisation; cold-start budget (`16` discovery: interactive ≤2s on low-end Android — PROPOSED target).
4. **Offline**: graceful cached browsing; cart mutation/checkout/payment require network with clear messaging; **no offline order queue in v1** (stock/payment integrity).
5. **Deep links**: App Links/Universal Links for product/order/campaign URLs; push-tap routing to order/product screens; web fallback if app absent.
6. **Forced-update floor**: backend-configurable minimum app version for breaking API/security changes.
7. **i18n from day one if bilingual** (OQ-05): all strings externalised (Flutter l10n); retrofitting is costly. If EN-only v1, still externalise (PROPOSED).

## 3. Feature scope (parity with website — PROPOSED)

Home/campaigns, categories+filters, search, PDP (gallery, variant/stock/size chart, share), cart, wishlist, checkout (BD address book, zone charge display, coupon, COD + gateway flow per OQ-17/18 — hosted/WV per gateway docs at build time), account/order history/tracking/reorder, return/exchange request, push opt-in management. Admin features explicitly excluded.

## 4. Release engineering (PROPOSED; accounts OPEN OQ-39)

| Topic | Requirement |
|---|---|
| Store accounts | Google Play (LEBAZ entity) v1; Apple Developer only if iOS in scope — owner supplies (OQ-39/OQ-42) |
| Signing | Release keys held by owner + named developer; never in repo; documented custody/recovery |
| Compliance | Privacy policy URL (hosted page, OQ-41), Play Data Safety accuracy (phone/address/payment refs/push IDs), target-API current at release |
| Payments | Physical-goods purchase via external gateway — verify current store IAP rules at build time (do not assume) |
| Firebase | FCM (and Analytics only if OQ-35) — project ownership under LEBAZ entity (OQ-39) |

## 5. API contract governance

App consumes the same versioned OpenAPI contract as web; breaking changes bump API version and/or raise the forced-update floor. Feature parity is verified per release against both clients (`TESTING-STRATEGY.md`).

## 6. Open mobile decisions

OQ-38 platforms/min-version/device matrix · OQ-39 accounts/Firebase/keys · OQ-27 push provider/consent · OQ-05 language · OQ-18 gateway app-flow (redirect vs SDK/WV) · state-management package choice (architecture-phase decision, deliberately not frozen here).

## 7. Preferred stack & feature-first structure (2026-12-18 baseline — owner-specified PROPOSED)

Actual scaffold today: stock template (`cupertino_icons` only) — **none** of the packages below is installed yet (documentation task installs nothing).

| Layer | Choice (PROPOSED) | Notes |
|---|---|---|
| Structure | Feature-first Clean Architecture: `lib/core/` (network, storage, routing, errors, l10n) + `lib/features/<feature>/{data,domain,presentation}` | Domain depends on nothing; data implements domain repositories via Dio |
| State | BLoC/Cubit (`flutter_bloc`) | NOTE: this **supersedes** the earlier "state-management deliberately not frozen" stance as a *proposal* — still PROPOSED until owner approval |
| Network | Dio + interceptors (auth refresh, error envelope `{code,message,requestId}`, locale header) | Tokens via secure storage only |
| Routing | GoRouter (deep links incl. push-tap + web fallback) | Matches WEB-ARCHITECTURE link strategy |
| Models | Freezed + json_serializable codegen | Generated from frozen OpenAPI later — not before |
| Storage | Flutter Secure Storage (tokens) | Hive **deferred by recommendation**: add only when a proven offline/cache use-case appears; no unnecessary local-DB complexity |
| Push | Firebase Cloud Messaging | Project/accounts OPEN (OQ-39); consent-gated (§2 rule 8 stands) |

Platform readiness: Android v1 (PROPOSED), iOS Phase 1.1; permissions (notifications, network) requested contextually; loading/empty/error/offline states and network-recovery messaging mirror the web mobile-first standard (`06-design-system`).
