# Referência 39 — Governança e Compliance

**Nível: Triagem** — esta referência é a triagem da blindagem em governança e compliance: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando a auditoria técnica precisa virar programa: papéis, políticas, gestão de risco e evidência que sobrevivem à troca de pessoas e a uma auditoria externa (cliente enterprise, edital, certificação). Governança é o mínimo que funciona — documento sem prática nem evidência é burocracia vazia.

## Checklist executável
1. **Espinha pelo NIST CSF 2.0**: organize tudo nas 6 funções — **Govern** (papéis, risco, políticas), **Identify** (inventário), **Protect** (controles), **Detect** (monitoramento), **Respond** (incidente, Ref. 23) e **Recover** (backup/restauração testada). Cada controle aponta para uma função.
2. **Gestão de risco viva**: registro simples (ativo, ameaça, impacto, probabilidade, dono, tratamento) revisado a cada ciclo — sem dono nem revisão, é risco abandonado.
3. **Políticas mínimas viáveis** (curtas, aplicadas, com evidência): senhas e MFA; acesso e menor privilégio (revisão periódica de quem acessa o quê); uso aceitável; backup e retenção; resposta a incidentes; desenvolvimento seguro (esta skill como padrão).
4. **Âncoras externas conforme o objetivo**: ISO/IEC 27001 (SGSI e Anexo A) com meta de certificação; **CIS Controls v8** como lista prática para operação pequena/média; LGPD (Ref. 18) como obrigação legal brasileira, não "framework opcional".
5. **Evidência para auditoria**: para cada controle, a prova de que ele roda — revisão de acessos, varredura (Ref. 33), teste de restauração, treinamento (Ref. 38). Sem evidência recente = não demonstrado.
6. **Papéis nomeados**: responsável por segurança (mesmo parcial), encarregado de dados (LGPD), donos de ativo e aprovadores de exceção — nome e substituto, não "a equipe".
7. **Exceções e desvios**: política não cumprida vira exceção documentada com prazo (Ref. 33), nunca desvio silencioso.
8. **Revisão periódica**: ciclo definido (trimestral/semestral) para acessos, riscos, políticas e fornecedores críticos — fornecedor também é superfície de ataque/LGPD.
9. **Métrica enxuta**: riscos vencidos, acessos revisados, incidentes/tempo de resposta, treinamentos.

## Mapeamento de frameworks
- **NIST CSF 2.0** — 6 funções (Govern, Identify, Protect, Detect, Respond, Recover) como estrutura-mestra.
- **ISO/IEC 27001** — sistema de gestão e controles para certificação.
- **CIS Controls v8** — controles priorizados e pragmáticos.
- **LGPD (Lei 13.709/2018)** — camada legal brasileira (Ref. 18).

## Limites de segurança
- Esta ref organiza controles do **próprio usuário/empresa dele**; avaliar terceiro limita-se a evidência e questionário — testar sistema de terceiro é Ref. 34, com autorização própria.
- Não prometa conformidade/certificação: a skill aponta lacunas e evidências; certifica organismo acreditado; conformidade se declara com o jurídico.
- Documento sem implantação não fecha achado: governança se verifica por evidência, não por PDF.

## Como entra no relatório da blindagem
- Lacunas entram como cards: `confirmed` (controle ausente com evidência — ex.: nenhuma revisão de acessos nos registros), `needs_validation` (depende de processo fora do código — com o fato que falta) ou `rejected` (controle alegado ausente, mas evidência localizada).
- Cada card cita a função do NIST CSF 2.0 e, havendo meta declarada, o controle ISO/CIS correspondente (sem ID não conferido na fonte).

## Limites desta triagem
- **O que esta triagem prova:** que papéis, políticas mínimas e evidências existem — ou faltam — conforme os registros apresentados, organizados pelas 6 funções do NIST CSF 2.0 e confrontados com a âncora externa declarada (ISO 27001, CIS v8, LGPD).
- **O que esta triagem NÃO prova:** conformidade legal, prontidão para certificação ou eficácia real dos controles no dia a dia. Documento sem prática nem evidência recente não foi tratado como controle funcionando, e esta triagem não declara conformidade por ninguém.
- **Quando parar e escalar:** quando o objetivo for certificação, declaração formal de conformidade ou decisão jurídica (LGPD, contrato, edital) — envolver organismo certificador acreditado e o jurídico/encarregado de dados da empresa. Esta triagem aponta lacunas e evidências; quem certifica e quem declara conformidade são eles.
