# @lebaz/shared-config

Shared, non-code configuration for LEBAZ TypeScript packages (scaffold stage).

| File | Purpose |
|---|---|
| `tsconfig/base.json` | Base `compilerOptions` (strict mode) extended by `apps/api` and `packages/api-contracts` |
| `prettier.config.cjs` | Shared Prettier defaults |

**Status:** infrastructure only. No business/API/schema decision is frozen by this package (see `../../docs/11-project-management/DECISIONS.md`). `apps/web` keeps the Next.js-generated `tsconfig.json`, and Flutter uses `analysis_options.yaml` — both are managed by their frameworks.

## Build / test (independent)

```bash
npm test   # validates base.json parses and strict mode is on
npm run build
```
