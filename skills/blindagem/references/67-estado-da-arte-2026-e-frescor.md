# Referência 67 — Estado da arte 2026 e matriz de frescor das âncoras

> **Data de verificação:** 2026-12-18 (v5.0.0). **Método:** leitura de fonte primária oficial (página
> do projeto, texto normativo, registro oficial, release notes) ou busca dirigida a ela; cada
> linha diz a versão/data e a URL. Fonte secundária só entra marcada como **C (não usar como fato
> fechado)**. O que não foi confirmado em fonte primária está listado na seção “Não confirmado”.
> **Regra de ouro:** âncora tem versão e data. Antes de citar em relatório, confirme a edição
> vigente e registre “edição usada + data da verificação” (exigência do `SKILL.md`). Se a matriz
> estourou o prazo, rode `node scripts/freshness.cjs` e revalide — o relatório não pode citar
> edição vencida como atual.
> **Fonte de dados executável:** `references/freshness-matrix.json` (validada por
> `scripts/freshness.cjs` e `scripts/freshness.test.cjs`).

## 1. Como isso entra na auditoria

1. **Fase 1:** registre as âncoras que o perímetro vai usar (OWASP/ASVS, NIST, MITRE, CVSS, SLSA,
   MCP, regulador setorial). Não carregue a lista inteira no relatório; registre as usadas.
2. **Fase 2–4:** use o mapa do estado da arte para escolher a classe/o controle e para **não**
   citar ID/nome antigo (ex.: “System Prompt Leakage 2025” virou “Hidden Context Exposure 2026”;
   “Identification and Authentication Failures” virou “Authentication Failures”).
3. **Fechamento:** rode `node scripts/freshness.cjs` (offline, lê a matriz) e cole a saída ou o
   resumo no bloco de âncoras do relatório. `vencido` = releia a fonte primária antes de publicar.
4. **Atualização da matriz:** nova linha entra em `references/freshness-matrix.json` (com fonte,
   data e periodicidade), esta ref é atualizada, e `scripts/freshness.test.cjs` +
   `scripts/check-skill.cjs` rodam antes de publicar a skill.

## 2. Mapa do estado da arte (vigente em 18/12/2026)

### 2.1 OWASP (AppSec, ASVS, IA e agentes)

**OWASP Top 10:2025** (vigente; substitui 2021):

| ID | Categoria (nome oficial) | Mudança vs 2021 / nota |
|---|---|---|
| A01 | Broken Access Control | inclui SSRF (absorvido de A10:2021) |
| A02 | Security Misconfiguration | — |
| A03 | Software Supply Chain Failures | **nova** (absorve e amplia “Vulnerable and Outdated Components”) |
| A04 | Cryptographic Failures | — |
| A05 | Injection | era A03:2021 (absorve XSS etc.) |
| A06 | Insecure Design | — |
| A07 | Authentication Failures | **renomeada** (era “Identification and Authentication Failures”) |
| A08 | Software or Data Integrity Failures | **renomeada** (era “Software and Data Integrity Failures”) |
| A09 | Security Logging and Alerting Failures | **renomeada** (era “...and Monitoring Failures”) |
| A10 | Mishandling of Exceptional Conditions | **nova** (erro/condição excepcional → falha insegura, DoS, bypass por exceção) |

*Uso:* nunca citar nome/posição de 2021 como atual; o crosswalk 2021↔2025 está na Ref. 21. *Fonte:*
https://owasp.org/Top10/2025/ (conferida em 2026-12-18; detalhe por categoria no original
vendorizado `claude-code-owasp/.../owasp-top10-2025-detail.md`, incorporado pelo usuário).

**OWASP ASVS 5.0.0** (publicado em 30/05/2025; substitui 4.0.3):
- Reescrita estrutural: **V1–V17** reordenados/renomeados; **IDs da 4.0 não migram** (ex.: senha
  não é `V2.1.1`; `V2` em 5.0 é Validação e Lógica de Negócio, autenticação fica em `V6`).
- Níveis: **L1 ≈ 20%** dos requisitos (barra mínima), **L2 ≈ 50%** (≈ 70% acumulado, alvo da
  maioria), **L3** o restante. Citar sempre no formato `v5.0.0-<capítulo>.<seção>.<requisito>`.
- **Sem requisitos de logging em L1:** o capítulo V16 começa em L2; app L1 sem log de segurança é
  nota de nível, não automaticamente vulnerabilidade.
- *Fonte:* https://github.com/OWASP/ASVS/tree/master/5.0/en .

**OWASP API Security Top 10:2023** — **mantido**; não há edição posterior nas páginas oficiais na
verificação de 2026-12-18. Continuar citando API1–API10:2023 (Ref. 20/21).

**OWASP Top 10 for LLM Applications 2026** — publicado em 04/08/2026 (anúncio oficial em
01–02/09/2026; substitui 2025). A edição **renumerou** vários riscos; citar sempre ID **com nome**:

| 2026 | Nome oficial | ID em 2025 |
|---|---|---|
| LLM01 | Prompt Injection | LLM01 |
| LLM02 | Sensitive Information Disclosure | LLM02 |
| LLM03 | Excessive Agency | LLM06 |
| LLM04 | Supply Chain | LLM03 |
| LLM05 | Data and Model Poisoning | LLM04 |
| LLM06 | Unbounded Consumption | LLM10 |
| LLM07 | Misinformation | LLM09 |
| LLM08 | Hidden Context Exposure | LLM07 (era “System Prompt Leakage”; renomeado e ampliado) |
| LLM09 | Vector and Embedding Weaknesses | LLM08 |
| LLM10 | Improper Output Handling | LLM05 |

*Fontes:* https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/ ;
https://github.com/GenAI-Security-Project/GenAI-LLM-Top10 (release 2026, DOI
10.5281/zenodo.22109014).

**OWASP Top 10 for Agentic Applications 2026** (publicado em dezembro/2025; ASI01–ASI10):
ASI01 Agent Goal Hijack · ASI02 Tool Misuse & Exploitation · ASI03 Identity & Privilege Abuse ·
ASI04 Agentic Supply Chain Vulnerabilities · ASI05 Unexpected Code Execution (RCE) · ASI06 Memory
& Context Poisoning · ASI07 Insecure Inter-Agent Communication · ASI08 Cascading Failures · ASI09
Human-Agent Trust Exploitation · ASI10 Rogue Agents.
*Fonte:* https://genai.owasp.org/ (PDF “OWASP Top 10 for Agentic Applications 2026 — Version
2026, December 2025”). Detalhe no original vendorizado `owasp-agentic-2026-detail.md`.

> **Coerência com o original vendorizado:** o `owasp-report.md` do usuário aponta NIST SP 800-61**r2**
> como guia de incidentes; a âncora da blindagem é **SP 800-61r3 (abril/2025)**. O original é
> preservado; onde ele citar r2, prevalece r3.

### 2.2 NIST e normas técnicas

| Norma | Versão/data | O que muda na prática | Fonte |
|---|---|---|---|
| NIST CSF | **2.0**, 26/02/2024 | 6 funções com **GOVERN** explícita (GV, ID, PR, DE, RS, RC); vale para qualquer organização, não só infraestrutura crítica | nist.gov (release 26/02/2024) |
| NIST SP 800-61 | **Rev. 3**, 03/04/2025 | Resposta a incidentes integrada a **gerenciamento de risco** (não só ciclo de vida de IR); substitui r2 (2012) | csrc.nist.gov/pubs/sp/800/61/r3/final |
| NIST SP 800-63 | **Rev. 4**, julho/2025 | Diretrizes de identidade digital (senhas, autenticação, federação); Implementation Resource Hub publicado em 10/06/2026 | pages.nist.gov/800-63-4/ |
| NIST IR 8547 | final, 26/10/2026 | Transição para criptografia pós-quântica: sistemas legados vulneráveis e destinos resistentes; citado com EO 14412 e OMB M-26-15 | nvlpubs.nist.gov/nistpubs/IR/2026/NIST.IR.8547.pdf |
| FIPS 203 / 204 / 205 | 13/08/2024 | ML-KEM, ML-DSA e SLH-DSA publicados (padrões finais de cripto pós-quântica) | csrc.nist.gov (FIPS 203/204/205) |
| NIST AI 100-2e2025 | março/2025 | Taxonomia de ataques e mitigações a sistemas de IA (nova edição) | nist.gov / NIST AI 100-2e2025 |
| CIS Controls | **v8.1** (2024) | 18 salvaguardas; atualização incremental da v8 | cisecurity.org |

**Criptografia pós-quântica — status honesto:** FIPS 203/204/205 estão publicados; **FN-DSA
(FIPS 206) e o padrão HQC não constam como finalizados em fonte primária oficial** nesta
verificação (ver “Não confirmado”). Um app comum não deve inventar parâmetros PQC: o que se audita
é o **plano de migração/inventário criptográfico** (algoritmos, chaves, bibliotecas, dependências
de terceiros), usando NIST IR 8547 como referência.

### 2.3 MITRE (detecção, adversário, defesa e IA)

- **ATT&CK v20.1** (13/10/2026) — matriz atual de táticas/técnicas/subtécnicas adversárias. *Uso:*
  cite técnica pelo ID e verifique a versão (sub-técnicas mudam/descontinuam). *Fonte:*
  https://attack.mitre.org/ .
- **ATLAS v2026.11** (released 27/11/2026) — ataques a IA: 1 matriz, 16 táticas, 137 técnicas, 98
  sub-técnicas, 44 mitigações, 85 casos. *Uso:* mapa de ameaça de IA no crosswalk (Ref. 21);
  combina com OWASP LLM 2026. *Fonte:* https://atlas.mitre.org/ .
- **D3FEND** — ontologia **1.6.0** (release 31/08/2026; hash do arquivo iniciando `744a9fda…`) e UI
  **0.26.1** (24/09/2026). *Uso:* mapear contramedidas defensivas no crosswalk. *Fonte:*
  https://d3fend.mitre.org/ .

### 2.4 Supply chain, protocolos, identidade e priorização

| Item | Vigente em 18/12/2026 | O que muda / uso |
|---|---|---|
| SLSA | spec **1.2** (Approved) | Níveis de proveniência de build; citar “SLSA v1.2”; não confundir com versões antigas (0.2/1.0) |
| MCP | especificação **2026-07-28** | Versão de protocolo mais recente; ao auditar servidores/clientes MCP, registrar a versão e revisar transporte/autorização/ferramentas |
| CISA SBOM | **2026 Minimum Elements for a Software Bill of Materials** (29/07/2026) | Substitui os “Minimum Elements” da NTIA (2021); base atual de inventário de componentes |
| OAuth | **2.1 ainda é Internet-Draft** (`draft-ietf-oauth-v2-1-18`, dez/2026) | **Não é RFC**; não citar “RFC 2.1” nem “OAuth 2.1 publicado”; o que vale é RFC 6749/6750 + extensões + o draft |
| WebAuthn | **Level 3 — W3C Recommendation** (25/08/2026) | Passkeys/autenticadores: citar L3 como recomendação; conferir suporte da biblioteca/stack |
| CVSS | **4.0** (01/11/2023) | Versão atual; **não existe CVSS 4.1 ou 5.0**; vetor só com métricas sustentadas (Ref. 47) |

### 2.5 Regulação e prazos (Brasil e União Europeia)

**UE — Cyber Resilience Act (CRA), Reg. (UE) 2024/2847:**
- Em vigor desde **10/12/2024**; aplicação plena em **11/12/2027**.
- Capítulo IV (organismos de avaliação da conformidade) aplicável desde **11/06/2026**.
- **Obrigações de reporte do Artigo 14 desde 11/09/2026:** alerta precoce em **24 h**, notificação
  do incidente em **72 h** e relatório final em **14 dias** após a adoção de medida corretiva/redução
  de impacto ou, se não houver, em **1 mês**. *Stewards* de projetos open source: reporte a partir
  de **11/12/2027**.
- *Fonte:* https://digital-strategy.ec.europa.eu/en/policies/cra-summary .

**UE — DORA (Reg. (UE) 2022/2554) + TLPT:**
- Teste de resiliência operacional por **threat-led penetration testing (TLPT)** para entidades
  financeiras identificadas: **Reg. Delegado (UE) 2025/1190**, de 13/02/2025 (OJ 18/06/2025).
- **TIBER-EU** atualizado em **11/02/2025** para alinhar à DORA; guia de implementação do BCE/SSM
  publicado em 11/11/2025. *Uso:* red team regulado só com escopo, autorização e regras de
  engajamento formais (Refs. 34/61/68). *Fonte:* ECB Banking Supervision (PDF SSM guide 2025).

**UE — AI Act (Reg. (UE) 2024/1689) alterado pelo Digital Omnibus on AI (Reg. (UE) 2026/1744,
08/07/2026; OJ 24/07/2026; em vigor 27/07/2026):**
- Aplicação geral: **02/08/2026** (inclui transparência do Art. 50).
- Novas proibições do Art. 5(1)(ba)/(bb) e Arts. 5(1a)/(1b): **02/12/2026**; marcação de conteúdo
  sintético (Art. 50(2)) para sistemas geradores já no mercado antes de 02/08/2026: **02/12/2026**.
- Alto risco **Anexo III** (biometria, infraestrutura crítica, educação, emprego, crédito etc.):
  **02/12/2027**. Alto risco **Anexo I** (produtos regulados): **02/08/2028**. Autoridades
  públicas: **02/08/2030**.
- *Fontes:* https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng ;
  https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113 .

**Brasil — LGPD + ANPD:**
- **Resolução CD/ANPD nº 15, de 24/04/2024** (DOU 26/04/2024): comunicação de incidente de
  segurança pelo controlador em **3 dias úteis** contados do conhecimento de que o incidente afetou
  dados pessoais (prazo especial de lei setorial prevalece). **Mera vulnerabilidade não é, por si,
  incidente** — é preciso avaliar se houve incidente com dados pessoais e risco/dano relevante;
  registrar a avaliação, não comunicar por reflexo nem silenciar.
- *Fonte:* https://www.in.gov.br/web/dou/-/resolucao-cd/anpd-n-15-de-24-de-abril-de-2024-556243024 .

**UE — NIS2 (Diretiva (UE) 2022/2555):** transposição incompleta em dezembro/2026 (24 de 27
Estados-membros; Espanha, França e Irlanda pendentes) — **fonte secundária**, usar só como alerta
de contexto e confirmar no portal oficial antes de citar em relatório.

> **Limite:** isto é mapa técnico, **não parecer jurídico**. Aplicabilidade de CRA/DORA/AI Act/
> LGPD depende do produto, do papel (fabricante/importador/distribuidor/controlador/operador) e do
> país; quando o achado tiver efeito regulatório, encaminhe para jurídico/DPO com a pergunta exata.

### 2.6 Dados, tendências e incidentes de referência (2025–2026)

- **Verizon DBIR 2026** (publicado 05/06/2026): exploração de vulnerabilidades = **31%** dos
  vetores iniciais; abuso de credenciais = **13%**; apenas **26%** das vulnerabilidades críticas
  observadas estavam na KEV. *Uso:* sustenta priorização de patch/gestão de exposição e MFA;
  *limite:* amostra do provedor, não censo. *Fonte:* verizon.com/business/resources/reports/dbir/.
- **PortSwigger — Top 10 web hacking techniques of 2025** (publicado 05/02/2026): tendências de
  técnicas web do ano. *Uso:* atualizar hipóteses de caça; *limite:* votação/comunidade, não
  estatística de incidência. *Fonte:* portswigger.net/research/top-10-web-hacking-techniques-of-2025.
- **EchoLeak (CVE-2025-32711)**: exfiltração zero-click em assistente corporativo via prompt
  injection indireta; paper em AAAI Symposium, DOI 10.1609/aaaiss.v7i1.36899. *Uso:* caso de
  referência para LLM01/LLM02/LLM08 e para tratar e-mail/documento como entrada não confiável.
- **Shai-Hulud 2.0** (novembro/2025): ataque à cadeia de suprimentos npm com roubo de credenciais
  e propagação; contagem da GitGuardian em 24/11/2025: **754 pacotes npm**, ~**1.700 versões**
  infectadas e mais de **33.000 segredos** expostos; a CISA já havia emitido alerta em 23/09/2025
  para a primeira onda. *Uso:* evidência de que CI/CD, tokens npm e segredos em código são um só
  risco (Refs. 46/55/57). *Limite:* números de fornecedor; tendência é o que importa.
- **Comprometimento do pacote PyPI `agent-framework`** (CSA research note, 17/11/2026): versões
  **1.26.1 e 1.26.2** maliciosas, removidas em quarentena em ~45 minutos. *Uso:* caso de janela de
  exposição curta em pacote de framework de agentes (LLM04:2026 / ASI04). *Limite:* nota de
  pesquisa; confirmar hashes/advisory antes de citar versão específica.

## 3. Matriz de frescor (espelho de `references/freshness-matrix.json`)

Status calculado por `scripts/freshness.cjs`: `atual` (fora da janela final), `revisar` (janela
final: 20% da cadência, limitada entre 7 e 30 dias antes do vencimento) e `vencido` (passou de
`verificado_em + cadencia_dias`). Em 2026-12-18, data da verificação, as 27 âncoras estão
`atual`. Periodicidade é a cadência máxima de **reconferência em fonte primária**, não a frequência
de nova edição.

| ID | Ativo | Versão/data | Periodicidade | Verificado em |
|---|---|---|---|---|
| `owasp-top10` | OWASP Top 10 | 2025 | 90 d | 2026-12-18 |
| `owasp-asvs` | OWASP ASVS | 5.0.0 (30/05/2025) | 90 d | 2026-12-18 |
| `owasp-api` | OWASP API Security Top 10 | 2023 (mantido) | 90 d | 2026-12-18 |
| `owasp-llm` | OWASP LLM Top 10 | 2026 (04/08/2026) | 90 d | 2026-12-18 |
| `owasp-agentic` | OWASP Agentic Top 10 | 2026 (dez/2025) | 90 d | 2026-12-18 |
| `nist-csf` | NIST CSF | 2.0 (26/02/2024) | 180 d | 2026-12-18 |
| `nist-800-61` | NIST SP 800-61 | r3 (03/04/2025) | 180 d | 2026-12-18 |
| `nist-800-63` | NIST SP 800-63 | r4 (jul/2025) | 180 d | 2026-12-18 |
| `nist-ir-8547` | NIST IR 8547 | final (26/10/2026) | 180 d | 2026-12-18 |
| `fips-pqc` | FIPS 203/204/205 | 13/08/2024 | 365 d | 2026-12-18 |
| `nist-ai-100-2` | NIST AI 100-2 | e2025 (mar/2025) | 365 d | 2026-12-18 |
| `mitre-attack` | MITRE ATT&CK | v20.1 (13/10/2026) | 30 d | 2026-12-18 |
| `mitre-atlas` | MITRE ATLAS | v2026.11 (27/11/2026) | 30 d | 2026-12-18 |
| `mitre-d3fend` | MITRE D3FEND | ontologia 1.6.0 (31/08/2026) / UI 0.26.1 | 90 d | 2026-12-18 |
| `cvss` | CVSS | 4.0 (01/11/2023) | 180 d | 2026-12-18 |
| `slsa` | SLSA spec | 1.2 (Approved) | 90 d | 2026-12-18 |
| `mcp-spec` | MCP specification | 2026-07-28 | 30 d | 2026-12-18 |
| `webauthn` | WebAuthn | Level 3 (Rec. 25/08/2026) | 180 d | 2026-12-18 |
| `oauth-2-1` | OAuth 2.1 (Internet-Draft) | draft-ietf-oauth-v2-1-18 (dez/2026) | 30 d | 2026-12-18 |
| `cisa-sbom` | CISA SBOM Minimum Elements | 2026 (29/07/2026) | 180 d | 2026-12-18 |
| `cis-controls` | CIS Controls | v8.1 (2024) | 365 d | 2026-12-18 |
| `eu-cra` | EU Cyber Resilience Act | Reg. (UE) 2024/2847 (reporte desde 11/09/2026) | 30 d | 2026-12-18 |
| `eu-dora-tlpt` | DORA TLPT / TIBER-EU | Reg. Del. (UE) 2025/1190 / TIBER-EU 11/02/2025 | 90 d | 2026-12-18 |
| `eu-ai-act` | EU AI Act + Digital Omnibus | Reg. (UE) 2026/1744 (08/07/2026) | 90 d | 2026-12-18 |
| `anpd-15` | ANPD Res. CD/ANPD nº 15 | 24/04/2024 | 180 d | 2026-12-18 |
| `dbir` | Verizon DBIR | 2026 (05/06/2026) | 365 d | 2026-12-18 |
| `portswigger-top10` | PortSwigger Top 10 web hacking 2025 | 05/02/2026 | 365 d | 2026-12-18 |

## 4. Não confirmado em fonte primária (não citar como fato fechado)

- **FIPS 206 (FN-DSA) e padrão HQC:** nenhum draft/final oficial foi confirmado nesta verificação;
  a proposta de 28/09/2026 de reconstruir FN-DSA em aritmética de ponto fixo circula em lista
  (`pqc-forum`) e em fonte secundária (PQCSmith, 12/12/2026) — **não** afirmar “FN-DSA foi
  aprovado” nem “HQC saiu”. Se o achado depender disso, verifique em csrc.nist.gov e registre a
  data.
- **NIST SP 800-53 / SP 800-171 Rev. 3:** qualquer alegação de revisão nova não foi confirmada
  nesta rodada; usar as revisões oficiais vigentes em csrc.nist.gov antes de citar número de
  controle/versão.
- **Incidentes de supply chain citados em redes sociais/notícias** (ex.: Nx, `tj-actions`, Salesloft
  Drift), **“lethal trifecta”**, **GTG-1002** e contagens pormenorizadas da NIS2: não verificados
  em fonte primária nesta rodada. Não usar como fato em relatório sem checagem direta na fonte
  oficial (advisory do fornecedor, CISA, MITRE, Comissão Europeia).

## 5. Fontes primárias (URLs conferidas em 2026-12-18)

- OWASP Top 10:2025 — https://owasp.org/Top10/2025/
- OWASP ASVS 5.0 — https://github.com/OWASP/ASVS/tree/master/5.0/en
- OWASP LLM Top 10 2026 — https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
- OWASP GenAI Security Project — https://genai.owasp.org/
- NIST CSF 2.0 — https://www.nist.gov/news-events/news/2024/02/nist-releases-version-20-landmark-cybersecurity-framework
- NIST SP 800-61r3 — https://csrc.nist.gov/pubs/sp/800/61/r3/final
- NIST SP 800-63-4 — https://pages.nist.gov/800-63-4/
- NIST IR 8547 — https://nvlpubs.nist.gov/nistpubs/IR/2026/NIST.IR.8547.pdf
- MITRE ATT&CK — https://attack.mitre.org/
- MITRE ATLAS — https://atlas.mitre.org/
- MITRE D3FEND — https://d3fend.mitre.org/
- SLSA — https://slsa.dev/spec/
- MCP specification — https://modelcontextprotocol.io/specification/2026-07-28
- WebAuthn Level 3 — https://www.w3.org/TR/webauthn-3/
- OAuth 2.1 draft — https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/
- FIRST CVSS 4.0 — https://www.first.org/cvss/v4-0/
- CISA SBOM 2026 — https://www.cisa.gov/news-events/news/cisa-and-partners-unveil-updated-software-bill-materials-resource-improves-transparency-security-and
- EU CRA (resumo da Comissão) — https://digital-strategy.ec.europa.eu/en/policies/cra-summary
- Digital Omnibus on AI (Reg. (UE) 2026/1744) — https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng
- AI Act Art. 113 consolidado — https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-113
- BCE/SSM — guia TIBER-EU para DORA TLPT — https://www.bankingsupervision.europa.eu/ecb/pub/pdf/ssm.supervisory_guide202511.en.pdf
- ANPD Res. 15/2024 (DOU) — https://www.in.gov.br/web/dou/-/resolucao-cd/anpd-n-15-de-24-de-abril-de-2024-556243024
- Verizon DBIR — https://www.verizon.com/business/resources/reports/dbir/
- PortSwigger Top 10 2025 — https://portswigger.net/research/top-10-web-hacking-techniques-of-2025
- EchoLeak (DOI) — https://doi.org/10.1609/aaaiss.v7i1.36899
- CISA KEV — https://www.cisa.gov/known-exploited-vulnerabilities-catalog
- CISA alert (onda inicial Shai-Hulud, 23/09/2025) — https://www.cisa.gov/news-events/alerts/2025/09/23/widespread-supply-chain-compromise-ongoing

## Gate (como registrar no checklist)

- Ref. 67: marcar `APLICADA` registrando as âncoras usadas e a data de verificação (ex.: “OWASP
  Top 10:2025, ASVS 5.0.0, NIST CSF 2.0; freshness 2026-12-18: 0 vencidos”).
- Se `scripts/freshness.cjs` indicar `vencido`, a auditoria STANDARD/DEEP **não pode** declarar
  COMPLETA com âncora vencida sem releitura registrada; em DIFF, a mesma regra vale para as
  âncoras que a mudança usa.
- Achado que depende de lei/prazo (CRA, DORA, AI Act, LGPD/ANPD) cita a norma, a data e o limite
  de “não é parecer jurídico”.


Âncoras adicionadas na v6.3.0 (Ref. 89): `nist-ssdf`, `nist-800-207`, `cisa-kev` e `nsa-mcp`, conferidas em 2026-12-26 nas fontes oficiais.

Âncora adicionada na v6.9.0 (Fonte 16): `compliance-agent-skills` v1.6.3, conferida em 2027-01-02 no repositório público da fonte; prazo e requisito segundo a fonte, com procedência (Refs. 93–94).
