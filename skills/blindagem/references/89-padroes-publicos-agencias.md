# Ref. 89 — Padrões públicos de agências e institutos, traduzidos em regra de auditoria

Síntese própria em português, a partir de documentos públicos oficiais.
Citar a fonte como referência técnica é legítimo. Alegar endosso, selo,
parceria, certificação ou aprovação de NIST, CISA, NSA, FBI ou MITRE é
proibido nesta skill e em qualquer relatório que ela gere. Nenhum logo ou
brasão de agência entra em site, README ou relatório. Reconhecimento não se
promete: constrói-se o nível que merece ser reconhecido, com uso real,
citação, contribuição e divulgação responsável.

## Como usar

Sinal: auditoria STANDARD ou DEEP, sistema com dado pessoal, pagamento,
agente com ferramenta, dependência conhecida ou decisão de publicar.
Artefato: gate seção 22 (marcadores PA-01 a PA-10). Cada regra abaixo vira
linha conferível no relatório ou N/A justificado com evidência do perímetro.

## 1. NIST CSF 2.0 — organizar o risco

Fonte: https://www.nist.gov/cyberframework

- PA-01: escopo, ativos, dono do risco e o que ficou fora declarados antes
  de qualquer nota. Sem inventário, não há veredito de projeto.
- Evidência nas seis frentes (governar, identificar, proteger, detectar,
  responder, recuperar), não só prevenção. Log, alerta, resposta e
  restauração entram no gate.
- Risco residual tem dono nomeado e prazo. Achado técnico e decisão de
  negócio são coisas diferentes e o relatório separa as duas.
- Fornecedor, nuvem, biblioteca e API de terceiro são parte do risco.

Limite: orientação voluntária. Não autoriza "certificado pelo NIST".

## 2. NIST SP 800-53 Rev. 5 — profundidade de controle

Fonte: https://doi.org/10.6028/NIST.SP.800-53r5

- PA-02: achado relevante mapeado a uma família de controle (acesso,
  auditoria, configuração, autenticação, incidente, cadeia de suprimentos),
  para não auditar só vulnerabilidade e esquecer processo.
- Menor privilégio com prova: contas, papéis, chaves e permissões revisados.
- Trilha de auditoria: quem fez, quando, de onde, com qual resultado, e se
  quem é auditado consegue apagar o próprio rastro.
- Privacidade no mesmo gate: coleta mínima, finalidade, retenção, exclusão.

Limite: catálogo de controles. Selecionar alguns não é conformidade integral.

## 3. NIST SP 800-218 — SSDF, construir e corrigir

Fonte: https://csrc.nist.gov/projects/ssdf

- PA-03: requisito de segurança escrito e critério de reprovação no CI
  definidos antes do código ser aceito.
- O próprio processo protegido: repositório, pipeline, segredos, artefato e
  release com acesso mínimo e integridade verificável (checksum publicado).
- Inventário de componentes e procedência de cada release, para responder
  rápido quando sair um CVE.
- Vulnerabilidade corrigida gera teste de regressão e regra nova.

Limite: o NIST não certifica produto contra o SSDF. "Práticas inspiradas no
SSDF" é honesto; "aprovado pelo NIST" não é.

## 4. NIST SP 800-207 — Zero Trust, acesso por sessão

Fonte: https://doi.org/10.6028/NIST.SP.800-207

- PA-04: API testada como se o atacante já estivesse dentro. Rede interna,
  VPN ou localhost não dispensam autenticação e autorização por objeto.
- Acesso por sessão e por recurso, privilégio mínimo, expiração curta.
  Token eterno e chave mestra são achado.
- Segmentação real: comprometer o site não entrega banco, painel e nuvem.
- Decisão de permitir e negar registrada, para reconstruir o caminho depois.

Limite: documento de arquitetura, não checklist certificável.

## 5. CISA Secure by Design — seguro por padrão

Fonte: https://www.cisa.gov/securebydesign

- PA-05: padrão de fábrica seguro conferido: MFA, log, criptografia e
  permissão mínima ligados sem o cliente caçar configuração.
- Classe inteira de falha eliminada no padrão do código, não só a instância.
- Sem senha padrão compartilhada, sem recurso perigoso ligado por
  conveniência, sem segurança como plano pago extra.
- Canal de divulgação de vulnerabilidade e prazo de correção comunicados.

Limite: compromisso voluntário de fabricante. Não gera selo da CISA.

## 6. CISA KEV — prioridade por exploração real

Fonte: https://www.cisa.gov/known-exploited-vulnerabilities-catalog

- PA-06: dependências, servidor, CMS, plugin e biblioteca cruzados com o
  catálogo KEV em toda auditoria STANDARD ou DEEP, com data da consulta
  registrada. Item no KEV sobe para o topo da fila.
- Prioridade por exploração real e exposição na internet, não só CVSS.
- Sem correção imediata: mitigar, isolar ou tirar do ar, com decisão e
  prazo registrados.

Limite: fora do KEV não significa seguro. Prazos do catálogo valem para
órgãos federais dos EUA, não viram lei para empresa brasileira.

## 7. NSA — segurança de IA e MCP

Fontes: https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf
e o guia público de implantação segura de sistemas de IA da NSA.

- PA-07: inventário versionado de servidores MCP, ferramentas, permissões
  e dono de cada um. Ferramenta de agente é superfície de ataque.
- Saída de ferramenta, página, arquivo e outro agente é entrada não
  confiável. Nunca vira instrução sem validação.
- Parâmetro validado por esquema, faixa e contexto antes de executar.
- Execução isolada, menor privilégio, limite de recurso. Aprovação humana
  para ação sensível vale também quando a ferramenta muda depois de aprovada.
- Chamada, identidade, parâmetro e resultado registrados. Token com
  expiração, revogação e proteção contra repetição.

Limite: guia público de boas práticas. Não autoriza nome ou brasão da NSA
como selo, nem alegar revisão ou parceria.

## 8. FBI/IC3 — golpe, fraude e resposta prática

Fontes: https://www.ic3.gov/AnnualReport/Reports e https://www.ic3.gov/PSA

- PA-08: caminho do dinheiro auditado. Troca de chave Pix, dado bancário ou
  fornecedor exige confirmação por canal separado, fora do e-mail ou chat
  que pediu.
- Phishing como risco de produto: SPF, DKIM, DMARC, domínio parecido
  monitorado, MFA resistente a phishing onde der.
- Backup fora do alcance do ransomware: cópia isolada ou imutável, com
  restauração testada, não só backup ativado.
- Plano de incidente com primeiros passos escritos: isolar, preservar
  evidência, avisar banco, registrar ocorrência rápido em caso de fraude.

Limite: números do IC3 são denúncias voluntárias, majoritariamente dos EUA.
Não medem todo o crime nem provam prevalência no Brasil.

## 9. MITRE ATT&CK — caminho do atacante e detecção

Fonte: https://attack.mitre.org/

- PA-09: achado descrito também pelo caminho do atacante: entrada,
  execução, persistência, roubo de credencial, movimento lateral,
  exfiltração, impacto.
- Detecção testada, não só prevenção: se a técnica acontecer, qual log
  acende e quem recebe o alerta?
- Conta válida roubada como cenário central de threat model.

Limite: base de conhecimento gratuita, não norma de conformidade.

## 10. MITRE ATLAS — ataque contra sistema de IA

Fonte: https://atlas.mitre.org/

- PA-10: threat model de IA inclui prompt injection direto e indireto,
  envenenamento de dado ou contexto, extração de modelo e abuso de
  ferramenta do agente.
- Dado separado de instrução em toda entrada: documento, página, e-mail,
  saída de API, memória do agente.
- Ação irreversível, pagamento, exclusão e envio externo pedem confirmação
  e registro. Pipeline protegido: origem do dado, versão do modelo, chave
  de API e custo por abuso de consulta.
- Caso adversarial testado antes de publicar, resultado guardado como
  evidência, não como promessa.

Limite: referência viva, muda com frequência. Não há selo nem conformidade
ATLAS emitida pela MITRE.
