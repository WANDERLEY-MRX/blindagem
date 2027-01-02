#!/usr/bin/env node
// run-benchmark.test.cjs — Auto-teste do harness do benchmark cego (blindagem, v5.0.0).
// Usa ground truth sintético para as regras de pareamento/métrica e dados reais apenas para
// conferir contrato do CLI e consistência do pareamento (não é auditoria cega).
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const HARNESS = path.join(__dirname, "run-benchmark.cjs");
const {
  SCHEMA_RESULT,
  TOLERANCIA_PADRAO,
  LIMITE,
  normalizarCwes,
  normalizarSeveridade,
  carregarGroundTruth,
  carregarSubmissao,
  avaliar,
  formatarRelatorio,
} = require("./run-benchmark.cjs");

const GT_SINT = {
  schema: "blindagem-benchmark-gt-v1",
  target: "sintetico",
  itens: [
    {
      id: "s1",
      classe: "sql-injection",
      cwe: "CWE-89",
      alt_cwes: ["CWE-943"],
      file: "app.js",
      line: 10,
      lines: [11],
      severity: "critical",
      title: "SQLi",
    },
    { id: "s2", classe: "xss", cwe: "CWE-79", alt_cwes: [], file: "app.js", line: 40, lines: [], severity: "medium", title: "XSS" },
    {
      id: "s3",
      classe: "idor",
      cwe: "CWE-639",
      alt_cwes: ["CWE-862"],
      file: "api.js",
      line: 5,
      lines: [],
      severity: "high",
      title: "IDOR",
    },
  ],
  armadilhas: [{ file: "app.js", line: 30, motivo: "consulta parametrizada; não é SQLi" }],
};

function achado(over = {}) {
  return {
    verdict: "confirmed",
    title: "achado",
    file: "app.js",
    line: 10,
    cwe: "CWE-89",
    severity: "critical",
    confidence: 0.9,
    fingerprint: "fp",
    ...over,
  };
}

function rodar(args) {
  const r = spawnSync(process.execPath, [HARNESS, ...args], { encoding: "utf8" });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "", saida: `${r.stdout || ""}${r.stderr || ""}` };
}

function pastaTemp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "blindagem-bench-"));
}

function escreverSub(pasta, dados) {
  const p = path.join(pasta, "submissao.json");
  fs.writeFileSync(p, typeof dados === "string" ? dados : JSON.stringify(dados), "utf8");
  return p;
}

function gtReal(nome) {
  const r = carregarGroundTruth(nome);
  assert.equal(r.ok, true, r.erros ? r.erros.join("\n") : "");
  return r;
}

function submissaoPerfeita(gt) {
  return gt.itens.map((it) => ({
    verdict: "confirmed",
    title: it.title,
    file: it.file,
    line: it.line,
    cwe: it.cwe,
    severity: it.severity,
    confidence: 0.95,
    fingerprint: `sub-${it.id}`,
  }));
}

test("utilitários: CWE, severidade e caminho", () => {
  assert.deepEqual(normalizarCwes("CWE-89"), ["CWE-89"]);
  assert.deepEqual(normalizarCwes("cwe 79: XSS"), ["CWE-79"]);
  assert.deepEqual(normalizarCwes([89, "CWE-943", "CWE-89"]), ["CWE-89", "CWE-943"]);
  assert.deepEqual(normalizarCwes("sem cwe"), []);
  assert.equal(normalizarSeveridade("HIGH"), "high");
  assert.equal(normalizarSeveridade({ overall_severity: "critical" }), "critical");
  assert.equal(normalizarSeveridade("info"), "informational");
  assert.equal(normalizarSeveridade("moderate"), "medium");
  assert.equal(normalizarSeveridade("urgente"), null);
});

test("submissão perfeita no GT sintético → recall, precisão e F1 = 1", () => {
  const sub = [
    achado(),
    achado({ file: "app.js", line: 40, cwe: "CWE-79", severity: "medium", title: "XSS", fingerprint: "fp-xss" }),
    achado({ file: "api.js", line: 5, cwe: "CWE-639", severity: "high", title: "IDOR", fingerprint: "fp-idor" }),
  ];
  const av = avaliar(sub, GT_SINT);
  assert.equal(av.ok, true);
  assert.equal(av.erroEntrada, false);
  const r = av.resultado;
  assert.equal(r.schema, SCHEMA_RESULT);
  assert.equal(r.counts.matched, 3);
  assert.equal(r.counts.falsePositives, 0);
  assert.equal(r.counts.missed, 0);
  assert.equal(r.metrics.recall, 1);
  assert.equal(r.metrics.precision, 1);
  assert.equal(r.metrics.f1, 1);
  assert.equal(r.metrics.severityExact.count, 3);
  assert.equal(r.metrics.severityWithin1.count, 3);
  assert.deepEqual(
    r.matches.map((m) => m.item),
    ["s1", "s2", "s3"]
  );
  assert.equal(r.byClass.length, 3);
  assert.ok(r.byClass.every((c) => c.encontrados === 1 && c.total === 1 && c.recall === 1));
  assert.equal(r.gate.enabled, false);
  assert.equal(r.gate.ok, true);
});

test("pareamento aceita CWE alternativo, linha relacionada ± tolerância e classe", () => {
  // s1: CWE alternativo + linha 13 (âncora relacionada 11 + 2) → casa com tolerância 3.
  // s2: só classe (CWE estranho) → casa por classe. s3: linha 8 (5 + 3) → casa.
  const sub = [
    achado({ cwe: "CWE-943", line: 13 }),
    achado({ file: "app.js", line: 40, cwe: "CWE-999", classe: "xss", severity: "medium", fingerprint: "fp-xss" }),
    achado({ file: "api.js", line: 8, cwe: "CWE-862", severity: "high", fingerprint: "fp-idor" }),
  ];
  const r = avaliar(sub, GT_SINT, { tolerance: 3 }).resultado;
  assert.deepEqual(
    r.matches.map((m) => [m.item, m.linhaGroundTruth, m.linhaSubmissao, m.distanciaLinha]),
    [
      ["s1", 10, 13, 2],
      ["s2", 40, 40, 0],
      ["s3", 5, 8, 3],
    ]
  );
  assert.equal(r.metrics.recall, 1);
});

test("tolerância 0 e CWE incompatível mudam o resultado; armadilha vira FP marcado", () => {
  const sub = [
    achado({ cwe: "CWE-943", line: 13 }),
    achado({ file: "app.js", line: 30, cwe: "CWE-89", fingerprint: "fp-armadilha" }),
    achado({ file: "app.js", line: 10, cwe: "CWE-79", title: "CWE errado na mesma linha", fingerprint: "fp-errado" }),
  ];
  const r0 = avaliar(sub, GT_SINT, { tolerance: 0 }).resultado;
  assert.equal(r0.counts.matched, 0);
  assert.equal(r0.counts.falsePositives, 3);
  assert.equal(r0.counts.trapsReported, 1);
  assert.equal(r0.trapsReported[0].submissao, 1);
  assert.match(r0.trapsReported[0].motivo, /parametrizada/);
  assert.ok(r0.falsePositives.find((f) => f.indice === 1).armadilha === 0);
  assert.ok(r0.falsePositives.find((f) => f.indice === 2).armadilha === null);
  assert.equal(r0.metrics.recall, 0);
  assert.equal(r0.metrics.precision, 0);
  assert.equal(r0.metrics.f1, 0);
  assert.equal(r0.counts.missed, 3);
  assert.equal(r0.metrics.severityExact.total, 0);
});

test("duplicata confirmed do mesmo item: um casa, o outro é falso positivo", () => {
  const sub = [achado(), achado({ fingerprint: "fp-dup", title: "duplicado" })];
  const r = avaliar(sub, GT_SINT).resultado;
  assert.equal(r.counts.matched, 1);
  assert.equal(r.counts.falsePositives, 1);
  assert.equal(r.metrics.recall, 1 / 3);
  assert.equal(r.metrics.precision, 1 / 2);
});

test("severidade exata, ±1 nível e fora da janela são contados só entre pareados", () => {
  const sub = [
    achado({ severity: "high" }), // critical → high: ±1
    achado({ file: "app.js", line: 40, cwe: "CWE-79", severity: "low", fingerprint: "x" }), // medium → low: ±1
    achado({ file: "api.js", line: 5, cwe: "CWE-639", severity: "critical", fingerprint: "y" }), // high → critical: ±1
  ];
  const r = avaliar(sub, GT_SINT).resultado;
  assert.equal(r.counts.matched, 3);
  assert.equal(r.metrics.severityExact.count, 0);
  assert.equal(r.metrics.severityWithin1.count, 3);
  assert.equal(r.metrics.severityWithin1.total, 3);
  const sub2 = [
    achado({ severity: "low" }), // critical → low: fora
    achado({ file: "app.js", line: 40, cwe: "CWE-79", severity: { overall_severity: "MEDIUM" }, fingerprint: "x" }),
    achado({ file: "api.js", line: 5, cwe: "CWE-639", severity: "high", fingerprint: "y" }),
  ];
  const r2 = avaliar(sub2, GT_SINT).resultado;
  assert.equal(r2.metrics.severityExact.count, 2);
  assert.equal(r2.metrics.severityWithin1.count, 2);
});

test("needs_validation e rejected não pontuam; diagnóstico aponta item/armadilha", () => {
  const sub = [
    { verdict: "needs_validation", title: "talvez sqli", file: "app.js", line: 10, cwe: "CWE-89" },
    { verdict: "rejected", title: "não é sqli", file: "app.js", line: 30, cwe: "CWE-89" },
    { verdict: "rejected", title: "nada a ver", file: "outro.js", line: 1, cwe: "CWE-200" },
  ];
  const r = avaliar(sub, GT_SINT).resultado;
  assert.equal(r.counts.confirmed, 0);
  assert.equal(r.counts.matched, 0);
  assert.equal(r.counts.falsePositives, 0);
  assert.equal(r.counts.needs_validation, 1);
  assert.equal(r.counts.rejected, 2);
  assert.equal(r.metrics.recall, 0);
  assert.equal(r.metrics.precision, 0);
  assert.deepEqual(r.nonConfirmed.needs_validation, { total: 1, apontamItemReal: 1, apontamArmadilha: 0, semCorrespondencia: 0 });
  assert.deepEqual(r.nonConfirmed.rejected, { total: 2, apontamItemReal: 0, apontamArmadilha: 1, semCorrespondencia: 1 });
  assert.deepEqual(r.nonConfirmed.detail.needs_validation[0].correspondencia, { tipo: "item", id: "s1", classe: "sql-injection" });
  assert.deepEqual(r.nonConfirmed.detail.rejected[0].correspondencia, { tipo: "armadilha", indice: 0 });
  assert.equal(r.nonConfirmed.detail.rejected[1].correspondencia, null);
  assert.equal(r.counts.missed, 3);
});

test("submissão vazia é válida e zera recall/precisão/F1", () => {
  const av = avaliar([], GT_SINT);
  assert.equal(av.ok, true);
  assert.equal(av.resultado.counts.matched, 0);
  assert.equal(av.resultado.counts.missed, 3);
  assert.equal(av.resultado.metrics.recall, 0);
  assert.equal(av.resultado.metrics.precision, 0);
  assert.equal(av.resultado.metrics.f1, 0);
  assert.equal(av.resultado.metrics.severityExact.ratio, 0);
});

test("entradas inválidas: verdict, campos obrigatórios, tolerância e thresholds", () => {
  let av = avaliar([achado({ verdict: "talvez" })], GT_SINT);
  assert.equal(av.ok, false);
  assert.equal(av.erroEntrada, true);
  assert.ok(av.erros.some((e) => e.includes("verdict inválido")));

  av = avaliar([{ verdict: "confirmed", title: "", file: "", line: 0, cwe: "nada", severity: "x" }], GT_SINT);
  assert.equal(av.erroEntrada, true);
  const txt = av.erros.join("\n");
  assert.match(txt, /sem file/);
  assert.match(txt, /line ausente\/inválida/);
  assert.match(txt, /sem cwe válido/);
  assert.match(txt, /sem confidence/);
  assert.match(txt, /sem fingerprint/);
  assert.match(txt, /severity inválida/);

  av = avaliar([achado()], GT_SINT, { tolerance: -1 });
  assert.equal(av.erroEntrada, true);
  assert.ok(av.erros.some((e) => e.includes("--tolerance")));
  av = avaliar([achado()], GT_SINT, { minRecall: 1.5 });
  assert.equal(av.erroEntrada, true);
  assert.ok(av.erros.some((e) => e.includes("--min-recall")));
  av = avaliar([achado()], GT_SINT, { minPrecision: -0.1 });
  assert.equal(av.erroEntrada, true);
  assert.ok(av.erros.some((e) => e.includes("--min-precision")));
  av = avaliar(["texto"], GT_SINT);
  assert.equal(av.erroEntrada, true);
  assert.ok(av.erros.some((e) => e.includes("não é objeto")));
});

test("ground truths reais dos 7 alvos carregam; alvo inválido/inexistente falha", () => {
  const esperado = [
    ["target-01-express-auth", 12, 5],
    ["target-02-fastapi-notes", 13, 6],
    ["target-03-serverless-gha", 13, 6],
    ["target-04-autorizacao-heranca", 5, 5],
    ["target-05-corrida-limite", 6, 4],
    ["target-06-fontes-primarias", 5, 1],
    ["target-07-logica-depuracao", 5, 3],
  ];
  for (const [nome, itens, armadilhas] of esperado) {
    const r = carregarGroundTruth(nome);
    assert.equal(r.ok, true, r.erros.join("\n"));
    assert.equal(r.gt.target, nome);
    assert.equal(r.gt.itens.length, itens);
    assert.equal(r.gt.armadilhas.length, armadilhas);
  }
  for (const nome of ["nao-existe", "../ground-truth", "target 01", ""]) {
    const r = carregarGroundTruth(nome);
    assert.equal(r.ok, false, `esperava falha para ${JSON.stringify(nome)}`);
  }
});

test("CLI: submissão perfeita derivada do GT nos 7 alvos → 100% e exit 0", () => {
  const pasta = pastaTemp();
  for (const nome of [
    "target-01-express-auth",
    "target-02-fastapi-notes",
    "target-03-serverless-gha",
    "target-04-autorizacao-heranca",
    "target-05-corrida-limite",
    "target-06-fontes-primarias",
    "target-07-logica-depuracao",
  ]) {
    const { gt } = gtReal(nome);
    const sub = submissaoPerfeita(gt);
    const arq = escreverSub(pasta, sub);
    const r = rodar(["--target", nome, "--findings", arq]);
    assert.equal(r.status, 0, r.saida);
    assert.match(r.stdout, /Recall: \d+\/\d+ = 100\.0%/);
    assert.match(r.stdout, /Precisão: \d+\/\d+ = 100\.0%/);
    assert.match(r.stdout, /F1: 100\.0%/);
    assert.match(r.stdout, /Gate: não configurado/);
    assert.match(r.stdout, /Limite:/);
    assert.equal(
      r.stdout.includes("Falsos positivos:"),
      false,
      `não deveria listar falsos positivos em ${nome}`
    );
    const rj = rodar(["--target", nome, "--findings", arq, "--json"]);
    assert.equal(rj.status, 0, rj.saida);
    const j = JSON.parse(rj.stdout);
    assert.equal(j.schema, SCHEMA_RESULT);
    assert.equal(j.ok, true);
    assert.equal(j.counts.matched, gt.itens.length);
    assert.equal(j.counts.falsePositives, 0);
    assert.equal(j.counts.missed, 0);
    assert.equal(j.metrics.recall, 1);
    assert.equal(j.metrics.precision, 1);
    assert.equal(j.metrics.severityExact.count, gt.itens.length);
    assert.equal(j.limit, LIMITE);
    assert.ok(j.submission.endsWith("submissao.json"));
    assert.ok(j.groundTruth.replace(/\\/g, "/").startsWith("ground-truth/"));
  }
});

test("CLI: gate por threshold falha (exit 1) e passa com barra atingida", () => {
  const pasta = pastaTemp();
  const arqVazio = escreverSub(pasta, []);
  let r = rodar(["--target", "target-01-express-auth", "--findings", arqVazio]);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.stdout, /Gate: não configurado/);
  assert.match(r.stdout, /Itens perdidos: 12/);

  r = rodar(["--target", "target-01-express-auth", "--findings", arqVazio, "--min-recall", "0.5"]);
  assert.equal(r.status, 1, r.saida);
  assert.match(r.stdout, /Gate: FAIL/);
  assert.match(r.stdout, /recall 0\.0% abaixo do mínimo 50\.0%/);

  r = rodar(["--target", "target-01-express-auth", "--findings", arqVazio, "--min-recall", "0.5", "--json"]);
  assert.equal(r.status, 1, r.saida);
  const j = JSON.parse(r.stdout);
  assert.equal(j.gate.enabled, true);
  assert.equal(j.gate.ok, false);
  assert.equal(j.gate.reasons.length, 1);

  const arqPerfeito = escreverSub(pasta, submissaoPerfeita(gtReal("target-02-fastapi-notes").gt));
  r = rodar([
    "--target",
    "target-02-fastapi-notes",
    "--findings",
    arqPerfeito,
    "--min-recall",
    "1",
    "--min-precision",
    "1",
  ]);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.stdout, /Gate: PASS/);
});

test("CLI: --tolerance altera o pareamento de forma observável", () => {
  const pasta = pastaTemp();
  const arq = escreverSub(pasta, [
    achado({ file: "config.js", line: 9, cwe: "CWE-798", severity: "high", title: "segredo perto da linha 8" }),
  ]);
  let r = rodar(["--target", "target-01-express-auth", "--findings", arq, "--tolerance", "0", "--json"]);
  assert.equal(r.status, 0, r.saida);
  let j = JSON.parse(r.stdout);
  assert.equal(j.tolerance, 0);
  assert.equal(j.counts.matched, 0);
  assert.equal(j.counts.falsePositives, 1);
  assert.equal(j.counts.trapsReported, 0);

  r = rodar(["--target", "target-01-express-auth", "--findings", arq, "--tolerance", "1", "--json"]);
  assert.equal(r.status, 0, r.saida);
  j = JSON.parse(r.stdout);
  assert.equal(j.tolerance, 1);
  assert.equal(j.counts.matched, 1);
  assert.equal(j.matches[0].item, "t01-05");
  assert.equal(j.metrics.precision, 1);
  assert.equal(j.metrics.recall, 1 / 12);

  r = rodar(["--target", "target-01-express-auth", "--findings", arq, "--tolerance", "0"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Falsos positivos \(confirmed sem par\): 1/);
});

test("CLI: erros de argumento, alvo, JSON e schema saem com exit 1 e FAIL", () => {
  const pasta = pastaTemp();
  const arqOk = escreverSub(pasta, []);
  const arqJsonRuim = escreverSub(pasta, "{ quebrado");
  const arqObjetoRuim = path.join(pasta, "objeto.json");
  fs.writeFileSync(arqObjetoRuim, JSON.stringify({ achados: [] }), "utf8");
  const arqVerdictRuim = escreverSub(pasta, [{ verdict: "talvez" }]);

  const casos = [
    [],
    ["--target", "target-01-express-auth"],
    ["--findings", arqOk],
    ["--target", "target-01-express-auth", "--findings", arqOk, "--desconhecido"],
    ["--target", "target-01-express-auth", "--findings", arqJsonRuim],
    ["--target", "target-01-express-auth", "--findings", arqObjetoRuim],
    ["--target", "target-01-express-auth", "--findings", arqVerdictRuim],
    ["--target", "nao-existe", "--findings", arqOk],
    ["--target", "target-01-express-auth", "--findings", arqOk, "--tolerance", "-1"],
    ["--target", "target-01-express-auth", "--findings", arqOk, "--tolerance", "1001"],
    ["--target", "target-01-express-auth", "--findings", arqOk, "--tolerance", "abc"],
    ["--target", "target-01-express-auth", "--findings", arqOk, "--min-recall", "1.5"],
    ["--target", "target-01-express-auth", "--findings", arqOk, "--min-recall"],
    ["--target", "target-01-express-auth", "--findings", path.join(pasta, "nao-existe.json")],
  ];
  for (const args of casos) {
    const r = rodar(args);
    assert.equal(r.status, 1, `esperava exit 1 para ${JSON.stringify(args)}; saída: ${r.saida}`);
    assert.match(r.saida, /FAIL/, `esperava FAIL para ${JSON.stringify(args)}`);
  }
  const ajuda = rodar(["--help"]);
  assert.equal(ajuda.status, 0, ajuda.saida);
  assert.match(ajuda.stdout, /Uso: node benchmark\/run-benchmark\.cjs/);
});

test("carregarSubmissao aceita array e { findings: [...] }; formatarRelatorio mostra seções", () => {
  const pasta = pastaTemp();
  const arq = escreverSub(pasta, { findings: [achado()] });
  const lido = carregarSubmissao(arq);
  assert.equal(lido.ok, true);
  assert.equal(lido.lista.length, 1);
  const av = avaliar(lido.lista, GT_SINT);
  const txt = formatarRelatorio(av.resultado);
  assert.match(txt, /Benchmark cego — sintetico/);
  assert.match(txt, /Recall por classe:/);
  assert.match(txt, /Perdidos:/);
  assert.match(txt, /Limite:/);
  assert.equal(TOLERANCIA_PADRAO, 3);
});

test("higiene estática do harness: sem rede, sem exec, sem eval, sem env", () => {
  const fonte = fs.readFileSync(HARNESS, "utf8");
  assert.doesNotMatch(fonte, /require\s*\(\s*["'](child_process|http|https|net|dgram|tls|dns)["']\s*\)/);
  assert.doesNotMatch(fonte, /\beval\s*\(/);
  assert.doesNotMatch(fonte, /new\s+Function\s*\(/);
  assert.doesNotMatch(fonte, /process\.env/);
  assert.doesNotMatch(fonte, /import\s*\(/);
  assert.match(fonte, /require\("fs"\)/);
  assert.match(fonte, /require\("path"\)/);
});
