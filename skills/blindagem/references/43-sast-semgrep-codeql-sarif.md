# Referência 43 — SAST operacional: Semgrep, CodeQL e SARIF (Fonte 5)

> **Gate 43 da Fonte 5 — Trail of Bits.** Síntese de `static-analysis` (skills `semgrep`, `codeql`, `sarif-parsing`) e `semgrep-rule-creator`, commit `149d7b2`, CC-BY-SA-4.0. Originais em `references/trailofbits-originais/plugins/static-analysis/`. Aplica-se às Fases 2 (caça) e 4 (validação). Saída de scanner é **pista**, nunca `confirmed` (Refs. 01/44).

## O que esta gate resolve

A Ref. 19 diz *quais* ferramentas usar; esta ref diz **como rodar SAST sem vazar dados, sem superestimar cobertura e sem transformar alerta em achado**. Ela cobre três camadas:

1. **Semgrep** — padrão e taint intra-arquivo, rápido, bom para regras próprias e para o perímetro de um diff.
2. **CodeQL** — fluxo interprocedural, bom para taint entre arquivos e para caçar variantes de um bug conhecido.
3. **SARIF** — o formato de saída; sem saber lê-lo, o gate de severidade passa verde em repositório cheio de erro.

## Regras que não têm exceção

| Regra | Por quê |
|---|---|
| Todo comando Semgrep leva `--metrics=off` | Sem isso, o Semgrep envia telemetria por padrão; `--config auto` também consulta a rede. Auditoria não liga telemetria. |
| Nada de `--autofix` em modo auditoria | A auditoria é somente leitura; autofix altera o alvo sem autorização. |
| Escopo e regras declarados antes de rodar | "Rodei um scan" sem ruleset, alvo e versão não é evidência. |
| `failed`, `skipped`, `coveredNothing` e arquivos grandes entram no relatório | Scan parcial apresentado como completo é pior do que scan nenhum. |
| Zero achado é investigado, não comemorado | Pode significar extração ruim, regra errada, suite filtrada ou escopo vazio. |
| Achado de ferramenta não vira `confirmed` sozinho | Passa pela Ref. 44 (FP-check/brocards) e pela validação adversarial da Ref. 01. |

## 1. Semgrep

### 1.1 Antes de rodar

```bash
semgrep --version
```

Registre versão, data, alvo absoluto, rulesets e exclusões. Sem versão registrada, o resultado não é reproduzível.

**Escopo mínimo para a stack desta skill (JS/TS/Next/React):**

```
p/security-audit       # classe ampla, cross-language
p/secrets              # segredos (complementa gitleaks/trufflehog)
p/owasp-top-ten        # cobertura OWASP
p/javascript           # padrões JS
p/typescript           # padrões TS
p/react                # React/JSX
p/nextjs               # Next.js, quando existir
```

Rulesets de terceiros (Trail of Bits, 0xdea, Decurity) só entram **clonados e fixados por commit**, com o commit registrado; nunca `--config` apontando para branch móvel. Regras locais da própria blindagem/equipe entram por caminho.

### 1.2 Comando-base (somente leitura, SARIF)

```bash
semgrep scan \
  --metrics=off \
  --config p/security-audit \
  --config p/typescript \
  --config p/react \
  --config p/nextjs \
  --severity WARNING --severity ERROR \
  --sarif --output semgrep.sarif \
  --timeout 300 \
  --max-target-bytes 2000000 \
  --exclude node_modules --exclude .next --exclude dist --exclude build \
  --exclude coverage --exclude '*.min.js' --exclude '*.map' \
  /caminho/absoluto/do/projeto
```

Notas:

- `--config auto` **não** é o padrão desta skill: ele escolhe regras por heurística e consulta a rede. Prefira a lista explícita.
- `--severity WARNING --severity ERROR` é pré-filtro; ele não substitui o pós-filtro por `metadata.category=security` e `confidence∈{MEDIUM,HIGH}`.
- `--max-target-bytes` evita que um bundle gigante consuma a auditoria; registre os arquivos que ficaram de fora.
- Se o projeto já tem Semgrep no CI, use a configuração existente como ponto de partida e **não** imponha ruleset novo sem autorização.

### 1.3 Leitura do resultado

Cada achado traz `check_id`, `path`, `start.line`, `extra.severity`, `extra.metadata` (`category`, `confidence`, `impact`, `cwe`, `owasp`). O que importa:

- `category=security` e `confidence` alta/média: entra na fila de validação.
- `category=best-practice` ou `confidence=LOW`: nota de hardening, no máximo.
- Regra que dispara em teste, mock, storybook, `node_modules` ou código gerado: descartar ou registrar exclusão — não é achado de produção.
- Dois rulesets podem reportar o mesmo ponto com `check_id` diferente: deduplique por `(arquivo normalizado, linha, sink)`, não por ID da regra.

### 1.4 Regra própria (quando vale a pena)

Crie regra Semgrep quando o padrão é **repetível** e o scanner genérico não cobre: sink perigoso da stack, wrapper interno, convenção do projeto. Anatomia mínima:

```yaml
rules:
  - id: blindagem-next-server-action-sem-auth
    languages: [typescript, javascript]
    severity: WARNING
    message: Server Action sensível sem verificação de sessão no caminho
    metadata:
      category: security
      confidence: MEDIUM
      impact: HIGH
      cwe: ["CWE-862"]
    patterns:
      - pattern-inside: |
          "use server";
          ...
      - pattern: |
          export async function $F(...) { ... }
      - pattern-not: |
          export async function $F(...) {
            ...
            await auth();
            ...
          }
```

Regras de qualidade:

1. **Match exato primeiro.** Escreva uma regra que casa só a instância conhecida; se ela não casar, o entendimento do bug está errado.
2. **Generalize um elemento por vez** (nome da função → forma do sink → fonte), rodando e lendo todos os matches a cada passo. Pare quando mais da metade for ruído.
3. **Teste a regra** com `semgrep --test` e fixtures `ok/` e `bad/`; regra sem teste é opinião.
4. **Metadados honestos:** `confidence` e `impact` não são enfeite; eles decidem a fila.
5. **Nada de regra que só casa o exemplo do relatório.** Isso é teatro de cobertura.

## 2. CodeQL

### 2.1 Quando usar

CodeQL brilha em **fluxo entre arquivos** e em **variantes de um bug conhecido**. Para JS/TS/Next, use quando:

- o Semgrep apontou um sink e você precisa saber se a fonte alcança o sink por chamadas indiretas;
- um bug confirmado tem uma "forma" que você quer caçar no resto do repo (Ref. 45);
- a auditoria é DEEP e o projeto tem volume suficiente para justificar o custo.

Para uma correção pontual, Semgrep + leitura costuma bastar. Não rode CodeQL "porque é mais forte" sem escopo.

### 2.2 Pré-requisitos e qualidade do banco

```bash
codeql --version
jq --version
uv --version
```

O original exige os três. Se faltar `jq` ou `uv`, registre a limitação e use o caminho manual equivalente; não simule a saída.

**Qualidade do banco é gate:** banco que "construiu" pode ter extraído nada. Confira contagem de arquivos extraídos contra os fontes esperados (`codeql database analyze` com query de diagnóstico, ou o script de qualidade do original). Banco vazio + zero achados = resultado inválido, não limpo.

Para JS/TS (linguagem interpretada), `--build-mode=none` é aceitável. Para linguagem compilada, é último recurso: extração severamente incompleta.

### 2.3 Criar e analisar

```bash
codeql database create codeql-db \
  --language=javascript-typescript \
  --source-root=/caminho/absoluto/do/projeto \
  --overwrite

codeql database analyze codeql-db \
  codeql/javascript-queries:codeql-suites/javascript-security-extended.qls \
  --format=sarif-latest \
  --output=codeql.sarif \
  --sarif-category=blindagem
```

Regras do original que valem inteiras:

- **Não passe nome de pack direto** para `database analyze`: o `defaultSuiteFile` de cada pack aplica filtros escondidos e pode produzir zero resultado. Gere um `.qls` explícito, verifique que ele resolve para > 0 queries e use esse arquivo.
- **`security-extended` é a base, não o teto.** Para "run all", importe também `security-experimental`; para "important only", use a suite de alta precisão.
- **Data extensions** cobrem wrappers que o CodeQL não modela (Express, Next, ORM interno, cliente HTTP próprio). Sem extensão, o fluxo pode sumir silenciosamente.
- **Packs de terceiros** (Trail of Bits, Community) só com versão/commit fixados e registrados.

### 2.4 Fontes e sinks para web/JS

Ao revisar o SARIF, confirme se o CodeQL modela o que o projeto usa:

| Camada | Fontes típicas | Sinks típicos |
|---|---|---|
| Next Route Handler | `request.json()`, `request.nextUrl.searchParams`, `cookies()`, `headers()` | `fetch` (SSRF), `$queryRawUnsafe`, `exec`, `fs`, `redirect` |
| Server Action | argumentos da action, `FormData`, cookies | query crua, `fetch`, `exec`, `revalidatePath` com input |
| API/Express | `req.body`, `req.query`, `req.params`, headers | SQL cru, shell, template, arquivo, `res.send` |
| Browser | `location`, `postMessage`, `localStorage` | `innerHTML`, `eval`, `document.write`, `new Function` |
| Supabase | `.rpc()`, `.from().select()` com filtro montado | SQL dinâmico, service role no cliente |

Se o SARIF não mostra fluxo em uma rota que você sabe que existe, isso é **lacuna de modelagem**, não ausência de bug. Registre e valide manualmente.

### 2.5 Zero achado

Antes de escrever "nenhum achado":

1. O banco extraiu os arquivos esperados?
2. A suite resolveu para queries (> 0)?
3. Os packs escolhidos cobrem a linguagem e a classe?
4. As extensões de dados foram avaliadas (criadas ou puladas com justificativa)?
5. O escopo incluía as rotas sensíveis?

Falhou um item: o resultado é **inconclusivo**, não limpo.

## 3. SARIF — ler sem se enganar

### 3.1 Estrutura

```
sarifLog
└── runs[]
    ├── tool.driver.{name, version, rules[]}
    └── results[]
        ├── ruleId / ruleIndex
        ├── kind ("fail" | "pass" | "notApplicable")
        ├── level (opcional)
        ├── message.text
        ├── locations[].physicalLocation.{artifactLocation.uri, region.startLine}
        └── fingerprints / partialFingerprints
```

### 3.2 Severidade: o erro que passa batido

`result.level` é **opcional**. O CodeQL grava a severidade na regra (`defaultConfiguration.level`) e **omite** no resultado. Um gate que lê só `result.level` conta zero erro em repo cheio de erro.

Resolução correta, nesta ordem:

1. `kind != "fail"` → `none`;
2. `result.level`, se presente;
3. `rule.defaultConfiguration.level`, casando `ruleIndex` em `tool.driver.rules[]` ou `ruleId` em `rules[].id`;
4. `"warning"` (default do SARIF).

```bash
jq '
  def rule($run):
    . as $r
    | ($run.tool.driver.rules // []) as $rules
    | (if ($r.ruleIndex | type) == "number" and $r.ruleIndex >= 0
       then $rules[$r.ruleIndex] else null end)
      // first($rules[] | select(.id == $r.ruleId))
      // null;
  def level($run):
    . as $r
    | if ($r.kind // "fail") != "fail" then "none"
      else ($r.level // rule($run).defaultConfiguration.level // "warning") end;
  [.runs[] as $run | $run.results[] | select(level($run) == "error")]
  | length
' results.sarif
```

### 3.3 Normalização, dedupe e baseline

- **Normalize o caminho** antes de comparar: remova `file://`, decodifique `%20`, resolva contra a raiz, use `/` e mantenha o diretório. `auth/login.ts` e `admin/login.ts` são arquivos diferentes; chave por basename joga um fora.
- **Fingerprint estável:** `ruleId + caminho normalizado + linha + mensagem` (ou o `fingerprint` que a ferramenta forneceu). O mesmo achado em runs diferentes precisa do mesmo ID.
- **Dedupe entre ferramentas:** Semgrep e CodeQL podem apontar o mesmo sink com regras diferentes. Dedupe por localização + classe, mantendo as duas origens como evidência.
- **Baseline:** para DIFF, compare SARIF da base e do patch; só o que é novo entra como regressão. `sarif diff baseline.sarif current.sarif` faz isso quando `sarif-tools` está disponível.

### 3.4 De alerta para candidato da blindagem

Todo resultado vira uma linha de candidato, nunca um card:

| Campo | Conteúdo |
|---|---|
| `id` | `SAST-<tool>-<n>` |
| `origem` | ferramenta, versão, regra, comando, data |
| `local` | arquivo:linha (normalizado) |
| `classe` | CWE/OWASP provável |
| `evidência` | trecho e caminho source→sink, se conhecido |
| `estado` | `candidate` até a Ref. 44 |
| `veredito` | `confirmed` / `needs_validation` / `rejected` só após validação |

## 4. Falhas de scan que precisam aparecer no relatório

- Ruleset que não clonou, não compilou ou saiu com erro.
- Arquivo maior que `--max-target-bytes` (não foi escaneado).
- Linguagem detectada mas sem ruleset aplicável.
- CodeQL sem `jq`/`uv`/qualidade de banco.
- Consultas experimentais não incluídas.
- `node_modules`, build e gerados excluídos (declarar que foram excluídos).
- Regra local sem teste.

**Cobertura de ferramenta não é ausência de risco.** O relatório diz o que rodou, com que escopo, e o que ficou fora.

## 5. Checklist da gate 43 (levar ao gate USO TOTAL)

- [ ] Versões de Semgrep/CodeQL e data registradas
- [ ] Escopo, rulesets e exclusões declarados antes do scan
- [ ] Todo comando Semgrep com `--metrics=off`; nenhum `--autofix`
- [ ] Saída SARIF preservada; severidade resolvida pela regra quando `level` ausente
- [ ] `failed`/`skipped`/arquivos grandes/zero-query declarados
- [ ] CodeQL: banco com qualidade verificada, suite explícita > 0 queries, data extensions avaliadas
- [ ] Achados deduplicados e registrados como candidatos
- [ ] Todo candidato passou pela Ref. 44 antes de veredito
- [ ] Limitações de modelagem (Next/Server Actions/wrappers) declaradas

## 6. Limites

- Semgrep OSS não faz taint entre arquivos; CodeQL faz, mas depende de modelagem e de build/extração correta.
- Nenhum dos dois entende regra de negócio, autorização por objeto ou intenção do produto.
- Regra própria mal calibrada gera ruído e falsa confiança; o teste com fixture é obrigatório.
- O resultado é um retrato do código naquele commit; código gerado, feature flag e configuração de runtime podem mudar o caminho real.
- Rodar scanner não substitui a caça por cobertura da Fonte 1 nem a validação adversarial da Fase 4.
