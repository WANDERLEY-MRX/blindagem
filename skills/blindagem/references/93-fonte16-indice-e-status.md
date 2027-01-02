# Ref. 93 — Fonte 16: compliance-agent-skills (Vaquar Khan) — índice e status

> Síntese própria em português da Blindagem, item a item, a partir do
> repositório público da fonte, lido em 2027-01-02. Nenhum trecho de código
> foi copiado e nada da fonte executa: os conceitos foram reescritos como
> checagens aplicáveis e cruzados com as Fontes 1–15 na Ref. 94.

## Identificação

- **Fonte:** `vaquarkhan/compliance-agent-skills`, 30 Agent Skills de
  auditoria determinística de compliance dos EUA para agentes de IA, de
  Vaquar Khan (autor declarado no `CITATION.cff` da fonte).
- **Página pública:** https://github.com/vaquarkhan/compliance-agent-skills
  — leitura em 2027-01-02.
- **Versão conferida:** 1.6.3 (arquivo `VERSION` da fonte), commit
  `aa8935de5e1926df96cff8d511067f9a5db820fd`, branch padrão `main`.
- **O que foi lido:** `README.md`, `skills-index.md`, `AGENTS.md`,
  `LICENSE`, `VERSION`, `CHANGELOG.md`, os documentos de status, cobertura,
  revisão SME e limites de redação em `docs/`, e os 30 arquivos
  `skills/*/SKILL.md` (frontmatter, gatilhos, processo, anti-padrões e
  artefatos de saída). Presets, starter-packs, templates, MCP, hooks,
  agentes, referências, registry, reviews e exemplos foram inventariados
  pelo nome e pelo papel declarado.
- **O que não foi executado nem copiado:** nenhum script, hook, bootstrap,
  teste, plugin ou código da fonte (`agent.py`, `redaction.py`, instaladores,
  extensões) foi executado, instalado ou copiado para a Blindagem. O código
  executável da fonte entra aqui só como inventário inerte.
- **Licença:** **MIT**, Copyright (c) 2026 compliance-agent-skills
  contributors, conferida no `LICENSE` da fonte em 2027-01-02. A atribuição
  fica nesta ref, no NOTICE e na lista de fontes e licenças.
- **Estado de manutenção observado, sem inflar:** o `CHANGELOG.md` da fonte
  lista 10 versões, de 1.0.0 a 1.6.3, todas datadas de 2026-06-13 no próprio
  arquivo; não há datas espaçadas que provem cadência longa. A revisão SME
  declarada é trimestral, semestral ou anual conforme o framework, mas os
  registros existentes são 3, de nível mantenedor, sem SME externo nomeado.
  Sinais internos de defasagem: `SECURITY.md` ainda lista suporte
  1.2.x–1.5.x e o `CITATION.cff` cita 1.6.0. Nenhum número de adoção é
  afirmado nesta ref.

## Como entrou na Blindagem

- **Síntese própria completa item a item** (Refs. 93–94), não cópia
  vendorizada: o valor da fonte é o método, o mapa de aplicabilidade por
  sinal e as listas de checagem, que viram linhas F16-01 a F16-18 no gate,
  seção 26. Copiar as 30 skills criaria uma segunda skill ativa dentro da
  Blindagem, com código executável junto.
- **Nada de terceiro executa:** nenhum comando, hook, bootstrap, template
  MCP ou plugin da Fonte 16 roda sozinho. Ferramenta de redação ou de
  coleta citada pela fonte só entra se já existir no ambiente e o uso for
  autorizado; nunca instalar sem perguntar, nunca enviar dado sensível a
  provedor de modelo pela fonte.
- **Coerência com as regras-mestras:** a fonte concorda com a Blindagem no
  essencial — não inventar requisito, não declarar conformidade sem
  evidência, escopo escrito antes da auditoria, evidência com hash e
  procedência, remediação com dono e prazo. Onde divergir, valem a
  taxonomia-mestra, o gate e a LGPD no Brasil (Ref. 94, §C).

## Catálogo das 30 skills

Cada skill da fonte tem gatilho explícito, processo em passos, anti-padrões
nomeados e artefato de saída verificável. A linha F16 é onde o gate cobra o
tema. Prazo, número e requisito citados nas refs são **segundo a fonte**,
com procedência, nunca texto de lei conferido pela Blindagem.

| Skill da fonte | Framework | Sinal que acorda | Artefato de saída | Gate |
|---|---|---|---|---|
| `using-compliance-agent-skills` | Meta, orquestração | Início de engajamento de compliance, dúvida de qual skill carregar | Escopo versionado com aprovador, ciclo escopo→auditoria→evidência→correção→relatório, manifesto de evidências | F16-01, F16-02 |
| `hipaa-technical-safeguards` | HIPAA Security Rule | Dado de saúde eletrônico (ePHI) em agente, MCP ou LLM | Mapa de fluxo de ePHI, matriz de controles, achados com remediação | F16-05 |
| `hipaa-phi-redaction-pipeline` | HIPAA, redação de PHI | ePHI pode aparecer em prompt | Configuração do pipeline de redação, matriz de cobertura de entidades, métricas | F16-04 |
| `hipaa-baa-vendor-assessment` | HIPAA, acordo com fornecedor (BAA) | Fornecedor de LLM, cloud ou MCP pode acessar ePHI | Matriz fornecedor a fornecedor, pacote com BAAs e subprocessadores | F16-05, F16-15 |
| `hipaa-privacy-minimum-necessary` | HIPAA Privacy Rule | Desenhar acesso de agente a PHI, direitos do paciente | Mapa de finalidade, matriz de acesso, amostras de prompt auditadas | F16-04, F16-05 |
| `hitech-breach-notification` | HITECH, notificação de violação | Determinar se houve violação notificável | Avaliação de risco, cartas, submissão ao portal, manifesto | F16-05, F16-15 |
| `pci-dss-script-audit` | PCI-DSS, scripts da página de pagamento | Auditar checkout, JavaScript de terceiros | Inventário de scripts autorizados com hash e justificativa, alertas de mudança | F16-06 |
| `pci-dss-network-segmentation` | PCI-DSS, segmentação de rede | Escopar o ambiente de dados de cartão (CDE) | Diagrama de zonas, testes de segmentação, plano de remediação | F16-06 |
| `pci-dss-encryption-key-management` | PCI-DSS, criptografia e chaves | Dado de cartão em repouso ou em trânsito, rotação de chave | Inventário de dados de conta, procedimentos de gestão de chaves | F16-06 |
| `soc2-trust-services-criteria` | SOC 2, critérios de confiança | Escopar auditoria SOC 2, gap assessment | Escopo, mapeamento de controles por categoria, gap analysis | F16-07 |
| `soc2-evidence-collection` | SOC 2, coleta de evidência | Preparar pacote para auditor, pedidos de evidência | Registro de pedidos, pacote com hash e cadeia de custódia, amostras por período | F16-07, F16-17 |
| `soc2-ccm-continuous-monitoring` | SOC 2, monitoramento contínuo | Detectar desvio de controle entre auditorias | Inventário de controles monitorados, baselines, alertas, evidência automática | F16-07 |
| `iso27001-annex-a-controls` | ISO/IEC 27001, Anexo A | Construir ou auditar sistema de gestão de segurança | Escopo, registro de riscos, declaração de aplicabilidade (SoA) | F16-08 |
| `nist-csf-2-assessment` | NIST CSF 2.0 | Benchmark de postura, relatório executivo de risco | Perfil atual e alvo, worksheet de subcategorias, pacote de evidências | F16-09 |
| `nist-ai-rmf-governance` | NIST AI RMF | Governança de IA, risco de modelo, agente confiável | Charter de governança com responsáveis, perfil atual e alvo, plano de melhoria | F16-09 |
| `ccpa-cpra-privacy-rights` | CCPA/CPRA (Califórnia) | Dado pessoal de residente da Califórnia, direitos do titular | Mapa de dados, análise de avisos, registro de pedidos do titular (DSAR) | F16-10 |
| `us-state-privacy-laws` | Leis estaduais de privacidade dos EUA | Operar além da Califórnia, obrigação estado a estado | Grade de aplicabilidade por estado, inventário, harmonização de direitos | F16-10 |
| `gdpr-us-multinational` | GDPR para multinacional com sede nos EUA | Dado de residente europeu, transferência internacional | Registro de tratamentos (RoPA), avaliação de impacto (DPIA), contrato de operador | F16-10 |
| `fedramp-moderate-baseline` | FedRAMP Moderate | Oferta cloud para cliente federal dos EUA | Fronteira de autorização, matriz de responsabilidade, plano de ação (POA&M) | F16-12 |
| `sox-itgc-audit` | SOX, controles gerais de TI | Sistema financeiro de empresa aberta, segregação de funções | Escopo, walkthrough, amostras, relatórios de segregação | F16-13 |
| `cmmc-nist-800-171` | CMMC, NIST SP 800-171 | Informação controlada de defesa (CUI), certificação | Fronteira do enclave, avaliação de requisitos, POA&M, pacote ao avaliador | F16-12 |
| `glba-ffiec-financial-privacy` | GLBA/FFIEC, privacidade financeira | Banco, cooperativa, fintech, seguradora | Inventário, análise do programa de segurança (WISP), avisos, avaliações de fornecedor | F16-13 |
| `ferpa-education-records` | FERPA, registro educacional | Escola ou universidade, agente em sala de aula | Inventário, contrato com fornecedor educacional, matriz de interesse legítimo | F16-11 |
| `coppa-children-privacy` | COPPA, privacidade de criança | Serviço usado por menor de 13 anos | Memo de aplicabilidade, aviso direto, consentimento parental verificável, registros | F16-11 |
| `access-control-identity-audit` | Transversal, identidade e acesso | Revisar IAM, conta de serviço de agente ou MCP | Inventário de identidades, relatório de MFA, amostras de entrada e saída, certificação de acesso | F16-14 |
| `audit-logging-integrity` | Transversal, integridade de log | Trilha de auditoria de agente ou MCP, risco de adulteração | Catálogo de eventos, testes e amostras de log redigidas | F16-14 |
| `breach-incident-response` | Transversal, resposta a incidente e violação | Suspeita de exposição de dado sensível, vazamento via LLM | Linha do tempo, notificações, revisão pós-incidente, registros preservados | F16-15 |
| `vendor-third-party-risk` | Transversal, risco de terceiro | Onboarding ou revisão de fornecedor LLM, cloud, MCP | Registro de risco por fornecedor, nível, última e próxima revisão, gaps | F16-15 |
| `compliance-as-code-governance` | Transversal, compliance como código | Codificar política, guardrail de deploy de agente ou MCP | Matriz política-controle, saídas de scan com hash, relatório de violações | F16-16 |
| `mcp-compliance-integration` | Transversal, MCP em ambiente regulado | Servidor MCP em arquitetura HIPAA, PCI ou SOC 2 | Inventário MCP, conjuntos de ferramentas por papel, testes de compliance | F16-16 |

## Inventário inerte do resto do repositório

Nada abaixo entrou na Blindagem como arquivo ou código. Fica registrado para
o auditor saber o que a fonte oferece e o que foi deixado fora por desenho.

- **Presets (9):** pacotes de contexto por indústria e cloud (saúde HIPAA,
  fintech PCI, SaaS SOC 2, serviços financeiros GLBA, privacidade
  multinacional, EdTech, AWS, Azure, GCP) que selecionam frameworks e skills.
- **Starter-packs (7 YAML):** bundles curados de skills e templates por
  cenário (saúde, e-commerce PCI, SaaS SOC 2, empresa regulada,
  multinacional, EdTech, agentes de IA regulados).
- **Templates (20 YAML/Markdown + 1 de relatório):** moldes de artefato —
  manifesto de evidência, plano de notificação, POA&M, matriz de controles,
  consentimento parental, registro DSAR, RoPA, fluxo de PHI, workbook de
  violação, SoA, perfis NIST, baseline de scripts PCI, evidência SOC 2,
  matriz SOX, avaliação estadual, risco de fornecedor.
- **MCP (README + 6 templates JSON):** Playwright para DOM e scripts da
  página de pagamento, Postgres somente leitura para evidência, Presidio
  para redação, Slack para notificação, GitHub para evidência de mudança,
  Terraform para desvio de infraestrutura. A fonte exige OAuth 2.1 com PKCE,
  escopo mínimo e segredo fora do JSON.
- **Hooks, agentes e comandos:** hooks de início de sessão, guarda de
  redação de PHI, modo auditoria somente leitura e guarda de release; 14
  personas de papel em Markdown (arquiteto de compliance, privacy officer,
  revisor QSA, auditor SOC 2 etc.), com o aviso da própria fonte de que
  persona simulada não é atestação; 5 comandos de ciclo de vida
  (escopo, auditoria, evidência, remediação, relatório) e 4 regras de editor.
- **Referências da fonte (19 documentos):** 15 checklists regulatórios com
  fontes autoritativas citadas e rodapé de procedência com metadados de
  revisão SME cobrados em CI, mais 4 guias de padrão (matriz estadual,
  redação de PHI, MCP, compliance como código).
- **Código e plugins:** agente em Python, gate de redação com Presidio,
  bootstrap para Windows e Unix, scripts de validação e instalação, testes,
  exemplos executáveis, extensão VS Code e plugin JetBrains. Tudo inerte
  aqui: inventariado, nunca executado, instalado ou copiado.

## Limites declarados

- **Não é aconselhamento jurídico, não certifica conformidade e não
  substitui profissional habilitado.** A própria fonte declara que não
  substitui QSA (PCI), HIPAA Privacy Officer nem CPA para atestação SOC 2;
  são padrões operacionais de auditoria e templates, não opinião legal. A
  Blindagem repete o limite: achado de compliance é prontidão e evidência,
  nunca selo de conformidade.
- **Cobertura parcial declarada pela fonte:** PCI focado em parte dos
  requisitos (rede, criptografia, scripts, log), não o programa QSA
  inteiro; HIPAA no recorte técnico e de privacidade ligado a agente, com
  salvaguardas administrativas e físicas do cliente; FFIEC em nível de
  programa. Framework fora do catálogo não vira requisito inventado.
- **Redação tem limite:** segundo a fonte, a redação de PHI é voltada a
  inglês dos EUA e formatos dos EUA, sem garantia de cobrir todos os
  identificadores; exige revisão humana em corpus representativo antes de
  produção. Redação é barreira, não prova de anonimização.
- **Quando a fonte não se aplica:** projeto sem sinal regulatório real —
  sem dado de saúde, cartão, educação, criança, financeiro regulado,
  contrato ou mercado que atraia framework dos EUA ou GDPR — não ganha
  obrigação nova desta fonte. No Brasil, a LGPD (Ref. 18) manda; framework
  estrangeiro só entra com sinal real, e a ausência se registra com busca
  negativa, nunca com bloco copiado.
