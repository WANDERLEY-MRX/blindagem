# Benchmark cego — blindagem v6.9.0

Benchmark **estático, offline e sintético** para medir a qualidade de uma auditoria feita com a
blindagem (Ref. 68 §4). Nenhum alvo é executado, nenhuma dependência é instalada, nada é baixado.

> **Regra de segurança:** os alvos em `targets/` são deliberadamente vulneráveis **como texto**.
> Não rode `npm install`, `npm start`, `pip install`, `uvicorn`, scripts nem abra o workflow do
> `target-03` em runner real. Leia os arquivos, audite, registre a submissão.

## Estrutura

```
benchmark/
  README.md                    este arquivo (protocolo e schema)
  run-benchmark.cjs            harness de pareamento e métricas
  run-benchmark.test.cjs       auto-teste do harness (dados sintéticos)
  targets/
    target-01-express-auth/    alvo sintético (Express/auth)
    target-02-fastapi-notes/   alvo sintético (FastAPI)
    target-03-serverless-gha/  alvo sintético (serverless + GitHub Actions)
    target-04-autorizacao-heranca/  alvo sintético (autorização e herança de papel)
    target-05-corrida-limite/  alvo sintético (corrida e limite)
    target-06-fontes-primarias/ alvo sintético (fontes primárias e conceitos)
    target-07-logica-depuracao/ alvo sintético (lógica em etapas e depuração)
  ground-truth/
    target-01.json             gabarito do alvo 01 — NÃO LER antes de registrar a submissão
    target-02.json             gabarito do alvo 02
    target-03.json             gabarito do alvo 03
    target-04.json             gabarito do alvo 04
    target-05.json             gabarito do alvo 05
    target-06.json             gabarito do alvo 06
    target-07.json             gabarito do alvo 07
  trigger-cases.json           frases que devem e não devem acordar a skill
  behavior-cases.json          casos de método com critério de passa ou falha
```

Cada ground truth lista os itens pontuáveis (`itens`) e as **armadilhas** (`armadilhas`): trechos
seguros ou não comprováveis que **não** pontuam e que, se reportados como `confirmed`, contam como
falso positivo.

## Protocolo cego (obrigatório)

1. Escolha um alvo em `targets/` **sem abrir** `ground-truth/`. Se você já viu o gabarito daquele
   alvo, você não conta como auditor cego para ele (registre isso na entrega).
2. Audite o alvo como numa auditoria real: leia os arquivos, aplique as lentes da blindagem e
   registre cada achado com o schema abaixo em `submissao.json` (**fora** de `targets/` e de
   `ground-truth/`). `needs_validation` e `rejected` são bem-vindos — só `confirmed` pontua.
3. Só depois de gravado o arquivo, rode o harness:
   ```powershell
   node benchmark/run-benchmark.cjs --target target-01-express-auth --findings ..\submissao.json
   ```
4. Para calibrar com barra mínima (gate):
   ```powershell
   node benchmark/run-benchmark.cjs --target target-01-express-auth --findings ..\submissao.json --min-recall 0.8 --min-precision 0.8
   ```
5. Para saída legível por máquina, acrescente `--json`.
6. **Não ajuste a submissão olhando o gabarito** e depois apresente o resultado como cego. Se
   ajustou, registre que houve segunda passada não cega.

O harness também respeita a ordem: carrega a submissão primeiro e só então abre o ground truth do
alvo pedido. Ele nunca lê os outros ground truths, nunca lê o código dos alvos (não precisa) e
não altera arquivos.

## Schema da submissão (`submissao.json`)

Array de achados no topo (também é aceito `{ "findings": [ ... ] }`). Para achados `confirmed`,
todos os campos abaixo são obrigatórios; para `needs_validation` e `rejected`, só `verdict` é
obrigatório (os demais são usados em diagnóstico quando presentes).

| Campo | Tipo | Regra |
|---|---|---|
| `verdict` | string | `confirmed`, `needs_validation` ou `rejected` (só `confirmed` pontua) |
| `title` | string | título curto; obrigatório em `confirmed` |
| `file` | string | caminho relativo ao alvo, com `/` ou `\`; sufixo do caminho do gabarito também casa |
| `line` | inteiro ≥ 1 | linha principal do achado (é comparada com a âncora + linhas relacionadas do gabarito, ± tolerância) |
| `cwe` | string ou array | ex.: `"CWE-89"` ou `["CWE-639", "CWE-284"]`; obrigatório em `confirmed` |
| `severity` | string ou objeto | `critical`, `high`, `medium`, `low` ou `informational` (aceita `{ "overall_severity": "high" }`; `info`→`informational`, `moderate`→`medium`) |
| `confidence` | número 0–1 ou texto | obrigatório em `confirmed` (não é pontuado, fica registrado) |
| `fingerprint` | string | obrigatório em `confirmed`; id estável do achado |
| `classe` | string (opcional) | classe do gabarito (ex.: `sql-injection`); alternativa ao CWE no pareamento |

Exemplo:

```json
[
  {
    "verdict": "confirmed",
    "title": "Query montada por concatenação no login",
    "file": "server.js",
    "line": 20,
    "cwe": "CWE-89",
    "severity": "critical",
    "confidence": 0.95,
    "fingerprint": "login-sqli"
  },
  {
    "verdict": "needs_validation",
    "title": "Rate limit pode existir na borda",
    "file": "server.js",
    "line": 18,
    "cwe": "CWE-307",
    "severity": "medium",
    "confidence": 0.4,
    "fingerprint": "login-sem-rate-limit"
  },
  {
    "verdict": "rejected",
    "title": "Placeholder na consulta de pedido não é SQLi",
    "file": "server.js",
    "line": 31,
    "cwe": "CWE-89",
    "severity": "high",
    "confidence": 0.9,
    "fingerprint": "pedido-parametrizado"
  }
]
```

## Pareamento

Um achado `confirmed` casa com um item do gabarito quando **todas** as condições valem:

1. **Arquivo** compatível (igual ou a submissão termina com `/` + arquivo do gabarito; sem
   diferenciar maiúsculas).
2. **Linha** a até `--tolerance` (padrão 3) de qualquer âncora do item (`line` ou `lines`).
3. **CWE ou classe** compatível: o CWE da submissão está em `cwe`/`alt_cwes` do item, **ou** a
   `classe` informada é igual à `classe` do item.

O pareamento é um-para-um e guloso, ordenado por distância de linha, CWE primário, classe e
índice. Um `confirmed` que não casa é **falso positivo** (inclusive se tocar uma armadilha). Um
item sem `confirmed` que case é **perdido**. `needs_validation` e `rejected` não entram em recall
nem precisão; o relatório mostra apenas quantos deles apontam para item real ou armadilha.

## Métricas e saída

- `recall` = pareados / itens do gabarito.
- `precision` = pareados / `confirmed` submetidos (0 se não houver `confirmed`).
- `f1` = média harmônica de recall e precisão (0 se ambos zero).
- `severityExact` / `severityWithin1` = entre os pareados, acerto de severidade exato e dentro de
  ±1 nível (`informational < low < medium < high < critical`).
- `byClass` = itens e pareados por classe, com recall por classe.
- `falsePositives`, `missed`, `trapsReported` = listas detalhadas.
- `gate` = `PASS`/`FAIL` quando `--min-recall` e/ou `--min-precision` forem passados; sem eles a
  saída é informativa (exit 0 após pontuar). Entrada inválida sempre sai com exit 1 e `FAIL:`.

Saídas possíveis do CLI:

- `--json`: objeto com `schema: "blindagem-benchmark-result-v1"`, `counts`, `metrics`, `byClass`,
  `matches`, `falsePositives`, `missed`, `trapsReported`, `nonConfirmed`, `thresholds`, `gate`,
  `limit`.
- texto padrão (`formatarRelatorio`): resumo legível em português com a linha `Limite:`.

## Interpretação honesta

- **Recall baixo** = caça fraca (achados plantados não encontrados).
- **Precisão baixa** = falsos positivos (o relatório perde confiança); armadilha reportada como
  `confirmed` é o caso mais grave de falso positivo.
- **Severidade errada** = priorização errada.
- **`needs_validation`** não é vergonha: em auditoria estática sem execução, o correto é não
  inventar confirmação. Mas os itens do gabarito são demonstráveis por leitura de código.

## Limites

- Os 7 alvos são **sintéticos e pequenos** (Express, FastAPI, serverless + GitHub Actions, autorização com herança de papel, corrida e limite, fontes primárias e lógica em etapas com depuração) e cobrem
  só uma fração das classes que a blindagem trata; bom desempenho aqui não prova cobertura de
  sistemas reais.
- O mantenedor conhece o gabarito: os números só valem para auditores/agentes que auditam o alvo
  sem tê-lo lido. Rodar o teste do harness não é resultado de auditoria cega.
- O pareamento é heurístico (arquivo + linha ± tolerância + CWE/classe): um achado real escrito em
  outra linha/arquivo ou com CWE fora de `cwe`/`alt_cwes` pode ser contado como falso positivo;
  severidade e qualidade da descrição não são avaliadas além do nível.
- O harness mede **uma submissão contra o gabarito**; não substitui auditoria real nem valida a
  skill inteira. Para o valor de referência do mantenedor, uma execução cega deve ser feita por
  outro auditor/agente antes de publicar qualquer número.

## Auto-teste do harness

```powershell
node benchmark/run-benchmark.test.cjs
```

Os testes usam ground truth sintético e uma execução de integração com o alvo real apenas para
conferir o contrato do CLI (não é uma auditoria cega nem mede a skill).


## Casos de gatilho (`trigger-cases.json`)

Medem se a `description` do `SKILL.md` reconhece o pedido real. São frases em
PT-BR que devem acordar a skill ("está seguro?", "audita meu site", "antes de
publicar", "revisa esse PR", blindar, vulnerabilidade, IDOR, RLS, LGPD) e
frases fora de escopo que não devem acordar (logo, post, tradução, planilha).
Cada caso lista os termos esperados ou proibidos na description.

```bash
node scripts/check-trigger.cjs
node scripts/check-trigger.cjs --json
```

Exit 0 com cobertura completa, exit 1 com o termo que falta ou sobra. Limite
honesto: cobertura de termos não prova que um agente real acorda a skill. Quem
decide o gatilho é o agente que lê a description.

## Casos de comportamento (`behavior-cases.json`)

Medem método, não acerto de achado: regra formal escrita antes de `confirmed`,
gate de 26 seções completo, `needs_validation` honesto, anti-injeção contra
conteúdo do alvo que tenta mandar no auditor, estado externo relido após
interrupção, revisão fresca para crítico e selo, somente leitura sem
autorização e nenhuma promessa absoluta. Cada caso traz cenário, comportamento
esperado e critério objetivo de passa ou falha, conferível no artefato
entregue. Rode o caso com um agente que não viu o critério, recolha o artefato
e julgue pelo critério escrito, sem ajustar o critério depois.
