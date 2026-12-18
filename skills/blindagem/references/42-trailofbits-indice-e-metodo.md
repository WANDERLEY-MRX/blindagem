# Referência 42 — Trail of Bits: índice, método e limites (Fonte 5)

> **Fonte 5 — Trail of Bits Skills.** Repositório `trailofbits/skills`, commit `149d7b21f4067765b82e67029730b42d228ef4b4` (2026-12-10), licença **CC-BY-SA-4.0**. Cópia integral em `references/trailofbits-originais/` (47 plugins, 99 `SKILL.md`, 1.660 arquivos do repositório + NOTICE/índice/licença/manifesto = 1.664 na pasta, ~9,7 MB). Atribuição e alterações no `NOTICE.md`; catálogo detalhado no `INDICE-ORIGINAIS.md`. Esta ref é a porta de entrada: ela diz o que foi integrado, onde, como usar e o que ficou fora.

## Por que esta fonte entrou

A blindagem já tinha método de auditoria (Cloudflare), checklist AppSec, zero-trust e especialização de stack. O que faltava era **engenharia de verificação**: como rodar SAST sem vazar telemetria, como refutar um falso positivo com gates, como revisar um diff por blast radius, como caçar variantes de um bug, como medir supply chain além do `npm audit`, como produzir CVSS v4.0 honesto, como provar um patch e como auditar agentes de IA em GitHub Actions. O Trail of Bits cobre exatamente esses buracos.

O ToB **não substitui** a blindagem: ele não tem gate USO TOTAL, ledger de cobertura, vereditos `confirmed/needs_validation/rejected`, relatório em 3 fases, taxonomia única nem regras de correção autorizada. Ele entra como **Fonte 5 — gates técnicos**, aplicada nas fases 1–6.

## As 9 gates da Fonte 5 (a Ref. 42 é a porta de entrada)

| Ref | Gate | Skill(s) ToB | Fase da blindagem |
|---|---|---|---|
| 42 | Porta de entrada: índice, método, limites e regras de uso | (todas; catálogo em `INDICE-ORIGINAIS.md`) | 0 (leitura obrigatória) |
| 43 | SAST operacional (Semgrep, CodeQL, SARIF) | `static-analysis` (semgrep, codeql, sarif-parsing), `semgrep-rule-creator` | 2 (caça) e 4 (validação) |
| 44 | Verificação de falso positivo e triagem | `fp-check`, `vulnerability-triage-brocards` | 3 (priorização) e 4 (validação) |
| 45 | Revisão diferencial e análise de variantes | `differential-review`, `variant-analysis` | 1/2 (DIFF) e 5/6 (pós-correção) |
| 46 | Supply chain de dependências | `supply-chain-risk-auditor` | 2 e 3 |
| 47 | CVSS v4.0 e priorização | `cvss-scoring` | 3 e relatório |
| 48 | Contexto de código, defaults inseguros e sharp edges | `audit-context-building`, `sharp-edges`, `insecure-defaults` | 1 e 2 |
| 49 | GitHub Actions com agentes de IA | `agentic-actions-auditor` | 2 (CI/CD) |
| 50 | Correção provada, regressão e testes profundos | `patching-bugs`, `post-patch-validation`, `regression-hunt`, `property-based-testing`, `mutation-testing`, `testing-handbook-skills` | 5 e 6 |

**Regra de uso:** toda auditoria STANDARD/DEEP passa pelas 9 gates, marcando `APLICADA` ou `N/A` com justificativa no gate USO TOTAL. Em perfil DIFF, as gates passam sobre o perímetro da mudança e as superfícies de gatilho. Gate não passada não é “atalho”: é auditoria incompleta declarada.

## O que foi integrado, o que é ponteiro e o que ficou fora

O catálogo completo, plugin por plugin, está em `references/trailofbits-originais/INDICE-ORIGINAIS.md`. Resumo:

- **Integrado em ref própria (9 gates):** static-analysis, fp-check, vulnerability-triage-brocards, differential-review, variant-analysis, semgrep-rule-creator, supply-chain-risk-auditor, cvss-scoring, audit-context-building, sharp-edges, insecure-defaults (taxonomia), agentic-actions-auditor, patching-bugs, post-patch-validation, regression-hunt, property-based-testing, mutation-testing, testing-handbook-skills (triagem).
- **Ponteiro em triagem existente:** c-review, rust-review, zeroize-audit, constant-time-analysis, dwarf-expert, firebase-apk-scanner, burpsuite-project-parser, yara-authoring, spec-to-code-compliance, trailmark (opcional), second-opinion (opcional), dimensional-analysis (opcional).
- **Fora do escopo declarado:** building-secure-contracts e entry-point-analyzer (smart contracts), writing-lean-proofs (provas formais), modern-cpp/modern-python (boas práticas de dev), code-improver, devcontainer-setup, gh-cli, git-cleanup, github-triage, goal-prompt, open-sourcing, review-walkthrough, culture-index, let-fate-decide, chrome-mcp-troubleshooting (ferramentas de desenvolvimento, não de auditoria).

**Por que não integrar tudo:** a blindagem é uma skill de AppSec para a stack real do usuário (Next.js/React, Vite, Supabase, Vercel/Lovable, backend serverless/Neon). Smart contracts, Lean, fuzzing nativo pesado e ferramentas de dev não pertencem ao núcleo; entram como triagem ou ponteiro, com limite declarado. A cópia integral fica disponível para consulta, mas não vira 99 skills ativas.

## Regras de uso dos originais

1. **Original é detalhe, não regra.** Onde o ToB divergir do `SKILL.md` da blindagem, vale a blindagem (precedência P0).
2. **Nada de execução automática.** Scripts, workflows, agentes e comandos do ToB não rodam sozinhos. Execução de código de terceiro só com autorização, sandbox e os controles da seção “Segurança de execução”.
3. **Sem instalação e sem rede por padrão.** Vários scripts usam `uv`, `gh`, registry do Semgrep e APIs externas. Sem autorização: registrar a limitação e usar o passo manual equivalente (Ref. 19).
4. **Saída de ferramenta é pista.** Todo achado do ToB passa pela validação adversarial (Refs. 01/44) antes de virar `confirmed`.
5. **Formato Claude Code não é formato OpenCode.** `agents/`, `workflows/`, `commands/` e `allowed-tools` do original não são importados; a síntese já removeu essa dependência.
6. **Não criar `SKILL.md` na raiz desta pasta.** Os `SKILL.md` originais ficam aninhados em `plugins/**/skills/**/` e são texto de referência; a descoberta de skills do OpenCode varre `<raiz>/<nome>/SKILL.md`, não recursivamente dentro de `references/`.

## Segurança de execução (vale para toda a Fonte 5)

- Inspeção de código e leitura de referência: somente leitura.
- Rodar Semgrep/CodeQL/testes/fuzzers do alvo: só em sandbox com rede controlada, ambiente limpo, alvo somente leitura, escrita em scratch e limites de CPU/memória/tempo/disco. Sem isso, `needs_validation` com o fato que falta.
- Sem telemetria: Semgrep sempre com `--metrics=off`; CodeQL e coletores sem envio de dados; nenhuma ferramenta recebe código, segredo ou dado pessoal do projeto sem autorização.
- Sem instalar dependência no projeto auditado; sem deixar build baixar pacote; sem testar endpoint em produção; sem identidade/dado real.

## Rationalizations to reject (meta-regra do ToB)

O ToB ensina a nomear e rejeitar desculpas de produtividade. Na blindagem, elas valem para todas as gates:

| Desculpa | Por que está errada | Ação |
|---|---|---|
| “É só um padrão perigoso, reporta” | Reconhecer padrão não é analisar | Traçar fluxo de dados até o sink |
| “Já vi esse código vulnerável em outro lugar” | Cada contexto tem validação, callers e proteções diferentes | Verificar esta instância, não a memória |
| “O scanner apontou, então é achado” | Ferramenta é pista, não veredito | Passar pela Ref. 44 |
| “Pulei a verificação para ser rápido” | Sem prova não há `confirmed` | Completar a gate ou rebaixar |
| “É claramente crítico” | LLM tende a ver bug e inflar severidade | Diabo da guarda + evidência (Ref. 44) |
| “O CVE é alto, logo é grave aqui” | CVSS é fórmula, não veredito de risco local | Brocards + contexto (Ref. 44/47) |

## Licença e atribuição

- O material copiado é **CC-BY-SA-4.0**. A blindagem dá atribuição ao Trail of Bits, indica a licença e registra as alterações no `README.md` e no `NOTICE.md`.
- Se a blindagem for distribuída com conteúdo adaptado do ToB, a obra derivada deve ser compartilhada sob CC-BY-SA-4.0 (ou compatível). Uso pessoal, sem distribuição, não aciona a cláusula.
- Proveniência de terceiros dentro do repo (brocards de `vulnbrocards.com`; Testing Handbook de `appsec.guide`) está preservada nos originais. Ao reutilizar esses trechos, conferir a fonte citada.

## Limites desta fonte

- **O que ela prova:** que o método de verificação do ToB foi aplicado — SAST com escopo declarado, FP refutado com gates, diff com blast radius, variantes caçadas, supply chain medida, CVSS com vetor, patch provado.
- **O que ela NÃO prova:** que o projeto está seguro, que o scanner cobriu tudo, que o fornecedor de dependência é confiável ou que um patch não tem regressão fora do escopo testado. Cobertura de ferramenta não é ausência de risco.
- **Manutenção:** o retrato é do commit `149d7b2`. Atualizar o ToB exige novo commit, novo `MANIFEST.sha256`, revisão das refs 42–50 e rodada de `scripts/check-skill.cjs`.
