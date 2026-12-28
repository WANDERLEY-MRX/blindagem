# Ref. 78 — Fonte 12: catálogo de checagens (skills e MCP)

> Catálogo próprio destilado das três fontes da Ref. 77. Cada linha é alcançável no gate, seção 13.

## NVIDIA/SkillSpector — 71 padrões em 17 categorias (declarado)

| Linha | Categoria | Padrões |
|---|---|---:|
| F12-01 | Injeção de prompt | 6 |
| F12-02 | Anti-recusa | 3 |
| F12-03 | Exfiltração de dados | 5 |
| F12-04 | Escalação de privilégio | 3 |
| F12-05 | Supply chain | 10+ |
| F12-06 | Agência excessiva | 5 |
| F12-07 | Tratamento de saída | 3 |
| F12-08 | Vazamento de system prompt | 3 |
| F12-09 | Envenenamento de memória | 3 |
| F12-10 | Mau uso de ferramenta | 3 |
| F12-11 | Agente desonesto (rogue) | 2 |
| F12-12 | Abuso de gatilho | 3 |
| F12-13 | AST comportamental | 9 |
| F12-14 | Rastreio de contaminação (taint) | 5 |
| F12-15 | Assinaturas YARA | 4 |
| F12-16 | MCP menor privilégio | — |
| F12-17 | MCP envenenamento de ferramenta | — |

## Cisco skill-scanner — motores

| Linha | Motor |
|---|---|
| F12-18 | Padrões YAML + YARA-X |
| F12-19 | AST e fluxo de dados comportamental |
| F12-20 | LLM como juiz semântico (opcional, com custo de falso positivo medido) |
| F12-21 | Camada de decisão CEL tipada e presets medidos |

## Cisco mcp-scanner — motores

| Linha | Motor |
|---|---|
| F12-22 | YARA sobre ferramentas MCP |
| F12-23 | Análise LLM de ferramentas/prompts/recursos |
| F12-24 | API Cisco AI Defense (externa — nunca pela Blindagem) |
| F12-25 | Prontidão estática (timeouts, retries, erros) e schema de ferramenta |
| F12-26 | Comportamental de código-fonte do servidor MCP |

## Atualização de pin (2026-12-28)

| Linha | Checagem nova |
|---|---|
| F12-27 | Hooks/settings embutidos em variante de caixa/Unicode, plugin aninhado ou de marketplace (SkillSpector) |
| F12-28 | Settings que desligam sandbox ou isolamento de arquivos (SkillSpector) |
| F12-29 | Taxonomia Cisco 2.2.0: 19 objetivos, 41 técnicas, 115 subtécnicas; achado mapeado ou declarado não mapeado (skill-scanner) |
| F12-30 | Evasão em YARA de MCP: código ANSI, espaço sósia, alternativa morta (mcp-scanner) |

## Regra de uso

Marcar cada linha APLICADA ou N/A justificado no gate. Linha que depende de serviço externo (F12-24) é sempre N/A com justificativa de privacidade, salvo ordem expressa do usuário fora da Blindagem.
