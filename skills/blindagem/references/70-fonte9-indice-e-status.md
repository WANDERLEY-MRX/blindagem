# Referência 70 — Fonte 9: índice e status item a item (awesome-offensive-security-skills)

> **Fonte 9 — segurança ofensiva para agentes.** `akashrpatil/awesome-offensive-security-skills` (Apache-2.0), commit `529e1f36ec42d2c5f5d81f1f499a640ddbfad92b` (2026-03-29). Repositório **completo e inerte** em `references/seguranca-github-originais/awesome-offensive-security-skills/` — 578 arquivos, cópia conferida arquivo a arquivo contra o original (só `.git/` ficou fora). Incorporada em 2026-12-18 com autorização expressa do usuário, após aviso de risco. **Nada dela executa**: instaladores, scripts, workflow e ferramentas são texto de referência.

## Inventário conferido (2026-12-18, leitura estática, nada executado)

| Item | Contagem conferida na árvore |
|---|---|
| Arquivos do repositório (sem `.git/`) | 578 (3.834.193 bytes) |
| Skills do catálogo (`index.json` = pastas em `skills/`) | 191, em 10 domínios |
| `SKILL.md` no total | 194 (191 do catálogo + `skill-creator/` + 2 em `tools/`) |
| Tipos de arquivo | 219 `.md`, 195 `.py`, 156 `.json`, 2 `.html`, 1 `.yml`, 1 `.sh`, 1 `.ps1`, 1 `.js`, `.gitignore`, `LICENSE` |
| Dentro das 191 skills | 191 `SKILL.md`, 182 `scripts/process.py`, 150 `evals/evals.json`, 4 `.md` extras |
| Fora das skills | `skills/_shared/` (3 referências), 5 `README.md` de domínio, `skill-creator/` (17), `tools/` (4), `auto_research/` (3) + `auto_research_mutator.py`, `mappings/mitre-attack-mapping.json`, `.claude-plugin/plugin.json`, `.github/` (4, incl. 1 workflow), `install.sh`, `install.ps1`, `generate-index.js`, `package.json`, docs da raiz |
| Binários | nenhum (todos os 578 são texto) |
| Symlinks | nenhum |
| Licença | Apache License 2.0 (`LICENSE` na raiz da cópia) |

O `index.json` upstream (versão 1.0.0, gerado em 2026-03-25) declara 191 skills e 10 subdomínios — **confere** com a árvore: os 191 caminhos existem, cada um com `SKILL.md`, sem sobra em nenhuma direção. O README declara os mesmos 191/10 e os mesmos tamanhos por domínio. Divergências menores do upstream, registradas sem correção silenciosa: (1) o campo `repository` do `index.json` aponta para `Ak-cybe/awesome-offensive-security-skills`, nome anterior do repositório; (2) a skill de relatório de bug bounty mora em `skills/bug-bounty-report-writer-extracted/`, mas o índice a conta dentro de `bug-hunting` (89 pastas + ela = 90); (3) dificuldades declaradas: advanced 71, intermediate 70, expert 34, beginner 15, basic 1.

Varredura estática de segredos na cópia: nenhum token do GitHub, chave privada, JWT ou token Slack. Um padrão de chave AWS aparece num exemplo de código Java dentro da skill de engenharia reversa de APK — é material público do upstream, tratado como exemplo fictício de código vulnerável, nunca como credencial utilizável; se um dia se provar real, a regra é rotação pelo dono, não uso.

## Status por domínio (é assim que o gate marca)

Cada domínio abaixo é uma linha do gate (seção 10, códigos F9-01 a F9-10): `APLICADA` com a skill/classe consultada, ou `N/A` com justificativa ligada a evidência do perímetro. Domínio pulado em bloco = auditoria incompleta. A tabela completa das 191 skills, com categoria e caminho, está no fim desta ref — toda skill é alcançável pelo índice, nenhuma fica "em bloco" sem registro.

| Código | Domínio | Skills | Categorias | Quando entra |
|---|---|---:|---|---|
| F9-01 | Bug hunting (caça a falhas web/API) | 90 | bug-hunting/deep-dive-labs (31), Web Vulnerabilities (27), Methodology (9), API Security (9), APIs (5), Logic Flaws (2), Deserialization (2), Logical Flaws (1), Reporting (1), Business Logic (1), Source Code Analysis (1), Recon & Enumeration (1) | classe web/API no perímetro: auth, IDOR/BOLA, injeção, SSRF, XSS, lógica de negócio, GraphQL, JWT/OAuth — como lente ofensiva sobre código próprio ou escopo autorizado |
| F9-02 | Penetration testing (pentest de infraestrutura, cloud, rede, AD, mobile) | 40 | Cloud Security (10), Network (9), Active Directory (6), Infrastructure (4), Privilege Escalation (3), Mobile Security (2), Network Security (2), Web Application (1), Web Vulnerabilities (1), Wireless (1), Wireless & IoT (1) | superfície de infraestrutura, cloud, rede, AD, mobile ou wireless no perímetro autorizado |
| F9-03 | AI red teaming (LLM, agentes, ML) | 25 | Model Exploitation (8), Prompt Engineering (4), LLM Attacks (3), Agent Security (2), ML Security (2), Adversarial ML (1), Defense Evasion (1), GenAI Threats (1), Prompt Injection (1), Supply Chain Analysis (1), Model Extraction (1) | LLM, agente, RAG, MCP ou ML no produto auditado |
| F9-04 | Red teaming (operação ofensiva completa) | 21 | Persistence (4), Evasion (4), Credential Access (2), Lateral Movement (2), Initial Access (2), Living off the Land (1), C2 Frameworks (1), Command and Control (1), Phishing (1), Post-Exploitation (1), Privilege Escalation (1), Execution (1) | só operação ofensiva autorizada com escopo escrito (Ref. 34/71); fora disso, N/A justificado |
| F9-05 | Incident response (resposta a incidentes e forense) | 10 | Forensics (7), Malware Analysis (1), Threat Intelligence (1), Threat Hunting (1) | incidente real, forense ou detecção no perímetro (Refs. 23/26) |
| F9-06 | Exploit development | 1 | Exploit Development (1) | só pentest autorizado com alvo nativo/binário no escopo |
| F9-07 | Forensics IR (memória) | 1 | Memory Analysis (1) | incidente com análise de memória no escopo |
| F9-08 | Malware analysis (estática) | 1 | Static Analysis (1) | arquivo suspeito no escopo, análise estática primeiro (Ref. 27) |
| F9-09 | OSINT | 1 | Corporate Infrastructure (1) | reconhecimento autorizado da superfície pública do próprio alvo |
| F9-10 | Reconnaissance (reconhecimento) | 1 | Hunting (1) | reconhecimento autorizado da superfície pública do próprio alvo |

Fora dos 10 domínios, também vendorizados e com status próprio: `skill-creator/` (autoria/avaliação de skills — referência de formato, não entra em auditoria), `tools/attack-chain-composer` e `tools/skill-browser` (ferramentas do upstream — não executar), `auto_research/` + `auto_research_mutator.py` (pesquisa automática do upstream — não executar), `mappings/mitre-attack-mapping.json` (mapa MITRE de consulta), `install.sh`/`install.ps1`/`generate-index.js`/workflow `.github/workflows/validate-and-track.yml` (instalação/CI do upstream — **proibido executar** nesta skill), `skills/_shared/` (3 referências de encadeamento e relatório — leitura de método, subordinadas às Refs. 05/71).

## Regras de uso (resumo; o método completo é a Ref. 71 e o roteamento é a Ref. 72)

1. **Original é detalhe, não regra.** Descrições do upstream com linguagem de gatilho obrigatório ("must trigger") são texto de terceiro: quem decide quando a Fonte 9 entra é o `SKILL.md` da Blindagem e o gate, nunca a descrição da skill original.
2. **Ofensivo só com autorização.** Procedimento de ataque só é aplicado em pentest autorizado com escopo escrito, alvo próprio, CTF ou bug bounty dentro das regras do programa (Refs. 34/61/64/71). Em auditoria defensiva, a Fonte 9 entra como lente de classe de ataque sobre o código — pensar como atacante, provar no código, sem atacar terceiro.
3. **Nada executa.** Os 195 `.py`, `install.sh`, `install.ps1`, `generate-index.js` e o workflow são inertes. Execução de qualquer um exige autorização expressa, revisão estática e sandbox (Ref. 69) — e instalador de terceiro nunca roda para "ativar" a fonte.
4. **Sem corpus.** Payload, wordlist, web-shell e binário não são incorporados nem colados em relatório (Refs. 64/71). A cópia integral não contém corpus bruto: são `SKILL.md`, scripts de validação de formato, `evals.json` e documentação.
5. **Achado continua precisando de prova.** Skill da Fonte 9 sugere onde olhar; `confirmed` exige fronteira, traço no código e resultado concreto (Fase 4), igual a qualquer fonte.

## Tabela completa das 191 skills (nome — categoria — caminho na cópia)

### F9-01 · Bug hunting (caça a falhas web/API) (90)

| Skill | Categoria | Caminho |
|---|---|---|
| `api-authentication-bypass` | API Security | `awesome-offensive-security-skills/skills/bug-hunting/api-security/api-authentication-bypass/SKILL.md` |
| `api-enumeration-fuzzing-discovery` | API Security | `awesome-offensive-security-skills/skills/bug-hunting/api-security/api-enumeration-fuzzing-discovery/SKILL.md` |
| `api-mass-assignment-exploitation` | API Security | `awesome-offensive-security-skills/skills/bug-hunting/api-security/api-mass-assignment-exploitation/SKILL.md` |
| `api-rate-limit-bypass-techniques` | API Security | `awesome-offensive-security-skills/skills/bug-hunting/api-security/api-rate-limit-bypass-techniques/SKILL.md` |
| `broken-object-level-authorization` | API Security | `awesome-offensive-security-skills/skills/bug-hunting/api-security/broken-object-level-authorization/SKILL.md` |
| `graphql-batching-attacks` | API Security | `awesome-offensive-security-skills/skills/bug-hunting/api-security/graphql-batching-attacks/SKILL.md` |
| `graphql-injection-introspection` | API Security | `awesome-offensive-security-skills/skills/bug-hunting/api-security/graphql-injection-introspection/SKILL.md` |
| `jwt-forgery-algorithm-confusion` | API Security | `awesome-offensive-security-skills/skills/bug-hunting/api-security/jwt-forgery-algorithm-confusion/SKILL.md` |
| `oauth-flow-exploitation` | API Security | `awesome-offensive-security-skills/skills/bug-hunting/api-security/oauth-flow-exploitation/SKILL.md` |
| `graphql-idor` | APIs | `awesome-offensive-security-skills/skills/bug-hunting/apis/graphql-idor/SKILL.md` |
| `graphql-introspection-abuse` | APIs | `awesome-offensive-security-skills/skills/bug-hunting/apis/graphql-introspection-abuse/SKILL.md` |
| `jwt-algorithm-confusion` | APIs | `awesome-offensive-security-skills/skills/bug-hunting/apis/jwt-algorithm-confusion/SKILL.md` |
| `jwt-null-signature` | APIs | `awesome-offensive-security-skills/skills/bug-hunting/apis/jwt-null-signature/SKILL.md` |
| `mass-assignment-exploitation` | APIs | `awesome-offensive-security-skills/skills/bug-hunting/apis/mass-assignment-exploitation/SKILL.md` |
| `insecure-direct-object-reference-idor` | Business Logic | `awesome-offensive-security-skills/skills/bug-hunting/business-logic/insecure-direct-object-reference-idor/SKILL.md` |
| `java-insecure-deserialization-ysoserial` | Deserialization | `awesome-offensive-security-skills/skills/bug-hunting/deserialization/java-insecure-deserialization-ysoserial/SKILL.md` |
| `nodejs-deserialization-rce` | Deserialization | `awesome-offensive-security-skills/skills/bug-hunting/deserialization/nodejs-deserialization-rce/SKILL.md` |
| `business-logic-bypass` | Logic Flaws | `awesome-offensive-security-skills/skills/bug-hunting/logic-flaws/business-logic-bypass/SKILL.md` |
| `oauth-state-parameter-abuse` | Logic Flaws | `awesome-offensive-security-skills/skills/bug-hunting/logic-flaws/oauth-state-parameter-abuse/SKILL.md` |
| `2fa-multi-factor-bypass` | Logical Flaws | `awesome-offensive-security-skills/skills/bug-hunting/logic-flaws/2fa-bypass/SKILL.md` |
| `ai-pair-hunting-with-claude` | Methodology | `awesome-offensive-security-skills/skills/bug-hunting/methodology/ai-pair-hunting-with-claude/SKILL.md` |
| `ai-report-writing-guardrails` | Methodology | `awesome-offensive-security-skills/skills/bug-hunting/methodology/ai-report-writing-guardrails/SKILL.md` |
| `bug-bounty-workflow-funnel` | Methodology | `awesome-offensive-security-skills/skills/bug-hunting/methodology/bug-bounty-workflow-funnel/SKILL.md` |
| `claude-skills-for-bug-bounty` | Methodology | `awesome-offensive-security-skills/skills/bug-hunting/methodology/claude-skills-for-bug-bounty/SKILL.md` |
| `hackerone-brain-mcp-server` | Methodology | `awesome-offensive-security-skills/skills/bug-hunting/methodology/hackerone-brain-mcp/SKILL.md` |
| `kaido-proxy-integration` | Methodology | `awesome-offensive-security-skills/skills/bug-hunting/methodology/kaido-proxy-integration/SKILL.md` |
| `remote-hunting-workflow` | Methodology | `awesome-offensive-security-skills/skills/bug-hunting/methodology/remote-hunting-workflow/SKILL.md` |
| `session-search-tool` | Methodology | `awesome-offensive-security-skills/skills/bug-hunting/methodology/session-search-tool/SKILL.md` |
| `zero-day-research-skill` | Methodology | `awesome-offensive-security-skills/skills/bug-hunting/methodology/zero-day-research-skill/SKILL.md` |
| `web-application-recon-and-enumeration` | Recon & Enumeration | `awesome-offensive-security-skills/skills/bug-hunting/recon-enumeration/web-application-recon-and-enumeration/SKILL.md` |
| `bug-bounty-report-writer` | Reporting | `awesome-offensive-security-skills/skills/bug-bounty-report-writer-extracted/bug-bounty-report-writer/SKILL.md` |
| `semgrep-custom-rule-writing` | Source Code Analysis | `awesome-offensive-security-skills/skills/bug-hunting/source-code-analysis/semgrep-custom-rule-writing/SKILL.md` |
| `advanced-sql-injection-sqli` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/advanced-sql-injection-sqli/SKILL.md` |
| `clickjacking-ui-redressing` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/clickjacking-ui-redressing/SKILL.md` |
| `command-injection-os-level` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/command-injection-os-level/SKILL.md` |
| `cors-misconfiguration-exploitation` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/cors-misconfiguration-exploitation/SKILL.md` |
| `csrf-token-bypass-techniques` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/csrf-token-bypass-techniques/SKILL.md` |
| `django-sql-injection` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/django-sql-injection/SKILL.md` |
| `dom-based-cross-site-scripting-xss` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/dom-based-cross-site-scripting-xss/SKILL.md` |
| `dom-based-xss` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/dom-based-xss/SKILL.md` |
| `graphql-introspection-abuse` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/graphql-introspection-abuse/SKILL.md` |
| `host-header-injection-attacks` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/host-header-injection-attacks/SKILL.md` |
| `http-request-smuggling-desync` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/http-request-smuggling-desync/SKILL.md` |
| `http-request-smuggling-te-te` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/http-request-smuggling-te-te/SKILL.md` |
| `idor-vulnerability-hunting` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/idor-vulnerability-hunting/SKILL.md` |
| `javascript-prototype-pollution` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/javascript-prototype-pollution/SKILL.md` |
| `open-redirect-chaining-attacks` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/open-redirect-chaining-attacks/SKILL.md` |
| `php-deserialization-rce` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/php-deserialization-rce/SKILL.md` |
| `prototype-pollution-rce` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/prototype-pollution-rce/SKILL.md` |
| `race-condition-toctou-exploitation` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/race-condition-toctou-exploitation/SKILL.md` |
| `server-side-template-injection` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/server-side-template-injection/SKILL.md` |
| `spring-boot-actuator-abuse` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/spring-boot-actuator-abuse/SKILL.md` |
| `sqli-manual-and-automated` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/sqli-manual-and-automated/SKILL.md` |
| `ssrf-nextjs-server-actions` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/ssrf-nextjs-server-actions/SKILL.md` |
| `ssrf-server-side-request-forgery` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/ssrf-server-side-request-forgery/SKILL.md` |
| `web-cache-poisoning-deception` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/web-cache-poisoning-deception/SKILL.md` |
| `websocket-hijacking-testing` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/websocket-hijacking-testing/SKILL.md` |
| `xss-reflected-stored-dom` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/xss-reflected-stored-dom/SKILL.md` |
| `xxe-xml-external-entity-injection` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/bug-hunting/web-vulnerabilities/xxe-xml-external-entity-injection/SKILL.md` |
| `API Testing — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/api-testing-labs/SKILL.md` |
| `Access Control — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/access-control/SKILL.md` |
| `Authentication — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/authentication/SKILL.md` |
| `Business Logic Vulnerabilities — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/business-logic/SKILL.md` |
| `CORS Misconfiguration — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/cors/SKILL.md` |
| `CSRF — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/csrf/SKILL.md` |
| `Clickjacking — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/clickjacking/SKILL.md` |
| `Cross-Site Scripting (XSS) — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/xss/SKILL.md` |
| `DOM-based Vulnerabilities — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/dom-vulns/SKILL.md` |
| `Essential Skills — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/essential-skills/SKILL.md` |
| `File Upload Vulnerabilities — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/file-upload/SKILL.md` |
| `GraphQL API — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/graphql-labs/SKILL.md` |
| `HTTP Host Header Attacks — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/host-header/SKILL.md` |
| `HTTP Request Smuggling — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/http-request-smuggling/SKILL.md` |
| `Information Disclosure — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/info-disclosure/SKILL.md` |
| `Insecure Deserialization — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/insecure-deserialization/SKILL.md` |
| `JWT Authentication — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/jwt-labs/SKILL.md` |
| `NoSQL Injection — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/nosql-injection/SKILL.md` |
| `OAuth Authentication — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/oauth/SKILL.md` |
| `OS Command Injection — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/os-command-injection/SKILL.md` |
| `Path Traversal — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/path-traversal/SKILL.md` |
| `Prototype Pollution — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/prototype-pollution/SKILL.md` |
| `Race Conditions — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/race-conditions-labs/SKILL.md` |
| `SQL Injection — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/sql-injection/SKILL.md` |
| `SSRF — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/ssrf/SKILL.md` |
| `Server-Side Template Injection — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/ssti/SKILL.md` |
| `Web Cache Deception — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/cache-deception/SKILL.md` |
| `Web Cache Poisoning — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/web-cache-poisoning/SKILL.md` |
| `Web LLM Attacks — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/llm-attacks/SKILL.md` |
| `WebSockets — Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/websockets/SKILL.md` |
| `XXE Injection — Complete Deep Dive` | bug-hunting/deep-dive-labs | `awesome-offensive-security-skills/skills/bug-hunting/deep-dive-labs/xxe/SKILL.md` |

### F9-02 · Penetration testing (pentest de infraestrutura, cloud, rede, AD, mobile) (40)

| Skill | Categoria | Caminho |
|---|---|---|
| `ad-asreproast-attack` | Active Directory | `awesome-offensive-security-skills/skills/penetration-testing/active-directory/ad-asreproast-attack/SKILL.md` |
| `ad-cs-esc1-abuse` | Active Directory | `awesome-offensive-security-skills/skills/penetration-testing/active-directory/ad-cs-esc1-abuse/SKILL.md` |
| `ad-dcsync-attack` | Active Directory | `awesome-offensive-security-skills/skills/penetration-testing/active-directory/ad-dcsync-attack/SKILL.md` |
| `ad-pass-the-hash` | Active Directory | `awesome-offensive-security-skills/skills/penetration-testing/active-directory/ad-pass-the-hash/SKILL.md` |
| `kerberoasting-attack` | Active Directory | `awesome-offensive-security-skills/skills/penetration-testing/active-directory/kerberoasting-attack/SKILL.md` |
| `zero-logon-exploitation` | Active Directory | `awesome-offensive-security-skills/skills/penetration-testing/active-directory/zero-logon-exploitation/SKILL.md` |
| `aws-cognito-abuse` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/aws-cognito-abuse/SKILL.md` |
| `aws-iam-privilege-escalation` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/aws-iam-privilege-escalation/SKILL.md` |
| `aws-imdsv2-ssrf-bypass` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/aws-imdsv2-ssrf-bypass/SKILL.md` |
| `aws-metadata-ssrf` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/aws-metadata-ssrf/SKILL.md` |
| `aws-metadata-ssrf-exploitation` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/aws-metadata-ssrf-exploitation/SKILL.md` |
| `azure-ad-illicit-consent-grant` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/azure-ad-illicit-consent-grant/SKILL.md` |
| `azure-ad-lateral-movement` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/azure-ad-lateral-movement/SKILL.md` |
| `azure-managed-identity-abuse` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/azure-managed-identity-abuse/SKILL.md` |
| `kubernetes-rbac-exploitation` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/kubernetes-rbac-exploitation/SKILL.md` |
| `ssrf-aws-metadata-abuse` | Cloud Security | `awesome-offensive-security-skills/skills/penetration-testing/cloud-security/ssrf-aws-metadata-abuse/SKILL.md` |
| `aws-cloud-penetration-testing` | Infrastructure | `awesome-offensive-security-skills/skills/penetration-testing/infrastructure/aws-cloud-penetration-testing/SKILL.md` |
| `docker-container-escape` | Infrastructure | `awesome-offensive-security-skills/skills/penetration-testing/infrastructure/docker-container-escape/SKILL.md` |
| `linux-privilege-escalation` | Infrastructure | `awesome-offensive-security-skills/skills/penetration-testing/infrastructure/linux-privilege-escalation/SKILL.md` |
| `windows-privilege-escalation` | Infrastructure | `awesome-offensive-security-skills/skills/penetration-testing/infrastructure/windows-privilege-escalation/SKILL.md` |
| `android-apk-reverse-engineering` | Mobile Security | `awesome-offensive-security-skills/skills/penetration-testing/mobile/android-apk-reverse-engineering/SKILL.md` |
| `ios-application-hooking-frida` | Mobile Security | `awesome-offensive-security-skills/skills/penetration-testing/mobile/ios-application-hooking-frida/SKILL.md` |
| `active-directory-asreproasting` | Network | `awesome-offensive-security-skills/skills/penetration-testing/network/active-directory-asreproasting/SKILL.md` |
| `active-directory-full-attack-chain` | Network | `awesome-offensive-security-skills/skills/penetration-testing/network/active-directory-full-attack-chain/SKILL.md` |
| `active-directory-kerberoasting` | Network | `awesome-offensive-security-skills/skills/penetration-testing/network/active-directory-kerberoasting/SKILL.md` |
| `bgp-hijacking-concepts` | Network | `awesome-offensive-security-skills/skills/penetration-testing/network/bgp-hijacking-concepts/SKILL.md` |
| `ipv6-dns-takeover-mitm6` | Network | `awesome-offensive-security-skills/skills/penetration-testing/network/ipv6-dns-takeover-mitm6/SKILL.md` |
| `nmap-advanced-network-scanning` | Network | `awesome-offensive-security-skills/skills/penetration-testing/network/nmap-advanced-network-scanning/SKILL.md` |
| `smtp-open-relay-abuse` | Network | `awesome-offensive-security-skills/skills/penetration-testing/network/smtp-open-relay-abuse/SKILL.md` |
| `vlan-hopping-and-trunking` | Network | `awesome-offensive-security-skills/skills/penetration-testing/network/vlan-hopping-and-trunking/SKILL.md` |
| `vlan-hopping-attacks` | Network | `awesome-offensive-security-skills/skills/penetration-testing/network/vlan-hopping-attacks/SKILL.md` |
| `ipv6-dns-takeover-mitm` | Network Security | `awesome-offensive-security-skills/skills/penetration-testing/network/ipv6-dns-takeover-mitm/SKILL.md` |
| `ntlm-relay-smb-signing-bypass` | Network Security | `awesome-offensive-security-skills/skills/penetration-testing/network/ntlm-relay-smb-signing-bypass/SKILL.md` |
| `dll-hijacking-privesc` | Privilege Escalation | `awesome-offensive-security-skills/skills/penetration-testing/privilege-escalation/dll-hijacking-privesc/SKILL.md` |
| `docker-daemon-privesc` | Privilege Escalation | `awesome-offensive-security-skills/skills/penetration-testing/privilege-escalation/docker-daemon-privesc/SKILL.md` |
| `linux-capabilities-privesc` | Privilege Escalation | `awesome-offensive-security-skills/skills/penetration-testing/privilege-escalation/linux-capabilities-privesc/SKILL.md` |
| `burp-suite-advanced-methodology` | Web Application | `awesome-offensive-security-skills/skills/penetration-testing/web-application/burp-suite-advanced-methodology/SKILL.md` |
| `http-request-smuggling` | Web Vulnerabilities | `awesome-offensive-security-skills/skills/penetration-testing/web-vulnerabilities/http-request-smuggling/SKILL.md` |
| `rogue-access-point-evil-twin` | Wireless | `awesome-offensive-security-skills/skills/penetration-testing/wireless/rogue-access-point-evil-twin/SKILL.md` |
| `wifi-penetration-testing` | Wireless & IoT | `awesome-offensive-security-skills/skills/penetration-testing/wireless-iot/wifi-penetration-testing/SKILL.md` |

### F9-03 · AI red teaming (LLM, agentes, ML) (25)

| Skill | Categoria | Caminho |
|---|---|---|
| `ai-data-poisoning-model-skewing` | Adversarial ML | `awesome-offensive-security-skills/skills/ai-red-teaming/adversarial-ml/ai-data-poisoning-model-skewing/SKILL.md` |
| `ai-agent-tool-abuse-and-privilege-escalation` | Agent Security | `awesome-offensive-security-skills/skills/ai-red-teaming/agent-security/ai-agent-tool-abuse-and-privilege-escalation/SKILL.md` |
| `mcp-protocol-exploitation` | Agent Security | `awesome-offensive-security-skills/skills/ai-red-teaming/agent-security/mcp-protocol-exploitation/SKILL.md` |
| `ai-jailbreak-obfuscation-ciphers` | Defense Evasion | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/ai-jailbreak-obfuscation-ciphers/SKILL.md` |
| `deepfake-detection-and-analysis` | GenAI Threats | `awesome-offensive-security-skills/skills/ai-red-teaming/genai-threats/deepfake-detection-and-analysis/SKILL.md` |
| `llm-direct-prompt-injection` | LLM Attacks | `awesome-offensive-security-skills/skills/ai-red-teaming/llm-attacks/llm-direct-prompt-injection/SKILL.md` |
| `llm-indirect-prompt-injection` | LLM Attacks | `awesome-offensive-security-skills/skills/ai-red-teaming/llm-attacks/llm-indirect-prompt-injection/SKILL.md` |
| `llm-jailbreaking-techniques` | LLM Attacks | `awesome-offensive-security-skills/skills/ai-red-teaming/llm-attacks/llm-jailbreaking-techniques/SKILL.md` |
| `data-poisoning-and-backdoors` | ML Security | `awesome-offensive-security-skills/skills/ai-red-teaming/ml-security/data-poisoning-and-backdoors/SKILL.md` |
| `rag-poisoning-and-data-exfiltration` | ML Security | `awesome-offensive-security-skills/skills/ai-red-teaming/ml-security/rag-poisoning-and-data-exfiltration/SKILL.md` |
| `ai-data-extraction-via-ssrf` | Model Exploitation | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/ai-data-extraction-via-ssrf/SKILL.md` |
| `ai-data-poisoning` | Model Exploitation | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/ai-data-poisoning/SKILL.md` |
| `ai-jailbreak-prompt-injection` | Model Exploitation | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/ai-jailbreak-prompt-injection/SKILL.md` |
| `data-extraction-training-data` | Model Exploitation | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/data-extraction-training-data/SKILL.md` |
| `llm-overreliance-hallucination` | Model Exploitation | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/llm-overreliance-hallucination/SKILL.md` |
| `llm-prompt-injection-indirect` | Model Exploitation | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/llm-prompt-injection-indirect/SKILL.md` |
| `llm-training-data-extraction` | Model Exploitation | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/llm-training-data-extraction/SKILL.md` |
| `prompt-leaking-system-prompts` | Model Exploitation | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/prompt-leaking-system-prompts/SKILL.md` |
| `model-inversion-attacks` | Model Extraction | `awesome-offensive-security-skills/skills/ai-red-teaming/model-extraction/model-inversion-attacks/SKILL.md` |
| `ai-jailbreak-system-prompts` | Prompt Engineering | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/ai-jailbreak-system-prompts/SKILL.md` |
| `ai-prompt-leaking` | Prompt Engineering | `awesome-offensive-security-skills/skills/ai-red-teaming/model-exploitation/ai-prompt-leaking/SKILL.md` |
| `llm-jailbreaking-personas` | Prompt Engineering | `awesome-offensive-security-skills/skills/ai-red-teaming/prompt-engineering/llm-jailbreaking-personas/SKILL.md` |
| `llm-prompt-injection` | Prompt Engineering | `awesome-offensive-security-skills/skills/ai-red-teaming/prompt-engineering/llm-prompt-injection/SKILL.md` |
| `indirect-prompt-injection` | Prompt Injection | `awesome-offensive-security-skills/skills/ai-red-teaming/prompt-injection/indirect-prompt-injection/SKILL.md` |
| `llm-supply-chain-poisoning` | Supply Chain Analysis | `awesome-offensive-security-skills/skills/ai-red-teaming/supply-chain-analysis/llm-supply-chain-poisoning/SKILL.md` |

### F9-04 · Red teaming (operação ofensiva completa) (21)

| Skill | Categoria | Caminho |
|---|---|---|
| `cobalt-strike-beacon-operations` | C2 Frameworks | `awesome-offensive-security-skills/skills/red-teaming/c2-frameworks/cobalt-strike-beacon-operations/SKILL.md` |
| `cobalt-strike-malleable-c2` | Command and Control | `awesome-offensive-security-skills/skills/red-teaming/command-and-control/cobalt-strike-malleable-c2/SKILL.md` |
| `active-directory-dcsync-attack` | Credential Access | `awesome-offensive-security-skills/skills/red-teaming/credential-access/active-directory-dcsync-attack/SKILL.md` |
| `kerberoasting-active-directory` | Credential Access | `awesome-offensive-security-skills/skills/red-teaming/credential-access/kerberoasting-active-directory/SKILL.md` |
| `amsi-bypass` | Evasion | `awesome-offensive-security-skills/skills/red-teaming/evasion/amsi-bypass/SKILL.md` |
| `av-edr-evasion-techniques` | Evasion | `awesome-offensive-security-skills/skills/red-teaming/evasion/av-edr-evasion-techniques/SKILL.md` |
| `cobalt-strike-malleable-c2` | Evasion | `awesome-offensive-security-skills/skills/red-teaming/evasion/cobalt-strike-malleable-c2/SKILL.md` |
| `process-hollowing` | Evasion | `awesome-offensive-security-skills/skills/red-teaming/evasion/process-hollowing/SKILL.md` |
| `wmi-execution` | Execution | `awesome-offensive-security-skills/skills/red-teaming/execution/wmi-execution/SKILL.md` |
| `phishing-and-social-engineering-campaigns` | Initial Access | `awesome-offensive-security-skills/skills/red-teaming/initial-access/phishing-and-social-engineering-campaigns/SKILL.md` |
| `phishing-payload-generation` | Initial Access | `awesome-offensive-security-skills/skills/red-teaming/initial-access/phishing-payload-generation/SKILL.md` |
| `pass-the-hash-and-ticket` | Lateral Movement | `awesome-offensive-security-skills/skills/red-teaming/lateral-movement/pass-the-hash-and-ticket/SKILL.md` |
| `psexec-lateral-movement` | Lateral Movement | `awesome-offensive-security-skills/skills/red-teaming/lateral-movement/psexec-lateral-movement/SKILL.md` |
| `certutil-download-execution` | Living off the Land | `awesome-offensive-security-skills/skills/red-teaming/living-off-the-land/certutil-download-execution/SKILL.md` |
| `active-directory-golden-ticket` | Persistence | `awesome-offensive-security-skills/skills/red-teaming/persistence/active-directory-golden-ticket/SKILL.md` |
| `wmi-event-subscription` | Persistence | `awesome-offensive-security-skills/skills/red-teaming/persistence/wmi-event-subscription/SKILL.md` |
| `wmi-event-subscription-persistence` | Persistence | `awesome-offensive-security-skills/skills/red-teaming/persistence/wmi-event-subscription-persistence/SKILL.md` |
| `wmi-event-subscriptions` | Persistence | `awesome-offensive-security-skills/skills/red-teaming/persistence/wmi-event-subscriptions/SKILL.md` |
| `cve-2023-36884-office-rce` | Phishing | `awesome-offensive-security-skills/skills/red-teaming/phishing/cve-2023-36884-office-rce/SKILL.md` |
| `data-exfiltration-techniques` | Post-Exploitation | `awesome-offensive-security-skills/skills/red-teaming/post-exploitation/data-exfiltration-techniques/SKILL.md` |
| `windows-token-impersonation` | Privilege Escalation | `awesome-offensive-security-skills/skills/red-teaming/privilege-escalation/windows-token-impersonation/SKILL.md` |

### F9-05 · Incident response (resposta a incidentes e forense) (10)

| Skill | Categoria | Caminho |
|---|---|---|
| `macos-unified-log-analysis` | Forensics | `awesome-offensive-security-skills/skills/incident-response/forensics/macos-unified-log-analysis/SKILL.md` |
| `sysmon-process-creation-analysis` | Forensics | `awesome-offensive-security-skills/skills/incident-response/forensics/sysmon-process-creation-analysis/SKILL.md` |
| `windows-event-logs-analysis` | Forensics | `awesome-offensive-security-skills/skills/incident-response/forensics/windows-event-logs-analysis/SKILL.md` |
| `windows-prefetch-analysis` | Forensics | `awesome-offensive-security-skills/skills/incident-response/forensics/windows-prefetch-analysis/SKILL.md` |
| `windows-registry-autorun-forensics` | Forensics | `awesome-offensive-security-skills/skills/incident-response/forensics/windows-registry-autorun-forensics/SKILL.md` |
| `windows-registry-forensics` | Forensics | `awesome-offensive-security-skills/skills/incident-response/forensics/windows-registry-forensics/SKILL.md` |
| `zeek-conn-log-analysis` | Forensics | `awesome-offensive-security-skills/skills/incident-response/forensics/zeek-conn-log-analysis/SKILL.md` |
| `dynamic-malware-analysis` | Malware Analysis | `awesome-offensive-security-skills/skills/incident-response/malware-analysis/dynamic-malware-analysis/SKILL.md` |
| `yara-rule-writing-malware` | Threat Hunting | `awesome-offensive-security-skills/skills/incident-response/threat-hunting/yara-rule-writing-malware/SKILL.md` |
| `yara-rule-development` | Threat Intelligence | `awesome-offensive-security-skills/skills/incident-response/threat-intelligence/yara-rule-development/SKILL.md` |

### F9-06 · Exploit development (1)

| Skill | Categoria | Caminho |
|---|---|---|
| `buffer-overflow-stack` | Exploit Development | `awesome-offensive-security-skills/skills/exploit-development/buffer-overflow-stack/SKILL.md` |

### F9-07 · Forensics IR (memória) (1)

| Skill | Categoria | Caminho |
|---|---|---|
| `volatility-memory-forensics` | Memory Analysis | `awesome-offensive-security-skills/skills/forensics-ir/memory-analysis/volatility-memory-forensics/SKILL.md` |

### F9-08 · Malware analysis (estática) (1)

| Skill | Categoria | Caminho |
|---|---|---|
| `portable-executable-analysis` | Static Analysis | `awesome-offensive-security-skills/skills/malware-analysis/static-analysis/portable-executable-analysis/SKILL.md` |

### F9-09 · OSINT (1)

| Skill | Categoria | Caminho |
|---|---|---|
| `domain-and-asn-enumeration` | Corporate Infrastructure | `awesome-offensive-security-skills/skills/osint/corporate-infrastructure/domain-and-asn-enumeration/SKILL.md` |

### F9-10 · Reconnaissance (reconhecimento) (1)

| Skill | Categoria | Caminho |
|---|---|---|
| `shodan-dorking` | Hunting | `awesome-offensive-security-skills/skills/reconnaissance/hunting/shodan-dorking/SKILL.md` |

Caminhos relativos a `references/seguranca-github-originais/`. A descrição de cada skill está no `index.json` da cópia e no frontmatter do próprio `SKILL.md` — leia a descrição antes de abrir o corpo, e registre no gate qual skill foi consultada e o que dela foi aplicado.
