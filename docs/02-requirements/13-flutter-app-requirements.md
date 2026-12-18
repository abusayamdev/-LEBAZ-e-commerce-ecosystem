# 13 — Flutter Application Requirements

> Status: DRAFT v0.1 · Area 14 of 18 · Stack CONFIRMED (Flutter/Dart). Existing code: **stock template only** (verified `docs/00-project-overview/DISCOVERY-INDEX.md`) — requirements below start from zero. Platform scope OPEN (OQ-38).

## 1. Platform scope (OPEN OQ-38)

| Platform | Proposed | Rationale |
|---|---|---|
| Android (phones) | **v1 — must** | Dominant BD smartphone platform; Google Play release |
| iOS | v1 if budget/timeline allows, else Phase 1.1 | Apple Developer account + review cost/time |
| Web/desktop from same Flutter codebase | Not a target (Next.js owns web) | Avoid dual web strategies |

Minimum Android/API level and device testing matrix: **OPEN OQ-38** (propose supporting Android 7+/API 24+ pending owner/devices decision — BD has many older low-end devices).

## 2. App functional scope = storefront parity (PROPOSED)

The app is a **customer channel**, not a second business system. Feature parity with website (`05`) for:

- Home (campaigns, categories, bestsellers/new), category browse + filters/sort, search
- Product detail: gallery, variant (size/colour) selection, size chart, price (৳), stock state, related products, share
- Cart, wishlist, checkout (address book with BD division/district/upazila structure, delivery charge, coupon, COD + online payment via gateway flow — in-app redirect/WebView per gateway docs `08`)
- Account: login/OTP/social per OQ-08/32, profile, addresses, order history + tracking, reorder, return/exchange request (`11`)
- Notifications: order status, offers (FCM push — consent + provider OQ-27/39), deep links (product/order/campaign links open app if installed, else store/web fallback)

**Explicitly not in the app:** admin dashboard (staff use Next.js web dashboard). Courier/gateway apps are external.

## 3. Mobile-specific requirements (PROPOSED)

| Area | Requirement |
|---|---|
| Performance | Cold start target and frame budget on low-end Android (`16`); image caching + resizing; list virtualisation; offline image cache for visited products |
| Offline behaviour | Browse cached catalogue gracefully offline; cart/checkout/payment require network with clear messaging; **no offline order queuing in v1** (payment/stock integrity) |
| State/data | Single backend API (`14`); secure token storage (platform keystore/keychain); token refresh handling; no business rules (price validity, stock, delivery charge) trusted from client |
| Deep links | Universal links/App Links for product/order; push-notification tap routing |
| Updates | Forced-update floor (min supported version from backend config) for breaking API/security fixes; store release cadence |
| Store compliance | Play Console (privacy policy URL, data-safety declarations — payment/OTP/push data), target-API requirements current at release; iOS App Store rules if iOS in scope (payment IAP rules do **not** apply to physical-goods e-commerce — verify at build time) |
| Accessibility/localisation | TalkBack/VoiceOver labels on key flows; BN/EN strings per OQ-05 (Flutter l10n from day one if bilingual — retrofitting i18n is painful) |

## 4. Release prerequisites (OPEN OQ-39)

Play/App Store developer accounts (whose name? LEBAZ entity), app signing keys custody, Firebase project (FCM/Analytics if chosen), privacy policy hosting (`12`), store assets (icons/screenshots BN/EN per OQ-05).

## 5. Parity governance

Website and app ship different release trains; **API contract is the parity mechanism** (`14`). Feature checklists per release must run against both clients. Any client-only business logic (e.g. app-exclusive coupons) is a backend capability flagged per client — see OQ-33.
