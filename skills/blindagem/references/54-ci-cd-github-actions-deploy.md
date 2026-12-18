# Referência 54 — CI/CD, GitHub Actions e prontidão de deploy (Fonte 6)

> **Fonte 6 — revisão de código, PR e arquitetura.** Síntese de `getsentry/skills` → `gha-security-review` (Apache-2.0, commit `a582c51e`), `secfoo` → `deployment-readiness` e `sast` (MIT, commit `e59fcca2`). Originais em `references/seguranca-github-originais/getsentry-skills/skills/gha-security-review/` e `.../secfoo/plugins/secfoo/skills/`. Aplica-se às Fases 1, 2 e 6; complementa a Ref. 49 (agentes de IA em Actions) e a Ref. 46 (supply chain).

## O que esta fonte resolve

A blindagem já tratava “infra/CI-CD” no checklist (Ref. 02 §10) e supply chain (Ref. 46). Faltava o **ataque concreto** em GitHub Actions e o **gate de prontidão de deploy**:

- um workflow aparentemente inofensivo pode dar shell e token de escrita a qualquer pessoa que abra um PR de fork;
- “passou no CI” não significa que o pipeline tem gate de segurança bloqueante;
- deploy sem health check, rollback e observabilidade é risco operacional, não só de código.

**Regra-mãe:** em GitHub Actions, reporte só o que um **atacante externo sem write access** consegue explorar. Se o ataque exige `workflow_dispatch`, push em branch protegida ou acesso de maintainer, não é vulnerabilidade do workflow — é risco de insider, outro escopo.

---

# Parte A — GitHub Actions: threat model e classes de ataque

## A.1 Superfície a revisar

- `.github/workflows/*.yml`;
- `action.yml` / `action.yaml` (composite actions do repo);
- `.github/actions/*/action.yml` (actions locais reutilizáveis);
- arquivos que o workflow carrega: `CLAUDE.md`, `AGENTS.md`, `Makefile`, scripts em `.github/`;
- `permissions:`, secrets, environments, runners e cache/artifacts.

Fora do escopo: workflow de outro repositório (só registre a dependência) e permissão de instalação do GitHub App.

## A.2 As 8 classes que importam

| Classe | Gatilho/padrão | O que o atacante consegue | Ref. interna |
|---|---|---|---|
| **Pwn request** | `pull_request_target` + checkout do código do PR | Rodar código do fork com o token/secret do workflow base | `pwn-request.md` |
| **Comando por comentário** | `issue_comment` com parsing de `/comando` | Injetar argumentos e executar ação privilegiada | `comment-triggered-commands.md` |
| **Injeção de expressão** | `${{ github.event.* }}` dentro de `run:` | Interpolar input em shell; quebra de quoting vira comando | `expression-injection.md` |
| **Escalada de credencial** | PAT, deploy key, `GITHUB_TOKEN` com `write`, OIDC mal escopado | Sair do workflow para o repo/organização/cloud | `credential-escalation.md` |
| **Prompt injection via CI** | Checkout de PR + agente que lê config/issue/comment | Agente obedece instrução do atacante e executa ferramenta | `ai-prompt-injection-via-ci.md` |
| **Supply chain de action** | Action de terceiro sem pin por SHA, tag móvel | Tag trocada executa código novo no seu pipeline | `supply-chain.md` |
| **Permissões e secrets** | `permissions: write-all`, secret em workflow amplo | Token além do necessário; segredo exposto a passo não confiável | `permissions-and-secrets.md` |
| **Runner/infra** | Self-hosted runner, cache/artifact envenenado | Persistência entre jobs, roubo de credencial do host | `runner-infrastructure.md` |

## A.3 O achado só existe com 5 elementos

Para cada HIGH, prove:

1. **Entry point** — como o atacante entra (PR de fork, comentário, nome de branch…);
2. **Payload** — o que ele envia (YAML, string, arquivo);
3. **Mecanismo de execução** — como o payload roda (expansão de expressão, checkout + script…);
4. **Impacto** — o que ele ganha (token, escrita no repo, secret, cloud);
5. **PoC sketch** — passos concretos.

Faltou um elemento? `MEDIUM` / needs verification, não `confirmed`.

## A.4 Padrões seguros que merecem crédito (e que o auditado deve ter)

- `permissions:` mínimo explícito, começando por `contents: read`;
- actions de terceiro pinadas por **SHA completo**, não tag;
- `pull_request` (não `pull_request_target`) para rodar código não confiável;
- nunca combinar checkout de código do PR com secrets/PAT no mesmo job;
- separar workflow de build (sem segredo) do de deploy (com environment protection);
- OIDC de curta duração em vez de chave cloud estática;
- `environment` com aprovação para produção;
- não usar self-hosted runner para PR de fork;
- não logar `${{ secrets.* }}` nem `env` inteiro;
- `persist-credentials: false` no checkout quando não precisa de push.

## A.5 Integração com a Ref. 49

A Ref. 49 cobre o caso específico de **agentes de IA dentro do CI** (prompt injection, ferramenta com escopo amplo, ação autônoma). Esta parte cobre o workflow clássico. Quando o repo usa Claude Code/GitHub Action com agente:

1. aplique as 8 classes acima;
2. aplique a Ref. 49 ao agente;
3. trate issue/comment/PR como input não confiável — o agente não pode obedecer texto do repositório.

O aviso do Anthropic vale aqui: a action de review **não é hardened contra prompt injection** e só deve rodar em PR confiável. Em repo público, exija aprovação de maintainer para workflow de fork.

---

# Parte B — Prontidão de deploy: 9 gates

| # | Gate | O que verificar | Evidência de PASS |
|---|---|---|---|
| 1 | **CI/CD security gates** | SAST, SCA e secret scanning rodam antes de merge/deploy? São bloqueantes ou só advisory? | Job obrigatório no branch protection; falha impede merge |
| 2 | **Segredos** | Segredo commitado? Vault/parameter store ou `.env` no repo? | Nenhum segredo no código/histórico; injeção pelo provedor |
| 3 | **Health & rollback** | Health/readiness/liveness? Rollback documentado ou automatizado? | Endpoint + estratégia testada |
| 4 | **Observabilidade** | Log estruturado, métrica, alerta para incidente/outage? | Alerta de erro/auth/5xx com dono |
| 5 | **IaC** | IAM mínimo, segmentação, recurso público indevido? | Policy escopada; bucket/DB privado |
| 6 | **Rate limit/DoS** | Endpoint público protegido contra abuso? | Limite no edge/API; custo de IA com teto |
| 7 | **Backup/DR** | Backup de dado persistente? Restore testado? | Rotina + teste de restore |
| 8 | **Dependências** | Versões pinadas? SBOM? | Lockfile + inventário |
| 9 | **Container** | Non-root, base mínima, sem build tool/segredo na camada final? | Dockerfile com `USER` e multi-stage |

Em landing page estática, vários gates são `N/A` com justificativa (“sem banco, sem container, sem dado persistente”). Não invente gate para preencher tabela; não pule gate que se aplica.

---

# Parte C — SAST de código: taint, CWE e vetor CVSS

O `sast` do secfoo é a lente de código que complementa a Ref. 43 (Semgrep/CodeQL). Ordem de prioridade:

1. injeção (SQL/NoSQL, comando, LDAP, template, XPath, header) — do source ao sink, citando os dois;
2. XSS/encoding — `dangerouslySetInnerHTML`, `|safe`, `v-html`, autoescape desligado, HTML cru em Markdown;
3. path traversal/arquivo — nome/path controlado, zip-slip, upload sem tipo/tamanho;
4. desserialização/execução dinâmica — `pickle`, `yaml.load`, `eval`, `exec`, import dinâmico, template do usuário;
5. authn/authz no código — handler sem check, IDOR, privilégio checado **depois** do efeito;
6. cripto/random — algoritmo fraco, ECB, IV estático/reusado, `random` para segurança, crypto caseira, verificação TLS desligada;
7. SSRF/saída — URL do usuário, allowlist ausente, redirect para rede interna;
8. credencial hardcoded — nota curta; o depth é a Ref. 55;
9. erro/leak — stack trace, detalhe interno, segredo em log.

Para cada achado: `file:line`, caminho de exploração em 1–2 frases, CWE **só se tiver certeza**, correção concreta. Relatório vazio é melhor que achado inventado.

**CVSS:** o `sast` pede vetor v3.1 completo (AV/AC/PR/UI/S/C/I/A) e **não** o score numérico. A blindagem usa CVSS v4.0 como padrão (Ref. 47); se a ferramenta só produzir v3.1, mantenha o vetor **rotulado como v3.1** e não converta para v4 por conta própria. O importante é o vetor refletir o achado, não o “pior caso do app”.

**Veredito:** `Confirmed` (explorável como está), `Conditional` (explorável com precondição nomeada), `Latent` (defeito real, não alcançável hoje). `Latent` não recebe severidade alta sem caminho.

---

## Integração com o Protocolo USO TOTAL

- **Fase 1:** inventarie workflows, permissões, secrets, environments e runners; registre no ledger como superfície de CI/CD.
- **Fase 2:** aplique A.2 e B (9 gates) e C; em repo com agente de IA no CI, aplique também a Ref. 49.
- **Fase 4:** todo achado de workflow precisa dos 5 elementos; sem PoC sketch, desce para `needs_validation`.
- **Perfil DIFF:** mudança em `.github/workflows/`, `Dockerfile`, `vercel.json`, `next.config`, IaC ou script de deploy **dispara** a Parte A/B sobre a mudança e é gatilho de subida para STANDARD na superfície de deploy.
- **Gate:** registre na seção da Fonte 6: classes GHA aplicadas, gates de deploy PASS/FAIL/N/A, achados e limitações. “O CI está ok” sem evidência é linha em branco.

## Limites e segurança de execução

- **O que prova:** que o workflow foi lido com threat model de atacante externo e que os gates de deploy foram verificados com evidência.
- **O que não prova:** que a configuração real do GitHub (branch protection, environment, App permissions) confirma o YAML; que o runner hospedado está íntegro; que o deploy de hoje corresponde ao commit auditado.
- Não execute workflow, não dispare `act`, não faça push, não use token real. Análise é leitura.
- Não valide PoC contra repositório de terceiro. PoC é descrição, não execução.
- Credencial encontrada em workflow/log: **rotacione primeiro**; remover a linha não invalida o segredo.

## Licença e atribuição

- getsentry/skills: **Apache-2.0** (`references/seguranca-github-originais/getsentry-skills/LICENSE`).
- secfoo: **MIT** (`references/seguranca-github-originais/secfoo/LICENSE`).
- Padrões de ataque do `gha-security-review` derivam da análise da campanha HackerBot Claw (StepSecurity, 2025), citada no original.
