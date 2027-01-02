# Checklist USO TOTAL — blindagem v6.9.0 (gate obrigatório, 26 seções; perfis desde a v3.2; Fonte 8 item por item desde a v4.1; prova, frescor e selo desde a v5.0; Fonte 9 domínio a domínio desde a v5.1; prova lógica Refs. 86–87 na seção 21 desde a v6.2; padrões públicos de agências Ref. 89 na seção 22 desde a v6.3; reteste Ref. 90 na seção 23 e prova Burp Ref. 91 na seção 24 e arquitetura avançada Ref. 92 na seção 25 desde a v6.4; compliance determinístico Fonte 16 Refs. 93–94 na seção 26 desde a v6.9)

Copie este arquivo para a pasta da auditoria, preencha **todas** as linhas e anexe ao relatório. Na seção 19, apague o bloco do perfil que não é o seu.
Regra anti-seletiva: cada linha termina com UM veredito escolhido (`APLICADA` ou `N/A`, apague o termo não escolhido) e `evidência:` preenchida com âncora conferível do projeto (arquivo:linha, comando e saída, fingerprint, busca negativa com onde procurou). N/A exige justificativa própria do perímetro mais a evidência da ausência; justificativa copiada do template não vale. Placeholder `____`, evidência repetida em bloco, linha apagada, seção apagada ou validador não rodado = **auditoria INCOMPLETA**, e o relatório deve dizer isso na primeira página. O sinal decide ordem e profundidade da leitura, nunca se a fonte entra: as 16 fontes e as Refs. 01–94 passam pelo gate em qualquer perfil.

## 0. Identificação
- Projeto / repo / commit:
- **Perfil USO TOTAL declarado: DIFF / STANDARD / DEEP** (sem declaração = STANDARD):
- Perímetro (obrigatório em DIFF: commit/PR/rota/lote exato; em STANDARD/DEEP: projeto inteiro):
- Perfil Cloudflare (onda de caça da Fonte 1): quick / standard / deep / scoped (scoped = declarar o recorte):
- Modo: auditoria (somente leitura) / correção autorizada (listar autorização):
- Data e auditor:
- Sinais procurados no reconhecimento (stack, superfícies, atores; comando ou arquivo de cada sinal e de cada ausência relevante):
- `node scripts/validate-retrieval.cjs` rodado antes da caça — saída:

## 0.1 Gatilhos de subida (obrigatório em perfil DIFF; em STANDARD/DEEP, marcar "já é STANDARD")
A mudança toca alguma destas superfícies? Cada `SIM` tira a superfície do DIFF e a audita em profundidade STANDARD, com as seções 1–17 e 20–26 deste gate preenchidas **para ela** (fechamento nas seções 18–19, uma vez, sobre o perímetro declarado):
- [ ] Autenticação / sessão — SIM / NÃO — evidência: ____
- [ ] Pagamento — SIM / NÃO — evidência: ____
- [ ] Dado pessoal / LGPD — SIM / NÃO — evidência: ____
- [ ] Banco de dados / RLS / policies — SIM / NÃO — evidência: ____
- [ ] Segredo / variável de ambiente — SIM / NÃO — evidência: ____
- [ ] CI/CD / deploy / configuração de hospedagem — SIM / NÃO — evidência: ____
- [ ] Upload de arquivo — SIM / NÃO — evidência: ____
- [ ] Admin / painel interno — SIM / NÃO — evidência: ____
- Gatilhos disparados e onde foram auditados em STANDARD (seção/linha):

## 1. Fonte 1 — Cloudflare security-audit (método + originais + validadores)
- [ ] Ref. 01 lida e aplicada (ledger, caça por cobertura, validação adversarial, vereditos, âncoras de severidade) — evidência: ____
- [ ] `architecture.md` preenchido a partir de `templates/architecture.md` — evidência: ____
- [ ] `coverage-ledger.json` criado no formato do validador (array no topo) e atualizado a cada onda — evidência: ____
- [ ] Originais consultados — marcar cada um (APLICADA/N/A + justificativa): — evidência: ____
  - [ ] RECONNAISSANCE.md — evidência: ____
  - [ ] HUNTING.md — evidência: ____
  - [ ] ATTACK-CLASSES.md — evidência: ____
  - [ ] WEB-PROTOCOL-AND-AUTH.md — evidência: ____
  - [ ] CLIENT-SIDE.md — evidência: ____
  - [ ] SUPPLY-CHAIN-AND-RELEASE.md — evidência: ____
  - [ ] CLOUD-AND-DEPLOYMENT.md — evidência: ____
  - [ ] PROTOCOLS-RPC-AND-MESSAGING.md — evidência: ____
  - [ ] RESOURCE-EXHAUSTION-AND-AVAILABILITY.md — evidência: ____
  - [ ] DATA-ISOLATION-AND-LIFECYCLE.md — evidência: ____
  - [ ] DESKTOP-MOBILE-AND-LOCAL-IPC.md — evidência: ____
  - [ ] AI-AND-LLM.md — evidência: ____
  - [ ] MEMORY-SAFETY-AND-BINARY.md — evidência: ____
  - [ ] VALIDATION-AND-REPORTING.md — evidência: ____
  - [ ] SKILL-original-cloudflare.md — evidência: ____
  - [ ] DELEGATION.md — evidência: ____
  - [ ] DIFF-REVIEW.md — evidência: ____
  - [ ] FRAMEWORK-DEFAULTS.md — evidência: ____
  - [ ] ORG-CONTEXT-TEMPLATE.md — evidência: ____
  - [ ] THREAT-MODEL.md — evidência: ____
  - [ ] UNIT-REVIEW.md — evidência: ____
  - [ ] prompt-parts.md — evidência: ____
  - [ ] Subpastas dos originais (delegate/, diff-review/, unit-review/, deps/, examples/) consultadas quando o perfil pede; nada executado sem autorização — evidência: ____
- [ ] `node scripts/cloudflare-validate.cjs ledger coverage-ledger.json` rodado — saída colada no relatório: — evidência: ____
- [ ] `findings.json` escrito no formato de `report-schema.json` (array no topo, registros ordenados por `fingerprint`) — evidência: ____
- [ ] `node scripts/cloudflare-validate.cjs findings findings.json` rodado — saída colada no relatório: — evidência: ____
- [ ] Verificação independente feita por quem **não** caçou (validar tentando refutar) — evidência: ____
- [ ] Relatório derivado dos registros: REPORT / FINDINGS-DETAIL / NEEDS-VALIDATION ou equivalente da Ref. 05, sem divergência prosa × JSON — evidência: ____

## 2. Fonte 2 — Prompt AppSec Sênior (Ref. 02, §1–§12, um por um)
- [ ] Ref. 02 §1 Segredos e env (código, bundle, source map, **histórico do Git**) — evidência: ____
- [ ] §2 Banco de dados (incl. Supabase/RLS quando houver) — evidência: ____
- [ ] §3 Autenticação e autorização — evidência: ____
- [ ] §4 Senhas, hashing e sessões — evidência: ____
- [ ] §5 APIs e backend (inventário endpoint a endpoint) — evidência: ____
- [ ] §6 Frontend — evidência: ____
- [ ] §7 Autorização por recurso e mass assignment — evidência: ____
- [ ] §8 Uploads e arquivos — evidência: ____
- [ ] §9 Dependências e supply chain — evidência: ____
- [ ] §10 Infraestrutura, deploy e CI/CD — evidência: ____
- [ ] §11 Logs, monitoramento, privacidade e recuperação — evidência: ____
- [ ] §12 Testes de segurança (não executado = declarado) — evidência: ____

## 3. Fonte 3 — Prompt Zero-Trust Universal (Ref. 03, tudo)
- [ ] Ref. 03: 15 leis conferidas uma a uma (lei sem aplicação = justificativa registrada) — evidência: ____
- [ ] 12 vetores conferidos um a um — evidência: ____
- [ ] Anti-padrões A1–A10 caçados ativamente um a um — evidência: ____
- [ ] Ordem de leitura por risco seguida (auth → APIs/actions → banco/policies → proxy/integrações → cliente → config/deploy → dependências) — evidência: ____
- [ ] Relatório em 3 fases presente (Ref. 05): Red Team, Blue Team (só em correção autorizada), Security TDD + scorecard — evidência: ____

## 4. Fonte 4 — Next.js/React (Refs. 06–14) — obrigatória se a stack for Next/React/TS; senão N/A justificado
- [ ] Ref. 06 stack e versões **instaladas** (lockfile) — evidência: ____
- [ ] Ref. 07 padrões por linguagem/major — evidência: ____
- [ ] Ref. 08 checklist Next (Server Actions, Route Handlers, Auth.js, Prisma, Stripe quando presentes) — evidência: ____
- [ ] Ref. 09 padrões de segredos JS/TS — evidência: ____
- [ ] Ref. 10 anti-falso-positivo aplicada a **todo** achado antes de publicar (descartes listados) — evidência: ____
- [ ] Ref. 11 headers/CSP/HSTS com a cautela dela (ausência em next.config = no máximo INFO) — evidência: ____
- [ ] Ref. 12 proxy × middleware (Next ≥16 = `proxy.ts`) — evidência: ____
- [ ] Ref. 13 formato de relatório Next — evidência: ____
- [ ] Ref. 14 fluxo em 8 passos completo, na ordem — evidência: ____

## 5. Demais refs obrigatórias em todo scan prático
- [ ] Ref. 04 landing/site estático (ou N/A justificado) — evidência: ____
- [ ] Ref. 05 relatório e testes (formato, scorecard, classificação por item) — evidência: ____
- [ ] Ref. 15 índice dos originais Cloudflare — evidência: ____
- [ ] Ref. 16 Vite/React SPA/Vercel/Lovable (ou N/A justificado) — evidência: ____
- [ ] Ref. 17 Supabase a fundo + matriz de papéis (ou N/A justificado) — evidência: ____
- [ ] Ref. 18 LGPD (ou N/A justificado — projeto brasileiro com dado pessoal nunca é N/A) — evidência: ____
- [ ] Ref. 19 ferramentas por ecossistema (rodadas ou limitação registrada; saída de ferramenta = pista, não achado) — evidência: ____
- [ ] Ref. 20 superfícies modernas: GraphQL, WebSocket, MFA/passkeys, OAuth/OIDC/JWT (cada uma: aplicada ou N/A justificado) — evidência: ____
- [ ] Ref. 21 crosswalk em **todo** `confirmed` (CWE, OWASP, CVSS quando aplicável, ATT&CK, NIST CSF, D3FEND, ATLAS/F3 quando aplicável) — evidência: ____
- [ ] Ref. 22 benchmark/escopo — limites da auditoria declarados — evidência: ____
- [ ] Ref. 23 resposta a incidentes (obrigatória se houve vazamento/comprometimento real; senão N/A justificado) — evidência: ____
- [ ] Ref. 41 backend serverless, Postgres e Neon (ou N/A justificado) — evidência: ____
- [ ] Ref. 73 completude das fontes conferida contra o disco (contagens e pins declarados) — evidência: ____
- [ ] Ref. 88 princípios e mapa: precedência entre fontes aplicada e registrada — evidência: ____

## 6. Fonte 5 — Trail of Bits (Refs. 42–50; cada gate APLICADA ou N/A justificado)
- [ ] Ref. 42 índice/método lida; o original é detalhe, não regra, e nada executa sozinho — evidência: ____
- [ ] Ref. 43 SAST (Semgrep/CodeQL/SARIF) — rodado ou limitação registrada; achado cru não é `confirmed` — evidência: ____
- [ ] Ref. 44 refutação de falso positivo — candidato testado contra a hipótese contrária — evidência: ____
- [ ] Ref. 45 revisão diferencial + busca de variantes no repositório — evidência: ____
- [ ] Ref. 46 supply chain — manifest/lockfile/CI/proveniência — evidência: ____
- [ ] Ref. 47 CVSS v4 — vetor só com métricas sustentadas; métrica inventada é proibida — evidência: ____
- [ ] Ref. 48 contexto/defaults — defaults seguros e sharp edges da API/stack — evidência: ____
- [ ] Ref. 49 GitHub Actions com agentes de IA — workflows, permissões e pwn request — evidência: ____
- [ ] Ref. 50 correção provada (modo correção): reproduzir → validar → patch → provar → regressão — evidência: ____
- [ ] Originais em `references/trailofbits-originais/` consultados quando a ref manda; nenhum script/workflow/agente executado sem autorização — evidência: ____

## 7. Fonte 6 — revisão de código/PR/arquitetura (Refs. 51–57; cada lente APLICADA ou N/A justificado)
- [ ] Ref. 51 contrato de review de diff/PR (em DIFF, é o formato padrão do relatório) — evidência: ____
- [ ] Ref. 52 as 9 áreas de erro de vibe coding (segredos, banco, auth, rate limit, pagamento, mobile, IA, deploy, acesso a dado) — evidência: ____
- [ ] Ref. 53 threat model/arquitetura (STRIDE/LINDDUN, fronteiras, disposição, risco residual) — evidência: ____
- [ ] Ref. 54 CI/CD, GitHub Actions, prontidão de deploy e SAST de código — evidência: ____
- [ ] Ref. 55 segredos em serialização/log/telemetria/histórico — holder × sink rastreado — evidência: ____
- [ ] Ref. 56 autorização por objeto — “User A × dado de B” por recurso × operação — evidência: ____
- [ ] Ref. 57 SCA com reachability + avaliação de risco de terceiro — evidência: ____
- [ ] Originais seletivos em `references/seguranca-github-originais/` consultados; scripts/actions/agentes não executados — evidência: ____

## 8. Fonte 7 — catálogo de 818 skills (Ref. 58)
- [ ] Ref. 58 `index.json` consultado para classe não coberta pelas demais refs (01–57, 59–94) — APLICADA / N/A: ____ — evidência: ____
- [ ] Nenhuma importação em bloco; nenhuma skill ofensiva/dual-use usada fora de pentest autorizado (Ref. 34) — evidência: ____

## 9. Fonte 8 — Top 9 da Snyk (Refs. 59–65; CADA item APLICADA ou N/A justificado, em qualquer perfil)
- [ ] Item #1 Ref. 59 Trail of Bits Code Audit (static-analysis/insecure-defaults/variant-analysis/differential-review/sharp-edges) — APLICADA / N/A: ____ — evidência: ____
- [ ] Item #2 Trail of Bits YARA authoring — APLICADA / N/A: ____ — evidência: ____
- [ ] Item #3 Snyk Fix / correção validada em lote (Ref. 60) — APLICADA / N/A: ____ — evidência: ____
- [ ] Item #4 SecSkills / pentest autorizado e julgamento (Ref. 61) — APLICADA / N/A: ____ — evidência: ____
- [ ] Item #5 Claude Code OWASP / lente OWASP-ASVS-IA agentiva (Ref. 62) — APLICADA / N/A: ____ — evidência: ____
- [ ] Item #6 Trail of Bits Building Secure Contracts (11 skills) — APLICADA / N/A: ____ — evidência: ____
- [ ] Item #7 Snyk Learning Path / trilha de aprendizado (Ref. 63) — APLICADA / N/A: ____ — evidência: ____
- [ ] Item #8 Awesome/SecLists, bug bounty e CTF (Ref. 64) — APLICADA / N/A: ____ — evidência: ____
- [ ] Item #9 Agentic Framework / threat model, compliance e IAM (Ref. 65) — APLICADA / N/A: ____ — evidência: ____
- [ ] Nenhum corpus de payload/wordlist/web-shell incorporado ou colado; nenhum MCP/conta/script de terceiro instalado ou executado — evidência: ____

## 10. Fonte 9 — segurança ofensiva (Refs. 70–72; CADA domínio APLICADA ou N/A justificado, em qualquer perfil)
- [ ] F9-01 Refs. 70–72 bug-hunting (90 skills) — APLICADA / N/A: ____ — evidência: ____
- [ ] F9-02 penetration-testing (40 skills) — APLICADA / N/A: ____ — evidência: ____
- [ ] F9-03 ai-red-teaming (25 skills) — APLICADA / N/A: ____ — evidência: ____
- [ ] F9-04 red-teaming (21 skills) — APLICADA / N/A: ____ — evidência: ____
- [ ] F9-05 incident-response (10 skills) — APLICADA / N/A: ____ — evidência: ____
- [ ] F9-06 exploit-development (1 skill) — APLICADA / N/A: ____ — evidência: ____
- [ ] F9-07 forensics-ir (1 skill) — APLICADA / N/A: ____ — evidência: ____
- [ ] F9-08 malware-analysis (1 skill) — APLICADA / N/A: ____ — evidência: ____
- [ ] F9-09 osint (1 skill) — APLICADA / N/A: ____ — evidência: ____
- [ ] F9-10 reconnaissance (1 skill) — APLICADA / N/A: ____ — evidência: ____
- [ ] Modo declarado (Ref. 71): lente defensiva sobre o código ou operação com escopo escrito — registrar qual; nenhum script/instalador/workflow da Fonte 9 executado; nenhum corpus de payload/wordlist/web-shell incorporado ou colado — evidência: ____


## 11. Fonte 10 — Claude-BugHunter (Refs. 74–75; CADA grupo APLICADA ou N/A justificado, em qualquer perfil)
- [ ] F10-01 Refs. 74–75 Skills hunt-* por classe (59, incl. hunt-crypto) — APLICADA / N/A: ____ — evidência: ____
- [ ] F10-02 Metodologia, triagem, relatório e evidência — APLICADA / N/A: ____ — evidência: ____
- [ ] F10-03 Enterprise/identidade/infraestrutura — APLICADA / N/A: ____ — evidência: ____
- [ ] F10-04 Red-team, mobile, web3 e OSINT — APLICADA / N/A: ____ — evidência: ____
- [ ] F10-05 Comandos e fluxo de engajamento (17) — APLICADA / N/A: ____ — evidência: ____
- [ ] F10-06 Padrões de relatórios divulgados e cadeias — APLICADA / N/A: ____ — evidência: ____
- [ ] Modo declarado (lente defensiva / operação com escopo escrito): ____; nenhum script/Burp MCP/payload da Fonte 10 executado — evidência: ____

## 12. Fonte 11 — Supabase oficial (Ref. 76; CADA linha APLICADA ou N/A justificado)
- [ ] F11-01 Ref. 76 Skill supabase (plataforma/Auth/Storage/Functions) — APLICADA / N/A: ____ — evidência: ____
- [ ] F11-02 Postgres: schema, índices e consultas — APLICADA / N/A: ____ — evidência: ____
- [ ] F11-03 Postgres: RLS, privilégios e performance de política — APLICADA / N/A: ____ — evidência: ____
- [ ] F11-04 Postgres: conexões, pooling, locks e monitoramento — APLICADA / N/A: ____ — evidência: ____

## 13. Fonte 12 — agentes, skills e MCP (Refs. 77–78; CADA linha APLICADA ou N/A justificado)
- [ ] F12-01 Refs. 77–78 Injeção de prompt — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-02 Ref. 78 Anti-recusa — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-03 Ref. 78 Exfiltração de dados — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-04 Ref. 78 Escalação de privilégio — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-05 Ref. 78 Supply chain de skill — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-06 Ref. 78 Agência excessiva — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-07 Ref. 78 Tratamento de saída — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-08 Ref. 78 Vazamento de system prompt — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-09 Ref. 78 Envenenamento de memória — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-10 Ref. 78 Mau uso de ferramenta — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-11 Ref. 78 Agente desonesto (rogue) — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-12 Ref. 78 Abuso de gatilho — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-13 Ref. 78 AST comportamental — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-14 Ref. 78 Rastreio de contaminação (taint) — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-15 Ref. 78 Assinaturas YARA — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-16 Ref. 78 MCP menor privilégio — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-17 Ref. 78 MCP envenenamento de ferramenta — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-18 Ref. 78 Cisco padrões YAML + YARA-X — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-19 Ref. 78 Cisco AST e fluxo de dados — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-20 Ref. 78 Cisco LLM como juiz semântico — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-21 Ref. 78 Cisco decisão CEL e presets — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-22 Ref. 78 Cisco MCP YARA sobre ferramentas — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-23 Ref. 78 Cisco MCP análise LLM — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-24 Ref. 78 Cisco MCP API externa (nunca pela Blindagem; serviço externo fora do escopo) — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-25 Ref. 78 Cisco MCP prontidão estática e schema — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-26 Ref. 78 Cisco MCP comportamental do servidor — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-27 Ref. 78 Hooks/settings embutidos, variante de caixa/Unicode e plugin aninhado ou de marketplace — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-28 Ref. 78 Settings que desligam sandbox ou isolamento de arquivos — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-29 Ref. 78 Taxonomia Cisco 2.2.0: achado mapeado ou declarado não mapeado, sem código inventado — APLICADA / N/A: ____ — evidência: ____
- [ ] F12-30 Ref. 78 Evasão em regra YARA de MCP: código ANSI, espaço sósia e alternativa morta — APLICADA / N/A: ____ — evidência: ____
- [ ] Nenhum scanner de terceiro executado, nenhuma chave usada, nada enviado a provedor pela Fonte 12 — evidência: ____

## 14. Fonte 13 — auditoria de qualidade de código (Refs. 79–80; CADA ponto APLICADA ou N/A justificado, em qualquer perfil)
- [ ] F13-01 Refs. 79–80 Tamanho de arquivo (>300 linhas listado; >500 destacado; exceções registradas) — APLICADA / N/A: ____ — evidência: ____
- [ ] F13-02 God components (UI + dados + regra no mesmo arquivo) — APLICADA / N/A: ____ — evidência: ____
- [ ] F13-03 Lógica duplicada (API/validação/utilitário repetido; divergência entre cópias) — APLICADA / N/A: ____ — evidência: ____
- [ ] F13-04 Nomeação e estrutura (consistência, estrutura legível, nome que não mente) — APLICADA / N/A: ____ — evidência: ____
- [ ] F13-05 Separação de responsabilidades (UI × acesso a dados × lógica de negócio) — APLICADA / N/A: ____ — evidência: ____
- [ ] F13-06 Código morto (comentado, import não usado, nunca chamado, inalcançável — morte provada) — APLICADA / N/A: ____ — evidência: ____
- [ ] F13-07 Complexidade de função (>5 ramos, aninhamento 4+, ternário aninhado) — APLICADA / N/A: ____ — evidência: ____
- [ ] F13-08 Valores hardcoded (segredo/config/número mágico separados por classe) — APLICADA / N/A: ____ — evidência: ____
- [ ] Relatório da Fonte 13 em seção própria, severidade de qualidade CRITICAL/HIGH/OK separada da taxonomia de segurança; cruzamento só vira achado de segurança com fronteira e dano provados; auditoria não modificou código — evidência: ____

## 15. Fonte 14 — fontes primárias testáveis e conceitos que viram regra (Refs. 81–83; CADA linha APLICADA ou N/A justificado, em qualquer perfil)
- [ ] F14-01 Ref. 81 OWASP WSTG/ASVS como método: requisito com ID, versão, nível e prova; teste negativo por controle; cobertura e buracos declarados (FP-01 a FP-03, Ref. 82) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-02 CIS Controls v8 e Benchmarks: inventário cruzado com exposição; valor esperado contra valor lido com versão/perfil; desvio com dono, motivo e vencimento (FP-04 a FP-06, Ref. 82) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-03 MITRE ATT&CK/ATLAS: técnica relevante vira cenário de detecção testado; superfície de IA testada onde houver IA (FP-07 e FP-08, Ref. 82) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-04 CISA KEV manda na fila de correção; NIST CSF/SSDF com evidência rastreável do commit ao artefato (FP-09 e FP-10, Ref. 82) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-05 Pesquisa pública defensiva nomeada: classe nova vira busca no próprio escopo; causa raiz, variantes e reteste (FP-11 e FP-12, Ref. 82) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-06 Anderson, Security Engineering: incentivo e atrito do controle; falha segura e erro honesto no modelo (LC-01 e LC-02, Ref. 83) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-07 Shostack, Threat Modeling: quatro perguntas registradas; fronteira de confiança nomeada e testada (LC-03 e LC-04, Ref. 83) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-08 WAHH como procedimento autorizado: `checklist-metodologia-web.md` preenchido na pasta da auditoria (WH-1 a WH-13, 87 itens, mais anexo de profundidade DP-1 a DP-6, um veredito e evidência por item) ou não aplicável, justificado, sem superfície web/API (LC-05, LC-06, Ref. 83) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-11 Erickson em conceito defensivo, parser e privilégio mínimo (LC-07, LC-08, Ref. 83) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-09 Schneier, Applied Cryptography: cripto pública e biblioteca mantida; chave com ciclo de vida, dono e rotação (LC-09 e LC-10, Ref. 83) — APLICADA / N/A: ____ — evidência: ____
- [ ] F14-10 Google SRE: indicador e objetivo ligados ao usuário, orçamento de erro que muda decisão; postmortem sem culpado, com ação, dono e prazo (LC-11 e LC-12); IA adversarial de Sotiropoulos: inventário de modelo/dado/documento/ferramenta com procedência, instrução separada de dado com teste de injeção direta e indireta, menor privilégio por ferramenta com aprovação humana antes de ação irreversível, saída validada, log sem dado sensível e plano de resposta (LC-13 a LC-16, Ref. 83) — APLICADA / N/A: ____ — evidência: ____
- [ ] Fonte 14 aplicada = evidência no alvo por linha aplicada; citar fonte ou livro sem testar não conta; conceito não é certificado e pesquisa pública é só defensiva — evidência: ____

## 16. Fonte 15 — Web Security Review, Luiz Siqueira (Refs. 84–85; CADA linha APLICADA ou N/A justificado, em qualquer perfil)
- [ ] F15-01 Refs. 84–85 Premissa código de IA não confiável, modos auditoria/PR/correção e ordem detectar→escanear→revisar→classificar→reportar→corrigir (nunca corrigir antes de reportar) — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-02 Stack detectada (PHP/Laravel, Node, Python) e sinais de LLM verificados; scanners disponíveis inventariados sem instalar nada — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-03 Scanners do ecossistema (SCA, secrets código+histórico, estático) rodados quando existirem/autorizados; ausências declaradas; .env ignorado e nunca commitado — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-04 Injection SQL/comando/template por stack, match confirmado no código (grep é triagem) — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-05 XSS e saída para o navegador (HTML com dado externo, escape desligado em template) — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-06 Autorização, IDOR, mass assignment e multi-tenant — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-07 Upload, path traversal, SSRF, CORS/cookies e open redirect — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-08 LFI/RFI e inclusão dinâmica de arquivo/módulo/view — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-09 CSRF, clickjacking e headers de segurança por framework — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-10 Autenticação, JWT, brute force, session fixation/hijacking, comparação em tempo constante e hash de senha — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-11 Race condition ler→decidir→gravar em recurso disputado (lock/transação/atômico/idempotência) — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-12 Exposição de dados, erros e logs (stack trace, model inteiro, .env/.git servidos, dado em claro) — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-13 Dependências e supply chain (lockfile, typosquatting, dependência trivial, cripto caseira, imagem Docker) — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-14 LLM/RAG/agentes: saída validada, prompt injection, agência, vazamento RAG/logs, secret no prompt, SSRF via ferramenta e cadeia de arquitetura — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-15 Classificação em 4 níveis como triagem; falso positivo fora; não confirmado como a verificar; veredito pela taxonomia-mestra — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-16 Relatório antes de corrigir, cada achado com arquivo:linha, exploração e correção proposta — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-17 Correção só com OK, um por vez, causa e não sintoma, teste negativo, secret rotacionado primeiro, nunca desabilitar proteção — APLICADA / N/A: ____ — evidência: ____
- [ ] F15-18 Mapa de cobertura de pentest web sem classe sem destino, checklist rápido de fechamento e adaptação ao time registrada — APLICADA / N/A: ____ — evidência: ____
- [ ] Nenhum comando da Fonte 15 executado sozinho; scanner só quando já existia e estava autorizado; nada instalado sem perguntar — evidência: ____

## 17. Triagens Refs. 24–40 — marcar cada um como TRIAGEM APLICADA ou N/A justificado (não pular em bloco; nível Triagem: fora de AppSec, `confirmed` exige evidência reforçada registrada)
- [ ] Ref. 24 SOC/detecção — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 25 Threat hunting/intel — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 26 DFIR — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 27 Malware segura — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 28 Rede — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 29 Cloud AWS/Azure/GCP — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 30 Containers/Kubernetes — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 31 IAM/AD — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 32 Endpoint/ransomware — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 33 Gestão de vulnerabilidades — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 34 Pentest autorizado — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 35 Cripto/PKI/TLS — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 36 Mobile MASVS — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 37 OT/ICS — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 38 Phishing/e-mail/BEC — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 39 Governança/compliance — TRIAGEM APLICADA / N/A: ____ — evidência: ____
- [ ] Ref. 40 IA/LLM a fundo — TRIAGEM APLICADA / N/A: ____ — evidência: ____

## 18. Fechamento (sem isto, não entrega)
- [ ] Todo `confirmed` tem: fronteira, traço, resultado concreto, severidade pela taxonomia-mestra, confiança e crosswalk Ref. 21 — evidência: ____
- [ ] Todo `confirmed` de autorização/estado/corrida/limite/cripto tem regra formal escrita (seção 21, PL-01/PL-05); sem regra formal, está como `needs_validation` com o motivo — evidência: ____
- [ ] Todo `needs_validation` tem: fato exato que falta + plano seguro (sem severidade) — evidência: ____
- [ ] Todo `rejected` tem o motivo da refutação — evidência: ____
- [ ] Scorecard bate com os cards (só `confirmed` conta) — evidência: ____
- [ ] Cobertura declara o que ficou fora / deferred / blocked — evidência: ____
- [ ] Comparação com `examples/auditoria-exemplo.md` feita — evidência: ____
- [ ] Nenhum segredo exposto no relatório; vazamento confirmado = rotação/revogação recomendada — evidência: ____
- [ ] Nunca afirmar "completamente seguro / anti qualquer ataque": registrar risco residual — evidência: ____

## 19. Fechamento por perfil (preencher só o bloco do perfil declarado)

### 19-DIFF (perfil DIFF)
- [ ] Primeira página do relatório traz a frase obrigatória: "Auditoria de mudança (perfil DIFF) — não é auditoria completa do projeto." — evidência: ____
- [ ] As 16 fontes foram passadas (incl. Fonte 8 item a item, Fonte 9 domínio a domínio, Fonte 10 grupo a grupo, Fonte 11 linha a linha, Fonte 12 linha a linha, Fonte 13 ponto a ponto, Fonte 14 linha a linha, Fonte 15 linha a linha e Fonte 16 linha a linha na seção 26) e a prova lógica da seção 21 (PL-01 a PL-10) sobre o perímetro declarado e sobre cada superfície de gatilho (0.1), com ledger e findings restritos a esse perímetro — evidência: ____
- [ ] Os validadores rodados sobre os registros **da mudança** (`cloudflare-validate.cjs` ledger e findings, mais `validate-gate.cjs` sobre a pasta) — saída colada no relatório: — evidência: ____
- [ ] Nenhum uso de "COMPLETA", "blindado", "seguro" ou nota/scorecard **do projeto** no relatório (scorecard, se houver, é só da mudança e diz isso) — evidência: ____
- [ ] Superfícies fora do perímetro listadas como **não auditadas** no relatório — evidência: ____
- **Veredito do gate (mudança):** MUDANÇA COMPLETA / MUDANÇA INCOMPLETA (motivo):

### 19-STANDARD / 19-DEEP (perfis STANDARD e DEEP)
- [ ] Seções 1–26 deste gate preenchidas por completo para o projeto inteiro — evidência: ____
- [ ] (Só DEEP) Ondas de crítica registradas até uma onda passar limpa — nº de ondas: — evidência: ____
- [ ] (Só DEEP) Verificação independente em duas etapas separadas registrada (etapa 1: vereditos; etapa 2: consistência relatório × registros) — quem fez cada etapa: — evidência: ____
- **Veredito do gate (projeto):** COMPLETA / INCOMPLETA (motivo):

## 20. Prova, frescor e selo (v5.0.0 — obrigatória em qualquer perfil)
- [ ] Ref. 66 cânone lido e aplicado às lentes escolhidas — APLICADA (obra/lente → decisão que mudou) ou N/A: registrar a justificativa ligada a evidência do perímetro — evidência: ____
- [ ] Ref. 67 estado da arte 2026 conferido e `node scripts/freshness.cjs --fail-on-vencido` rodado — saída resumida colada no relatório (nenhuma âncora `vencido` sem releitura da fonte primária registrada): — evidência: ____
- [ ] Ref. 68 prova e ciclo de vida: evidências nomeadas com SHA-256; `node scripts/validate-lifecycle.cjs <pasta-da-auditoria>` rodado quando houver `achados-lifecycle.json` — saída colada no relatório: — evidência: ____
- [ ] Ref. 69 sandbox: execução do alvo só nas condições da receita (autorização escrita + sem rede externa + alvo somente leitura + não-root + limites + descarte) ou N/A: nenhum código do alvo executado; o que dependia de execução está como `needs_validation` — evidência: ____
- [ ] Selo: se o relatório afirmar "selo/selado", `node scripts/validate-seal.cjs <pasta-da-auditoria>` PASS com saída colada no relatório; sem PASS, retirar a palavra — APLICADA (PASS colado) ou N/A: relatório não afirma selo/selado — evidência: ____

## 21. Prova lógica (Refs. 86–87 — obrigatória em qualquer perfil; marcadores PL-01 a PL-10)
Marcadores PL (prova lógica), no mesmo padrão dos marcadores F9/F10 das fontes: cada linha é APLICADA ou N/A justificado com evidência do perímetro. Vale para todo achado das classes **autorização, estado, corrida, limite e cripto** — em qualquer perfil (DIFF: sobre o perímetro e as superfícies de gatilho; STANDARD/DEEP: sobre o projeto inteiro).

**Regra dura: achado de autorização/estado/corrida/limite/cripto sem regra formal escrita NÃO fecha como `confirmed` — fica `needs_validation`, com o motivo registrado (a regra que falta escrever ou provar).** Sem exceção por severidade, pressa ou perfil.

Registro por achado (uma linha por achado no relatório ou no registro do achado, ligada ao `fingerprint`): classe | regra formal escrita | modelo usado | contraexemplo procurado | resultado da procura | teste executado ou motivo de não executar. N/A nas linhas PL-01 a PL-05 só vale declarando que não há achado dessas classes no perímetro, com a evidência disso; havendo achado dessas classes, a linha é APLICADA. N/A nas receitas PL-07 a PL-10 é por receita, justificado pela superfície ausente ou pela condição que faltou.

- [ ] PL-01 Ref. 86 — regra formal escrita por achado de autorização/estado/corrida/limite/cripto (a regra que o sistema deveria garantir, em frase conferível, ligada ao `fingerprint` do achado) — APLICADA / N/A: ____ — evidência: ____
- [ ] PL-02 Modelo usado declarado por achado: invariante, grafo de permissão, fluxo de dado, máquina de estados ou limite numérico (outro modelo só nomeado e justificado) — APLICADA / N/A: ____ — evidência: ____
- [ ] PL-03 Contraexemplo procurado por achado e resultado registrado (encontrado: o contraexemplo concreto; não encontrado: como foi procurado e até onde a procura foi) — APLICADA / N/A: ____ — evidência: ____
- [ ] PL-04 Teste executado por achado (caso/comando e saída registrados) ou motivo escrito de não executar (o que falta e onde ficou registrado) — APLICADA / N/A: ____ — evidência: ____
- [ ] PL-05 Regra dura conferida achado a achado: nenhum `confirmed` de autorização/estado/corrida/limite/cripto sem regra formal escrita; sem regra formal, o achado está como `needs_validation` com o motivo — APLICADA / N/A: ____ — evidência: ____
- [ ] PL-06 Invariantes executáveis: havendo `invariantes.json` na pasta da auditoria, `node scripts/validate-invariants.cjs <pasta-da-auditoria>/invariantes.json` rodado e saída colada no relatório — APLICADA / N/A: ____ (só sem `invariantes.json`, declarando a ausência e por que nenhuma invariante foi formalizada) — evidência: ____
- [ ] PL-07 Ref. 87 receita de propriedade (property-based: propriedade formal exercitada sobre entradas variadas geradas) — APLICADA / N/A: ____ — evidência: ____
- [ ] PL-08 Ref. 87 receita de fuzz (entrada malformada ou aleatória contra parser, protocolo ou fronteira de entrada) — APLICADA / N/A: ____ — evidência: ____
- [ ] PL-09 Ref. 87 receita de concorrência (interleavings exercitados: operações simultâneas disputando o mesmo recurso/estado) — APLICADA / N/A: ____ — evidência: ____
- [ ] PL-10 Ref. 87 receita diferencial (mesma entrada em duas implementações, versões ou oráculo; divergência tratada como achado ou refutada com motivo) — APLICADA / N/A: ____ — evidência: ____
- [ ] Nenhuma receita da Ref. 87 executada fora das condições da Ref. 69 (autorização escrita + sandbox); execução que não pôde rodar está declarada e o achado que dependia dela ficou `needs_validation`, nunca `confirmed` por presunção — evidência: ____

## 22. Padrões públicos de agências (Ref. 89 — obrigatória em qualquer perfil; marcadores PA-01 a PA-10)
Síntese própria de documentos públicos de NIST, CISA, NSA, FBI/IC3 e MITRE. Citar como referência técnica é legítimo; alegar endosso, selo, parceria ou certificação de qualquer agência reprova o relatório. Cada linha é APLICADA ou N/A justificado com evidência do perímetro.
- [ ] PA-01 Ref. 89 NIST CSF 2.0: escopo, ativos, dono do risco e fora do perímetro declarados; evidência em detectar/responder/recuperar, não só prevenir — APLICADA / N/A: ____ — evidência: ____
- [ ] PA-02 NIST SP 800-53: achado relevante mapeado a família de controle; menor privilégio, trilha de auditoria e privacidade conferidos — APLICADA / N/A: ____ — evidência: ____
- [ ] PA-03 NIST SSDF (SP 800-218): requisito de segurança, critério de reprovação no CI, inventário de componentes e procedência da release conferidos — APLICADA / N/A: ____ — evidência: ____
- [ ] PA-04 NIST SP 800-207 Zero Trust: acesso por sessão e recurso testado como se o atacante já estivesse dentro; token eterno e chave mestra tratados como achado — APLICADA / N/A: ____ — evidência: ____
- [ ] PA-05 CISA Secure by Design: padrão de fábrica seguro (MFA, log, cripto, permissão mínima) e classe de falha eliminada no padrão, não só na instância — APLICADA / N/A: ____ — evidência: ____
- [ ] PA-06 CISA KEV: dependências e componentes cruzados com o catálogo de vulnerabilidades exploradas, data da consulta registrada; item no KEV no topo da fila — APLICADA / N/A: ____ — evidência: ____
- [ ] PA-07 NSA IA/MCP: inventário de ferramentas e permissões, saída de ferramenta como entrada não confiável, parâmetro validado, execução isolada e chamada registrada — APLICADA / N/A: ____ — evidência: ____
- [ ] PA-08 FBI/IC3: caminho do dinheiro com confirmação por canal separado, SPF/DKIM/DMARC, backup isolado com restauração testada e plano de incidente escrito — APLICADA / N/A: ____ — evidência: ____
- [ ] PA-09 MITRE ATT&CK: achado descrito pelo caminho do atacante e detecção testada (qual log acende, quem recebe) — APLICADA / N/A: ____ — evidência: ____
- [ ] PA-10 MITRE ATLAS: threat model de IA com prompt injection, envenenamento de contexto e abuso de ferramenta; dado separado de instrução — APLICADA / N/A: ____ — evidência: ____
- [ ] Nenhuma alegação de endosso, selo, parceria ou certificação de agência no relatório; fonte citada só como referência técnica pública — evidência: ____

## 23. Reteste e fechamento (Ref. 90 — obrigatória em qualquer perfil; marcadores RT-01 a RT-08)
Princípio: toda correção pede um reteste; testar tudo de novo; tirar de vista não é fechar de vez. Vale para todo achado corrigido e para publicação. Sem correção nem publicação no escopo, cada linha é N/A justificado declarando isso, com evidência. Havendo correção, a linha é APLICADA com a evidência nomeada.
- [ ] RT-01 Ref. 90 — causa raiz de cada achado corrigido nomeada no registro, não só o sintoma — APLICADA / N/A: ____ — evidência: ____
- [ ] RT-02 Caso que falhava reexecutado depois da correção, nas mesmas condições, com comando ou passo, ambiente e saída registrados por achado — APLICADA / N/A: ____ — evidência: ____
- [ ] RT-03 Resultado do reteste verde: o caso que falhava não falha mais; variante conhecida do mesmo root cause incluída no reteste — APLICADA / N/A: ____ — evidência: ____
- [ ] RT-04 Regressão completa do escopo afetado executada (suíte e superfícies vizinhas que dependem da correção), com escopo declarado antes de rodar e resultado registrado — APLICADA / N/A: ____ — evidência: ____
- [ ] RT-05 O que não foi retestado está declarado como não executado, com o motivo; nenhum item não executado foi dado como verde — APLICADA / N/A: ____ — evidência: ____
- [ ] RT-06 Nada foi apenas tirado de vista: nenhum teste desativado ou pulado, nenhum erro/log/alerta suprimido, nenhum elemento só escondido da tela para fechar o achado — APLICADA / N/A: ____ — evidência: ____
- [ ] RT-07 Evidência de reteste e regressão ligada ao `fingerprint` de cada achado no gate e no ciclo de vida; `validate-lifecycle.cjs` PASS quando houver `achados-lifecycle.json` — APLICADA / N/A: ____ — evidência: ____
- [ ] RT-08 Publicação, se houve, conferida ao vivo como visitante depois de subir (página responde, números coerentes, links vivos), com evidência registrada — APLICADA / N/A: ____ — evidência: ____
- [ ] Nenhum achado fechado como `corrigido_validado` sem causa tratada, reteste verde e evidência registrada; sem reteste, o estado é `corrigido_nao_validado` ou aberto, com o que falta nomeado — evidência: ____

## 24. Prova contra Burp Suite e pentester profissional (Ref. 91 — obrigatória em qualquer perfil; marcadores BP-01 a BP-12)
Padrão de prova, não promessa de invulnerabilidade: nenhuma falha conhecida aberta, superfície testada como o atacante testaria, evidência reproduzível e resíduo declarado. Sem superfície web/API no escopo, cada linha é N/A justificado com evidência. Exploração ativa só com autorização escrita e escopo; sem autorização, o que dependia dela fica `needs_validation`.
- [ ] BP-01 Ref. 91 — recon e mapa de superfície completos, na ordem de `templates/checklist-metodologia-web.md` (WH-1 a WH-13): rotas, métodos, parâmetros, headers, cookies, websockets, APIs, uploads, GraphQL, subdomínios, JS exposto, source maps, endpoints legados e versões; fora do mapa declarado — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-02 Proxy e interceptação: TLS sem downgrade, mixed content ausente, headers de segurança corretos, cache sem resposta privada, CORS sem origem refletida com credencial, clickjacking e MIME sniffing barrados — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-03 Repeater em autorização: IDOR, BOLA e BFLA testados trocando ID, papel e tenant, em leitura e escrita; mass assignment rejeitado no servidor — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-04 Repeater em injeção e servidor: SQL, NoSQL, LDAP, XPath, template e command injection, SSRF, XXE, desserialização, path traversal, open redirect, host header, smuggling e cache poisoning testados ou declarados — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-05 Lógica de negócio e corrida: preço, cupom, saldo, estado, replay e idempotência abusados em teste; race condition exercitada com requisições simultâneas onde há recurso disputado — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-06 Intruder e fuzzing: força bruta e credential stuffing com rate limit, lockout e MFA onde o risco pede; enumeração de usuário sem vazamento por mensagem ou tempo; fuzz com limite de tamanho, tipo e custo — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-07 Sessão e tokens: entropia medida, sem fixação, expiração, rotação, revogação e logout real; JWT com algoritmo fixado e claims validadas; OAuth/OIDC com redirect exato, state, PKCE e código sem replay; CSRF e cookies conferidos — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-08 Scanner e extensões como checklist de classes: scan passivo e ativo ou equivalente, Autorize, Turbo Intruder, Param Miner e DOM Invader traduzidos em teste; XSS refletido, armazenado e DOM, SSTI, prototype pollution, postMessage e DOM clobbering cobertos — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-09 Collaborator e OOB: SSRF, XXE e injeção cegos testados com callback controlado onde autorizado; webhook e callback validam origem e assinatura; sem autorização para OOB, declarado não testado — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-10 Cliente, segredos e isolamento: nada sensível no front, chave com escopo mínimo, RLS e tenant provados por teste cruzado, log sem segredo ou dado pessoal desnecessário, erro sem stack nem enumeração — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-11 Lógica matemática: invariante declarado por fluxo crítico e exercitado com property-based ou fuzz; matriz de autorização ator vezes ação vezes objeto testada nas combinações existentes; contagens conferidas contra a fonte — APLICADA / N/A: ____ — evidência: ____
- [ ] BP-12 Fechamento por reteste: achado desta seção só fecha com reteste do payload original verde, regressão da classe inteira verde e evidência registrada; resíduo e não testado declarados, sem promessa de invulnerabilidade — APLICADA / N/A: ____ — evidência: ____

## 25. Arquitetura de segurança avançada (Ref. 92 — obrigatória em qualquer perfil; marcadores AR-01 a AR-12)
Alvo: controles e evidência acima da linha de base pública governamental e empresarial, cada controle rastreável a fonte pública nomeada (PPSI/gov.br, NIST CSF 2.0 e SP 800-53, Zero Trust SP 800-207, CISA, OWASP ASVS L3, SLSA, LGPD), sem comparação com sistema desconhecido e sem endosso alegado. Camada sem teste conta como ausente. N/A só justificado com evidência do perímetro.
- [ ] AR-01 Ref. 92 — governança: inventário de ativos e dados, classificação, dono por ativo, threat model vivo, risco aceito assinado com prazo e métricas acompanhadas — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-02 Identidade Zero Trust: MFA resistente a phishing em acesso sensível, SSO, menor privilégio, just-in-time, revisão de acesso, conta de serviço com escopo e rotação, PAM e break-glass auditado — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-03 Rede e dispositivos: segmentação ou microsegmentação, mTLS entre serviços, saída controlada, filtro de DNS, WAF como camada extra, DDoS tratado, nada exposto sem necessidade provada — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-04 Aplicação: secure SDLC, ASVS L3 como alvo em fluxo crítico, validação total no servidor, autorização por objeto, função e tenant em matriz, cripto com gestão de chaves, segredo em cofre com rotação — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-05 Supply chain: dependência fixada e verificada, SCA, SBOM, build assinado com proveniência SLSA, CI/CD com OIDC sem chave longa, branch protection, revisão obrigatória, CODEOWNERS e push protection — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-06 Dados e LGPD: finalidade e minimização, retenção e descarte provados, backup imutável com restauração testada e tempo medido, log sem segredo nem dado pessoal desnecessário — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-07 Detecção e resposta: log centralizado e íntegro, alerta com dono e tempo de resposta, anomalia detectada, plano de incidente exercitado, forense preservada e comunicação LGPD/ANPD quando aplicável — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-08 Resiliência: RTO e RPO declarados e testados, autorização falha fechada, limite de taxa e custo, fila idempotente e falha controlada testada onde cabe — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-09 Prova contínua: pentest recorrente e após mudança relevante, divulgação responsável quando o projeto suporta, reteste de todo achado, regressão de segurança no CI e resíduo com dono e prazo — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-10 Lógica matemática: invariante por fluxo crítico declarado e exercitado com property-based ou fuzz, matrizes e contagens conferidas por script — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-11 Fonte pública de cada controle nomeada no relatório, sem alegação de endosso e sem comparação com sistema classificado ou desconhecido — APLICADA / N/A: ____ — evidência: ____
- [ ] AR-12 Camada sem teste registrada como ausente ou needs_validation, nunca como implantada; controle novo só conta depois de exercitado e retestado — APLICADA / N/A: ____ — evidência: ____

## 26. Fonte 16 — compliance determinístico, compliance-agent-skills (Refs. 93–94; CADA linha APLICADA ou N/A justificado, em qualquer perfil)
Alvo: aplicabilidade regulatória por sinal real e evidência de compliance sem alegação sem prova. Framework dos EUA ou GDPR só entra com sinal (dado, mercado, contrato, setor); no Brasil, a LGPD (Ref. 18) manda. Prazo e requisito citados são segundo a fonte, com procedência, nunca texto de lei. Não é aconselhamento jurídico, não certifica conformidade e não substitui QSA, Privacy Officer, CPA ou auditor.
- [ ] F16-01 Refs. 93–94 Aplicabilidade por sinal: mapa framework a framework (HIPAA/HITECH, PCI-DSS, SOC 2, ISO 27001, NIST CSF/AI RMF, CCPA/CPRA e estados, GDPR, FERPA, COPPA, FedRAMP, CMMC, SOX, GLBA/FFIEC) com sinal real ou exclusão por busca negativa registrada; uma skill primária por thread; LGPD manda no Brasil — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-02 Ciclo determinístico escopo aprovado → auditoria → evidência com hash → correção com dono e prazo → relatório, artefato verificável por etapa, correção fechada só com reteste — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-03 Anti-invenção de requisito: toda exigência com procedência (framework, controle ou artigo como a fonte resume, skill da Fonte 16); sem procedência vira needs_validation; checklist com rodapé de procedência e revisão SME registrada — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-04 Barreira de redação antes do modelo: PHI, cartão e identificador pessoal nunca crus ao provedor, fail-closed sem redação, mínimo necessário por finalidade, desanonimização só opt-in autorizado e logado, limite da redação medido em corpus representativo — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-05 HIPAA/HITECH: salvaguardas técnicas onde há ePHI, BAA assinado antes do piloto com subprocessadores revisados, mínimo necessário e direitos do paciente pelo canal próprio, violação avaliada e notificada no prazo segundo a fonte — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-06 PCI-DSS: scripts da página de pagamento inventariados com hash e justificativa, DOM renderizado conferido em cadência registrada, segmentação do CDE provada por teste, dado de cartão inventariado inclusive em log, criptografia e gestão de chaves documentadas com rotação evidenciada — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-07 SOC 2: escopo pelos critérios que o serviço promete, agente e MCP dentro da fronteira, evidência amostrada ao longo do período com exceção documentada, monitoramento contínuo com baseline, alerta com dono e desvio virando ticket — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-08 ISO 27001: escopo e registro de riscos escritos, declaração de aplicabilidade (SoA) controle a controle com justificativa de risco, agente e fornecedor dentro do escopo, auditoria interna e revisão da gestão em cadência registrada — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-09 NIST CSF 2.0 e AI RMF: perfil atual e alvo com roadmap e dono, governança não pulada, risco de modelo e agente avaliado com métrica e teste documentado, mapeamento entre frameworks com o que não cobre nomeado — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-10 Privacidade CCPA/CPRA, leis estaduais e GDPR: aplicabilidade por residência e papel, direitos do titular operáveis com registro DSAR e prazo acompanhado segundo a fonte, mapa de dados, aviso conferido no fluxo real, RoPA e DPIA onde o framework pede, violação no relógio certo de cada framework — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-11 FERPA e COPPA: registro educacional inventariado inclusive log de agente, fornecedor só com interesse educacional legítimo e contrato; menor de 13 anos com memo de aplicabilidade, aviso direto, consentimento parental verificável e retenção mínima com exclusão registrada — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-12 FedRAMP e CMMC: fronteira de autorização ou enclave desenhada, matriz de responsabilidade, POA&M vivo com progresso, avaliação requisito a requisito sem autoatestação inflada, incidente no prazo do contrato e do framework registrados separados — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-13 SOX e GLBA/FFIEC: controles gerais de TI e segregação de funções provados por relatório, mudança emergencial com aprovação retroativa, recertificação com atestação do dono; programa de segurança do cliente aprovado e revisado, responsável nomeado, MFA e supervisão de fornecedor sem delegar responsabilidade — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-14 Controles cruzados de identidade e log: inventário inclusive conta de serviço de agente e MCP, MFA e menor privilégio por ferramenta, desligamento no mesmo dia, certificação de acesso em cadência registrada; log íntegro centralizado com catálogo de eventos, revisão e retenção declaradas, sem prompt inteiro virando repositório de dado sensível — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-15 Incidente, violação e terceiro: plano com dono e linha do tempo reconstruível, forense preservada, relógio de notificação por framework e contrato nomeado; registro de risco por fornecedor com nível, revisão, certificação vigente, subprocessador e prazo contratual de aviso — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-16 Compliance como código e MCP: política codificada com matriz política-controle, scan em CI, falha crítica bloqueando merge e exceção com expiração que vira falha; MCP inventariado com ferramenta por papel, OAuth 2.1 com PKCE segundo a fonte, token curto, leitura como padrão e redação fail-closed — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-17 Pacote de evidência: artefato com hash SHA-256, procedência de coleta, manifesto ligando artefato a controle e pedido, cadeia de custódia, amostra por intervalo do período, retenção e descarte declarados, revisão SME registrada, nenhum dado sensível bruto circulando para provar compliance — APLICADA / N/A: ____ — evidência: ____
- [ ] F16-18 Anti-padrões e veredito: desculpa nomeada refutada, nunca conforme ou certificado sem evidência e sem quem atesta, achado de compliance separado do de segurança com cruzamento só por fronteira e dano, limite jurídico e de certificação declarado no relatório — APLICADA / N/A: ____ — evidência: ____
- [ ] Nenhum código, hook, bootstrap, template MCP ou plugin da Fonte 16 executado, instalado ou copiado; nenhuma alegação de conformidade sem evidência — evidência: ____
