# Referência 62 — Lente OWASP/ASVS, IA agentiva e armadilhas por linguagem (Claude Code OWASP, Fonte 8 item #5)

> Origem: `agamm/claude-code-owasp`, commit `1ae29cb22518560e3625d77f2ae64f61647d9201`.
> **Divergência do artigo declarada:** a Snyk dizia licença "não especificada"; o repo em
> 2026-12-13 tem `LICENSE` **MIT**. Síntese própria + **original vendorizado inerte** (v4.1.1) em
> `references/seguranca-github-originais/claude-code-owasp/` (11 arquivos: LICENSE, README e a
> skill `owasp-security` integral com 8 referências — 4 originais + 4 `owasp-*-detail.md` e
> `owasp-report.md` atualizado pelo usuário; o `CLAUDE.md` da raiz e scripts/evals fora). Âncoras da blindagem já eram OWASP Top
> 10:2025/ASVS 5.0.0 — esta ref adiciona o **fluxo de revisão em 5 passos**, a **régua de triagem
> em 4 perguntas**, os mapas **LLM/Agentic** e o **roteamento por linguagem**. Crosswalk canônico:
> Ref. 21; IA a fundo: Ref. 40; review de diff: Ref. 51.

## Fluxo de revisão (5 passos, dentro das Fases 1–4 do SKILL.md)

1. Mapear pontos de entrada e fronteiras (rotas, headers/cookies, upload, webhook, fila, CLI,
   resposta de terceiro, tudo que um LLM lê/devolve) e onde auth/autorização são impostas —
   frequentemente centralizadas em middleware/proxy, não rota a rota.
2. Carregar só a referência que o código pede (linguagem, config/supply chain, LLM/agente).
3. Varrer as categorias que o código toca, traçando entrada → sink para cada candidato.
4. Triar cada candidato com a régua abaixo; descartar ou rebaixar para hardening o que falhar.
5. Reportar do mais grave ao menos grave, no formato da Ref. 05 (severidade só para `confirmed`).

## Régua de triagem — 4 perguntas antes de reportar

Padrão casado não é vulnerabilidade. Confirmar as quatro; falhando uma, rebaixar ou descartar:
(1) o input é mesmo controlado pelo atacante (traço até ponto de entrada real, não constante/config
confiável)? (2) o sink é alcançável com esse input (validação/allowlist/ORM/controle de framework
no caminho? auth centralizada conferida)? (3) qual o raio de impacto e que fronteira cruza?
(4) o atacante consegue executar **cada passo** da exploração a partir da posição dele? Passo que
exige capacidade não demonstrada = `needs_validation`, não severidade alta. Severidade é por
explorabilidade demonstrada; sem dano concreto nomeável, ela é menor do que parece. Achado nenhum
exploitável = dizer isso direto, sem encher de INFO.

## Mapas que esta lente mantém à mão

- **OWASP Top 10:2025** (A01 acesso quebrado incl. SSRF; A02 misconfiguração; A03 supply chain;
  A04 cripto; A05 injeção; A06 design inseguro; A07 auth; A08 integridade; A09 logging/alerta;
  A10 condições excepcionais). Nomes/números de 2021 em material antigo devem ser traduzidos, não
  citados como atuais.
- **OWASP LLM (edição citada pelo original: 2026)** e **Agentic/ASI (2026)**: injeção de prompt,
  divulgação sensível, agência excessiva, supply chain de modelo, envenenamento, consumo sem
  limite, desinformação, contexto oculto exposto, vetores/embeddings, saída mal tratada; e, para
  agentes, sequestro de objetivo, mau uso de ferramenta, abuso de identidade/privilégio, supply
  chain agentiva, execução inesperada, envenenamento de memória, comunicação entre agentes
  insegura, falha em cascata, exploração de confiança, agente rogue. **Citar ID sempre com nome**
  (edições renumeram; ID pelado é ambíguo) e conferir a edição vigente na fonte oficial antes de
  sustentar achado — detalhe e controles na Ref. 40.
- **ASVS 5.0 por nível:** L1 ≈20% dos requisitos (barra mínima), L2 ≈50% (≈70% acumulado, alvo da
  maioria), L3 o restante. IDs da 4.0 **não** mapeiam para a 5.0 — citar só ID 5.0 no formato da
  casa (`v5.0.0-…`). Logging de segurança é L2+ (não há requisito de log em L1): ausência de log
  em app L1 é nota de nível, não automaticamente vulnerabilidade.

## Armadilhas por linguagem (roteamento)

O original traz particularidades de 20+ linguagens (ex.: desserialização insegura em Python,
escape de contexto incompleto em template Go). Na blindagem: ao auditar linguagem fora do núcleo
Next/TS, registrar no ledger a armadilha específica procurada e o sink correspondente, usando a
ref canônica da classe (02/48/55) e, faltando detalhe, o catálogo da Fonte 7 (Ref. 58) ou a
documentação oficial da linguagem. Não inventar particularidade de linguagem de memória.

## Gate

Item #5 da Fonte 8: `APLICADA` em praticamente todo scan com código (registrar categorias varridas
e resultado da régua de 4 perguntas nos candidatos descartados/rebaixados); `N/A` só sem código
para julgar, com justificativa — e aí também não há veredito de auditoria.
