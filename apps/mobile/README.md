# LEBAZ Mobile (`apps/mobile`)

Customer mobile app — **Flutter + Dart** (stack APPROVED in brief). Platform scope PROPOSED: Android v1, iOS Phase 1.1 (OQ-38).

**Status: stock Flutter template only** (moved here from the former `lebazapp/` folder, preserved as-is — the counter-app `lib/main.dart` is template code, not LEBAZ features). No business features exist yet. Architecture direction: `../../docs/03-architecture/MOBILE-ARCHITECTURE.md`.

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
