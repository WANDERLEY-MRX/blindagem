# Referência 58 — Catálogo universal de 818 skills: roteamento e limites (Fonte 7)

> **Fonte 7 — catálogo de skills de segurança.** `mukul975/Anthropic-Cybersecurity-Skills` (Apache-2.0, commit `87435c9b130524649ac81fbc06a886d074600ba5`), 818 skills. Vendorizados apenas o índice e os documentos de escopo: `index.json`, `SCOPE.md`, `README.md`, `ATTACK_COVERAGE.md`, os 3 arquivos de detalhe `attack-coverage-detail-*.md`, `CITATION.cff`, `LICENSE` e a seleção `SELECAO-APPSEC.md`, em `references/seguranca-github-originais/anthropic-cybersecurity-skills/`. **Não** é importação de 818 skills ativas.

## O que esta fonte é — e o que não é

O repositório é um **catálogo** de procedimentos de segurança escritos para agentes, com namespace plano (`skills/<nome>/SKILL.md`), nomes em gerúndio (`analyzing-…`, `detecting-…`, `implementing-…`, `performing-…`) e cobertura de 26+ plataformas. O próprio `SCOPE.md` diz o que é uma skill: procedimento atômico, executável, com descrição que roteia e referências de apoio — não um assunto, não um runtime, não um produto.

**É:** um índice de consulta quando a classe de problema não está coberta pelas demais referências (Refs. 01–57 e 59–94), ou quando se quer um segundo procedimento sobre um tema específico (ex.: “testar JWT”, “auditar RBAC do Kubernetes”).

**Não é:** uma dependência da blindagem, um motor de execução, uma fonte que sobrepõe o `SKILL.md`, nem autorização para rodar 818 scripts. A seleção AppSec é um **mapa de roteamento**, não uma importação.

## Como usar o índice

1. Consulte `index.json` (campo `name`, `description`, `domain`, `path`).
2. A descrição é o único texto que decide o roteamento: leia antes de abrir o `SKILL.md`.
3. Se a descrição casar com o problema, abra **um** `SKILL.md` no repositório original e leia como procedimento de referência.
4. Registre no gate qual skill foi consultada, para quê, e o que dela foi aplicado.
5. Se a skill exigir ferramenta/rede/instalação, aplique a regra dura 4 do `SKILL.md` da blindagem (somente leitura sem autorização) e a receita da Ref. 69: sem autorização, vira `needs_validation` com o passo manual.

**Nunca** carregue o catálogo inteiro no contexto, nem copie 818 pastas para dentro da skill. O valor é o roteamento sob demanda.

## A seleção AppSec (`SELECAO-APPSEC.md`)

Para não transformar 818 itens em ruído, a seleção cobre o que pertence a app, site, frontend e backend, em 8 grupos:

| Grupo | Exemplos de rota |
|---|---|
| **Web, API e frontend** | `testing-api-for-broken-object-level-authorization`, `testing-cors-misconfiguration`, `testing-for-business-logic-vulnerabilities`, `testing-jwt-token-security`, `testing-oauth2-implementation-flaws`, `performing-security-headers-audit` |
| **Backend, cloud, containers e serverless** | `securing-serverless-functions`, `auditing-aws-s3-bucket-permissions`, `auditing-kubernetes-cluster-rbac`, `implementing-kubernetes-pod-security-standards`, `scanning-docker-images-with-trivy` |
| **Supply chain, CI-CD e segredos** | `detecting-dependency-confusion`, `implementing-secret-scanning-with-gitleaks`, `securing-github-actions-workflows`, `implementing-semgrep-for-custom-sast-rules`, `generating-and-analyzing-sboms` |
| **IA, LLM e agentes** | `testing-for-system-prompt-leakage`, `testing-prompt-injection-in-rag-pipelines`, `implementing-llm-guardrails-for-security`, `auditing-mcp-servers-for-tool-poisoning` |
| **Threat modeling, risco e vulnerabilidades** | `performing-threat-modeling-with-owasp-threat-dragon`, `prioritizing-vulnerabilities-with-cvss-scoring`, `triaging-vulnerabilities-with-ssvc-framework` |
| **Detecção, resposta e operação** | `analyzing-api-gateway-access-logs`, `detecting-oauth-token-theft`, `implementing-siem-use-cases-for-detection`, `implementing-alert-fatigue-reduction` |
| **Mobile e cliente** | `testing-mobile-api-authentication`, `testing-android-intents-for-vulnerabilities` |
| **Ofensivo / dual-use (só com pentest autorizado)** | `exploiting-idor-vulnerabilities`, `exploiting-mass-assignment-in-rest-apis`, `exploiting-http-request-smuggling`, `performing-api-fuzzing-with-restler` |

A seleção não é exaustiva: qualquer skill fora dela pode ser consultada pelo `index.json`, desde que a descrição se aplique e os limites abaixo sejam respeitados.

## Fronteira do ofensivo e dual-use

O catálogo declara explicitamente que conteúdo ofensivo/dual-use **está no escopo dele** (red team, exploitation, C2, phishing simulation, adversary emulation), sob aviso de uso autorizado. A blindagem trata isso de forma mais restrita:

- skill ofensiva **não** entra no fluxo padrão de auditoria;
- só é considerada em **pentest autorizado**, com escopo escrito, alvo próprio ou permissão explícita (Ref. 34);
- exploit, fuzzing agressivo, password cracking, C2, phishing real e movimento lateral contra terceiro **não** são executados por causa desta skill;
- quando o pedido é defesa, prefira a versão de detecção/teste controlado à versão de ataque.

O catálogo também inclui forense, malware, OT/ICS, hardware e rádio. Isso fica fora do núcleo AppSec; quando o pedido exigir, trate como Triagem (Refs. 24–40) ou encaminhe para a ref específica.

## O que fica fora

- **Runtimes, engines e orquestradores de skills** — o catálogo é conteúdo, não plataforma;
- **importação em massa** — uma skill por vez, sob demanda;
- **execução automática de `scripts/` do catálogo** — scripts de terceiro não rodam sem autorização, sandbox e revisão;
- **rede não autorizada** — nada de baixar skill, consultar API ou enviar código durante a auditoria sem permissão;
- **segredo/dado real** — o catálogo não recebe conteúdo do projeto.

## Integração com o Protocolo USO TOTAL

- **Uso normal:** o catálogo é **opcional** e não substitui nenhuma das demais fontes (1–6 e 8–16). Ele entra quando há uma classe específica que as refs não cobrem em detalhe, ou como segundo procedimento para confirmar um método.
- **Fase 2:** consulta pontual; registre `skill consultada`, `classe`, `o que foi aplicado`.
- **Fase 4:** procedimento de catálogo não é evidência; o achado continua precisando de traço no código e validação da Ref. 44.
- **Gate:** na seção da Fonte 7, marque `APLICADA` (com a lista de skills consultadas) ou `N/A` (com justificativa: “nenhuma classe fora das Refs. 01–57 e 59–94”).
- **Perfil DIFF:** use só se a mudança tocar uma classe que o catálogo cobre melhor; não transforme DIFF em varredura de 818 skills.

## Licença e atribuição

- `mukul975/Anthropic-Cybersecurity-Skills`: **Apache-2.0**. Texto em `references/seguranca-github-originais/anthropic-cybersecurity-skills/LICENSE`.
- O catálogo original tem 818 skills; a cópia local traz índice, escopo, README, cobertura ATT&CK + 3 detalhes, citação e a seleção AppSec (10 arquivos) — não os 4.532 arquivos do repositório completo. **Fora por decisão expressa do usuário (2026-12-18): 4.526 arquivos upstream não vendorizados, incluindo o corpo das 818 skills** (818 `SKILL.md`, 809 `agent.py`, 1.098 scripts, 817 `LICENSE` de skill e demais arquivos de `skills/`/`tools/`/`.github/`). Conferência refeita em 2026-12-18 contra o mesmo commit pinado: `index.json` local byte a byte idêntico ao upstream (818 nomes, nenhum faltante ou extra), mapa ATT&CK completo (291 linhas técnica→skills idênticas em conteúdo e ordem), seleção AppSec com 101 skills todas existentes. Inconsistências do próprio upstream, registradas sem correção silenciosa: parte dos documentos diz 817 skills (índice e pastas dizem 818); o mapa ATT&CK usa Enterprise v16 enquanto o README anuncia v19.1; contagens de framework do mapa (ATLAS 81, D3FEND 11, NIST AI RMF 85) são snapshot anterior ao frontmatter atual (93, 139 e 97).
- O nome do repositório menciona “Anthropic”, mas o projeto é de terceiro (mukul975), sem afiliação com a Anthropic; a licença e a atribuição são as do repositório.
- `SELECAO-APPSEC.md` é obra derivada desta skill (índice e descrições do catálogo, Apache-2.0), gerada em 2026-12-10 a partir do commit pinado.
