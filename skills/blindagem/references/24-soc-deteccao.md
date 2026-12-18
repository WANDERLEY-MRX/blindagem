# Referência 24 — SOC e Detecção: triagem, SIEM, correlação e escalonamento

**Nível: Triagem** — esta referência é a triagem da blindagem em SOC e detecção: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando há (ou falta) monitoramento contínuo: alertas de provedor (Vercel, Supabase, GitHub, EDR) sem dono, ou quando a auditoria avalia se um incidente seria **detectado** — não só evitado. Complementa a Ref. 23: esta enxerga; a 23 contém.

## Checklist executável
1. **Inventariar os logs que importam** e confirmar coleta/retenção: autenticação (sucesso e falha), autorização negada, ações admin, mudança de permissão/configuração, acesso a dado sensível, webhooks, deploy/CI-CD. Log não coletado = detecção inexistente.
2. **Retenção mínima por fonte** (ex.: 90 dias quente, 1 ano frio p/ auth/admin) e registrar a lacuna real: 7 dias de retenção inviabiliza investigar vazamento descoberto tarde.
3. **Triagem em 4 perguntas, nesta ordem:** (a) aconteceu ou é artefato da regra? (b) qual principal, ativo e recurso? (c) há correlato antes/depois (login → permissão → export)? (d) impacto se for real? Sem (a)–(d), o alerta não vira incidente nem é descartado.
4. **Correlação no SIEM:** agrupar por principal, IP, ativo e janela — evento isolado raramente é incidente; a sequência é. Registrar a consulta usada (reprodutibilidade).
5. **Regras de detecção (conceito Sigma):** formato portável tipo Sigma (fonte, seleção, condição, nível), não preso a um SIEM. Cobertura inicial: força bruta de login, login impossível (geografia/horário), criação de admin, chave privilegiada fora do servidor, export em massa, desativação de log/RLS.
6. **Escalonar:** incidente → Ref. 23 com severidade da taxonomia-mestra; ruído recorrente → ajustar a regra e registrar; sem fonte confiável → fila de tuning, nunca "ignorar para sempre".
7. **Medir:** MTTD (até detectar) e MTTR (até conter/resolver) por incidente real ou simulado. Sem medição, "temos monitoramento" é afirmação sem evidência.
8. **Tabletop trimestral:** simular em mesa 1 cenário (vazamento de credencial; ransomware — Ref. 32) e registrar o que a detecção pegou e o que passou.

## Mapeamento de frameworks
- **NIST CSF 2.0:** função **Detect (DE)** — monitoramento e análise de eventos; governança do SOC toca **Govern (GV)**.
- **MITRE ATT&CK:** cada regra declara a técnica que pretende enxergar (ex.: força bruta, credenciais válidas — pelo nome; ID só se conferido no catálogo oficial).
- **MITRE D3FEND:** categoria **Detect** (análise de logs/tráfego/comportamento), sem inventar ID.

## Limites de segurança
- Só ambientes, logs e contas do usuário ou com autorização escrita do dono.
- Nunca gerar ataque real (força bruta, varredura, exploração) para "testar a detecção" em produção ou sistema de terceiro — simulação é tabletop ou ambiente de teste isolado e autorizado.
- Log tem dado pessoal: vale a Ref. 18 (LGPD) — acesso restrito, sem log bruto no relatório.

## Como entra no relatório
- Lacuna comprovada (ação admin sem log, retenção insuficiente) = **`confirmed`**, severidade da taxonomia-mestra do SKILL.md.
- Detecção dependente de painel/provedor fora do alcance = **`needs_validation`**, com o fato exato que falta e o passo manual.
- Alerta descartado na triagem, com motivo registrado = **`rejected`** — descarte sem registro não é triagem.

## Limites desta triagem
- **O que esta triagem prova:** que as fontes de log essenciais (autenticação, ações admin, mudança de permissão, deploy/CI-CD) existem, têm retenção declarada e dono, e que há um processo de triagem/correlação registrado — dentro das fontes e painéis efetivamente acessados.
- **O que esta triagem NÃO prova:** que um ataque real seria detectado a tempo, que as regras do SIEM estão calibradas sem falso negativo, ou que não há comprometimento silencioso fora das fontes coletadas. Monitoramento declarado sem medição (MTTD/MTTR) continua sendo afirmação sem evidência.
- **Quando parar e escalar:** quando um alerta tiver impacto confirmado ou houver suspeita de incidente ativo — parar a triagem e abrir a resposta a incidente (Ref. 23) com o responsável pelo SOC/provedor. Detecção contínua, tuning de SIEM e operação 24×7 são função de SOC, não desta auditoria.
