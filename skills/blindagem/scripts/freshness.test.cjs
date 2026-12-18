#!/usr/bin/env node
// freshness.test.cjs — Testes do scripts/freshness.cjs (blindagem, v5.0.0).
// Uso: node scripts/freshness.test.cjs   (ou node --test scripts/freshness.test.cjs)
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "freshness.cjs");
const MATRIZ = path.join(__dirname, "..", "references", "freshness-matrix.json");
const { avaliarMatriz, validarMatriz, carregarMatriz } = require("./freshness.cjs");

function item(over = {}) {
  return {
    id: "x",
    nome: "Âncora X",
    versao: "1.0",
    fonte: "https://exemplo.invalid/x",
    verificado_em: "2026-01-01",
    cadencia_dias: 90,
    ...over,
  };
}
function matriz(items, over = {}) {
  return { schema: "blindagem-freshness-v1", verified_at: "2026-01-01", items, ...over };
}
function rodar(args) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
  return { status: r.status, saida: `${r.stdout || ""}${r.stderr || ""}` };
}
function tmpFile(conteudo) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "blindagem-fresh-"));
  const p = path.join(dir, "matriz.json");
  fs.writeFileSync(p, typeof conteudo === "string" ? conteudo : JSON.stringify(conteudo), "utf8");
  return p;
}

test("matriz real do repo é válida, tem 27 itens e todos atuais em 2026-12-18 (data da verificação)", () => {
  const dados = carregarMatriz(MATRIZ);
  assert.deepEqual(validarMatriz(dados), []);
  const r = avaliarMatriz(dados, "2026-12-18");
  assert.equal(r.ok, true);
  assert.equal(r.resumo.total, 27);
  assert.equal(r.resumo.vencido, 0);
  assert.equal(r.resumo.revisar, 0);
  assert.equal(r.resumo.atual, 27);
});

test("todo id da matriz aparece na Ref. 67", () => {
  const dados = carregarMatriz(MATRIZ);
  const ref = fs.readFileSync(path.join(__dirname, "..", "references", "67-estado-da-arte-2026-e-frescor.md"), "utf8");
  for (const it of dados.items) {
    assert.ok(ref.includes("`" + it.id + "`"), `id ausente na Ref. 67: ${it.id}`);
  }
});

test("transições atual → revisar → vencido respeitam cadência e janela final (20%, 7–30 dias)", () => {
  assert.equal(require("./freshness.cjs").janelaRevisar(30), 7);
  assert.equal(require("./freshness.cjs").janelaRevisar(90), 18);
  assert.equal(require("./freshness.cjs").janelaRevisar(180), 30);
  assert.equal(require("./freshness.cjs").janelaRevisar(365), 30);
  const m = matriz([item({ verificado_em: "2026-01-01", cadencia_dias: 90 })]); // vence 2026-04-01, janela 18 dias
  assert.equal(avaliarMatriz(m, "2026-01-01").itens[0].status, "atual");
  assert.equal(avaliarMatriz(m, "2026-03-13").itens[0].status, "atual"); // 19 dias
  assert.equal(avaliarMatriz(m, "2026-03-14").itens[0].status, "revisar"); // 18 dias
  assert.equal(avaliarMatriz(m, "2026-04-01").itens[0].status, "revisar"); // 0 dias
  const venc = avaliarMatriz(m, "2026-04-02").itens[0];
  assert.equal(venc.status, "vencido");
  assert.equal(venc.dias_restantes, -1);
  assert.equal(venc.vencimento, "2026-04-01");
});

test("validarMatriz reprova schema, data, id duplicado, cadência e fonte inválidos", () => {
  assert.ok(validarMatriz(matriz([item()], { schema: "outro" })).some((e) => e.includes("schema")));
  assert.ok(validarMatriz(matriz([item({ verificado_em: "2026-02-30" })])).some((e) => e.includes("verificado_em")));
  assert.ok(validarMatriz(matriz([item(), item()])).some((e) => e.includes("duplicado")));
  assert.ok(validarMatriz(matriz([item({ cadencia_dias: 0 })])).some((e) => e.includes("cadencia_dias")));
  assert.ok(validarMatriz(matriz([item({ fonte: "ftp://x" })])).some((e) => e.includes("fonte")));
  assert.ok(validarMatriz(matriz([])).some((e) => e.includes("não vazio")));
  assert.ok(validarMatriz(null).length > 0);
});

test("data de referência inválida → ok false com erro", () => {
  const r = avaliarMatriz(matriz([item()]), "18/12/2026");
  assert.equal(r.ok, false);
  assert.match(r.erros[0], /data de referência inválida/);
});

test("CLI --json --date devolve JSON válido e exit 0", () => {
  const r = rodar(["--json", "--date", "2026-12-18"]);
  assert.equal(r.status, 0, r.saida);
  const j = JSON.parse(r.saida);
  assert.equal(j.data_ref, "2026-12-18");
  assert.equal(j.resumo.total, 27);
  assert.equal(j.itens.length, 27);
});

test("CLI com âncora vencida: exit 0 por padrão, exit 1 com --fail-on-vencido", () => {
  const p = tmpFile(matriz([item({ id: "velha", verificado_em: "2025-01-01", cadencia_dias: 30 })]));
  const r1 = rodar(["--matrix", p, "--date", "2026-12-18"]);
  assert.equal(r1.status, 0, r1.saida);
  assert.match(r1.saida, /VENCIDO/);
  const r2 = rodar(["--matrix", p, "--date", "2026-12-18", "--fail-on-vencido"]);
  assert.equal(r2.status, 1, r2.saida);
  assert.match(r2.saida, /FAIL/);
});

test("CLI com matriz inválida → exit 1", () => {
  const p = tmpFile("{ não é json");
  const r = rodar(["--matrix", p]);
  assert.equal(r.status, 1);
  assert.match(r.saida, /FAIL/);
  const p2 = tmpFile(matriz([item({ cadencia_dias: -1 })]));
  const r2 = rodar(["--matrix", p2]);
  assert.equal(r2.status, 1);
  assert.match(r2.saida, /cadencia_dias/);
});
