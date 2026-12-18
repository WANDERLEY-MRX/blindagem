# Checklist USO TOTAL — blindagem v5.0 (gate obrigatório; perfis desde a v3.2; Fonte 8 item por item desde a v4.1; prova, frescor e selo desde a v5.0)

Copie este arquivo para a pasta da auditoria, preencha **todas** as linhas **da seção do seu perfil** e anexe ao relatório.
Regra: cada linha é `APLICADA` ou `N/A` — N/A só vale com justificativa escrita ligada a uma evidência do projeto (ex.: "sem Supabase: nenhum `@supabase/*` em package.json nem import no código"). Linha em branco, linha sem justificativa ou validador não rodado = **auditoria INCOMPLETA**, e o relatório deve dizer isso na primeira página.

## 0. Identificação
- Projeto / repo / commit:
- **Perfil USO TOTAL declarado: DIFF / STANDARD / DEEP** (sem declaração = STANDARD):
- Perímetro (obrigatório em DIFF: commit/PR/rota/lote exato; em STANDARD/DEEP: projeto inteiro):
- Perfil Cloudflare (onda de caça da Fonte 1): quick / standard / deep / scoped (scoped = declarar o recorte):
- Modo: auditoria (somente leitura) / correção autorizada (listar autorização):
- Data e auditor:

## 0.1 Gatilhos de subida (obrigatório em perfil DIFF; em STANDARD/DEEP, marcar "já é STANDARD")
A mudança toca alguma destas superfícies? Cada `SIM` tira a superfície do DIFF e a audita em profundidade STANDARD, com as seções 1–11 deste gate preenchidas **para ela**:
- [ ] Autenticação / sessão — SIM / NÃO
- [ ] Pagamento — SIM / NÃO
- [ ] Dado pessoal / LGPD — SIM / NÃO
- [ ] Banco de dados / RLS / policies — SIM / NÃO
- [ ] Segredo / variável de ambiente — SIM / NÃO
- [ ] Deploy / configuração de hospedagem — SIM / NÃO
- Gatilhos disparados e onde foram auditados em STANDARD (seção/linha):

## 1. Fonte 1 — Cloudflare security-audit (método + originais + validadores)
- [ ] Ref. 01 lida e aplicada (ledger, caça por cobertura, validação adversarial, vereditos, âncoras de severidade)
- [ ] `architecture.md` preenchido a partir de `templates/architecture.md`
- [ ] `coverage-ledger.json` criado no formato do validador (array no topo) e atualizado a cada onda
- [ ] Originais consultados — marcar cada um (APLICADA/N/A + justificativa):
  - [ ] RECONNAISSANCE.md
  - [ ] HUNTING.md
  - [ ] ATTACK-CLASSES.md
  - [ ] WEB-PROTOCOL-AND-AUTH.md
  - [ ] CLIENT-SIDE.md
  - [ ] SUPPLY-CHAIN-AND-RELEASE.md
  - [ ] CLOUD-AND-DEPLOYMENT.md
  - [ ] PROTOCOLS-RPC-AND-MESSAGING.md
  - [ ] RESOURCE-EXHAUSTION-AND-AVAILABILITY.md
  - [ ] DATA-ISOLATION-AND-LIFECYCLE.md
  - [ ] DESKTOP-MOBILE-AND-LOCAL-IPC.md
  - [ ] AI-AND-LLM.md
  - [ ] MEMORY-SAFETY-AND-BINARY.md
  - [ ] VALIDATION-AND-REPORTING.md
  - [ ] SKILL-original-cloudflare.md
- [ ] `node scripts/cloudflare-validate.cjs ledger coverage-ledger.json` rodado — saída colada no relatório:
- [ ] `findings.json` escrito no formato de `report-schema.json` (array no topo, registros ordenados por `fingerprint`)
- [ ] `node scripts/cloudflare-validate.cjs findings findings.json` rodado — saída colada no relatório:
- [ ] Verificação independente feita por quem **não** caçou (validar tentando refutar)
- [ ] Relatório derivado dos registros: REPORT / FINDINGS-DETAIL / NEEDS-VALIDATION ou equivalente da Ref. 05, sem divergência prosa × JSON

## 2. Fonte 2 — Prompt AppSec Sênior (Ref. 02, §1–§12, um por um)
- [ ] §1 Segredos e env (código, bundle, source map, **histórico do Git**)
- [ ] §2 Banco de dados (incl. Supabase/RLS quando houver)
- [ ] §3 Autenticação e autorização
- [ ] §4 Senhas, hashing e sessões
- [ ] §5 APIs e backend (inventário endpoint a endpoint)
- [ ] §6 Frontend
- [ ] §7 Autorização por recurso e mass assignment
- [ ] §8 Uploads e arquivos
- [ ] §9 Dependências e supply chain
- [ ] §10 Infraestrutura, deploy e CI/CD
- [ ] §11 Logs, monitoramento, privacidade e recuperação
- [ ] §12 Testes de segurança (não executado = declarado)

## 3. Fonte 3 — Prompt Zero-Trust Universal (Ref. 03, tudo)
- [ ] 15 leis conferidas uma a uma (lei sem aplicação = justificativa registrada)
- [ ] 12 vetores conferidos um a um
- [ ] Anti-padrões A1–A10 caçados ativamente um a um
- [ ] Ordem de leitura por risco seguida (auth → APIs/actions → banco/policies → proxy/integrações → cliente → config/deploy → dependências)
- [ ] Relatório em 3 fases presente (Ref. 05): Red Team, Blue Team (só em correção autorizada), Security TDD + scorecard

## 4. Fonte 4 — Next.js/React (Refs. 06–14) — obrigatória se a stack for Next/React/TS; senão N/A justificado
- [ ] Ref. 06 stack e versões **instaladas** (lockfile)
- [ ] Ref. 07 padrões por linguagem/major
- [ ] Ref. 08 checklist Next (Server Actions, Route Handlers, Auth.js, Prisma, Stripe quando presentes)
- [ ] Ref. 09 padrões de segredos JS/TS
- [ ] Ref. 10 anti-falso-positivo aplicada a **todo** achado antes de publicar (descartes listados)
- [ ] Ref. 11 headers/CSP/HSTS com a cautela dela (ausência em next.config = no máximo INFO)
- [ ] Ref. 12 proxy × middleware (Next ≥16 = `proxy.ts`)
- [ ] Ref. 13 formato de relatório Next
- [ ] Ref. 14 fluxo em 8 passos completo, na ordem

## 5. Demais refs obrigatórias em todo scan prático
- [ ] Ref. 04 landing/site estático (ou N/A justificado)
- [ ] Ref. 05 relatório e testes (formato, scorecard, classificação por item)
- [ ] Ref. 15 índice dos originais Cloudflare
- [ ] Ref. 16 Vite/React SPA/Vercel/Lovable (ou N/A justificado)
- [ ] Ref. 17 Supabase a fundo + matriz de papéis (ou N/A justificado)
- [ ] Ref. 18 LGPD (ou N/A justificado — projeto brasileiro com dado pessoal nunca é N/A)
- [ ] Ref. 19 ferramentas por ecossistema (rodadas ou limitação registrada; saída de ferramenta = pista, não achado)
- [ ] Ref. 20 superfícies modernas: GraphQL, WebSocket, MFA/passkeys, OAuth/OIDC/JWT (cada uma: aplicada ou N/A justificado)
- [ ] Ref. 21 crosswalk em **todo** `confirmed` (CWE, OWASP, CVSS quando aplicável, ATT&CK, NIST CSF, D3FEND, ATLAS/F3 quando aplicável)
- [ ] Ref. 22 benchmark/escopo — limites da auditoria declarados
- [ ] Ref. 23 resposta a incidentes (obrigatória se houve vazamento/comprometimento real; senão N/A justificado)

## 6. Fonte 5 — Trail of Bits (Refs. 42–50; cada gate APLICADA ou N/A justificado)
- [ ] Ref. 42 índice/método lida; o original é detalhe, não regra, e nada executa sozinho
- [ ] Ref. 43 SAST (Semgrep/CodeQL/SARIF) — rodado ou limitação registrada; achado cru não é `confirmed`
- [ ] Ref. 44 refutação de falso positivo — candidato testado contra a hipótese contrária
- [ ] Ref. 45 revisão diferencial + busca de variantes no repositório
- [ ] Ref. 46 supply chain — manifest/lockfile/CI/proveniência
- [ ] Ref. 47 CVSS v4 — vetor só com métricas sustentadas; métrica inventada é proibida
- [ ] Ref. 48 contexto/defaults — defaults seguros e sharp edges da API/stack
- [ ] Ref. 49 GitHub Actions com agentes de IA — workflows, permissões e pwn request
- [ ] Ref. 50 correção provada (modo correção): reproduzir → validar → patch → provar → regressão
- [ ] Originais em `references/trailofbits-originais/` consultados quando a ref manda; nenhum script/workflow/agente executado sem autorização

## 7. Fonte 6 — revisão de código/PR/arquitetura (Refs. 51–57; cada lente APLICADA ou N/A justificado)
- [ ] Ref. 51 contrato de review de diff/PR (em DIFF, é o formato padrão do relatório)
- [ ] Ref. 52 as 9 áreas de erro de vibe coding (segredos, banco, auth, rate limit, pagamento, mobile, IA, deploy, acesso a dado)
- [ ] Ref. 53 threat model/arquitetura (STRIDE/LINDDUN, fronteiras, disposição, risco residual)
- [ ] Ref. 54 CI/CD, GitHub Actions, prontidão de deploy e SAST de código
- [ ] Ref. 55 segredos em serialização/log/telemetria/histórico — holder × sink rastreado
- [ ] Ref. 56 autorização por objeto — “User A × dado de B” por recurso × operação
- [ ] Ref. 57 SCA com reachability + avaliação de risco de terceiro
- [ ] Originais seletivos em `references/seguranca-github-originais/` consultados; scripts/actions/agentes não executados

## 8. Fonte 7 — catálogo de 818 skills (Ref. 58)
- [ ] `index.json` consultado para classe não coberta pelas Refs. 01–57 e 59–65 — APLICADA (registrar skill/classe/o que foi aplicado) ou N/A: nenhuma classe fora das Refs. 01–57 e 59–65 neste perímetro
- [ ] Nenhuma importação em bloco; nenhuma skill ofensiva/dual-use usada fora de pentest autorizado (Ref. 34)

## 9. Fonte 8 — Top 9 da Snyk (Refs. 59–65; CADA item APLICADA ou N/A justificado, em qualquer perfil)
- [ ] Item #1 Trail of Bits Code Audit (static-analysis/insecure-defaults/variant-analysis/differential-review/sharp-edges) — APLICADA via Fonte 5 (Refs. 42–50, seção 6) ou N/A: justificar com evidência do perímetro
- [ ] Item #2 Trail of Bits YARA authoring — APLICADA via Fonte 5 (plugins/yara-authoring) ou N/A: sem detecção de malware/arquivo neste perímetro
- [ ] Item #3 Snyk Fix / correção validada em lote (Ref. 60) — APLICADA (autorização, plano, re-scan, resultado por item) ou N/A: modo auditoria sem autorização de correção
- [ ] Item #4 SecSkills / pentest autorizado e julgamento (Ref. 61) — APLICADA (escopo escrito e lente usada) ou N/A: sem escopo ofensivo autorizado neste perímetro
- [ ] Item #5 Claude Code OWASP / lente OWASP-ASVS-IA agentiva (Ref. 62) — APLICADA (categorias varridas e régua de 4 perguntas) ou N/A: sem código para julgar neste perímetro
- [ ] Item #6 Trail of Bits Building Secure Contracts (11 skills) — APLICADA via Fonte 5 (plugins/building-secure-contracts) ou N/A: sem contrato inteligente/blockchain neste perímetro
- [ ] Item #7 Snyk Learning Path / trilha de aprendizado (Ref. 63) — APLICADA (pedido de aprender, parâmetros e trilha) ou N/A: pedido é auditoria, trilha não emite veredito
- [ ] Item #8 Awesome/SecLists, bug bounty e CTF (Ref. 64) — APLICADA (escopo autorizado e categoria usada, sem corpus) ou N/A: sem bug bounty/CTF/pentest autorizado neste perímetro
- [ ] Item #9 Agentic Framework / threat model, compliance e IAM (Ref. 65) — APLICADA (fronteiras/ativos e risco residual) ou N/A: sem mudança de arquitetura, identidade ou compliance neste perímetro
- [ ] Nenhum corpus de payload/wordlist/web-shell incorporado ou colado; nenhum MCP/conta/script de terceiro instalado ou executado

## 10. Triagens Refs. 24–40 — marcar cada um como TRIAGEM APLICADA ou N/A justificado (não pular em bloco; nível Triagem: fora de AppSec, `confirmed` exige evidência reforçada registrada)
- [ ] 24 SOC/detecção · [ ] 25 Threat hunting/intel · [ ] 26 DFIR · [ ] 27 Malware segura · [ ] 28 Rede · [ ] 29 Cloud AWS/Azure/GCP · [ ] 30 Containers/Kubernetes · [ ] 31 IAM/AD · [ ] 32 Endpoint/ransomware · [ ] 33 Gestão de vulnerabilidades · [ ] 34 Pentest autorizado · [ ] 35 Cripto/PKI/TLS · [ ] 36 Mobile MASVS · [ ] 37 OT/ICS · [ ] 38 Phishing/e-mail/BEC · [ ] 39 Governança/compliance · [ ] 40 IA/LLM a fundo

## 11. Fechamento (sem isto, não entrega)
- [ ] Todo `confirmed` tem: fronteira, traço, resultado concreto, severidade pela taxonomia-mestra, confiança e crosswalk Ref. 21
- [ ] Todo `needs_validation` tem: fato exato que falta + plano seguro (sem severidade)
- [ ] Todo `rejected` tem o motivo da refutação
- [ ] Scorecard bate com os cards (só `confirmed` conta)
- [ ] Cobertura declara o que ficou fora / deferred / blocked
- [ ] Comparação com `examples/auditoria-exemplo.md` feita
- [ ] Nenhum segredo exposto no relatório; vazamento confirmado = rotação/revogação recomendada
- [ ] Nunca afirmar "completamente seguro / anti qualquer ataque": registrar risco residual

## 12. Fechamento por perfil (preencher só o bloco do perfil declarado)

### 12-DIFF (perfil DIFF)
- [ ] Primeira página do relatório traz a frase obrigatória: "Auditoria de mudança (perfil DIFF) — não é auditoria completa do projeto."
- [ ] As 8 fontes foram passadas (incl. os 9 itens da Fonte 8, um a um) sobre o perímetro declarado e sobre cada superfície de gatilho (0.1), com ledger e findings restritos a esse perímetro
- [ ] Os 2 validadores rodados sobre os registros **da mudança** — saída colada no relatório:
- [ ] Nenhum uso de "COMPLETA", "blindado", "seguro" ou nota/scorecard **do projeto** no relatório (scorecard, se houver, é só da mudança e diz isso)
- [ ] Superfícies fora do perímetro listadas como **não auditadas** no relatório
- **Veredito do gate (mudança):** MUDANÇA COMPLETA / MUDANÇA INCOMPLETA (motivo):

### 12-STANDARD / 12-DEEP (perfis STANDARD e DEEP)
- [ ] Seções 1–11 deste gate preenchidas por completo para o projeto inteiro
- [ ] (Só DEEP) Ondas de crítica registradas até uma onda passar limpa — nº de ondas:
- [ ] (Só DEEP) Verificação independente em duas etapas separadas registrada (etapa 1: vereditos; etapa 2: consistência relatório × registros) — quem fez cada etapa:
- **Veredito do gate (projeto):** COMPLETA / INCOMPLETA (motivo):

## 13. Prova, frescor e selo (v5.0.0 — obrigatória em qualquer perfil)
- [ ] Ref. 66 cânone lido e aplicado às lentes escolhidas — APLICADA (obra/lente → decisão que mudou) ou N/A: registrar a justificativa ligada a evidência do perímetro
- [ ] Ref. 67 estado da arte 2026 conferido e `node scripts/freshness.cjs` rodado — saída resumida colada no relatório (nenhuma âncora `vencido` sem releitura da fonte primária registrada):
- [ ] Ref. 68 prova e ciclo de vida: evidências nomeadas com SHA-256; `node scripts/validate-lifecycle.cjs <pasta-da-auditoria>` rodado quando houver `achados-lifecycle.json` — saída colada no relatório:
- [ ] Ref. 69 sandbox: execução do alvo só nas condições da receita (autorização escrita + sem rede externa + alvo somente leitura + não-root + limites + descarte) ou N/A: nenhum código do alvo executado; o que dependia de execução está como `needs_validation`
- [ ] Selo: se o relatório afirmar "selo/selado", `node scripts/validate-seal.cjs <pasta-da-auditoria>` PASS com saída colada no relatório; sem PASS, retirar a palavra — APLICADA (PASS colado) ou N/A: relatório não afirma selo/selado
