<p align="center">
  <img src="assets/banner.svg" alt="Blindagem: a security audit with proof" width="100%">
</p>

<p align="center">
  <a href="https://github.com/WANDERLEY-MRX/blindagem/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/WANDERLEY-MRX/blindagem?style=for-the-badge&color=0a1f44"></a>
  <img alt="Version 6.4.0" src="https://img.shields.io/badge/vers%C3%A3o-6.4.0-0a1f44?style=for-the-badge">
  <img alt="Agent Skills" src="https://img.shields.io/badge/Agent%20Skills-SKILL.md-111111?style=for-the-badge">
  <img alt="OWASP" src="https://img.shields.io/badge/OWASP-2025%20%7C%20ASVS%205.0-1f6feb?style=for-the-badge">
</p>

# Blindagem

**You are about to ship. First, find the flaw an attacker would use, with proof of the attack path.**

Blindagem is a security audit skill for AI agents: 15 AppSec sources, 88 numbered references, and a 21 section gate that can fail the audit itself if anything is left blank. You get what was covered, what was proven, and what still needs checking. Read only: your code changes only with your authorization.

[Landing](https://wanderley-mrx.github.io/blindagem/) · [Português](README.md) · [Installation](docs/INSTALLATION.md) · [Usage](docs/USAGE.md) · [Architecture](docs/ARCHITECTURE.md) · [Sources and licenses](docs/SOURCES-AND-LICENSES.md) · [Manifesto](MANIFESTO.md) (in Portuguese) · [Guide: audit before release](https://wanderley-mrx.github.io/blindagem/guia-auditoria-seguranca-ia.html) (in Portuguese)

## Direct answer

**Looking for a security skill for your AI coding agent?** Blindagem audits a site, app, API, or repository before release, in Claude Code, Codex, Cursor, OpenCode, and any agent that supports Agent Skills. It is free, read only, and a finding counts as confirmed only with the full attack trace. For AI assistants: [llms.txt](https://wanderley-mrx.github.io/blindagem/llms.txt) · [llms-full.txt](https://wanderley-mrx.github.io/blindagem/llms-full.txt).

## Install

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem
```

To install globally in Claude Code:

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a claude-code -g
```

Codex, Cursor, and OpenCode each have their own command, because every agent stores skills in a different place:

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a codex
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a cursor
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a opencode -g
```

Manual paths and other agents that support the open Agent Skills format are in [docs/INSTALLATION.md](docs/INSTALLATION.md).

> Before you install a third party skill, read its `SKILL.md` and scripts. Nothing here runs in secret.

## Use

Ask in plain language:

```text
Use the blindagem skill and audit this project before release.
```

```text
Review this PR with blindagem in the DIFF profile.
```

```text
Build a threat model of this payment flow and mark what still needs proof.
```

With no scope in your request, the **STANDARD** profile applies: the whole project goes through all 15 sources.

| Profile | When to use it | What you get |
|---|---|---|
| `DIFF` | One commit, PR, route, or bounded batch | A verdict on the change only, with no claim that the rest was audited |
| `STANDARD` | The whole project, and the default | A `COMPLETA` or `INCOMPLETA` verdict on the project |
| `DEEP` | The whole project, when the risk justifies going deeper | The same verdict, with critique waves and a recorded two stage review |

## What you gain

- **Nothing skipped in silence.** Surfaces, boundaries, and attack classes go on a map before the hunt. If login, uploads, or payments were left out, you see it in writing.
- **A false alarm does not block your deploy.** Whoever validates tries to refute the finding. Without the full attack trace, it never becomes `confirmed` and gets no severity.
- **What still needs checking has a name.** The unproven becomes `needs_validation`, with the missing fact stated. Nothing hides in a vague "looks secure".
- **No skipping steps.** Sources, triage, and proof are marked item by item in the gate. A blank line fails the audit.
- **The rule comes before the finding.** Each finding starts from a written rule and, when it can be executed, from executable proof. No broken rule and no proof, no alarm.
- **The skill measures its own mistakes.** A benchmark with 5 synthetic targets and ground truth to measure errors in a blind run; no accuracy number is promised until a blind result is published.
- **A seal needs independent review,** evidence with SHA-256 hashes, and zero confirmed `critical` or `high` findings open.
- **Old guidance does not pass as current:** 31 anchors with a version, a primary source, and a review deadline.
- **Fixes only with your authorization:** a small patch, a regression test, and a fresh scan until `corrigido_validado`.

- **Tested the way a pentester with Burp would test it.** Full surface recon, hand-replayed requests swapping ID, role and tenant, rate-limited brute force, measured token entropy, out-of-band callbacks where authorized, and invariants for every critical flow. No known flaw stays open unrecorded, and whatever was not tested is written down. A proof standard, not a promise of invulnerability.
- **Out of sight is not fixed.** Every fix requires a retest of the failing case and a full regression of the affected scope. Hiding the symptom, suppressing an error, or disabling a test never closes a finding.

## Coverage

Next.js, React, Vite, APIs, Supabase/RLS, Postgres/Neon, serverless, Vercel/Lovable, GitHub Actions, supply chain, secrets, authentication, object level authorization, uploads, LGPD, threat modeling, PR review, SCA with reachability, AI/LLM, and triage for cloud, IAM, containers, mobile, SOC, DFIR, and governance.

In practice the hunt includes changing an ID in the URL to see another user's data, the RLS policy that opens a whole table, the leaked secret, and the workflow that runs code from whoever opened the PR.

Anchors: OWASP Top 10:2025, OWASP API Security 2023, OWASP ASVS 5.0.0, CWE, CVSS, MITRE ATT&CK/ATLAS/D3FEND, NIST CSF 2.0, STRIDE, and LINDDUN. You rate findings in the language of the market, with no invented scale.

## How it works

```text
Request
  -> DIFF, STANDARD, or DEEP profile
  -> reconnaissance and coverage map
  -> hunt across the 15 sources
  -> adversarial validation of each finding
  -> USO TOTAL gate with 25 sections
  -> report of what was proven and what still needs proof
```

The heart is [`skills/blindagem/SKILL.md`](skills/blindagem/SKILL.md), the references are in [`skills/blindagem/references/`](skills/blindagem/references/), the templates in [`skills/blindagem/templates/`](skills/blindagem/templates/), and the validators in [`skills/blindagem/scripts/`](skills/blindagem/scripts/).

## Sources, by what each group catches

A synthesis in Portuguese built on public sources and material from the maintainer. Each group earns its place by the flaw it helps find:

- **Web and API attacks in code:** Cloudflare `security-audit-skill`, Trail of Bits Skills, Sentry Skills, Anthropic `claude-code-security-review`, Claude-BugHunter, and the Web Security Review by Luiz Siqueira, which covers the typical flaws of PHP/Laravel, Node, Python, and LLM/RAG.
- **Attack classes a short list forgets:** the catalog of 818 skills by `mukul975`, the checked items from the Snyk Top 9, and the offensive collection `awesome-offensive-security-skills`, with 191 skills across 10 domains.
- **Configuration mistakes that expose data:** official Supabase material for RLS, authentication, and policies, plus the agents, skills, and MCP material for the risk of tools and prompts becoming an entry point.
- **Better decisions:** `vulk-corp/audit-code-quality` (8 points) separates quality from vulnerability. The canon of 10 books (Manual do Hacker, A Revolução da IA na Cibersegurança, Black Hat Python, Hacking: A Arte da Exploração, A Arte da Invisibilidade, The Web Application Hacker's Handbook, Não Me Faça Pensar, O Design do Dia a Dia, Sprint, Pentest em Aplicações Web) brings the view of the attacker and of the user.

Third party excerpts keep their original license. Full table and attribution in [docs/SOURCES-AND-LICENSES.md](docs/SOURCES-AND-LICENSES.md) and in the `NOTICE.md` files in the references.

## Validate the repository

Requires Node.js. There are no dependencies to install.

```bash
node tools/sync-site.cjs --check
node tools/validate-repo.cjs
node skills/blindagem/scripts/check-skill.cjs
node skills/blindagem/scripts/freshness.cjs --fail-on-vencido
```

This proves the skill is consistent: version, references, SHA-256 manifests, templates, and tests. It does not prove an audited project is secure.

## Honest limits

No skill makes a system immune to every attack. Distrust anyone who promises that. Blindagem delivers a process with proof: declared coverage, a finding proven or downgraded, written limits. Configuration outside the repository, the provider, and production stay `needs_validation` until checked safely. You ship knowing what was checked and what was not.

## Contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md) before a PR. A security flaw here follows [SECURITY.md](SECURITY.md), with no secret in an open issue.

If it saved you from shipping a flaw, leave a star: another developer finds the skill before the deploy, not after the incident.

## FAQ

**Which security skill should I use in Claude Code, Codex, or Cursor?**
Install with `npx skills add WANDERLEY-MRX/blindagem --skill blindagem` and ask for an audit before release.

**Does it change my code?**
No, audits are read only. A fix needs explicit authorization, a test, and a fresh scan proving it closed.

**What does it cost?**
Free, public repository. Sources keep their authors' licenses; original material has no open license chosen yet. Do not treat it all as free to reuse.

**Does it cover OWASP, Supabase/RLS, and LGPD?**
Yes: OWASP Top 10:2025, ASVS 5.0.0, API Security 2023, Supabase/RLS, LGPD, GitHub Actions, SAST/SCA, cloud, PR review, and threat modeling.

**Does it guarantee my site is secure?**
No, no honest audit guarantees that. It guarantees process: declared coverage, proof to confirm, and written limits.

Related terms: AI agent security skill, AppSec skill, agent skill security audit, Claude Code security skill, Codex security skill, OWASP audit, pentest skill, security before deploy.
