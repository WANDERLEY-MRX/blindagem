# Referência 25 — Threat Hunting e Threat Intel: caça por hipótese e inteligência de ameaças

**Nível: Triagem** — esta referência é a triagem da blindagem em threat hunting e threat intel: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando não há alerta, mas há motivo para procurar: técnica nova que combina com a stack, suspeita de comprometimento silencioso ou revisão periódica (trimestral). Hunting é proativo e dirigido por hipótese — não é varredura aleatória nem substitui a Ref. 24.

## Checklist executável
1. **Hipótese antes de tocar em qualquer dado:** "se um adversário fez X (técnica), deixou o rastro Y nas fontes Z". Sem rastro observável, não é caçável — reformular ou descartar, registrando.
2. **Mapear no MITRE ATT&CK:** técnica/tática no catálogo oficial e derivar os rastros (processos, comandos, conexões, persistência). O ATT&CK é o mapa; a evidência local é o território.
3. **Escopo e janela:** hosts/contas/aplicações, período (30–90 dias ou desde o último marco) e fontes que cobrem a janela. Janela sem cobertura de log = conclusão limitada, declarada.
4. **Executar com consultas registradas:** salvar query/filtro, contagens brutas e recorte analisado — outra pessoa deve repetir a caça e chegar ao mesmo resultado.
5. **LOTL (living off the land), prioridade alta:** abuso de ferramentas legítimas presentes (interpretadores, utilitários de administração, tarefas agendadas, backup) com contexto anômalo: pai/filho incomum, horário atípico, destino externo raro, conta que nunca usou a ferramenta. Assinatura não pega LOTL; contexto pega.
6. **Intel com critério:** fontes consolidadas (advisories oficiais da stack, feeds reconhecidos, CISA e equivalentes). IOC (IP, domínio, hash) tem validade e falso positivo: é pista para a etapa 4, nunca achado sozinho.
7. **Intel estruturada (conceito STIX/TAXII):** registrar no vocabulário STIX (indicador, TTP, ator/campanha quando atribuível), via TAXII se a ferramenta suportar; sem ferramenta, a mesma estrutura em tabela no relatório cumpre o papel.
8. **Fechar cada hipótese com veredito:** confirmada (→ Ref. 23), refutada (ausência evidenciada dentro da cobertura) ou inconclusiva. Hipótese recorrente vira **regra permanente** na Ref. 24 — hunting que não vira detecção se repete para sempre.

## Mapeamento de frameworks
- **MITRE ATT&CK:** estrutura central — hipóteses, TTPs e rastros por tática/técnica (pelo nome; ID só se conferido).
- **NIST CSF 2.0:** **Detect (DE)** (análise proativa) e **Identify (ID)** (intel alimentando risco).
- **MITRE D3FEND:** categorias **Detect** e **Model** quando a caça gerar detecção/modelagem — sem inventar ID.

## Limites de segurança
- Só telemetria, logs e ambientes do usuário ou com autorização escrita.
- Nunca usar IOC/TTP para testar, sondar ou atacar sistema de terceiro; nunca executar artefato de adversário "para ver o rastro" fora de laboratório isolado e autorizado (amostras: Ref. 27).
- Atribuição de ator é hipótese de intel — nunca fato sem fonte e confiança declaradas.

## Como entra no relatório
- Rastro/comprometimento confirmado = **`confirmed`**, severidade da taxonomia-mestra do SKILL.md, abertura imediata na Ref. 23.
- Hipótese refutada dentro da cobertura = **`rejected`**, com fontes × janela explicitados — ausência fora da cobertura não refuta nada.
- Bloqueio por falta de log/retenção/ferramenta = **`needs_validation`**, com o fato exato; a lacuna de telemetria em si pode ser um `confirmed` separado.

## Limites desta triagem
- **O que esta triagem prova:** que cada hipótese nomeada foi testada com consultas registradas, dentro das fontes e da janela declaradas, e fechou com veredito (confirmada, refutada ou inconclusiva).
- **O que esta triagem NÃO prova:** que o ambiente está limpo: hipótese refutada só vale dentro da cobertura de log e da janela analisadas — fora delas, ausência de rastro não refuta nada. Também não prova atribuição de ator, que é hipótese de intel com fonte e confiança declaradas.
- **Quando parar e escalar:** quando um rastro for confirmado — vira incidente (Refs. 23 e 26) na hora. Caça contínua, intel estruturada paga ou atribuição formal pedem equipe dedicada de threat hunting/intel; esta triagem é a passada periódica, não o programa.
