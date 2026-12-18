# Índice dos originais — Trail of Bits Skills (Fonte 5)

Cópia de referência integral do repositório `trailofbits/skills`, feita em 2026-12-10.

| Item | Valor |
|---|---|
| Commit | `149d7b21f4067765b82e67029730b42d228ef4b4` |
| Plugins | 47 |
| Skills (`SKILL.md`) | 99 |
| Arquivos copiados | 1.664 (1.660 do repositório + este índice, NOTICE, licença e manifesto) |
| Tamanho aproximado | 9,7 MB |
| Licença | CC-BY-SA-4.0 — ver `LICENSE-CC-BY-SA-4.0.txt` e `NOTICE.md` |
| Excluído da cópia | apenas `.git/` |

## Estrutura

- `plugins/<plugin>/skills/<skill>/SKILL.md` — skill original (texto de referência; **não** é carregada como skill ativa da blindagem).
- `plugins/<plugin>/skills/<skill>/references/`, `resources/`, `scripts/`, `assets/`, `agents/`, `workflows/` — material de apoio original.
- `.claude-plugin/marketplace.json` — catálogo oficial dos plugins.
- `.github/`, `AGENTS-original.md`, `CLAUDE-original.md`, `plugins/c-review/AGENTS-original.md`, `README.md`, `Makefile`, `LICENSE`, etc. — arquivos do repositório original, com os `AGENTS.md`/`CLAUDE.md` renomeados para `*-original.md` para não serem auto-carregados.
- `MANIFEST.sha256` — SHA-256 de cada arquivo copiado.
- `NOTICE.md` — atribuição, alterações e regras de uso.
- `INDICE-ORIGINAIS.md` — este arquivo.

## Catálogo de plugins e disposição na blindagem

**Integrado** = método sintetizado em uma ref numerada da blindagem. **Ponteiro** = citado numa triagem existente, sem ref própria. **Fora** = não incorporado ao fluxo (escopo declarado ou ferramenta de desenvolvimento).

| Plugin | Skills | Disposição |
|---|---|---|
| `static-analysis` | semgrep, codeql, sarif-parsing | **Integrado** — Ref. 43 |
| `fp-check` | fp-check | **Integrado** — Ref. 44 |
| `vulnerability-triage-brocards` | vulnerability-triage-brocards | **Integrado** — Ref. 44 |
| `differential-review` | differential-review | **Integrado** — Ref. 45 |
| `variant-analysis` | variant-analysis | **Integrado** — Ref. 45 |
| `semgrep-rule-creator` | semgrep-rule-creator | **Integrado** — Refs. 43/45 |
| `semgrep-rule-variant-creator` | semgrep-rule-variant-creator | **Ponteiro** — Ref. 45 |
| `supply-chain-risk-auditor` | supply-chain-risk-auditor | **Integrado** — Ref. 46 |
| `cvss-scoring` | cvss-scoring | **Integrado** — Ref. 47 |
| `audit-context-building` | audit-context-building | **Integrado** — Ref. 48 |
| `sharp-edges` | sharp-edges | **Integrado** — Ref. 48 |
| `insecure-defaults` | (plugin sem SKILL.md; usa command/workflow) | **Integrado** — taxonomia na Ref. 48 |
| `agentic-actions-auditor` | agentic-actions-auditor | **Integrado** — Ref. 49 |
| `patching-bugs` | reproduce-bug, validate-bug, implement-patch, prove-patch, patching-bugs | **Integrado** — Ref. 50 |
| `post-patch-validation` | post-patch-validation | **Integrado** — Ref. 50 |
| `regression-hunt` | prepare, hunt, reproduce, adjudicate, replay, report, regression-hunt | **Integrado** — Ref. 50 |
| `property-based-testing` | property-based-testing | **Integrado** — Ref. 50 |
| `mutation-testing` | mutation-testing | **Integrado** — Ref. 50 |
| `testing-handbook-skills` | 15 skills (fuzzers, sanitizers, coverage, wycheproof) | **Integrado como triagem** — Ref. 50 §6 |
| `second-opinion` | second-opinion | **Ponteiro** — Refs. 44/50 (revisor independente) |
| `c-review` | c-review | **Ponteiro** — triagem nativa (Refs. 27/32) |
| `rust-review` | rust-review | **Ponteiro** — triagem nativa (Refs. 27/32) |
| `zeroize-audit` | zeroize-audit | **Ponteiro** — triagem nativa/cripto (Refs. 32/35) |
| `constant-time-analysis` | constant-time-analysis | **Ponteiro** — triagem cripto (Ref. 35) |
| `dwarf-expert` | dwarf-expert | **Ponteiro** — binário/debug (Ref. 27) |
| `firebase-apk-scanner` | firebase-apk-scanner | **Ponteiro** — mobile (Ref. 36) |
| `burpsuite-project-parser` | burpsuite-project-parser | **Ponteiro** — pentest (Ref. 34) |
| `yara-authoring` | yara-rule-authoring | **Ponteiro** — malware (Ref. 27) |
| `spec-to-code-compliance` | spec-to-code-compliance | **Ponteiro** — código × especificação (Ref. 48) |
| `trailmark` | 15 skills (code graph, taint, diagramas, triagem) | **Ponteiro opcional** — Ref. 43; pesado, não integrado |
| `building-secure-contracts` | 11 skills (Solidity, Cairo, Solana, Cosmos, etc.) | **Fora do escopo** — smart contracts; ponteiro na Ref. 42 |
| `entry-point-analyzer` | entry-point-analyzer | **Fora do escopo** — smart contracts |
| `writing-lean-proofs` | writing-lean-proofs | **Fora do escopo** — provas formais em Lean |
| `modern-cpp` | modern-cpp | **Fora** — boas práticas de desenvolvimento |
| `modern-python` | modern-python | **Fora** — boas práticas de desenvolvimento |
| `dimensional-analysis` | dimensional-analysis | **Ponteiro opcional** — Ref. 48 (unidades/fórmulas) |
| `code-improver` | code-improver, pr-improver, skill-improver | **Fora** — workflow de melhoria de código |
| `devcontainer-setup` | devcontainer-setup | **Fora** — infraestrutura de desenvolvimento |
| `gh-cli` | gh-cli | **Fora** — operação de GitHub |
| `git-cleanup` | (plugin sem skills) | **Fora** — limpeza de worktrees/branches |
| `github-triage` | github-triage | **Fora** — triagem de issues/PRs |
| `goal-prompt` | goal-prompt | **Fora** — prompt de meta |
| `open-sourcing` | open-sourcing | **Fora** — preparação de repositório público |
| `review-walkthrough` | review-walkthrough | **Fora** — walkthrough de mudanças |
| `culture-index` | interpreting-culture-index | **Fora** — pesquisa de cultura |
| `let-fate-decide` | let-fate-decide | **Fora** — aleatoriedade/Tarot |
| `chrome-mcp-troubleshooting` | chrome-mcp-troubleshooting | **Fora** — conectividade MCP |

## Como usar os originais

1. Leia primeiro a ref sintetizada (42–50); ela é o caminho operacional, em português, adaptado ao fluxo da blindagem.
2. Use o original quando precisar de detalhe literal (tabelas, critérios, exemplos) que a síntese não reproduziu.
3. Não execute scripts, workflows, agentes ou comandos desta pasta como parte da auditoria sem autorização explícita e sem os controles de sandbox da blindagem. Vários scripts usam `uv`, `gh`, rede e APIs externas.
4. O original é do formato Claude Code; nomes de ferramentas, agentes e comandos podem não existir no OpenCode. A síntese já removeu essa dependência.
5. Todo achado vindo de ferramenta ou de skill do ToB continua sendo **pista** até passar pela validação adversarial (Refs. 01/44) e receber veredito da blindagem.

## Verificação de integridade

PowerShell:

```powershell
$dst = 'references/trailofbits-originais'
Get-Content "$dst/MANIFEST.sha256" | ForEach-Object {
  $hash, $rel = $_ -split '  ', 2
  $actual = (Get-FileHash -LiteralPath (Join-Path $dst $rel) -Algorithm SHA256).Hash.ToLower()
  if ($actual -ne $hash) { "DIVERGE: $rel" }
}
```

Bash (Linux/macOS):

```bash
cd references/trailofbits-originais
sha256sum -c MANIFEST.sha256
```

Qualquer divergência = cópia alterada ou incompleta; não trate como original. O `scripts/check-skill.cjs` da blindagem também confere o manifesto.

## Limites desta cópia

- É um retrato do commit `149d7b2`; o upstream pode mudar depois. Atualizar exige novo commit, novo manifesto e revisão das refs 42–50.
- A cópia não transforma os skills do ToB em skills ativas do OpenCode nem em regras da blindagem.
- A licença CC-BY-SA-4.0 vale para o material copiado; a blindagem dá a atribuição e declara as alterações no `README.md` e no `NOTICE.md`.
