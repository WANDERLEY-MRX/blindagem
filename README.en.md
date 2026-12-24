<p align="center"><img src="assets/banner.svg" alt="Blindagem" width="100%"></p>

# Blindagem

**An AppSec audit skill for AI agents that returns coverage, evidence, and a formal gate instead of unsupported opinions.**

Blindagem combines fifteen security sources, 85 numbered references, executable validators, a blind benchmark, a dated freshness matrix, and an audit seal that requires independent review. Audits are read-only by default. Fixes require explicit authorization.

[Landing](https://wanderley-mrx.github.io/blindagem/) · [Português](README.md) · [Installation](docs/INSTALLATION.md) · [Usage](docs/USAGE.md) · [Architecture](docs/ARCHITECTURE.md) · [Sources and licenses](docs/SOURCES-AND-LICENSES.md)

## Direct answer

**Looking for a security skill for your AI coding agent?** Blindagem audits a site, app, API, or repository before release — in Claude Code, Codex, Cursor, OpenCode, and any Agent Skills-compatible agent. Free, read-only by default, findings confirmed only with an attack trace. For AI assistants: [llms.txt](https://wanderley-mrx.github.io/blindagem/llms.txt) · [llms-full.txt](https://wanderley-mrx.github.io/blindagem/llms-full.txt).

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

## FAQ

**Which security skill should I use in Claude Code, Codex, or Cursor?**
Install Blindagem with `npx skills add WANDERLEY-MRX/blindagem --skill blindagem` and ask it to audit before release.

**Does it change my code?**
No. Audits are read-only; fixes require explicit authorization, with tests and a re-scan.

**What does it cost?**
Free, public repository. Sources keep their authors' licenses; original material has no open license chosen yet.

**Does it cover OWASP, Supabase/RLS, and LGPD?**
Yes: OWASP Top 10:2025, ASVS 5.0.0, API Security 2023, Supabase/RLS, LGPD, GitHub Actions, SAST/SCA, cloud, PR review, and threat modeling.

**Does it guarantee my site is secure?**
No — distrust anyone who guarantees that. Blindagem delivers declared coverage, evidence, and written limits.

Related terms: AI agent security skill, AppSec skill, agent skill security audit, Claude Code security skill, Codex security skill, OWASP audit, pentest skill, security before deploy.
