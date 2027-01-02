# Ref. 94 — Fonte 16: método de compliance determinístico item a item (síntese própria)

> Cada item abaixo é uma checagem aplicável na auditoria, reescrita em
> português a partir das 30 skills públicas de `compliance-agent-skills`
> (Vaquar Khan, MIT, v1.6.3, commit pinado na Ref. 93). Gate: seção 26,
> linhas F16-01 a F16-18. Nada aqui executa sozinho; código, hook, template
> MCP e plugin da fonte não rodam, não instalam e não são copiados. Prazo,
> número e requisito citados são segundo a fonte, com procedência, nunca
> texto de lei conferido pela Blindagem.

## A. Método (as 30 skills, agrupadas nas linhas do gate)

### F16-01 — Aplicabilidade por sinal e exclusões

- [ ] Mapa de aplicabilidade escrito antes da caça: para cada framework do
  catálogo (HIPAA/HITECH, PCI-DSS, SOC 2, ISO 27001, NIST CSF e AI RMF,
  CCPA/CPRA e leis estaduais, GDPR, FERPA, COPPA, FedRAMP, CMMC, SOX,
  GLBA/FFIEC), o sinal real que o atrai ou a exclusão registrada. Sinal é
  fato do perímetro: tipo de dado (saúde, cartão, educação, criança,
  financeiro), mercado e residência do titular, contrato, setor, cliente
  federal ou de defesa. Sem sinal, framework não vira obrigação.
- [ ] Exclusão com busca negativa registrada: o que foi procurado, onde, e o
  resultado. N/A de compliance sem busca negativa é omissão, e justificativa
  copiada de outro framework ou de outro projeto reprova.
- [ ] Uma skill primária por thread de auditoria, segundo a fonte: framework
  dominante conduz, secundário entra com escopo próprio registrado, nunca
  vários em paralelo sem sequência nem dono.
- [ ] No Brasil, a LGPD (Ref. 18) é a lei que manda. Framework dos EUA ou
  GDPR só se aplica com sinal real; onde os dois incidem, cada obrigação é
  registrada na sua fonte, sem tratar um como substituto do outro.

### F16-02 — Ciclo determinístico: escopo, auditoria, evidência, correção, relatório

- [ ] Ciclo completo e nesta ordem, segundo a fonte: escopo escrito e
  aprovado (dentro, fora, fronteira, aprovador, versão), auditoria contra o
  escopo, evidência coletada com hash, correção com dono e prazo, relatório
  que separa achado, evidência e limite. Escopo implícito reprova.
- [ ] Cada etapa deixa artefato verificável: escopo versionado, achados com
  regra e evidência, manifesto de evidências, registro de remediação com
  dono e data, relatório final. Etapa só narrada, sem artefato, conta como
  não feita.
- [ ] Correção de achado de compliance segue a regra da Blindagem: causa
  tratada, reteste do caso que falhava e evidência nova no pacote (Ref. 90).
  Fechar item em planilha sem reteste não fecha o achado.

### F16-03 — Anti-invenção de requisito e procedência

- [ ] Nenhum requisito regulatório inventado: toda exigência citada nomeia
  a procedência (framework, controle ou artigo como a fonte o resume, e a
  skill da Fonte 16 de onde veio). Exigência sem procedência vira
  `needs_validation` com o motivo, nunca achado confirmado.
- [ ] Resumo da fonte não é texto da lei: prazo, multa, artigo e controle
  são escritos como "segundo a fonte", e decisão que depende do texto
  oficial pede a fonte primária ou profissional habilitado antes de virar
  compromisso.
- [ ] Checklist com rodapé de procedência e metadados de revisão: quem
  revisou, quando, em que nível. Checklist sem procedência é rascunho, não
  evidência de auditoria.

### F16-04 — Barreira de redação antes do modelo e mínimo necessário

- [ ] Dado sensível bruto não vai ao provedor do modelo: PHI, dado de
  cartão e identificador pessoal passam por barreira de redação antes do
  prompt, com token reversível controlado, e a falha da barreira é
  fail-closed — sem redação, sem envio. Segundo a fonte, a redação usa
  Presidio; a Blindagem cobra a barreira e a prova, não a ferramenta.
- [ ] Mínimo necessário: o prompt carrega só o dado que a finalidade exige,
  com mapa de finalidade e acesso por papel. Redigir não autoriza mandar o
  prontuário, o cadastro ou o log inteiro.
- [ ] Desanonimização só opt-in autorizado, com registro de quem autorizou,
  quando e por quê; token de sessão não persiste entre titulares; log guarda
  a forma redigida, nunca o original ao lado.
- [ ] Limite da redação declarado: cobertura de entidades medida em corpus
  representativo, falso negativo procurado, entidade customizada onde o
  formato local exige (número de prontuário, documento brasileiro). Redação
  sem medição é esperança, não controle; e redação não substitui
  criptografia, controle de acesso nem acordo com fornecedor.

### F16-05 — HIPAA e HITECH (saúde)

- [ ] Salvaguardas técnicas conferidas onde há ePHI: controle de acesso,
  auditoria, integridade, autenticação e segurança de transmissão, como a
  fonte resume a Security Rule. "Endereçável" não é opcional; MCP interno
  não dispensa autenticação; log de agente entra nos controles de auditoria.
- [ ] Acordo com fornecedor (BAA) assinado antes do piloto para todo
  fornecedor de LLM, cloud ou MCP que possa acessar ePHI, com cláusulas
  obrigatórias, proibição de treino com ePHI do cliente e lista de
  subprocessadores revisada em cadência registrada. Redigir PHI não dispensa
  BAA, e produto de consumo não serve para dado clínico.
- [ ] Privacidade e mínimo necessário: mapa de finalidade, acesso por
  papel, direitos do paciente tratados pelo canal próprio, nunca por resumo
  de LLM. Segundo a fonte, acesso do paciente ao registro tem prazo de 30
  dias e a desidentificação Safe Harbor remove 18 identificadores.
- [ ] Violação: avaliação de risco registrada, presunção tratada com os
  fatores que a fonte lista, e notificação no prazo que a fonte traz —
  indivíduos sem demora injustificada, no máximo 60 dias; patamares maiores
  com aviso à autoridade e à mídia; menores em registro anual. Criptografado
  em trânsito não encerra a análise sem checar chave e log do fornecedor.

### F16-06 — PCI-DSS (cartão)

- [ ] Scripts da página de pagamento sob governança: inventário de scripts
  autorizados com hash e justificativa de negócio escrita, conferência no
  DOM renderizado (HTML estático não basta), comparação agendada em
  cadência curta registrada — segundo a fonte, pelo menos a cada 7 dias —
  e script desconhecido tratado como não autorizado até revisão humana.
  Script inline entra no inventário; CSP é camada, não enfeite.
- [ ] Segmentação do ambiente de dados de cartão (CDE) provada por teste,
  não por diagrama: zonas nomeadas, regra de rede revisada em cadência
  registrada, agente e MCP fora do CDE ou com acesso mínimo justificado.
  Tokenização não dispensa segmentação, e teste do ano passado não prova o
  desenho de hoje.
- [ ] Criptografia e chaves: dado de cartão inventariado onde ele realmente
  aparece, inclusive log; transmissão cifrada ponta a ponta, sem trecho
  interno em claro depois do balanceador; procedimento de gestão de chaves
  documentado, com rotação evidenciada e conhecimento dividido. Base64 não
  é proteção, e tokenizar no gateway não apaga o dado que o app guardou.

### F16-07 — SOC 2 (confiança e evidência)

- [ ] Escopo pelos critérios de confiança que o serviço realmente promete:
  segurança sempre; disponibilidade, confidencialidade, integridade de
  processamento e privacidade quando o sinal existe (SLA de uptime atrai
  disponibilidade). Agente e MCP dentro da fronteira quando tocam dado ou
  ação do serviço. SOC 2 do fornecedor não cobre o controle do cliente.
- [ ] Evidência por período, não por foto: amostra ao longo do período de
  exame, cada pedido do auditor mapeado a artefato ou exceção documentada,
  aprovação provada por registro, nunca por confirmação verbal. Um print no
  fim não cobre o período inteiro.
- [ ] Monitoramento contínuo entre auditorias: inventário de controles
  monitorados com baseline, cadência por tipo de controle, alerta com dono
  e prazo, desvio virando ticket. Auditoria anual sem monitoramento deixa o
  desvio invisível por meses; alertar tudo sem prioridade também reprova,
  por fadiga.

### F16-08 — ISO 27001 (gestão de segurança)

- [ ] Sistema de gestão com escopo escrito, registro de riscos e declaração
  de aplicabilidade (SoA): cada controle do Anexo A aplicável ou excluído
  com justificativa de risco. Segundo a fonte, são 93 controles em 4 temas;
  excluir tema inteiro por ser cloud exige justificativa, não preferência.
- [ ] Agente, MCP e fornecedor de LLM dentro do escopo quando operam o
  serviço; SOC 2 de fornecedor não substitui o controle de relação com
  fornecedor nem vira ISO automática.
- [ ] Auditoria interna e revisão da gestão em cadência registrada, com
  achado, dono e prazo. SoA tudo "planejado" sem evidência de operação é
  intenção, não sistema de gestão.

### F16-09 — NIST CSF 2.0 e AI RMF (postura e governança de IA)

- [ ] CSF 2.0 como benchmark honesto: perfil atual e perfil alvo por função
  (governar, identificar, proteger, detectar, responder, recuperar, como a
  fonte nomeia), com roadmap e dono. Governança não se pula por ser time de
  engenharia, e fornecedor de LLM entra na gestão de risco da cadeia.
- [ ] AI RMF onde há IA no produto: governar, mapear, medir e gerenciar o
  risco do modelo e do agente, com avaliação documentada (teste, viés,
  transparência) e métrica, não impressão. "Só embrulhamos um modelo de
  terceiro" não apaga o risco de IA, e CSF sozinho não cobre avaliação de
  modelo.
- [ ] Mapeamento entre frameworks declarado como mapeamento, com o que não
  cobre nomeado. Reusar mapeamento de versão antiga sem conferir reprova.

### F16-10 — Privacidade: CCPA/CPRA, leis estaduais e GDPR

- [ ] Aplicabilidade por residência e papel: dado de residente da
  Califórnia atrai CCPA/CPRA, outro estado atrai a lei dele, residente
  europeu atrai GDPR mesmo com empresa nos EUA, como a fonte resume. B2B
  não apaga lei estadual nem CCPA por si só; log de agente pode ser dado
  pessoal e entra no mapa.
- [ ] Direitos do titular operáveis: saber, apagar, corrigir, optar por não
  vender ou compartilhar, com registro de pedido (DSAR), verificação de
  identidade e prazo acompanhado. Segundo a fonte, CCPA/CPRA traz 45 dias
  para saber, apagar e corrigir, e 15 dias úteis para processar opt-out;
  GDPR traz 1 mês, prorrogável. Prazo citado é segundo a fonte.
- [ ] Artefatos de governança onde o framework pede: mapa de dados, aviso
  de privacidade conferido contra o fluxo real, contrato com operador ou
  prestador de serviço, registro de tratamentos (RoPA) e avaliação de
  impacto (DPIA) no GDPR, avaliação de proteção de dados onde a lei
  estadual pede.
- [ ] Violação no relógio certo: segundo a fonte, GDPR pede aviso à
  autoridade em 72 horas, diferente do prazo HIPAA; transferência
  internacional com mecanismo e avaliação registrados, sem tratar redação
  como se apagasse a transferência. No Brasil, ANPD e LGPD seguem a Ref. 18.

### F16-11 — FERPA e COPPA (educação e criança)

- [ ] FERPA onde há registro educacional: inventário do que é registro do
  aluno, inclusive log de conversa com agente; fornecedor como oficial da
  escola só com interesse educacional legítimo e contrato; professor não
  cola qualquer dado do aluno em agente externo. "LLM efêmero" não apaga a
  obrigação, e desidentificado exige prova, não afirmação.
- [ ] COPPA onde há menor de 13 anos, inclusive por conhecimento real do
  público: memo de aplicabilidade, aviso direto aos pais, consentimento
  parental verificável pelo método que a fonte lista, retenção mínima com
  exclusão registrada e publicidade direcionada restrita. Aceite em termos
  de uso não é consentimento parental, e uso pela escola não isenta por si.

### F16-12 — FedRAMP e CMMC (federal e defesa)

- [ ] FedRAMP onde há oferta para cliente federal: fronteira de autorização
  desenhada, matriz de responsabilidade entre provedor e cliente ligada ao
  plano de segurança, POA&M vivo atualizado em cadência mensal registrada e
  monitoramento contínuo além de scan. Herdar infraestrutura autorizada não
  dispensa o pacote próprio, e Moderate não é SOC 2 com outro nome.
- [ ] CMMC onde há informação controlada de defesa (CUI): enclave com
  fronteira, avaliação requisito a requisito dos 110 que a fonte cita,
  pontuação registrada com honestidade e POA&M com progresso. Marcar tudo
  atendido por autoatestação é risco jurídico nomeado pela fonte; nuvem
  comercial não torna CMMC automático.
- [ ] Incidente no prazo do contrato: segundo a fonte, DFARS pede aviso em
  72 horas. Prazo de contrato e de framework são registrados separados, sem
  fundir os relógios.

### F16-13 — SOX e GLBA/FFIEC (financeiro)

- [ ] SOX onde sistema alimenta demonstração financeira: controles gerais
  de TI nos domínios que a fonte lista (acesso, mudança, desenvolvimento,
  operações), segregação de funções provada por relatório, mudança
  emergencial com aprovação retroativa, recertificação de acesso com
  atestação do dono do negócio. SOC 2 não cobre ITGC, e desenvolvedor com
  escrita em produção por velocidade é achado, não cultura.
- [ ] GLBA/FFIEC onde há instituição ou fintech: programa de segurança da
  informação do cliente (WISP) aprovado e revisado em cadência registrada,
  responsável qualificado nomeado, MFA no acesso à informação do cliente,
  avisos de privacidade e opt-out operáveis, supervisão de fornecedor sem
  delegar a responsabilidade ao banco parceiro ou ao SOC 2 do fornecedor.

### F16-14 — Controles cruzados: identidade, acesso e log

- [ ] Identidade inventariada, inclusive conta de serviço de agente e MCP:
  MFA ou controle equivalente, menor privilégio com escopo por ferramenta,
  permissão ociosa sinalizada, chave com rotação evidenciada, entrada e
  saída de pessoa com desligamento no mesmo dia e certificação de acesso em
  cadência registrada. Admin permanente com poder total para emergência
  reprova; escopo de MCP não é conveniência de desenvolvimento.
- [ ] Log de auditoria íntegro e útil: catálogo de eventos, coleta
  centralizada com proteção contra adulteração, revisão em cadência
  registrada, retenção declarada por framework e amostra redigida como
  evidência. Logar o prompt inteiro para depurar cria um segundo repositório
  de dado sensível; desanonimização sem trilha reprova.

### F16-15 — Incidente, violação e risco de terceiro

- [ ] Resposta a incidente preparada antes do incidente: plano com dono,
  linha do tempo reconstruível de logs, preservação forense antes de voltar
  ao ar, comunicação no canal certo sem detalhe sensível em chat aberto, e
  revisão pós-incidente com ação e prazo. "Provavelmente não é violação"
  exige a avaliação registrada, não a torcida.
- [ ] Relógio de notificação por framework e contrato, registrado separado:
  HIPAA, GDPR, lei estadual, DFARS e contrato de fornecedor têm prazos
  diferentes segundo a fonte; o relatório nomeia qual relógio vale e quando
  começou.
- [ ] Terceiro sob gestão: registro de risco por fornecedor com nível,
  última e próxima revisão, certificação vigente com alerta de expiração,
  subprocessador revisado, prazo contratual de aviso de violação e
  carve-out tratado como risco próprio. Fornecedor grande não dispensa
  questionário, e relatório velho não prova o presente.

### F16-16 — Compliance como código e MCP com menor privilégio

- [ ] Política como código onde o controle é codificável: matriz
  política-controle, scan em CI antes de produção, falha crítica bloqueando
  merge, exceção com expiração registrada que vira falha ao vencer, e
  relatório periódico de violações com tempo de correção. Compliance como
  código não substitui auditoria; checklist manual sozinho também não.
- [ ] MCP em ambiente regulado com menor privilégio: inventário de
  servidores e ferramentas, conjunto de ferramentas por papel, OAuth 2.1
  com PKCE como a fonte exige, token curto com rotação, leitura como padrão
  e escrita só justificada, alerta sem dado sensível no corpo e barreira de
  redação fail-closed. MCP local não dispensa autenticação, e confiar no
  modelo para escolher ferramenta segura reprova.

### F16-17 — Pacote de evidência: coleta, hash, procedência e custódia

- [ ] Pacote de evidência completo e conferível: cada artefato com hash
  SHA-256, procedência (quem coletou, quando, de onde, com que comando ou
  export), manifesto que amarra artefato a controle e a pedido, e cadeia de
  custódia registrada na entrega. Evidência resumida sem hash não fecha
  pedido de auditor.
- [ ] Amostra por intervalo do período, exceção documentada onde falta
  artefato, e retenção declarada por framework com descarte provado no fim.
  Recriar log de memória ou anotar intervalo faltante depois reprova.
- [ ] Revisão SME registrada com nível e data; evidência sem dado sensível
  bruto circulando por e-mail ou chat. Pacote que vaza PHI, cartão ou dado
  pessoal para provar compliance reprova pelo vazamento.

### F16-18 — Anti-padrões, veredito e limites

- [ ] Anti-padrões nomeados e refutados um a um quando aparecerem:
  declarar conformidade sem evidência, inventar requisito, mandar dado
  bruto ao modelo, tratar redação como anonimização, herdar certificação de
  fornecedor, marcar tudo atendido, adiar MFA, BAA ou consentimento para
  depois do piloto. Desculpa registrada sem réplica é achado aberto.
- [ ] Veredito honesto: nunca "conforme", "compliant" ou "certificado" sem
  evidência e sem quem tem autoridade para atestar. O veredito da Blindagem
  é prontidão, gap e evidência, com limite nomeado: não é aconselhamento
  jurídico, não certifica conformidade, não substitui QSA, Privacy Officer,
  CPA, avaliador ou counsel.
- [ ] Achado de compliance separado de achado de segurança: severidade,
  taxonomia e fechamento próprios. Cruzamento só com fronteira e dano
  nomeados — a falha de controle que expõe dado vira também achado de
  segurança pelas Fontes 1–15, e a vulnerabilidade que quebra controle
  regulatório entra no pacote de evidência como exceção.

## B. O que a fonte traz além das 30 skills

- Presets, starter-packs e templates são moldes de artefato: servem como
  lista do que produzir (escopo, SoA, RoPA, DSAR, POA&M, manifesto), nunca
  como arquivo copiado nem como prova de que o artefato existe no projeto.
- Os 15 checklists regulatórios da fonte, com rodapé de procedência e
  revisão SME cobrada em CI, são o modelo de procedência da F16-03. A
  Blindagem cobra procedência e revisão; não importa o checklist.
- Personas de papel da fonte (revisor QSA, auditor SOC 2, privacy officer)
  são simulação declarada pela própria fonte, sem autoridade de atestação.
  Na Blindagem, revisão fresca segue a regra dura 6, sem persona fingindo
  cargo regulatório.
- Hooks, comandos de ciclo, templates MCP e plugins são inventário inerte
  (Ref. 93). O método que fica é o ciclo, a barreira e a evidência; a
  automação que o executa é escolha do projeto auditado, auditada como
  superfície, nunca instalada pela Blindagem.

## C. Cruzamento com as Fontes 1–15

**Novo, sem duplicar:**

- Mapa de aplicabilidade regulatória por sinal, framework a framework, com
  exclusão por busca negativa (F16-01). Nenhuma fonte anterior decide, com
  esse detalhe, quando HIPAA, PCI, SOC 2, FERPA, COPPA, FedRAMP, CMMC, SOX
  ou GLBA entram ou ficam fora.
- Ciclo determinístico de compliance com artefato por etapa e pacote de
  evidência com hash, procedência, revisão SME e cadeia de custódia
  (F16-02, F16-17), além do selo e do ciclo de vida das Refs. 66–69.
- Barreira de redação antes do modelo com mínimo necessário e
  desanonimização opt-in (F16-04), e artefatos regulatórios nomeados:
  POA&M, SoA, DSAR, RoPA, DPIA, BAA, WISP (F16-05 a F16-13).

**Reforça sem duplicar:**

- Ref. 18 (LGPD) continua mandando no Brasil; a Fonte 16 só acrescenta o
  framework estrangeiro quando há sinal, com relógios e artefatos próprios.
- Ref. 39 (governança e compliance) e Ref. 65 (threat model, compliance e
  IAM) dão a triagem; a Fonte 16 aprofunda framework a framework onde o
  sinal existe, sem repetir a triagem.
- Refs. 77–78 (agentes e MCP, Fonte 12) mandam na superfície do agente; a
  Fonte 16 acrescenta o recorte regulado dessa superfície: conta de serviço,
  escopo, log e fornecedor dentro do escopo HIPAA, PCI e SOC 2.
- Ref. 89 (padrões públicos NIST, CISA e agências) e Ref. 92 (arquitetura)
  dão a linha de base e as camadas; NIST CSF e AI RMF da Fonte 16 entram
  como perfil atual e alvo e governança de modelo, sem alegar endosso.
- Fonte 14 (fontes primárias) manda na procedência: requisito regulatório
  que vira compromisso pede a fonte primária ou profissional habilitado,
  como a F16-03 registra.

**Limites do cruzamento:**

- Compliance não é segurança e segurança não é compliance: controle
  atendido no papel com vulnerabilidade aberta continua vulnerabilidade, e
  sistema seguro sem evidência continua gap de auditoria. Os vereditos ficam
  separados e só cruzam com fronteira e dano nomeados (F16-18).
- A fonte é centrada nos EUA e declara a LGPD fora do escopo dela. Onde o
  projeto é brasileiro sem sinal estrangeiro, a Fonte 16 fecha em N/A
  justificado linha a linha, e quem manda é a Ref. 18 com o resto do gate.
