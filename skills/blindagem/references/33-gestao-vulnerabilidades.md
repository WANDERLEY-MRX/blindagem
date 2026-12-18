# Referência 33 — Gestão de Vulnerabilidades

**Nível: Triagem** — esta referência é a triagem da blindagem em gestão de vulnerabilidades: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando o projeto está em produção (ou prestes a ir) e a auditoria pontual não basta: é preciso um ciclo contínuo de descobrir, priorizar, corrigir e retestar vulnerabilidades em código, dependências, imagens e infraestrutura do próprio usuário.

## Checklist executável
1. **Inventarie os ativos**: repositórios, aplicações, APIs, imagens de container, buckets, bancos e serviços expostos — cada ativo com dono e ambiente (dev/homologação/produção).
2. **Varra em camadas**: dependências (audit do gerenciador real — Ref. 19), código (SAST), imagem/IaC (scanner de container/config) e superfície publicada (headers/TLS do host real).
3. **Normalize os achados**: deduplique por causa-raiz (mesma CVE em 10 serviços = 1 item com 10 ativos afetados) e registre ativo, componente, versão instalada e evidência.
4. **Priorize por risco real, não só por CVSS**: combine CVSS (severidade técnica) + EPSS (probabilidade de exploração) + CISA KEV (exploração confirmada no mundo real) + contexto do ativo (exposto à internet? dado sensível? dado pessoal/LGPD?).
5. **Aplique o SLA por severidade** (ajustar ao contexto e registrar o adotado): crítica explorável e exposta = corrigir ou mitigar em até 7 dias; alta = 30 dias; média = 90 dias; baixa = backlog planejado.
6. **Corrija na causa**: upgrade para a versão corrigida indicada pelo advisory, sem update em massa cego; se não há correção, aplique mitigação compensatória documentada (WAF, isolamento, desligar a função).
7. **Documente exceções**: risco aceito exige registro com justificativa, dono, compensação e **data de expiração** — exceção sem prazo vira risco permanente esquecido.
8. **Reteste após a correção**: repita a varredura/validação no ativo corrigido; item só fecha com evidência do reteste, nunca só porque o código mudou.
9. **Reporte tendência**: total por severidade, idade média, itens vencidos de SLA e reincidências — gestão se mede por evolução, não por lista.

## Mapeamento de frameworks
- **CVSS** (FIRST) — severidade técnica, sempre com o vetor declarado.
- **EPSS** (FIRST) — probabilidade de exploração nos próximos 30 dias.
- **CISA KEV** — catálogo de vulnerabilidades com exploração confirmada; item em KEV sobe na fila.
- **NIST CSF 2.0** — funções Identify (inventário/gestão de risco) e Protect (correção), categorias de gestão de vulnerabilidades.
- **OWASP ASVS / OWASP SAMM** — práticas de verificação e maturidade do ciclo.

## Limites de segurança
- Varredura ativa (scanner que envia requisições) **só em ativo do próprio usuário ou com autorização explícita e escopo escrito** — nunca contra sistema de terceiro, nem "só para conferir".
- Nada de exploração destrutiva, DoS ou fuzzing agressivo em produção; prova de explorabilidade segue o limite mínimo da skill (Ref. 01).
- Credencial de scan autenticado fica em cofre/segredo de CI, nunca em relatório ou commit.

## Como entra no relatório da blindagem
- Cada vulnerabilidade do ciclo entra como card normal: `confirmed` (evidência da varredura + validação), `needs_validation` (scanner apontou, contexto/explorabilidade não verificados — com o fato que falta) ou `rejected` (falso positivo documentado).
- O relatório ganha uma seção de gestão: SLA adotado, itens vencidos, exceções vigentes com expiração e retestes, além do scorecard.

## Limites desta triagem
- **O que esta triagem prova:** que existe um ciclo declarado e registrado — inventário de ativos com dono, varredura em camadas, priorização por risco real (CVSS + EPSS + KEV + contexto), SLA por severidade, exceção com expiração e reteste — e o estado dos itens dentro dele.
- **O que esta triagem NÃO prova:** que não existam vulnerabilidades fora do escopo varrido, sem CVE ou invisíveis ao scanner usado. Scanner limpo não é ausência de risco, e item corrigido sem reteste não está fechado.
- **Quando parar e escalar:** quando um item crítico explorável e exposto vencer o SLA, uma exceção expirar sem dono ou a explorabilidade precisar ser validada — acionar o dono do ativo e, se for o caso, pentest autorizado (Ref. 34). Gestão de vulnerabilidades é programa contínuo; esta triagem confere o ciclo, não o substitui.

## Referências cruzadas (v4.0.0)
- Priorização: **Ref. 47** (CVSS v4.0 com vetor) e **Ref. 57** (reachability manda mais que CVSS; terceiro × CCM v4).
- SAST: **Ref. 43**; supply chain: **Ref. 46**; Actions: **Refs. 49 e 54**.
- Exceção de risco e reteste entram no gate e no scorecard da **Ref. 05**.
