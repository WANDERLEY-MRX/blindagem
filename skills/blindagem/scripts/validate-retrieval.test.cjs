#!/usr/bin/env node
// validate-retrieval.test.cjs — Testes do scripts/validate-retrieval.cjs (blindagem, v5.0.0).
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const RAIZ = path.join(__dirname, "..");
const SCRIPT = path.join(__dirname, "validate-retrieval.cjs");
const { validarRetrieval, carregarManifesto, CORE_SEMPRE } = require("./validate-retrieval.cjs");

function rodar(args) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
  return { status: r.status, saida: `${r.stdout || ""}${r.stderr || ""}` };
}

function raizFalsa(manifesto, refsExtras = ["10-extra.md"]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "blindagem-retrieval-"));
  fs.mkdirSync(path.join(root, "references"));
  for (const rel of CORE_SEMPRE) fs.writeFileSync(path.join(root, rel), "# ref\n", "utf8");
  for (const f of refsExtras) fs.writeFileSync(path.join(root, "references", f), "# ref\n", "utf8");
  fs.writeFileSync(path.join(root, "templates"), "");
  if (manifesto) fs.writeFileSync(path.join(root, "retrieval-manifest.json"), JSON.stringify(manifesto), "utf8");
  return root;
}

function manifestoBase(over = {}) {
  return {
    schema: "blindagem-retrieval-v1",
    version: "5.0.0",
    routes: [
      { id: "sempre", quando: ["toda auditoria"], carregar: [...CORE_SEMPRE] },
      { id: "extra", quando: ["ref extra"], carregar: ["references/10-extra.md"] },
    ],
    ...over,
  };
}

test("manifesto real do repo é válido e cobre todas as refs numeradas", () => {
  const dados = carregarManifesto(RAIZ);
  const r = validarRetrieval(RAIZ, dados);
  assert.equal(r.ok, true, r.erros.join("\n"));
  const refs = fs.readdirSync(path.join(RAIZ, "references")).filter((f) => /^\d+-.*\.md$/.test(f));
  assert.equal(r.resumo.refsCobertas, refs.length);
  assert.ok(r.resumo.rotas >= 10);
});

test("CLI no manifesto real → PASS exit 0 e --json parseável", () => {
  const r = rodar([]);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /PASS/);
  const rj = rodar(["--json"]);
  assert.equal(rj.status, 0, rj.saida);
  const j = JSON.parse(rj.saida);
  assert.equal(j.ok, true);
  assert.ok(j.resumo.refsCobertas >= 69);
});

test("caminho inexistente na rota → FAIL", () => {
  const m = manifestoBase();
  m.routes[1].carregar.push("references/99-nao-existe.md");
  const root = raizFalsa(m);
  const r = validarRetrieval(root, m);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes("não existe")));
});

test("ref numerada do disco fora de todas as rotas → FAIL", () => {
  const root = raizFalsa(manifestoBase(), ["10-extra.md", "11-orfa.md"]);
  const r = validarRetrieval(root, manifestoBase());
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes("11-orfa.md")));
});

test("id duplicado, quando vazio e schema errado → FAIL", () => {
  const m = manifestoBase({ schema: "outro" });
  m.routes.push({ id: "extra", quando: [], carregar: ["references/10-extra.md"] });
  const root = raizFalsa(m);
  const r = validarRetrieval(root, m);
  const txt = r.erros.join("\n");
  assert.match(txt, /schema/);
  assert.match(txt, /duplicado/);
  assert.match(txt, /quando vazio/);
});

test("path traversal e caminho absoluto → FAIL", () => {
  const m = manifestoBase();
  m.routes[1].carregar.push("../fora.md", "/etc/passwd", "C:/Windows/win.ini");
  const root = raizFalsa(m);
  const r = validarRetrieval(root, m);
  assert.equal(r.ok, false);
  assert.ok(r.erros.filter((e) => e.includes("fora da skill") || e.includes("escapa")).length >= 3);
});

test("rota sempre sem núcleo obrigatório ou ausente → FAIL", () => {
  const m = manifestoBase();
  m.routes[0].carregar = m.routes[0].carregar.filter((p) => !p.includes("68-selo"));
  let r = validarRetrieval(raizFalsa(m), m);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes("68-selo")));
  const m2 = manifestoBase();
  m2.routes = m2.routes.filter((x) => x.id !== "sempre");
  r = validarRetrieval(raizFalsa(m2), m2);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes('rota obrigatória "sempre"')));
});

test("CLI com manifesto corrompido → exit 1", () => {
  const root = raizFalsa(null);
  fs.writeFileSync(path.join(root, "retrieval-manifest.json"), "{ quebrado", "utf8");
  const r = rodar(["--root", root]);
  assert.equal(r.status, 1);
  assert.match(r.saida, /FAIL/);
});
