# LEBAZ Mobile (`apps/mobile`)

Customer mobile app — **Flutter + Dart** (stack APPROVED in brief). Platform scope PROPOSED: Android v1, iOS Phase 1.1 (OQ-38).

**Status: stock Flutter template only** (moved here from the former `lebazapp/` folder, preserved as-is — the counter-app `lib/main.dart` is template code, not LEBAZ features). No business features exist yet. Architecture direction: `../../docs/03-architecture/MOBILE-ARCHITECTURE.md`.

## Run (independent)

```bash
flutter pub get
flutter analyze    # lint via flutter_lints (analysis_options.yaml)
flutter test       # template widget test
flutter run        # needs a device/emulator
```

Formatting is built into the Dart SDK: `dart format .` (CI checks with `--set-exit-if-changed`).

## Environment (no secrets in repo)

API configuration is passed at build/run time — see `.env.example` for the template and the exact `--dart-define` flags. There is intentionally **no dotenv dependency** at scaffold stage.

## Notes

- Preserve the Dart package name (`lebazapp` in `pubspec.yaml`): template imports reference it. Renaming is a deliberate future change, not part of scaffolding.
- App signing keys, store accounts, and Firebase are **OPEN** (OQ-39) — nothing is provisioned by this scaffold.
