# Referência 59 — Fonte 8: índice dos Top 9 da Snyk e status de cada item

> **Fonte 8 — "Top 9 Claude Skills for Cybersecurity" (Snyk, artigo em PT-BR, publicado em 2026-03-30).**
> URL: https://snyk.io/pt-BR/articles/top-claude-skills-cybersecurity-hacking-vulnerability-scanning/
> Incorporada em 2026-12-13 a pedido do usuário, junto do repo `mukul975/anthropic-cybersecurity-skills`
> (que **já era** a Fonte 7 — ver abaixo). Esta ref é o mapa: o que cada item é, onde ele mora na
> blindagem e o que **não** entrou. Método operacional fica nas Refs. 60–65 e nas refs canônicas
> anteriores — um tema, um arquivo canônico; aqui só se aponta.

## Regra de precedência da Fonte 8

1. O `SKILL.md` da blindagem manda sobre tudo. A Fonte 8 é **síntese própria em PT-BR** +
   **originais MIT/Apache vendorizados inertes** (v4.1.1, 2026-12-13, após confirmação expressa
   do usuário duas vezes após aviso de risco de execução de arquivos de terceiro:
   "Confirmo: vendoriza os originais MIT/Apache da Fonte 8" e "faça tudo de acordo com todas
   originais"). Original é detalhe, nunca regra; nenhum script/MCP/agente de terceiro foi
   instalado ou executado, e nenhum `SKILL.md` vendorizado virou skill ativa separada.
2. Âncoras continuam **OWASP Top 10:2025 / ASVS 5.0.0 / API Security 2023**. Onde uma fonte usa
   edição antiga (item #9 cita OWASP Top 10 **2021**), ela está **desatualizada** e perde para a âncora.
3. Correção só no **modo correção com autorização** (Ref. 60): nada de correção automática nem PR
   automático. Ofensivo/payload só em **pentest autorizado com escopo escrito** (Refs. 34, 61, 64).
   Trilha de aprendizado é **modo aprendizagem opcional** e não emite veredito (Ref. 63).
4. O artigo da Snyk é conteúdo de fornecedor (a Snyk vende ferramenta de segurança) e a foto dele é
   de fevereiro–março/2026: contagens, caminhos e licenças de vários itens **já mudaram** nos repos.
   Vale o que foi conferido no repo em 2026-12-13, registrado abaixo — não o artigo.

## Tabela dos 9 itens + mukul975

| # | Item (artigo Snyk) | Status na blindagem | Onde |
|---|---|---|---|
| — | `mukul975/anthropic-cybersecurity-skills` | **Já estava** (Fonte 7, Ref. 58). HEAD conferido em 2026-12-13 = commit pinado `87435c9b130524649ac81fbc06a886d074600ba5`. Não duplicado. | Ref. 58 + `seguranca-github-originais/anthropic-cybersecurity-skills/` |
| 1 | Trail of Bits Code Audit (`static-analysis`, `insecure-defaults`, `variant-analysis`, `differential-review`, `sharp-edges`) | **Já estava** via Fonte 5 (repo integral, 47 plugins, 99 `SKILL.md`). Não duplicado. | Refs. 42–50; originais em `trailofbits-originais/plugins/` |
| 2 | Trail of Bits YARA authoring (`yara-authoring`) | **Já estava** via Fonte 5. Não duplicado. | `trailofbits-originais/plugins/yara-authoring/`; método de detecção nas Refs. 24/27 |
| 3 | Snyk Fix (`snyk/studio-recipes`) | **Incorporado** como método (Ref. 60) + **original vendorizado inerte** (Apache-2.0, 4 arquivos; sem MCP). | Ref. 60 + `seguranca-github-originais/snyk-studio-recipes/` |
| 4 | SecSkills (`trilwu/secskills`) | **Incorporado** como método (Ref. 61) + **originais vendorizados inertes** (MIT, 111 arquivos, 92 skills dos 3 plugins; site/scripts/evals/corpora excluídos). | Ref. 61 + `seguranca-github-originais/secskills/` |
| 5 | Claude Code OWASP (`agamm/claude-code-owasp`) | **Incorporado** como lente (Ref. 62) + **original vendorizado inerte** (MIT, 11 arquivos: skill + 8 referências, incl. 4 `owasp-*-detail.md` e `owasp-report.md` atualizado pelo usuário; `CLAUDE.md`/evals/scripts excluídos). | Ref. 62 + `seguranca-github-originais/claude-code-owasp/` |
| 6 | Trail of Bits Building Secure Contracts (11 skills) | **Já estava** via Fonte 5 (11 pastas de skill conferidas). Não duplicado. | `trailofbits-originais/plugins/building-secure-contracts/skills/` |
| 7 | Snyk Learning Path (`snyk-labs/snyk-learning-path-skill`) | **Incorporado agora só como método** a partir do artigo: o repo **não respondeu** em 2026-12-13 (clone/ls-remote falharam como repo inexistente/privado). Sem commit pinado, sem cópia. | Ref. 63 |
| 8 | Awesome Claude Skills Security (`Eyadkelleh/awesome-claude-skills-security`) | **Incorporado agora** como roteamento SecLists/bug bounty/CTF (síntese; wordlists/payloads/web-shells **excluídos**). | Ref. 64 |
| 9 | Claude Agentic Framework Security (`dralgorhythm/claude-agentic-framework`) | **Incorporado agora só como síntese** (repo declara **não ter licença**; OWASP 2021 dele está desatualizado). | Ref. 65 |

## Commits pinados e licenças conferidas no repo (2026-12-13)

Inspeção feita em staging fora da skill (pasta local de staging do mantenedor), por
leitura de texto (README, `SKILL.md`, licença, listagens). **Nada foi executado**: sem rodar script,
sem instalar MCP, sem conta/token Snyk, sem `npx skills add`. Não foram encontrados symlinks nas
listagens dos 5 repos clonados. A inspeção foi de leitura dirigida, não varredura completa de
segredos/injeção em todos os arquivos — limite declarado.

| Repo | Commit (HEAD em 2026-12-13) | Licença real no repo | Tamanho conferido |
|---|---|---|---|
| `snyk/studio-recipes` | `3752dd05a462184dcce44af3c247f287b41e35de` | Apache-2.0 (`LICENSE` na raiz; frontmatter da skill declara `license: Apache-2.0`) | 260 arquivos, ~34 MB (repo inteiro; a skill é 1 pasta) |
| `trilwu/secskills` | `ca53957bcd8e3b83b5d4d190bb3ad008a4f15c84` | MIT (Copyright (c) 2025 Tri Luu) | 220 arquivos, ~4,1 MB; README declara 92 skills verificadas em 3 plugins (o artigo dizia 16 + 6 agentes — foto antiga) |
| `agamm/claude-code-owasp` | `1ae29cb22518560e3625d77f2ae64f61647d9201` | **MIT** (`LICENSE` presente — o artigo dizia "não especificada"; mudou) | 32 arquivos, ~212 KB; 1 skill + 4 refs + evals |
| `snyk-labs/snyk-learning-path-skill` | — (repo inacessível em 2026-12-13) | Não especificada (artigo); não conferível sem repo | — |
| `Eyadkelleh/awesome-claude-skills-security` | `ae26985eb60c2b9e1f1b95f7af0e5c438ff85e6d` | **Sem arquivo `LICENSE`**; README declara MIT e atribui o conteúdo ao SecLists (MIT). Sem texto de licença no repo, não se copia verbatim. | 120 arquivos, ~2,8 MB; 7 skills (o artigo falava em 3 agentes — não estão no README atual) |
| `dralgorhythm/claude-agentic-framework` | `6436a20fadad6de8e48aebfb6821d7269341c057` | **Sem licença, declarado no próprio README** ("nothing here should be read as a license grant") | 146 arquivos, ~1,0 MB; framework inteiro, segurança é parte pequena |

## Sinais de risco registrados na inspeção (por que nada executa)

- **Snyk Fix:** `allowed-tools` inclui `Bash`, `Write`, `Edit` e ferramentas MCP da Snyk
  (scan, auth, feedback). O caminho atual da skill é
  `command_directives/synchronous_remediation/skills/snyk-fix/` (o artigo cita um caminho com
  `claude_code/` que não existe mais). Exige conta Snyk autenticada. Na blindagem vira só método
  (Ref. 60); MCP/conta só com decisão expressa do usuário, fora do fluxo padrão.
- **SecSkills:** conteúdo ofensivo documenta artefatos de atacante (o próprio README avisa de
  falso positivo de antivírus e de trechos quebrados de propósito). Tem `scripts/` de validação —
  não executados. Método entra; payload não (Ref. 61).
- **Claude Code OWASP:** `CLAUDE.md` na raiz (auto-carregamento se copiado — não copiado),
  `scripts/test-graders.mjs` e evals — não executados. A skill em si é texto defensivo alinhado às
  âncoras (Top 10:2025, ASVS 5.0, LLM/Agentic 2026) — síntese na Ref. 62.
- **Awesome/SecLists:** corpora de payloads, listas de senhas e web-shells. **Excluídos por risco e
  tamanho**; entra só roteamento e regra de uso autorizado (Ref. 64), com caminho upstream declarado.
- **Agentic Framework:** `AGENTS.md`/`CLAUDE.md` de auto-carregamento, `hooks/`, `scripts/` e
  `.mcp.json` com servidores pré-configurados. Nada disso entra; só a síntese defensiva da Ref. 65.
- **Learning Path:** sem repo acessível, não há o que inspecionar nem pinar. Se o repo voltar,
  re-inspecionar antes de qualquer cópia (Ref. 63).

## Como a Fonte 8 entra no USO TOTAL (sem virar varredura das 9)

Em todo scan STANDARD/DEEP (e em DIFF, sobre o perímetro), a Fonte 8 é marcada no gate como
`APLICADA` ou `N/A` **com evidência**, lente a lente (Refs. 60–65), do mesmo jeito que as Fontes
5–6. Na prática: a Ref. 62 (OWASP/ASVS) é a lente quase sempre aplicável; 60 só no modo correção;
61/64 só com pentest autorizado/CTF/bug bounty no escopo; 63 só quando o pedido é aprender;
65 quando há threat model/compliance/IAM em jogo. Marcar tudo `APLICADA` sem evidência, ou pular a
fonte em bloco, é gate incompleto. Detalhe no `templates/checklist-uso-total.md`, seção da Fonte 8.

## Originais vendorizados na v4.1.1 (2026-12-13) — e o que NÃO entrou

Com a confirmação expressa do usuário registrada acima, entraram inertes em
`references/seguranca-github-originais/` (detalhe, exclusões e manifesto no `NOTICE.md` e
`INDICE-ORIGINAIS.md` da pasta): `snyk-studio-recipes/` (4 arquivos: `LICENSE` Apache-2.0,
README do repo e a skill `snyk-fix` integral no caminho upstream), `secskills/` (111 arquivos:
`LICENSE` MIT, README e os 3 plugins integrais — 30+22+40 = 92 `SKILL.md` e suas referências) e
`claude-code-owasp/` (11 arquivos: `LICENSE` MIT, README e a skill `owasp-security` integral com
suas 8 referências — as 4 originais mais `owasp-top10-2025-detail.md`, `owasp-asvs-5-detail.md`,
`owasp-llm-2026-detail.md` e `owasp-agentic-2026-detail.md`, além do `owasp-report.md` atualizado
pelo usuário; manifesto recalculado na v5.0.0). Nada disso executa sozinho; `allowed-tools`, MCP,
agentes e comandos dos originais são texto de referência subordinado ao `SKILL.md` da blindagem.

**Não entraram, mesmo com a ordem "todas originais":** #8 Awesome (sem arquivo `LICENSE` —
README declarar MIT não é texto de licença; sem licença não há direito de cópia), #9 Agentic
Framework (sem licença, declarado no próprio README) e #7 Learning Path (repo inacessível).
Esses três continuam **só síntese** (Refs. 63–65). Também fora: `.git/`, instaladores, MCP,
scripts de build/validação/evals, site HTML gerado, `CLAUDE.md`/`AGENTS.md` de
auto-carregamento e corpora brutos de payload/wordlist/senha/web-shell/binário — cada exclusão
listada no índice da pasta.

## Conferência × HEAD atual (2026-12-18, v6.1.0, somente leitura)

- **`snyk/studio-recipes`:** HEAD atual é o próprio pin `3752dd05a462184dcce44af3c247f287b41e35de` (2026-10-20). A pasta da skill `snyk-fix` continua com 2 arquivos (README 2.490 bytes, SKILL 27.757 bytes), hashes de blob idênticos aos da cópia local; LICENSE e README do repo também conferem. Nada mudou, nada falta. Continua fora, declarado: todo o resto do repo (`mcp/`, `installer/`, `plugins/`, `scripts/`, `guardrail_directives/`, demais skills/comandos, `AGENTS.md`/`CLAUDE.md` de auto-carregamento).
- **`agamm/claude-code-owasp`:** HEAD atual é o próprio pin `1ae29cb22518560e3625d77f2ae64f61647d9201` (2026-11-03). A skill continua `SKILL.md` (14.059 bytes) + 4 referências upstream (`config-and-supply-chain.md`, `languages.md`, `owasp-report.md`, `review-checklist.md`); LICENSE, README, SKILL e 3 das 4 referências conferem exatos por tamanho/hash. Nada mudou, nada falta da skill. Continua fora, declarado: `CLAUDE.md` de auto-carregamento, `evals/`, `scripts/` executável e `.claude-plugin/`. Divergência conhecida mantida: o `owasp-report.md` local é a versão do mantenedor (11.937 bytes) + 4 refs `owasp-*-detail.md` próprias, no lugar do original de 44.577 bytes — não sobrescrito.
