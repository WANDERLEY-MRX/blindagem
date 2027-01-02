# COBERTURA — mapa honesto da blindagem

Atualizado na v6.9.0 (Fonte 16 compliance determinístico nas Refs. 93–94 e gate seção 26; metodologia web WH-1 a WH-13 e anexo DP-1 a DP-6 da v6.8.1 preservados) (16 fontes, Refs. 01–94, gate de 26 seções com prova lógica PL-01 a PL-10 nas Refs. 86–87, princípios e mapa na Ref. 88, SKILL.md enxuto com orçamento de 5.000 tokens estimados, benchmark de 7 alvos mais casos de gatilho e de comportamento; ver CHANGELOG). **Nota de perfil:** o mapa abaixo descreve a cobertura dos perfis **STANDARD/DEEP** (projeto inteiro). O perfil **DIFF** cobre, por definição, só o perímetro da mudança declarada + as superfícies de gatilho em profundidade STANDARD — ele não herda este mapa para o projeto inteiro e nunca recebe veredito COMPLETA sobre o projeto. Níveis: **Forte** = método + checklist + validação próprios e profundos · **Playbook** = playbook executável próprio (checklist, frameworks, limites), profundidade operacional padrão · **Triagem** = primeira passada da blindagem fora do núcleo AppSec (Refs. 24–40 desde a v3.2.0): orienta, nomeia limites e manda escalar; sozinha não sustenta `confirmed` fora de AppSec sem evidência reforçada registrada · **Moderado** = coberto via referências da Cloudflare ou checklist genérico · **Roteamento** = catálogo externo indexado, consultado sob demanda; não é cobertura própria nem autorização de execução · **Fora** = fora de escopo declarado.

| Domínio | Nível | Onde |
|---|---|---|
| Web Application Security / AppSec | Forte | SKILL, Refs. 01–05, 21 |
| API Security (REST/GraphQL) | Forte | Refs. 02 §5, 03, 20 |
| Next.js / Server Actions / Auth.js / Prisma / Stripe | Forte | Refs. 06–14 |
| Vite / React SPA / Vercel / Lovable | Forte | Refs. 04, 16 |
| Supabase / BaaS / RLS | Forte | Refs. 02 §2, 17, 76 (Fonte 11 oficial) |
| Backend serverless + Postgres/Neon | Forte | Ref. 41 (+ 16) |
| Auth, sessão, OAuth/OIDC/JWT, MFA/Passkeys | Forte | Refs. 02 §3–4, 20 |
| Autorização por objeto (IDOR/BOLA) | Forte | Ref. 56 (+ 17) |
| Segredos e supply chain de software | Forte | Refs. 02 §1/§9, 09, 19 + CI template |
| Segredos indiretos (serialização, log, telemetria, histórico) | Forte | Ref. 55 (+ 09) |
| Revisão de código/PR (diff, confiança, falso positivo) | Forte | Ref. 51 (+ 43/44) |
| Gates de verificação (SAST, FP, diferencial, CVSS v4, correção provada) | Forte | Refs. 42–50 |
| Threat modeling e arquitetura de segurança | Forte | Ref. 53 |
| SCA com reachability e risco de terceiro | Forte | Ref. 57 (+ 46/33) |
| DevSecOps / CI-CD / GitHub Actions / deploy | Forte | Refs. 02 §10, 19, 49, 54, templates/ |
| IA/LLM em aplicação (prompt injection, agentes, MCP) | Forte | Refs. 40, 77–78 (Fonte 12) + cloudflare AI-AND-LLM + Ref. 21 (ATLAS) |
| Privacidade / LGPD | Forte | Ref. 18 |
| Governança e compliance (CSF 2.0, ISO 27001, CIS v8) | Triagem | Ref. 39 |
| Gestão de vulnerabilidades (CVSS/EPSS/KEV) | Triagem | Ref. 33 |
| Cloud pública AWS/Azure/GCP | Triagem | Ref. 29 (+ cloudflare CLOUD-AND-DEPLOYMENT) |
| Containers e Kubernetes | Triagem | Ref. 30 |
| IAM e identidade corporativa (AD/Entra/IdP) | Triagem | Ref. 31 |
| SOC e detecção (SIEM/Sigma) | Triagem | Ref. 24 |
| Threat hunting e threat intel | Triagem | Ref. 25 |
| DFIR e forense digital | Triagem | Ref. 26 (+ 23) |
| Análise de malware (segura, em sandbox) | Triagem | Ref. 27 |
| Segurança de rede | Triagem | Ref. 28 |
| Endpoint/EDR e anti-ransomware | Triagem | Ref. 32 |
| Pentest (metodologia autorizada) | Triagem | Ref. 34 |
| Criptografia, PKI e TLS | Triagem | Ref. 35 |
| Mobile (OWASP MASVS) | Triagem | Ref. 36 (+ cloudflare DESKTOP-MOBILE) |
| Phishing, BEC e segurança de e-mail | Triagem | Ref. 38 |
| Fraude em pagamento (Pix/cartão/chargeback) | Playbook | Refs. 38 + 21 (MITRE F3) + 02 §5 |
| OT/ICS (somente leitura, awareness) | Triagem | Ref. 37 |
| Protocolos / RPC / mensageria / webhooks | Moderado | cloudflare PROTOCOLS-RPC + Ref. 02 §5 |
| Desktop / IPC local | Moderado | cloudflare DESKTOP-MOBILE-AND-LOCAL-IPC |
| Memória / binário | Moderado | cloudflare MEMORY-SAFETY-AND-BINARY |
| Disponibilidade / exaustão de recursos | Moderado | cloudflare RESOURCE-EXHAUSTION + Ref. 03 Lei 3 |
| Resposta a incidentes (no app) | Playbook | Ref. 23 |
| Catálogo de 818 skills (consulta de classes específicas) | Roteamento | Ref. 58 |
| Correção validada em lote com re-scan/reversão | Forte | Ref. 60 (+ 50/57) |
| Pentest autorizado: julgamento, hand-off, estado do engajamento | Triagem | Refs. 61 + 34 |
| Lente OWASP Top 10:2025/ASVS 5.0/LLM-Agentic + armadilhas por linguagem | Forte | Ref. 62 (+ 21/40) |
| Trilha de aprendizado de segurança (sem veredito) | Playbook | Ref. 63 |
| SecLists/bug bounty/CTF (roteamento, sem corpus) | Roteamento | Ref. 64 (+ 34) |
| Threat model/compliance/IAM/defesa em profundidade (lente Fonte 8) | Forte/Triagem | Ref. 65 (+ 53/39/31) |
| Cânone red/blue team e escolha de lente (livros, autores, historiadores) | Playbook | Ref. 66 |
| Estado da arte 2026, edição/prazo de âncoras e frescor datado | Playbook executável | Ref. 67 + `references/freshness-matrix.json` + `scripts/freshness.cjs` |
| Ciclo de vida de achados (aberto → corrigido_validado / risco aceito formal) | Playbook executável | Ref. 68 + `templates/achados-lifecycle.json` + `scripts/validate-lifecycle.cjs` |
| Selo de prova com revisão independente, hash de findings e evidências SHA-256 | Playbook executável | Ref. 68 + `templates/selo.json` + `scripts/validate-seal.cjs` |
| Benchmark cego de auditoria (recall/precision/F1/severidade) | Playbook executável (sintético) | Ref. 68 + `benchmark/` (7 alvos) |
| Prova lógica: regra formal, invariante, contraexemplo | Playbook executável | Ref. 86 + `templates/invariantes.json` + `scripts/validate-invariants.cjs` |
| Prova executável: propriedade, fuzz, concorrência, diferencial | Playbook (só com autorização e sandbox) | Ref. 87 + gate seção 21 |
| Princípios destilados e mapa das 16 fontes | Síntese de orientação | Ref. 88 |
| Gatilho da skill e comportamento de método | Playbook executável (cobertura de termos) | `benchmark/trigger-cases.json`, `benchmark/behavior-cases.json`, `scripts/check-trigger.cjs` |
| Estado externo da auditoria entre sessões | Playbook | `templates/estado-auditoria.json` |
| Entregáveis executivos (resumo, plano de correção, autorização, redação/retenção) | Playbook | Ref. 68 + `templates/resumo-executivo.md`, `plano-correcao.md`, `autorizacao-escopo.md`, `redacao-retencao.md` |
| Sandbox de execução do alvo (autorização + isolamento + limites + descarte) | Playbook (receita não executada neste ambiente) | Ref. 69 + `templates/sandbox/` |
| Segurança ofensiva por classe — bug hunting, pentest, AI red teaming, red teaming, IR/forense (procedimento vendorizado inerte; operação só com escopo escrito) | Roteamento + Playbook de método | Refs. 70–72 (+ 34/61/64) |
| Bug hunting autorizado por classe (Fonte 10) | Roteamento + Playbook de método | Refs. 74–75 (operação só com escopo escrito) |
| Qualidade de código que afeta segurança (Fonte 13) | Playbook (severidade própria CRITICAL/HIGH/OK) | Refs. 79–80 |
| Fontes primárias testáveis e conceitos (Fonte 14) | Playbook (FP-01 a FP-12, LC-01 a LC-16) | Refs. 81–83 |
| Web Security Review PHP/Laravel, Node, Python, LLM/RAG (Fonte 15) | Playbook item a item | Refs. 84–85 |
| Padrões públicos de agências (NIST/CISA/NSA/FBI-IC3/MITRE, sem endosso) | Playbook | Ref. 89 + gate seção 22 |
| Reteste e fechamento provado | Playbook executável | Ref. 90 + gate seção 23 |
| Prova contra Burp Suite e pentester profissional | Playbook (padrão de prova, sem promessa) | Ref. 91 + gate seção 24 |
| Arquitetura de segurança avançada por camadas | Playbook | Ref. 92 + gate seção 25 |
| Compliance determinístico por framework (HIPAA, PCI-DSS, SOC 2, ISO 27001, NIST, privacidade, FERPA/COPPA, FedRAMP/CMMC, SOX/GLBA) (Fonte 16) | Playbook item a item (prontidão e evidência; não certifica, não é aconselhamento jurídico) | Refs. 93–94 + gate seção 26 |
| Roteamento de leitura da própria skill (cobertura de refs 01–94) | Playbook executável | `retrieval-manifest.json` + `scripts/validate-retrieval.cjs` |

**Camada de prova v5.0.0 (Refs. 66–69) — limite declarado:** não é uma fonte; a Fonte 14 e o estado da arte escolhem lentes e prazos, mas não criam achado nem derrubam veredito sem prova no código. O selo atesta processo e evidências daquele snapshot/escopo (nunca segurança absoluta nem cobertura total a partir de um DIFF). O benchmark usa 7 alvos sintéticos e não substitui auditoria real; a receita de sandbox não foi executada neste ambiente por ausência de runtime de containers/VM.

**Fora de escopo declarado:** execução ofensiva fora de pentest autorizado com escopo escrito (Ref. 34), operação contínua de SOC de terceiros, e qualquer técnica contra sistema sem autorização do dono. O catálogo da Fonte 7, a Fonte 8 e a Fonte 9 não ampliam o escopo: skills ofensivas/duais e corpus SecLists ficam fora do fluxo padrão e só entram com escopo autorizado registrado; a Fonte 8 é síntese de método + originais MIT/Apache inertes de detalhe (#3/#4/#5; #7/#8/#9 só síntese por licença/acesso), sem MCP ou conta de terceiro; a Fonte 9 é o repositório ofensivo completo como referência inerte (Refs. 70–72), usado como lente defensiva no fluxo padrão e como operação só com escopo escrito; a Fonte 10 (Refs. 74–75) segue a mesma regra; as Fontes 12, 14, 15 e 16 são síntese própria, sem scanner, livro ou script de terceiro executando. Cobertura de domínio não é licença de execução: cada playbook traz seus limites.

Benchmark e justificativa: Ref. 22; harness cego de 7 alvos: `benchmark/README.md` e Ref. 68 §4; status item a item da Fonte 8: Ref. 59; status domínio a domínio da Fonte 9: Ref. 70; completude das 16 fontes: Ref. 73; frescor: Ref. 67 (`scripts/freshness.cjs`).
