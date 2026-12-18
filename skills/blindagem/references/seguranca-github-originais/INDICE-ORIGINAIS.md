# Índice dos originais — Fontes 6, 7, 8 e 9

Cópia de referência de onze repositórios de segurança do GitHub: Fontes 6–7 em 2026-12-10; Fonte 8 (itens #3/#4/#5) em 2026-12-13 (v4.1.1); Fonte 9 completa em 2026-12-18 (v5.1.0) e Fontes 10/11 completas em 2026-12-18 (v6.0.0), após autorização expressa do usuário. Fonte 12 é síntese+catálogo, sem originais aqui. Nas Fontes 6–8 a seleção é intencional: entram as skills e os documentos que a blindagem sintetiza; o restante permanece no repositório original. A Fonte 9 entrou inteira, exceto `.git/`.

| Item | Valor |
|---|---|
| Fontes | getsentry/skills; anthropics/claude-code-security-review; raroque/vibe-security-skill; secfoo; mukul975/Anthropic-Cybersecurity-Skills; snyk/studio-recipes (snyk-fix); trilwu/secskills; agamm/claude-code-owasp; akashrpatil/awesome-offensive-security-skills |
| Arquivos copiados | 830 (827 das fontes + este índice, NOTICE e manifesto; manifesto lista 829, todos exceto ele mesmo) |
| Tamanho aproximado | 6,7 MB |
| Licenças | Apache-2.0, MIT e CC BY-SA 4.0 (material OWASP do getsentry) — ver `NOTICE.md` |
| Commits | ver tabela abaixo |
| Excluído | `.git/` em todas; nas Fontes 6–8, skills não usadas, código de produto, site e o restante do catálogo; na Fonte 9, nada além do `.git/` |

## Fontes

| Pasta | Repositório | Commit | Licença | Arquivos | Tamanho | O que foi copiado |
|---|---|---|---|---|---|---|
| `getsentry-skills/` | getsentry/skills | `a582c51ee29d0f35e6ac321340796f77d43da733` | Apache-2.0; `security-review` derivado de OWASP (CC BY-SA 4.0) | 45 | 0,38 MB | 4 skills de segurança + LICENSE + README |
| `claude-code-security-review/` | anthropics/claude-code-security-review | `0c6a49f1fa56a1d472575da86a94dbc1edb78eda` | MIT | 42 | 0,32 MB | repositório completo, exceto `.git` |
| `vibe-security-skill/` | raroque/vibe-security-skill | `850938f20f6915e7c3688d85c0a838f7909c87bb` | MIT | 15 | 0,04 MB | repositório completo, exceto `.git` |
| `secfoo/` | secfoo | `e59fcca2d24870c0b1776db910454c17470d9df1` | MIT | 11 | 0,10 MB | 9 skills + LICENSE + README |
| `anthropic-cybersecurity-skills/` | mukul975/Anthropic-Cybersecurity-Skills | `87435c9b130524649ac81fbc06a886d074600ba5` | Apache-2.0 | 10 | 0,58 MB | índice, escopo, README, ATT&CK coverage + 3 detalhes, citação, licença e seleção AppSec |
| `snyk-studio-recipes/` | snyk/studio-recipes | `3752dd05a462184dcce44af3c247f287b41e35de` | Apache-2.0 | 4 | 0,05 MB | LICENSE, README do repo e skill snyk-fix integral |
| `secskills/` | trilwu/secskills | `ca53957bcd8e3b83b5d4d190bb3ad008a4f15c84` | MIT | 111 | 1,22 MB | LICENSE, README e 3 plugins integrais (92 skills) |
| `claude-code-owasp/` | agamm/claude-code-owasp | `1ae29cb22518560e3625d77f2ae64f61647d9201` | MIT | 11 | 0,13 MB | LICENSE, README e skill owasp-security integral (SKILL.md + 8 referências, incl. 4 `owasp-*-detail.md` e `owasp-report.md` atualizado pelo usuário) |
| `awesome-offensive-security-skills/` | akashrpatil/awesome-offensive-security-skills | `529e1f36ec42d2c5f5d81f1f499a640ddbfad92b` | Apache-2.0 | 578 | 3,83 MB | repositório completo exceto `.git/`: 191 skills em 10 domínios + skill-creator/tools/auto_research/mappings/instaladores inertes |
| **Total** | — | — | — | **827** (+ índice/NOTICE/manifesto = 830) | **6,7 MB** | — |

## Estrutura

### getsentry-skills

```
getsentry-skills/
├── LICENSE
├── README.md
└── skills/
    ├── security-review/          # OWASP-derived, CC BY-SA 4.0
    │   ├── SKILL.md
    │   ├── SPEC.md
    │   ├── LICENSE
    │   ├── references/*.md        # 17 classes de vulnerabilidade
    │   ├── languages/*.md        # python, javascript
    │   └── infrastructure/docker.md
    ├── gha-security-review/
    │   ├── SKILL.md
    │   └── references/*.md        # 9 classes de ataque em Actions
    ├── django-access-review/
    │   ├── SKILL.md
    │   └── references/*.md        # ORM, views, DRF, tenant isolation
    └── secret-serialization/
        ├── SKILL.md
        ├── SPEC.md
        ├── SOURCES.md
        └── references/*.md        # python, javascript/typescript
```

### claude-code-security-review

```
claude-code-security-review/
├── action.yml
├── README.md
├── LICENSE
├── .claude/commands/security-review.md   # comando /security-review (referência)
├── claudecode/                           # audit, prompts, filtro de FP, testes, evals
├── docs/
├── examples/
└── scripts/
```

### vibe-security-skill

```
vibe-security-skill/
├── LICENSE
├── README.md
├── CONTRIBUTING.md
└── vibe-security/
    ├── SKILL.md
    ├── agents/openai.yaml
    └── references/
        ├── secrets-and-env.md
        ├── database-security.md
        ├── authentication.md
        ├── rate-limiting.md
        ├── payments.md
        ├── mobile.md
        ├── ai-integration.md
        ├── deployment.md
        └── data-access.md
```

### secfoo

```
secfoo/
├── LICENSE
├── README.md
└── plugins/secfoo/skills/
    ├── deployment-readiness/SKILL.md
    ├── prompt-review/SKILL.md
    ├── responsible-ai-compliance/SKILL.md
    ├── sast/SKILL.md
    ├── sca-reachability/SKILL.md
    ├── secret-scanning/SKILL.md
    ├── security-architecture-review/SKILL.md
    ├── third-party-risk-assessment/SKILL.md
    └── threat-modeling/SKILL.md
```

### anthropic-cybersecurity-skills

```
anthropic-cybersecurity-skills/
├── LICENSE
├── README.md
├── SCOPE.md
├── index.json                 # 818 skills: name, description, domain, path
├── ATTACK_COVERAGE.md
├── attack-coverage-detail-1-reconnaissance-to-persistence.md
├── attack-coverage-detail-2-privilege-escalation-to-credential-access.md
├── attack-coverage-detail-3-discovery-to-other.md
├── CITATION.cff
└── SELECAO-APPSEC.md          # seleção derivada desta skill (8 grupos)
```

### snyk-studio-recipes (Fonte 8 #3)
```
snyk-studio-recipes/
├── LICENSE (Apache-2.0)
├── README.md
└── command_directives/synchronous_remediation/skills/snyk-fix/
    ├── SKILL.md
    └── README.md
```
Excluído: restante do repo (installer/, mcp/, scripts/, plugins/, guardrail_directives/, demais skills/comandos, AGENTS.md/CLAUDE.md da raiz, .git/).

### secskills (Fonte 8 #4)
```
secskills/
├── LICENSE (MIT)
├── README.md
├── secskills-core/     # 34 arquivos, 30 skills + ttp-index.json
├── secskills-defense/  # 23 arquivos, 22 skills
└── secskills-offense/  # 52 arquivos, 40 skills
```
Excluído: docs/ (site HTML, 95 arquivos), scripts/ (4 .py), evals/ (2), .claude/skills/ de autoria (2), .claude-plugin/marketplace.json, .github/workflows/validate.yml, CHANGELOG/CONTRIBUTING/ROADMAP/.gitignore, .git/. Corpus bruto de payload/wordlist/senha/web-shell não existe como arquivo nos plugins e não entrou.

### claude-code-owasp (Fonte 8 #5)
```
claude-code-owasp/
├── LICENSE (MIT)
├── README.md
└── .claude/skills/owasp-security/
    ├── SKILL.md
    └── reference/
        ├── config-and-supply-chain.md
        ├── languages.md
        ├── owasp-report.md                 # atualizado pelo usuário (OWASP 2025–2026)
        ├── review-checklist.md
        ├── owasp-top10-2025-detail.md      # detalhe por categoria (adicionado depois)
        ├── owasp-asvs-5-detail.md
        ├── owasp-llm-2026-detail.md
        └── owasp-agentic-2026-detail.md
```
Excluído: CLAUDE.md da raiz, evals/ (19), scripts/test-graders.mjs, .claude-plugin/ (2), .gitignore, .git/. As 4 referências `owasp-*-detail.md` e a edição de `owasp-report.md` são trabalho do usuário incorporado ao original; manifesto recalculado na v5.0.0.

**Não vendorizados (Fonte 8):** #7 Learning Path (repo inacessível), #8 Awesome (sem arquivo LICENSE) e #9 Agentic Framework (sem licença) — só síntese nas Refs. 63–65, mesmo com a ordem "todas originais": sem licença não há direito de cópia.


### awesome-offensive-security-skills (Fonte 9, completo)
```
awesome-offensive-security-skills/
├── LICENSE (Apache-2.0), README.md, index.json (191 skills, 10 domínios)
├── skills/                  # 535 arquivos: 191 skills + _shared/ + 5 README de domínio
│   ├── bug-hunting/ (89 pastas; +1 relatório em bug-bounty-report-writer-extracted/ = 90 no índice)
│   ├── penetration-testing/ (40) · ai-red-teaming/ (25) · red-teaming/ (21)
│   └── incident-response/ (10) · exploit-development/ · forensics-ir/ · malware-analysis/ · osint/ · reconnaissance/ (1 cada)
├── skill-creator/ (17) · tools/ (4) · auto_research/ (3) + auto_research_mutator.py
├── mappings/mitre-attack-mapping.json · .claude-plugin/plugin.json · .github/ (4)
└── install.sh · install.ps1 · generate-index.js · package.json (inertes, proibido executar)
```
Excluído: apenas `.git/`. Inventário completo, status por domínio e tabela das 191 skills na Ref. 70; método e escopo na Ref. 71; roteamento na Ref. 72.


### claude-bughunter (Fonte 10, completo)
478 arquivos: 87 skills (58 hunt-*), 17 comandos, engine/docs/tests/scripts inertes. Síntese: Refs. 74–75.

### supabase-agent-skills (Fonte 11, completo)
61 arquivos (60 do original + symlink CLAUDE.md materializado): 2 skills oficiais Supabase/Postgres. Síntese: Ref. 76.

### audit-code-quality (Fonte 13, completo)
3 arquivos: skill de auditoria de qualidade de código (8 pontos). Síntese: Refs. 79–80.

## Mapa original → ref de síntese

| Original | Ref da blindagem | Tema |
|---|---|---|
| getsentry `security-review` | 51 | Contrato de revisão de código/PR, confiança, escopo, FP |
| anthropics `/security-review` + filtro | 51 | Review de diff, 80%, exclusões, subagente de FP |
| raroque `vibe-security` | 52 | 9 áreas de erro de IA, “nunca confie no cliente” |
| secfoo `threat-modeling` | 53 | STRIDE/LINDDUN, fronteiras, disposição, risco residual |
| secfoo `security-architecture-review` | 53 | Controles, camadas, menor privilégio, CCM v4 |
| getsentry `gha-security-review` | 54 | Pwn request, expression injection, permissões, supply chain de Actions |
| secfoo `deployment-readiness` | 54 | 9 gates de prontidão de deploy |
| secfoo `sast` | 54 | Taint, CWE, vetor CVSS, correção |
| getsentry `secret-serialization` | 55 | Holder × sink, `repr`/`asdict`/`model_dump`/JSON |
| secfoo `secret-scanning` | 55 | Código, config, histórico, docs, rotação |
| getsentry `django-access-review` | 56 | Teste “User A × dado de B”, generalizado |
| secfoo `sca-reachability` | 57 | Inventário, reachability, upgrade |
| secfoo `third-party-risk-assessment` | 57 | Documentos de fornecedor × CCM v4 |
| mukul975 catálogo + seleção | 58 | Roteamento de 818 skills e limites |
| secfoo `prompt-review`, `responsible-ai-compliance` | 40 (triagem) | LLM/agente e governança de IA |
| snyk `snyk-fix` | 60 | Correção validada em lote, com portões da blindagem |
| secskills (3 plugins, 92 skills) | 61 | Pentest autorizado e julgamento ofensivo/defensivo |
| claude-code-owasp `owasp-security` | 62 | Lente OWASP/ASVS/IA agentiva e linguagens |
| secfoo `sast` | 43/54 | Pode complementar Semgrep/CodeQL |
| awesome-offensive-security-skills (191 skills, 10 domínios) | 70–72 | Índice/status item a item, método ofensivo autorizado e roteamento por classe |
| audit-code-quality (8 pontos) | 79–80 | Índice/status e método de auditoria de qualidade de código |

## Regras de leitura

1. `SKILL.md` original é **texto de referência**; não é carregado como skill ativa.
2. `SPEC.md`, `README.md` e `SOURCES.md` explicam intenção, escopo e fontes; leia quando a decisão de método for ambígua.
3. `references/` dos originais é detalhe por classe/linguagem; a ref numerada da blindagem é o resumo operacional.
4. `scripts/`, `action.yml`, workflows e `agents/` **não** são executados por padrão.
5. O `SELECAO-APPSEC.md` é derivado; o catálogo completo não foi copiado.

## Manutenção

- Atualizar uma fonte exige: novo commit pinado, nova cópia (seletiva nas Fontes 6–8, completa nas Fontes 9–11 e 13), atualização deste índice/NOTICE, regeneração do `MANIFEST.sha256`, revisão da ref correspondente (51–65, 70–80) e rodada de `scripts/check-skill.cjs`.
- O `MANIFEST.sha256` cobre todos os arquivos desta pasta, exceto ele mesmo.
