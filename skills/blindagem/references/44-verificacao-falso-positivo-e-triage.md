# Referência 44 — Falso positivo, triagem e brocards (Fonte 5)

> **Gate 44 da Fonte 5 — Trail of Bits.** Síntese de `fp-check` (incl. `gate-reviews.md` e `false-positive-patterns.md`) e `vulnerability-triage-brocards` (brocards de William Woodruff, `vulnbrocards.com`, 2026), commit `149d7b2`, CC-BY-SA-4.0. Originais em `references/trailofbits-originais/plugins/fp-check/` e `.../vulnerability-triage-brocards/`. Aplica-se às Fases 3 e 4, antes de qualquer `confirmed`.

## O que esta gate resolve

A blindagem já tinha validação adversarial (Ref. 01) e anti-falso-positivo de Next/React (Ref. 10). O ToB acrescenta duas coisas que faltavam:

1. **Um procedimento completo de refutação** — não só "tente refutar", mas as seis gates que todo bug precisa passar e os 13 padrões de FP que já enganaram auditores.
2. **Brocards de triagem** — sete testes falsificáveis para decidir se um relatório merece investigação, antes de gastar tempo com PoC.

Regra-mãe: **o ônus da prova é de quem reporta**. "Não consigo provar que é seguro" não transforma suspeita em achado. E o contrário também vale: CVE, score alto ou "outro projeto corrigiu" não provam nada neste código.

## 1. fp-check — Step 0: restate a alegação

Antes de analisar, reescreva o bug em uma frase precisa. Metade dos falsos positivos morre aqui, porque a alegação não fecha quando escrita direito.

Registre:

| Campo | Pergunta |
|---|---|
| Alegação | Qual é a vulnerabilidade exata? (ex.: "IDOR em `GET /api/invoices/:id` permite ler nota de outro tenant") |
| Causa raiz | O que falta ou está errado? (ex.: "`findUnique({id})` sem `tenantId` da sessão") |
| Gatilho | Quem consegue disparar, com qual request/estado? |
| Impacto alegado | O que o atacante lê, altera, apaga ou executa? |
| Threat model | Qual principal, qual privilégio, qual fronteira? |
| Classe | CWE/OWASP provável (crosswalk na Ref. 21) |
| Contexto | Rota, handler, middleware/proxy, guard, RLS, cache, ambiente |
| Histórico | Correção anterior, CVE, incidente, commit que mexeu nisso |

Se não conseguir declarar a alegação com fonte, sink e impacto, não há o que validar: `needs_validation` com a pergunta exata que falta.

## 2. Rota: standard ou deep

**Standard** (checklist linear, sem task tracking) quando:

- alegação específica e bem delimitada;
- um componente só, sem interação entre serviços;
- classe conhecida (XSS, SQLi, IDOR, SSRF, open redirect);
- sem concorrência/TOCTOU no gatilho;
- fluxo source→sink direto.

**Deep** (fases com registro e, se possível, verificador separado) quando:

- alegação ambígua ou com mais de uma interpretação;
- fluxo atravessa 3+ módulos/serviços (ex.: browser → Route Handler → RPC → banco → storage);
- corrida, TOCTOU, webhook concorrente, fila, retry;
- bug de lógica sem spec clara;
- standard foi inconclusivo;
- o achado é CRITICAL/HIGH ou muda decisão de negócio.

**Default:** comece standard; escale se qualquer gatilho de deep aparecer.

## 3. As seis gates (todas precisam passar)

| Gate | Critério | Passa quando | Falha quando |
|---|---|---|---|
| **1. Processo** | Todas as fases foram feitas com evidência documentada | Há evidência para cada fase, com arquivo:linha e comando | Falta fase ou a "evidência" é memória/opinião |
| **2. Alcançabilidade** | O atacante alcança e controla o dado no ponto vulnerável | Caminho real source→sink, com rota/método/auth e entrada controlada | Não demonstra controle ou o caminho não existe em produção |
| **3. Impacto real** | A exploração causa dano de segurança concreto | Leitura/alteração/exclusão de dado, bypass de auth, RCE, SSRF etc. | Só robustez operacional, log feio, code smell |
| **4. Prova** | Há PoC, teste, request ou cenário reproduzível que mostra controle, gatilho e impacto | Evidência executável ou passos determinísticos com resultado observado | "Seria possível se…" sem resultado concreto |
| **5. Restrições** | A análise mostra que validação/limite não impede a condição | O caminho atravessa a validação, ou ela não cobre o caso | Zod/ORM/RLS/allowlist/limite torna a condição impossível |
| **6. Ambiente** | Nenhuma proteção do ambiente elimina a exploração | Produção não tem o controle, ou ele é contornável | CDN/WAF/RLS/feature flag/rede fechada bloqueiam de fato |

**Veredito:**

- **TRUE POSITIVE** — todas as seis passam → na blindagem, vira candidato a `confirmed` (ainda precisa da taxonomia, crosswalk e confiança).
- **FALSE POSITIVE** — qualquer gate falha → `rejected`, com o número da gate e a evidência da refutação.
- **INCONCLUSIVO** — gate não pode ser avaliada por fato externo → `needs_validation`, sem severidade, dizendo o fato exato que falta.

Nunca emita FALSE POSITIVE antes de completar todas as fases: uma falha em uma gate não dispensa verificar se outra alegação sobrevive. E nunca emita TRUE POSITIVE com uma gate "mais ou menos".

## 4. Os 13 padrões de falso positivo (adaptados para web)

Aplique item por item, não em bloco:

1. **Trace a cadeia de validação inteira.** O trecho perigoso pode ter Zod, guard, middleware, RLS ou constraint antes. Vá para trás até a entrada.
2. **Mapeie o fluxo condicional.** A rota só executa se `role=admin`? O branch já garante o limite? A condição pode tornar o ataque impossível.
3. **Diferencie validação de vulnerabilidade.** `if (!isValid(x)) throw` é defesa, não falha.
4. **Confirme o caminho explorável.** Não assuma que `req.body` chega ao sink; siga cada hop, inclusive wrappers e Server Actions.
5. **Entenda a fonte.** `process.env`, constante de build, retorno de API confiável e input de usuário têm trust levels diferentes.
6. **Analise limites e tipos.** `z.coerce.number().int().min(1).max(100)` impede negativo/overflow? O parser normaliza antes?
7. **TOCTOU só com prova de mudança.** Check e use no mesmo request, sem concorrência, não é corrida. Webhook concorrente e upload multipart podem ser.
8. **Entenda o contrato da API.** Prisma parametriza; React escapa; `URL` normaliza; `path.basename` remove traversal; `fetch` com host fixo não é SSRF.
9. **Separe armazenamento interno de input externo.** Valor de config/seed/migração não é controlado pelo atacante.
10. **Não confunda padrão com análise.** `dangerouslySetInnerHTML` com constante não é XSS; `$queryRaw` com tagged template não é SQLi.
11. **Verifique concorrência real.** Transação serializável, lock, idempotência e fila única podem eliminar a corrida.
12. **Separe impacto real de teoria.** Erro de storage de dado não crítico é robustez; vazamento de PII é impacto.
13. **Defense-in-depth não é controle primário.** Se a camada primária (RLS, auth, query parametrizada) impede, a falha da camada secundária é nota de hardening.

**Sinais de que você está produzindo FP:** reportar bug no próprio código de validação; ignorar validação anterior; assumir que a rede alcança o sink; confundir assertiva com falha; analisar snippet sem o sistema; tratar debug/teste como produção; alegar overflow/TOCTOU sem condição matemática ou concorrência; confundir contrato de API com vulnerabilidade.

## 5. Brocards — sete testes antes da PoC

Cada brocard devolve `PASS`, `DISMISS` ou `NEEDS-MORE-INFO`. Por padrão, pare no primeiro `DISMISS` e registre o motivo; se o usuário pedir avaliação completa, rode os sete.

| # | Brocard | Teste rápido | Aplicação web |
|---|---|---|---|
| 1 | **Sem vulnerabilidade sem threat model** | "Atacante com [capacidade] faz [ação] e obtém [impacto]"? | Sem principal, fronteira e dano, é comportamento de código, não vuln |
| 2 | **Sem exploit vindo do céu** | A capacidade exigida já inclui o impacto? | Se precisa de admin para virar admin, não há escalada |
| 3 | **Sem vulnerabilidade fora de uso** | O caminho é exercido por caller real? | Código morto, branch desativado, endpoint não roteado |
| 4 | **Sem vulnerabilidade de comportamento padrão** | A spec exige/permite isso? | Se a implementação é mais estrita que a spec e falha, aí sim |
| 5 | **Sem vulnerabilidade de comportamento documentado** | A doc descreve e avisa? | Uso que viola a doc é bug do downstream, não do componente |
| 6 | **Sem cura pior que a doença** | Corrigir causa mais dano que a falha? | Migração destrutiva, quebra de contrato, perda de dado |
| 7 | **Relatório não é necessário nem suficiente** | Sem CVE/CVSS, a descrição técnica justifica ação? | CVE alto pode não afetar este uso; ausência de CVE não prova segurança |

**Nuances que evitam dismiss errado:**

- "Só em debug" — confirme que debug nunca liga em produção.
- "Precisa de acesso local" — acesso local é threat model real em container/VPS.
- "Ninguém usa essa API" — confirme com rotas, logs, testes e config, não com achismo.
- "A spec permite" — veja se a implementação promete algo mais estrito.
- "É só um padrão perigoso" — sem caminho, é hardening.

## 6. Falsos positivos clássicos da stack desta skill

| Padrão | Por que normalmente NÃO é achado | Quando vira achado |
|---|---|---|
| `dangerouslySetInnerHTML` com constante/tema | Sem input no `__html` | HTML de CMS/usuário sem sanitização |
| `{user.name}` em JSX | React escapa | `href`/`src` com `javascript:`/`data:` não validado |
| Server Action sem `auth()` no arquivo | Pode haver wrapper/layout/guard importado | Mutation sensível sem sessão em nenhum ponto do caminho |
| `middleware.ts` ausente em Next ≥16 | Pode ser `proxy.ts` | Nenhuma borda nem guard em handler/action |
| `next.config` sem CSP/HSTS | Pode estar no CDN; no máximo INFO | Header ausente também na resposta real e risco concreto |
| `$queryRaw` com tagged template | API segura do Prisma | `$queryRawUnsafe`, concatenação, `where` montado |
| `findFirst({ userId: session.user.id })` | BOLA mitigado se o ID vem da sessão | ID vem de param/body e não é comparado |
| CORS `*` em webhook com HMAC | Assinatura é o controle | Sem assinatura, ou segredo no cliente |
| `.env.example` com placeholders | Template, não segredo | `.env` real tracked ou chave live no bundle/histórico |
| Dependência "antiga" sem advisory | INFO no máximo | CVE/GHSA explorável no caminho de runtime |
| `console.log(error)` | LOW, a menos que logue token/sessão/PII | Segredo ou dado pessoal em log/telemetria |
| RLS "desligado" no painel | Pode haver policy por tabela/role | Tabela exposta sem policy e com grant para anon/authenticated |

A Ref. 10 continua sendo o canônico de Next/React; esta tabela é o cruzamento com a Fonte 5. Não duplique regra: se divergir, vale a Ref. 10 no tema dela.

## 7. Viés de LLM e o diabo da guarda

O original é explícito: LLM é enviesado a **ver bug** e a **inflar severidade**. Contramedidas obrigatórias:

- **Diabo da guarda:** escreva o argumento mais forte de que o achado é falso. Se ele vencer, rejeite.
- **Prova antes de adjetivo:** nada de "claramente crítico"; mostre request, resposta, linha e impacto.
- **Severidade rebaixável:** se o dano concreto é menor, a severidade cai, mesmo que o padrão pareça grave.
- **Sem inflação por CVE:** o score do advisory não é o risco local (Ref. 47).
- **Sem "melhor prevenir":** brocard 6 existe para isso.

## 8. Triagem em lote e cadeias de exploit

Para vários candidatos:

1. Rode o Step 0 em todos primeiro; many morrem ao serem reescritos.
2. Roteie cada um (standard/deep) de forma independente.
3. Processe todos os standard antes dos deep.
4. Ao final, procure **cadeias**: achados individualmente rejeitados podem combinar (ex.: open redirect + OAuth callback + ausência de state; SSRF + metadata + credencial; XSS + cookie não HttpOnly).
5. Cadeia só vira achado se cada elo tiver evidência e o impacto combinado for demonstrado.

## 9. Formato de saída da gate

```
FP-CHECK — <ID do candidato>
Alegação: ...
Threat model: atacante com ... alcança ... e obtém ...
Rota: standard | deep
Gate 1 Processo: PASS/FALHA — evidência
Gate 2 Alcançabilidade: PASS/FALHA — evidência
Gate 3 Impacto real: PASS/FALHA — evidência
Gate 4 Prova: PASS/FALHA — evidência
Gate 5 Restrições: PASS/FALHA — evidência
Gate 6 Ambiente: PASS/FALHA — evidência
Brocards: 1 PASS · 2 PASS · ... · 7 PASS
Veredito: TRUE POSITIVE | FALSE POSITIVE | INCONCLUSIVO
Mapeamento blindagem: confirmed | rejected | needs_validation
Fato que falta (se INCONCLUSIVO): ...
Severidade/confiança (só confirmed): ...
```

## 10. Checklist da gate 44

- [ ] Alegação reescrita com fonte, sink, gatilho e impacto
- [ ] Threat model e classe declarados
- [ ] Rota standard/deep escolhida com justificativa
- [ ] As seis gates avaliadas com evidência, não com opinião
- [ ] Os 13 padrões de FP aplicados ao caso
- [ ] Brocards 1–7 avaliados (ou até o primeiro DISMISS, com motivo)
- [ ] `rejected` registra a gate que falhou e a evidência
- [ ] `needs_validation` registra o fato exato que falta, sem severidade
- [ ] `confirmed` passou também pela taxonomia-mestra, crosswalk e confiança
- [ ] Cadeias de exploit consideradas antes de fechar o lote

## 11. Limites

- As gates provam **ausência de evidência de exploração** no que foi examinado; não provam ausência de bug fora do caminho.
- Brocard 6 (custo da cura) é julgamento de negócio, não técnico; registre a decisão de quem aceita o risco.
- FP-check não substitui a caça (não encontra novos bugs) nem a prova de patch (Ref. 50).
- Um `confirmed` continua sendo um retrato do código/config naquele commit; mudança de deploy, policy ou dependência pode reabrir.
