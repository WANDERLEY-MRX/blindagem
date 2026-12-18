<p align="center"><img src="assets/banner.svg" alt="Blindagem" width="100%"></p>

# Blindagem

**An AppSec audit skill for AI agents that returns coverage, evidence, and a formal gate instead of unsupported opinions.**

Blindagem combines fourteen security sources, 83 numbered references, executable validators, a blind benchmark, a dated freshness matrix, and an audit seal that requires independent review. Audits are read-only by default. Fixes require explicit authorization.

[Landing](https://wanderley-mrx.github.io/blindagem/) · [Português](README.md) · [Installation](docs/INSTALLATION.md) · [Usage](docs/USAGE.md) · [Architecture](docs/ARCHITECTURE.md) · [Sources and licenses](docs/SOURCES-AND-LICENSES.md)

## Install

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem
```

## Use

```text
Use the blindagem skill and audit this project before release.
```

Profiles are `DIFF` for a bounded change, `STANDARD` for the whole project, and `DEEP` for the whole project with critique waves and two-stage independent verification.

## Validate

```bash
node tools/sync-site.cjs --check
node tools/validate-repo.cjs
node skills/blindagem/scripts/check-skill.cjs
node skills/blindagem/scripts/freshness.cjs --fail-on-vencido
```

No audit can promise absolute security. Blindagem makes the process explicit: declared coverage, evidence-backed findings, written limits, and fixes only with authorization.
