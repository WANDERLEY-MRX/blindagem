# Referência 68 — Selo, prova executável, ciclo de vida de achados e entregáveis executivos

> **O que esta ref é:** a camada de **prova** da blindagem v5.0.0 — como sair do "relatório que
> parece completo" para um **dossiê verificável**: gate formal aprovado, revisão independente
> registrada, evidências com hash SHA-256, zero `critical`/`high` em aberto e ciclo de vida de
> cada achado rastreável. Também define o **benchmark** da própria skill e os **entregáveis
> executivos** (resumo, plano de correção, autorização de escopo, redação/retenção).
> **O que esta ref NÃO é:** garantia de segurança do projeto. O selo atesta que o **processo e as
> evidências** daquela auditoria cumpriram a barra — não que o sistema é invulnerável, nem que o
> escopo cobre tudo (ver Ref. 22). Selo de auditoria **DIFF** vale só para a mudança; nunca use a
> palavra "selado" para o projeto inteiro a partir de um DIFF (regra de nome do `SKILL.md`).
> **Fonte de dados executável:** `templates/selo.json`, `templates/achados-lifecycle.json`,
> `scripts/validate-seal.cjs`, `scripts/validate-lifecycle.cjs`, `benchmark/run-benchmark.cjs`.
> **Data:** 2026-12-18 (v5.0.0). Estado da arte e prazos: Ref. 67. Sandbox: Ref. 69.

## 1. Gate ≠ Selo (dois níveis, nunca confundir)

| Nível | O que prova | Script | Quando obter |
|---|---|---|---|
| **Gate (completude formal)** | Nenhum checkbox em branco; todo N/A justificado; seções e itens obrigatórios presentes; `findings.json` e `coverage-ledger.json` válidos; `needs_validation` sem severidade | `scripts/validate-gate.cjs` + os 2 validadores Cloudflare | **Toda** auditoria (é o mínimo para entregar) |
| **Selo (barra de prova)** | Gate PASS **+** revisão independente por pessoa/agente diferente de quem auditou **+** evidências nomeadas com SHA-256 conferido **+** zero `critical`/`high` `confirmed` em aberto (ciclo de vida fechado ou risco aceito formalmente) **+** `findings.json` revisado com hash batendo **+** `relatorio.md` presente | `scripts/validate-seal.cjs` (roda o gate e a validação do ciclo de vida) | **Opcional e declarado**: só quando o relatório for usar "selo/selado" |

**Regra dura:** relatório que diz "selo concedido", "auditoria selada" ou equivalente **sem** a
execução de `validate-seal.cjs` com PASS é **falso**. Sem selo, o relatório é apenas uma auditoria
formalmente completa (ou incompleta) — e não pode usar a palavra.

## 2. Ciclo de vida de achados (`achados-lifecycle.json`)

O `findings.json` (schema Cloudflare, `additionalProperties: false`) guarda o **veredito** e os
campos de prova. O ciclo de vida fica em **arquivo separado** — `achados-lifecycle.json`, array
com um registro por `fingerprint` presente em `findings.json`:

```json
{
  "fingerprint": "ex-idor-pedido",
  "estado": "corrigido_validado",
  "historico": [
    { "data": "2026-12-18", "de": "aberto", "para": "em_correcao", "ator": "dev", "nota": "patch autorizado" },
    { "data": "2026-12-19", "de": "em_correcao", "para": "corrigido_validado", "ator": "auditor", "evidencia": "teste A×B + re-scan PASS" }
  ]
}
```

Exemplo mínimo de `aberto` (histórico vazio):

```json
{ "fingerprint": "ex-hsts-borda", "estado": "aberto", "historico": [] }
```

**Estados permitidos e semântica:**

| Estado | Significa | Transições de entrada |
|---|---|---|
| `aberto` | Achado registrado, ainda sem tratamento | Estado inicial |
| `em_correcao` | Correção autorizada e em andamento | de `aberto` |
| `corrigido_nao_validado` | Código mudou; teste/re-scan ainda não executado | de `aberto` ou `em_correcao` |
| `corrigido_validado` | Correção **provada** (teste de regressão/A×B/re-scan registrado) | de `em_correcao` ou `corrigido_nao_validado` |
| `risco_aceito_formal` | Dono aceitou o risco por escrito, com aprovador, justificativa e data de revisão | de `aberto`, `em_correcao` ou `corrigido_nao_validado` |
| `descartado_nao_e_achado` | Não era achado (ex.: `rejected` da triagem) | Estado inicial (ou de `aberto`, se o descarte for registrado depois) |

**Regras que `validate-lifecycle.cjs` reprova:**
- `fingerprint` que não existe em `findings.json`, ou duplicado em `achados-lifecycle.json`
  (ou em `findings.json`).
- Estado fora da lista; `historico` vazio quando o estado não é inicial (`aberto` e
  `descartado_nao_e_achado` aceitam histórico vazio; em `aberto`, histórico não vazio é erro);
  primeiro `de` diferente de `aberto`; `de` do passo seguinte diferente do `para` do anterior;
  transição `de → para` fora das entradas permitidas na tabela; `estado` final diferente do
  último `para`. `data` (YYYY-MM-DD válida) e `ator` (≥ 3 caracteres úteis) são obrigatórios em
  cada passo do histórico.
- `risco_aceito_formal` sem `aprovador`, `justificativa` (mínimo 5 caracteres úteis cada) e
  `data_revisao` válida.
- `corrigido_validado` sem `evidencia` no passo correspondente (texto ou caminho de arquivo de
  evidência; mínimo 5 caracteres úteis).
- Registro `confirmed` com severidade `critical` ou `high` ainda em `aberto`, `em_correcao` ou
  `corrigido_nao_validado` — isso não é erro do validador de ciclo de vida em geral, mas é
  **negação de selo** no `validate-seal.cjs` (o gate formal continua podendo passar).
- Coerência com o veredito: `rejected` só pode ficar em `descartado_nao_e_achado`;
  `needs_validation` só pode ficar em `aberto` ou `descartado_nao_e_achado`; `confirmed` não pode
  ser `descartado_nao_e_achado` (se não é achado, mude o veredito para `rejected`).
  `needs_validation` pode ficar `aberto` (aguardando fato) e não bloqueia selo por si só, desde que
  o relatório nomeie o fato e o plano seguro (regra da Fase 4).

**Uso no relatório:** a seção de achados de cada item traz o estado atual; o JSON é anexado à
pasta da auditoria. "Corrigido" no texto só com estado `corrigido_validado`; "identificado,
aguardando autorização" = `aberto`; "dependente de configuração externa" = `aberto` com fato e
plano.

## 3. Evidência com hash e o `selo.json`

`templates/selo.json` é o manifesto do selo. Campos obrigatórios (validator `validate-seal.cjs`):

```json
{
  "schema": "blindagem-selo-v1",
  "auditoria": {
    "projeto": "nome-do-projeto",
    "commit": "sha ou identificador do snapshot",
    "perfil": "STANDARD",
    "data": "2026-12-18",
    "auditor": "quem auditou"
  },
  "revisao_independente": {
    "revisor": "quem revisou (≠ auditor)",
    "independente": true,
    "data": "2026-12-19",
    "metodo": "releitura adversarial de findings + conferência de hashes",
    "resultado": "aprovado",
    "hash_findings_revisados": "<sha256 de findings.json>"
  },
  "evidencias": [
    { "arquivo": "checklist-uso-total.md", "sha256": "..." },
    { "arquivo": "findings.json", "sha256": "..." },
    { "arquivo": "coverage-ledger.json", "sha256": "..." },
    { "arquivo": "achados-lifecycle.json", "sha256": "..." },
    { "arquivo": "relatorio.md", "sha256": "..." }
  ]
}
```

**O que o validador confere (pasta da auditoria):**
1. `checklist-uso-total.md`, `findings.json`, `coverage-ledger.json`, `achados-lifecycle.json`,
   `relatorio.md` e `selo.json` existem; `relatorio.md` não pode estar vazio.
2. `selo.json` tem schema `blindagem-selo-v1`, metadados completos e perfil em
   `DIFF|STANDARD|DEEP`.
3. `revisao_independente`: revisor preenchido, `independente === true`, revisor **diferente** do
   auditor, data preenchida, `resultado === "aprovado"`, `hash_findings_revisados` **igual** ao
   SHA-256 real de `findings.json`.
4. **Gate formal PASS** (`validarGate` embutido) e **ciclo de vida válido**.
5. `evidencias` é lista não vazia; todo `arquivo` é caminho relativo **dentro da pasta** (sem
   `..`, sem absoluto, sem drive letter), existe e o `sha256` declarado bate com o arquivo real;
   todos os 5 arquivos obrigatórios acima estão listados (e o próprio `selo.json` não precisa
   estar listado). Arquivo extra é permitido.
6. **Zero `critical`/`high` `confirmed` em aberto:** todo `confirmed` com `severity.overall_severity`
   em `critical|high` tem registro em `achados-lifecycle.json` com estado final
   `corrigido_validado` ou `risco_aceito_formal`. Ausência de registro = aberto = selo negado.
7. **Coerência de perfil:** em `DIFF`, o `relatorio.md` precisa conter a frase obrigatória
   `Auditoria de mudança (perfil DIFF) — não é auditoria completa do projeto.`; em qualquer perfil,
   o relatório não pode afirmar "completamente seguro" nem "anti qualquer ataque" (busca textual
   simples, case-insensitive).
8. `selo.json` não pode declarar `hash_findings_revisados` antigo: o hash é a amarração entre a
   revisão independente e os registros finais. Se `findings.json` mudou depois da revisão, **nova
   revisão** e novo hash.

**Saída:** `PASS: selo concedido — ...` (exit 0) ou `FAIL: selo negado — N motivo(s)` (exit 1),
sempre com linha de limite. **O validador lê só os arquivos da pasta indicada**, sem rede, sem
execução de alvo, sem variáveis de ambiente.

**Como obter evidência sem vazar segredo:** capture saídas com redação (segredos sempre mascarados;
não cole token, senha, cookie, chave, dado pessoal real). O hash recai sobre a cópia redigida e o
relatório registra que a redação foi feita. Não existe "hash do arquivo original" no relatório se
o original contém segredo — rotacione/revogue primeiro (regra final do `SKILL.md`).

**Limite do selo (declare no relatório):** o selo prova consistência formal, revisão independente
registrada, integridade das evidências anexadas e ausência de `critical`/`high` confirmado em
aberto **naquele snapshot e escopo**; não prova que a caça foi exaustiva, que o código não mudou
depois do hash, nem que o projeto está seguro. O hash amarra o snapshot; nova mudança = nova
auditoria/selo.

## 4. Benchmark da própria skill (`benchmark/`)

A v5.0.0 traz um benchmark **executável e offline** para medir a qualidade de uma auditoria feita
com a blindagem — sem baixar aplicações vulneráveis, sem executar alvo e sem rede:

- **Alvos sintéticos deliberadamente vulneráveis** em `benchmark/targets/`: `target-01-express-auth`
  (Express/auth/SQLi/IDOR/XSS/eval/segredos), `target-02-fastapi-notes` (FastAPI/SQLi/pickle/SSRF/
  command injection/path traversal/auth header/segredo/traceback) e `target-03-serverless-gha`
  (DOM XSS/postMessage, JWT decode sem verificação, SSRF, path traversal, papel via header, `pull_request_target`
  + permissões amplas + segredo em env + dependência git HTTP), `target-04-autorizacao-heranca`
  (autorização e herança de papel) e `target-05-corrida-limite` (corrida e limite), `target-06-fontes-primarias`
  (fontes primárias e conceitos) e `target-07-logica-depuracao` (lógica em etapas e
  parâmetro de depuração, WH-1.6/WH-9) — 7 alvos desde a v6.8.0. **Não execute nenhum alvo.**
- **Ground truth separado** em `benchmark/ground-truth/target-0N.json`, com `id`, `file`, `line`, `lines`,
  `cwe`, `alt_cwes`, `classe`, `severity`, `title` e `why` de cada item plantado; as armadilhas
  trazem `file`, `line` e `motivo`.
- **Protocolo cego (obrigatório):** quem audita o alvo **não lê** `ground-truth/` antes de
  registrar seus achados em `submissao.json` (schema em `benchmark/README.md`: `verdict`, `title`,
  `file`, `line`, `cwe`, `severity`, `confidence`, `fingerprint`). O mantenedor que escreveu os
  alvos não conta como auditor cego — o benchmark mede auditores/agentes que não viram o ground
  truth.
- **Harness:** `node benchmark/run-benchmark.cjs --target target-01-express-auth --findings <submissao.json> [--json] [--tolerance 3]`.
  Ele **não** executa o alvo nem lê ground truth de outros alvos. Pareia submissão × ground truth
  por arquivo + linha (± tolerância) + CWE/classe compatível; calcula recall, precisão, F1,
  falsos positivos, itens perdidos, acerto de severidade (exato e ±1 nível), contagem de
  `needs_validation`/`rejected`, e recall por classe. `--min-recall`/`--min-precision` opcionais
  transformam o resultado em gate (exit 1 se abaixo).
- **Métrica de verdade:** recall baixo = caça fraca; precisão baixa = falso positivo (mata a
  confiança do relatório); severidade errada = priorização errada. O harness é testado por
  `benchmark/run-benchmark.test.cjs` (auto-teste com dados sintéticos, sem valor de benchmark real).

## 5. Entregáveis executivos (templates)

Além do relatório técnico (Ref. 05/13) e do gate, a auditoria STANDARD/DEEP pode/devem anexar
quando o leitor for decisor (use os templates; campo `<...>` que sobrar é erro):

| Template | Para quem | Conteúdo mínimo |
|---|---|---|
| `templates/resumo-executivo.md` | dono/gestor (1–2 páginas) | veredito do gate, nº de achados por severidade **só `confirmed`**, top riscos em linguagem de negócio, decisão pedida, prazo/risco regulatório (se houver — Ref. 67), limites do escopo, se há selo (e o que ele não cobre) |
| `templates/plano-correcao.md` | dev/gestor | por achado: `fingerprint`, severidade, esforço, prazo sugerido, dono, dependência, teste de prova da correção (A×B/regressão/re-scan), estado do ciclo de vida, risco de não corrigir |
| `templates/autorizacao-escopo.md` | dono do sistema + auditor | alvo, snapshot/commit, escopo incluído/excluído, ambientes permitidos, dados permitidos (fictícios), ações proibidas, janela, contato, assinatura/aceite — **antes** de qualquer pentest/execução (Refs. 34/61/69) |
| `templates/redacao-retencao.md` | DPO/jurídico/segurança | como redigir relatório/evidências (segredos, dado pessoal), prazo de retenção, onde guardar, quem acessa, hash das evidências, obrigação de comunicação (LGPD/ANPD — Ref. 18/67) |

**Regra de acessibilidade e honestidade dos entregáveis:** o resumo executivo não introduz achado,
severidade ou veredito que não exista no relatório técnico/JSONs; o plano de correção não promete
prazo sem dono; a autorização de escopo não substitui a lei nem autoriza terceiro; a redação não
esconde falha — mascara segredo/dado pessoal e diz que mascarou.

## 6. Como registrar no gate (seção 20)

- **Ref. 66:** `APLICADA` com as obras/lentes e a decisão que mudaram; ou `N/A` justificado.
- **Ref. 67:** âncoras usadas + data da verificação + saída resumida de
  `node scripts/freshness.cjs` (nenhuma `vencido` sem releitura registrada).
- **Ref. 68:** evidências nomeadas/hash; `achados-lifecycle.json` válido quando houver
  `confirmed`; se afirmar selo, `node scripts/validate-seal.cjs <pasta-da-auditoria>` PASS e saída
  colada no relatório; sem PASS, retirar a palavra "selo/selado".
- **Ref. 69:** execução do alvo só nas condições da receita; sem execução, marcar `N/A` com o fato.

## 7. Limites honestos

- Nenhum script desta camada prova **qualidade da caça**; ele prova formato, integridade,
  coerência e cumprimento dos critérios declarados. A qualidade da caça é medida (parcialmente)
  pelo benchmark cego — que tem alvos sintéticos pequenos, não é o mundo real.
- Hashes SHA-256 detectam alteração do arquivo depois do selo; não impedem que alguém com acesso
  grave um selo novo com os hashes novos. Controle de acesso à pasta do selo é do dono.
- O benchmark não substitui auditoria real; alvos sintéticos cobrem classes plantadas e
  **falsos positivos plantados** (itens aparentemente suspeitos que são seguros e não pontuam).
- `validate-seal.cjs` é conservador: sem `achados-lifecycle.json` para um `high`/`critical`
  confirmado, nega o selo — mesmo que o relatório diga que corrigiu no texto. Prova tem de estar
  no registro.
