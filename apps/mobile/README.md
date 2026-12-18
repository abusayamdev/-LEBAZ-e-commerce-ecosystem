# LEBAZ Mobile (`apps/mobile`)

Customer mobile app — **Flutter + Dart** (stack APPROVED in brief). Platform scope PROPOSED: Android v1, iOS Phase 1.1 (OQ-38).

**Status: foundation + storefront home & bottom-nav shell** (owner-directed mobile home parity with the web mobile design). Catalogue listing/search, PDP, cart, checkout, auth, and admin features are not built yet — their routes render an honest placeholder page (`UnderConstructionPage`). Architecture direction: `../../docs/03-architecture/MOBILE-ARCHITECTURE.md`.

## Run (independent)

```bash
flutter pub get
flutter analyze    # lint via flutter_lints (analysis_options.yaml)
flutter test       # shell smoke test (router + example Cubit)
flutter run        # needs a device/emulator
```

## Foundation (PROMPT-011, 2026-12-18)

Feature-first clean-architecture skeleton: `lib/core/` (Dio client + error-envelope
interceptor, GoRouter shell, secure token storage, BN/EN string seam, shared
loading/error/empty widgets) and `lib/features/example/` (Freezed model +
Cubit proof). Dependencies: `flutter_bloc`, `dio`, `go_router`,
`flutter_secure_storage`, `freezed_annotation`, `json_annotation`
(dev: `freezed`, `json_serializable`, `build_runner` — generated
`*.freezed.dart`/`*.g.dart` are committed). **Not added:** Hive (deferred),
Firebase/FCM (project OPEN, PROMPT-049). After changing annotated models run
`dart run build_runner build`.

Formatting is built into the Dart SDK: `dart format .` (CI checks with `--set-exit-if-changed`).

## Environment (no secrets in repo)

API configuration is passed at build/run time — see `.env.example` for the template and the exact `--dart-define` flags. There is intentionally **no dotenv dependency** at scaffold stage.

## Notes

- Preserve the Dart package name (`lebazapp` in `pubspec.yaml`): template imports reference it. Renaming is a deliberate future change, not part of scaffolding.
- App signing keys, store accounts, and Firebase are **OPEN** (OQ-39) — nothing is provisioned by this scaffold.

## Home + bottom navigation (owner-directed, mobile parity with web)

- **Shell** (`lib/features/shell/presentation/main_shell.dart`, `lib/core/router/app_router.dart`): GoRouter `StatefulShellRoute.indexedStack` with 5 bottom tabs — হোম `/`, শপ `/shop`, কার্ট `/cart`, ট্র্যাক `/track`, অ্যাকাউন্ট `/account` (labels from `AppStrings`). Nested placeholder routes keep the bottom bar: `/search`, `/wishlist`, `/product/:slug`, `/category/:slug`. Tab state survives switching (branch state preserved).
- **Home** (`lib/features/home/`): domain models (Freezed: `HomeCategory`, `HomeProduct`, `HomeCatalogue`) + `HomeRepository` interface; data `HomeRepositoryImpl` (Dio) reads public `GET /catalog/categories` (top-level, max 8) and `GET /catalog/products?pageSize=8` in parallel and projects card fields — prices/availability verbatim from the API (lowest active variant price, compareAt only when higher, `isAvailable` boolean only; no discount % or stock math — OQ-33/OQ-13 OPEN). `HomeCubit` states: `HomeLoading` (static skeleton), `HomeLoaded` (pull-to-refresh), `HomeFailure` (retry). UI (`presentation/home_page.dart` + `widgets/`): compact top app bar (brand + search + wishlist), prominent search bar -> `/search?q=`, neutral dark brand hero (no offer claims — banner content awaits OQ-34), category tiles (4-col grid, 320dp-safe), "নতুন এসেছে" newest-products grid (2 columns, 4:5 image box, out-of-stock badge), designed empty/error states. Images use `Image.network` built-in caching (`RemoteImage`) — no extra caching package added.
- **Theme & format seams**: `lib/core/theme/app_theme.dart` (neutral monochrome mirroring web shadcn tokens), `lib/core/format/currency.dart` `formatBdt()` (poisha -> ৳ with Bengali numerals; symbol/digit choice isolated — OD-18 OPEN), `lib/core/l10n/app_strings.dart` (bn/en dictionary, default bn per PROPOSED P-5).
- **Tests** (`test/`): `widget_test.dart` (320dp layout, bottom nav, empty state, retry recovery, tab switch + product card push), `home_repository_test.dart` (API envelope mapping, locale fallback, pageSize), `currency_test.dart` (BDT formatting). The example feature/cubit from PROMPT-011 was removed (replaced by the real home).
