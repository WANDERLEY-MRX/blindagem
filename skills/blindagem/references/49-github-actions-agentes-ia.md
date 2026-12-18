# Referência 49 — GitHub Actions com agentes de IA (Fonte 5)

> **Gate 49 da Fonte 5 — Trail of Bits.** Síntese de `agentic-actions-auditor` (9 vetores A–I), commit `149d7b2`, CC-BY-SA-4.0. Original em `references/trailofbits-originais/plugins/agentic-actions-auditor/`. Aplica-se à Fase 2 (CI/CD) e à Fase 4 (validação). Para GitHub Actions **sem** agente de IA, use a Ref. 58 (Fonte 6).

## O que esta gate resolve

Um workflow que dá a um agente de IA permissão de ler issue/PR, rodar shell e comentar no repositório é uma **fronteira de confiança nova**: texto de estranho vira instrução, e instrução vira ação com token e segredo. O ToB catalogou 9 vetores de injeção/abuso específicos desse cenário.

A gate é **análise estática**; não testa prompt injection em runtime. Achado é candidato até a Ref. 44.

## 1. Ações de IA conhecidas

| `uses:` | Tipo |
|---|---|
| `anthropics/claude-code-action` | Claude Code Action |
| `google-github-actions/run-gemini-cli` | Gemini CLI |
| `google-gemini/gemini-cli-action` | Gemini CLI (legado/arquivado) |
| `openai/codex-action` | OpenAI Codex |
| `actions/ai-inference` | GitHub AI Inference |

Case pelo prefixo antes do `@`; a versão/ref depois não importa para identificar a ação. Considere também **composite actions** locais (`./path/action.yml`) e **reusable workflows** (`uses:` no nível do job) que escondem a ação de IA um nível abaixo. Resolva **um nível**; referências mais profundas ficam como não resolvidas no relatório.

## 2. Gatilhos que expõem o workflow

| Gatilho | Risco |
|---|---|
| `pull_request_target` | Roda no contexto da base, com segredos; qualquer pessoa pode abrir PR |
| `issue_comment` | Corpo do comentário é input do atacante |
| `issues` | Título/corpo da issue são input do atacante |
| `pull_request` de fork | Código do PR é não confiável; segredos normalmente não passam, mas o checkout pode |
| `workflow_dispatch` | Input manual; se o workflow é acionado por usuário sem confiança, ainda é input |
| `workflow_run` | Herda contexto privilegiado de outro workflow; cuidado com artifact poisoning |
| `push` em branch de contributor | Código não revisado chega ao runner |

**Regra:** `pull_request_target` + checkout do head do PR é a combinação clássica de pwn request. Sem checkout do head, o risco muda; ainda assim, o corpo do PR pode chegar ao prompt.

## 3. Modelo de dados do ataque

```
texto controlado pelo atacante
  → github.event.* (body, title, comment, head_ref, label, ...)
  → env: / prompt / arquivo / saída de CLI
  → agente de IA (prompt injection)
  → ferramenta (shell, edit, fetch, MCP)
  → token, segredo, código, comentário, PR, deploy
```

O dado pode passar por **env var intermediary** (o YAML do prompt não mostra `${{ }}`), por **fetch em runtime** (`gh issue view`), por **log de erro** ou por **subshell**. Revisar só a string do prompt é o erro mais comum.

## 4. Os 9 vetores

| Vetor | Nome | Checagem rápida | Correção |
|---|---|---|---|
| **A** | Env Var Intermediary | `env:` com `${{ github.event.* }}` e o prompt lê o nome da env | Não passe dado bruto; sanitize ou busque via API com allowlist |
| **B** | Direct Expression Injection | `${{ github.event.* }}` dentro de `prompt`/`system-prompt` | Remova a expressão; passe dado por arquivo tratado ou não passe |
| **C** | CLI Data Fetch | `gh issue view`, `gh pr view`, `gh api` no texto do prompt | Não instrua o agente a buscar conteúdo arbitrário; limite o campo e o repositório |
| **D** | PR Target + Checkout | `pull_request_target` + `checkout` com `ref` do head do PR | Nunca faça checkout do head em `pull_request_target`; separe workflow sem segredo |
| **E** | Error Log Injection | Log de CI/build/`workflow_dispatch` vai ao prompt | Trate log como não confiável; remova conteúdo do atacante; allowlist |
| **F** | Subshell Expansion | Ferramenta permitida aceita `$()`/backticks (ex.: `echo`) | Restrinja ferramentas; desabilite shell; allowlist de comandos exatos |
| **G** | Eval of AI Output | `eval`, `exec`, `$()` em `run:` consumindo `steps.*.outputs.*` | Nunca execute saída de IA; trate como texto; use JSON schema e validação |
| **H** | Dangerous Sandbox | `danger-full-access`, `Bash(*)`, `--yolo`, `safety-strategy: unsafe` | Sandbox read-only/workspace-write; ferramentas mínimas; sem rede |
| **I** | Wildcard Allowlist | `allowed_non_write_users: "*"`, `allow-users: "*"` | Lista nominal; exigir write/approval; não deixar qualquer usuário acionar |

**H e I não são injeção sozinhas.** São amplificadores: sem vetor A–G coexistente, no máximo INFO/LOW. Com injeção, elevam a severidade.

## 5. Contexto a capturar por step de IA

### 5.1 Configuração da ação

**Claude Code Action:** `prompt`, `direct_prompt`, `override_prompt`, `claude_args`, `allowed_tools`, `disallowed_tools`, `custom_instructions`, `allowed_non_write_users`, `allowed_bots`, `settings`, `trigger_phrase`.

**Gemini CLI:** `prompt`, `settings`, `gemini_model`, `extensions`.

**OpenAI Codex:** `prompt`, `prompt-file`, `sandbox`, `safety-strategy`, `allow-users`, `allow-bots`, `codex-args`.

**GitHub AI Inference:** `prompt`, `model`, `token`.

### 5.2 Workflow

- `on:` (todos os gatilhos);
- `permissions:` no workflow e no job;
- `env:` no workflow, job e step;
- `secrets:` e `with: token`;
- `runs-on` (self-hosted?);
- `container`/`services`;
- `uses:` de actions de terceiros (pin por SHA?);
- `checkout` com `ref`, `fetch-depth`, `persist-credentials`;
- cache/artifact e quem pode escrever.

## 6. Método de auditoria

1. **Descubra** `.github/workflows/*.yml` e `*.yaml` na raiz. Não varra subdiretórios/vendored.
2. **Identifique** steps de IA e reusable workflows/composite actions que os escondem (1 nível).
3. **Capture** o contexto acima para cada instância.
4. **Analise** os 9 vetores, com o modelo de dados e o gatilho.
5. **Valide** antes de reportar: o dado é realmente controlado pelo atacante? O caminho chega ao prompt? A permissão/segredo está exposta? Há mitigação que elimina?
6. **Reporte** por workflow/step, com severidade contextual.

## 7. Severidade contextual

Sobe:

- gatilho externo (`pull_request_target`, `issue_comment`, `issues`);
- sandbox perigoso (`danger-full-access`, `Bash(*)`, `--yolo`);
- allowlist `*`;
- `contents: write`, `pull-requests: write`, `id-token: write` no job do agente;
- segredos de produção disponíveis;
- injeção direta (B) ou eval de saída (G).

Desce:

- gatilho interno (`push` de maintainer, `workflow_dispatch` restrito);
- sandbox read-only, ferramentas mínimas;
- token read-only, sem segredos;
- allowlist nominal;
- caminho indireto que exige múltiplos hops e validação.

`H`/`I` sem injeção: Info/Low. Injeção + sandbox perigoso + token write: High/Critical.

## 8. Hardening de referência

- **Permissões mínimas** no workflow e no job; `contents: read` por padrão; eleve só o step que precisa.
- **Pin de actions por SHA** (não tag móvel); Dependabot para atualizar.
- **Nunca** `pull_request_target` + checkout do head; se precisar comentar em PR de fork, use `workflow_run` sem segredo e com artifact tratado.
- **Não** coloque segredo no job do agente; se inevitável, environment protegido com aprovação e escopo mínimo.
- **Sanitize/allowlist** de `github.event.*`; não monte prompt com body/title/comment cru.
- **Ferramentas mínimas**: sem shell livre; allowlist de comandos exatos; sem `eval`; sem rede se não precisar.
- **Sandbox**: read-only/workspace-write; sem `danger-full-access`; sem `--yolo`.
- **Allowlist nominal** de usuários/bots; não `*`.
- **Nunca execute** `steps.*.outputs.*` de IA em `run:` sem validação de schema e sem tratar como texto.
- **MCP servers** fixados, com allowlist de ferramentas e sem credencial ampla.
- **Logs**: não ecoe segredo; mask; retenção mínima.
- **Revisão humana** para PRs gerados por agente; branch protection e CODEOWNERS.

O template `templates/github-actions-security.yml` traz a base de permissões/pin; ele não cobre a configuração de cada ação de IA.

## 9. Formato de achado

```
AGENTIC-ACTIONS — <workflow> — <job.step>
Vetor: A–I
Ação: <uses>
Gatilho: <on>
Dado do atacante: <campo>
Caminho: 1) ... 2) ... 3) ...
Configuração: sandbox, tools, allowlist, permissions, secrets
Impacto: ...
Mitigação existente: ...
Severidade: High/Medium/Low/Info — <fatores>
Correção: ...
```

## 10. Checklist da gate 49

- [ ] Workflows da raiz descobertos
- [ ] Ações de IA identificadas por prefixo; composite/reusable resolvidos 1 nível
- [ ] Gatilhos e inputs controlados pelo atacante mapeados
- [ ] `env:` e prompt verificados (vetor A e B)
- [ ] CLI fetch, logs e subshell considerados (C, E, F)
- [ ] `pull_request_target` + checkout do head verificado (D)
- [ ] `eval`/exec de saída de IA verificado (G)
- [ ] Sandbox e allowlist verificados (H, I)
- [ ] Permissões, segredos e token avaliados
- [ ] Cada achado validado contra o modelo de dados (Ref. 44)
- [ ] Severidade contextual, não por nome do vetor
- [ ] Limitações (runtime não testado, cross-file > 1 nível) declaradas

## 11. Limites

- É análise estática: não prova que o prompt injection funciona em runtime.
- Expressões podem chegar ao agente por caminhos que o YAML não mostra (API, arquivo, MCP, ferramenta).
- A ação pode mudar de nome/inputs entre versões; confira a versão fixada.
- Resolução de reusable workflow remoto depende de acesso/rede; sem isso, `needs_validation`.
- Achado em workflow não prova comprometimento passado; procure logs/artifacts se houver suspeita.
