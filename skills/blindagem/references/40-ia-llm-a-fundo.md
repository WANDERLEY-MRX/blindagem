# Referência 40 — Segurança de IA/LLM a Fundo

**Nível: Triagem** — esta referência é a triagem da blindagem em segurança de IA/LLM: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando o projeto usa LLM/IA generativa: chat, RAG, geração de conteúdo, agente com ferramentas ou MCP. Complementa a referência `AI-AND-LLM` dos originais da Cloudflare (Ref. 15) com procedimento e frameworks de risco de IA.

## Checklist executável
1. **Mapeie o sistema de IA**: modelo(s) e provedor, dados que entram (prompt, documentos do RAG, contexto), ferramentas que o modelo pode chamar e ações com efeito real (e-mail, escrita no banco, pagamento).
2. **Prompt injection direta**: usuário tentando mudar a regra do sistema — trate **todo** conteúdo externo como dado, nunca como instrução: system prompt, validação de saída e limite de ferramentas valem mais que confiar no modelo.
3. **Prompt injection indireta**: documento, página, e-mail ou registro do RAG com instrução escondida — indexe com marcação de origem e nunca deixe conteúdo recuperado disparar ferramenta sensível sem confirmação.
4. **Agentes e ferramentas**: menor privilégio por ferramenta (leitura ≠ escrita ≠ pagamento), confirmação humana para ação irreversível ou cara, limite de taxa/custo por sessão e log de cada chamada.
5. **MCP e contexto**: servidor MCP é código de terceiro com acesso real — inventarie, fixe versão e revise permissões (Ref. 19); contexto envenenado (memória/arquivo manipulado) segue a injeção indireta.
6. **Vazamento de dados**: system prompt, dado de outro tenant no contexto, documento sigiloso no RAG sem controle de acesso por usuário (o RAG respeita a autorização da fonte) e dado pessoal a provedor sem base LGPD (Ref. 18).
7. **Vazamento do modelo/provedor**: chave do provedor só no servidor (Lei 11), cota e alerta de gasto (modelo é superfície de custo), nada de dado sensível em log de prompt.
8. **Saída do modelo é input hostil**: resposta virando HTML, SQL, comando ou decisão passa pela validação de qualquer entrada (Refs. 02/03) — modelo não é fonte confiável.
9. **Guardrails e avaliação**: testes de abuso (injection, vazamento, jailbreak) a cada troca de modelo/prompt/ferramenta, com resultado registrado; guardrail sem teste é esperança, não controle.

## Mapeamento de frameworks
- **OWASP Top 10 for LLM Applications** — prompt injection, vazamento de informação sensível, consumo ilimitado e agência excessiva (cite pelo nome).
- **MITRE ATLAS** — técnicas adversariais contra sistemas de ML/IA (cite pelo nome; ID só conferido).
- **NIST AI RMF** — Govern, Map, Measure e Manage para o risco do sistema de IA.
- **NIST CSF 2.0** — identidade, dados e logs do restante do sistema.

## Limites de segurança
- Teste de injection/jailbreak **só no sistema de IA do próprio usuário** ou com autorização escrita; nada de sondar chatbot de terceiro.
- Não reproduza dado real vazado no teste — descreva tipo e alcance, sem o conteúdo; dado real vazado é incidente (Ref. 23).
- Credencial de provedor: nunca no cliente, nunca no relatório.

## Como entra no relatório da blindagem
- Achados entram como cards normais: `confirmed` (abuso reproduzido no sistema do usuário, com prompt de prova mínimo e efeito observado), `needs_validation` (depende de config do provedor, de system prompt inacessível ou de teste não executado — com o fato que falta) ou `rejected` (abuso tentado e barrado pelo controle).
- Crosswalk (Ref. 21) ganha a linha ATLAS/AI RMF; scorecard lista testes de abuso e resultados.

## Limites desta triagem
- **O que esta triagem prova:** o comportamento observado nos testes de abuso efetivamente executados no sistema do próprio usuário — prompt injection direta e indireta, vazamento de dados e de system prompt, agência das ferramentas — e o privilégio configurado de cada ferramenta que o modelo pode chamar.
- **O que esta triagem NÃO prova:** que o modelo resistirá a técnicas novas de injection/jailbreak ou que não há vazamento por caminho não testado. Guardrail degrada a cada troca de modelo, prompt ou ferramenta: sem reteste registrado a cada mudança, o resultado desta triagem envelhece rápido.
- **Quando parar e escalar:** quando um agente puder executar ação irreversível ou cara sem confirmação humana, houver vazamento real de dado (incidente — Refs. 23 e 18) ou o sistema pedir red team de IA dedicado — envolver o responsável pelo sistema de IA antes de ampliar ferramentas, dados ou autonomia do modelo.

## Referências cruzadas (v4.0.0)
- As 9 áreas de erro de IA em app (incl. chave de LLM no cliente, prompt do sistema, ferramentas): **Ref. 52**.
- Threat model do agente (fronteiras, ferramentas, disposição de risco): **Ref. 53**.
- Segredo em prompt/log/span: **Ref. 55**; segundo procedimento em LLM/agente: **Ref. 58** (catálogo, sob demanda).
- Correção de prompt/guardrail só é “provada” com teste de regressão (Ref. 50).
