#!/usr/bin/env node
// validate-invariants.test.cjs - Testes do scripts/validate-invariants.cjs (blindagem v6.2.0).
// Rodar com: node scripts/validate-invariants.test.cjs
// Dados fictícios, em memória e em arquivo temporário. Nada do projeto auditado é executado.
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "validate-invariants.cjs");
const TEMPLATE = path.join(__dirname, "..", "templates", "invariantes.json");
const { validarInvariantes } = require("./validate-invariants.cjs");

function baseValida() {
  return {
    schema: "blindagem-invariantes-v1",
    projeto: "fixture-ficticia",
    regras: [{ id: "INV-01", descricao: "Cliente só acessa o próprio pedido." }],
    papeis: [
      { id: "cliente", herdaDe: [] },
      { id: "suporte", herdaDe: ["cliente"] },
      { id: "admin", herdaDe: ["suporte"] },
    ],
    privilegedRoles: ["admin"],
    atores: [
      { id: "cliente-a", papel: "cliente" },
      { id: "administrador", papel: "admin" },
    ],
    objetos: [{ id: "pedido" }],
    acoes: [
      { id: "pedido.ler", objeto: "pedido", papeisPermitidos: ["cliente", "admin"], exigeDono: true },
    ],
    estados: [{ id: "pendente" }, { id: "pago" }, { id: "cancelado" }],
    transicoes: [{ de: "pendente", para: "pago" }],
    transicoesProibidas: [{ de: "pago", para: "pendente" }],
    limites: [{ id: "pagina-max-itens", valor: 100 }],
    entradas: [
      { id: "busca-q", tipo: "string", maxLength: 200 },
      { id: "pedido-itens", tipo: "array", maxItems: 50 },
      { id: "importacao-json", tipo: "objeto", maxDepth: 8, maxLength: 262144 },
      { id: "webhook", tipo: "requisicao", maxLength: 65536, timeoutMs: 5000 },
    ],
  };
}

function rodarCli(conteudo) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "blindagem-invariantes-"));
  const arquivo = path.join(pasta, "invariantes.json");
  fs.writeFileSync(arquivo, typeof conteudo === "string" ? conteudo : JSON.stringify(conteudo));
  const r = spawnSync(process.execPath, [SCRIPT, arquivo], { encoding: "utf8" });
  return { status: r.status, saida: `${r.stdout || ""}${r.stderr || ""}` };
}

test("caso bom: arquivo válido passa na função e no CLI (exit 0, PASS)", () => {
  const dados = baseValida();
  assert.deepEqual(validarInvariantes(dados), { ok: true, erros: [] });
  const r = rodarCli(dados);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /^PASS:/m);
});

test("template templates/invariantes.json passa no validador", () => {
  const r = spawnSync(process.execPath, [SCRIPT, TEMPLATE], { encoding: "utf8" });
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
  assert.match(r.stdout, /^PASS:/m);
});

test("escalada direta: papel comum que herda de admin reprova com o caminho", () => {
  const dados = baseValida();
  dados.papeis.find((p) => p.id === "suporte").herdaDe = ["cliente", "admin"];
  const r = validarInvariantes(dados);
  assert.equal(r.ok, false);
  assert.ok(
    r.erros.some((e) => e.includes("escalada por herança") && e.includes("suporte -> admin")),
    r.erros.join("\n")
  );
});

test("escalada indireta: fecho transitivo detecta suporte -> moderador -> admin", () => {
  const dados = baseValida();
  dados.papeis.push({ id: "moderador", herdaDe: ["admin"] });
  dados.papeis.find((p) => p.id === "suporte").herdaDe = ["moderador"];
  const r = validarInvariantes(dados);
  assert.equal(r.ok, false);
  assert.ok(
    r.erros.some((e) => e.includes("suporte -> moderador -> admin")),
    r.erros.join("\n")
  );
  const cli = rodarCli(dados);
  assert.equal(cli.status, 1, cli.saida);
  assert.match(cli.saida, /FAIL:/);
});

test("papel privilegiado herdando de papel comum não é escalada", () => {
  const dados = baseValida();
  // admin herda de suporte, que herda de cliente: poder alto recebendo poder baixo é o desenho certo.
  assert.equal(validarInvariantes(dados).ok, true);
});

test("transição para estado inexistente reprova (permitida e proibida)", () => {
  const dados = baseValida();
  dados.transicoes.push({ de: "pago", para: "arquivado" });
  dados.transicoesProibidas.push({ de: "fantasma", para: "pago" });
  const r = validarInvariantes(dados);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes('estado inexistente "arquivado"')), r.erros.join("\n"));
  assert.ok(r.erros.some((e) => e.includes('estado inexistente "fantasma"')), r.erros.join("\n"));
});

test("limite ausente em entrada declarada reprova conforme o tipo", () => {
  const dados = baseValida();
  dados.entradas = [
    { id: "busca-q", tipo: "string" },
    { id: "pedido-itens", tipo: "array" },
    { id: "importacao-json", tipo: "objeto", maxLength: 1000 },
    { id: "relatorio", tipo: "operacao" },
    { id: "quantidade", tipo: "numero" },
  ];
  const r = validarInvariantes(dados);
  assert.equal(r.ok, false);
  for (const campo of ["maxLength", "maxItems", "maxDepth", "timeoutMs", "maximo"]) {
    assert.ok(
      r.erros.some((e) => e.includes("sem limite obrigatório") && e.includes(`"${campo}"`)),
      `faltou reprovar ${campo}:\n${r.erros.join("\n")}`
    );
  }
});

test("limite com valor inválido reprova (zero, negativo, texto, não inteiro)", () => {
  const dados = baseValida();
  dados.entradas = [
    { id: "a", tipo: "string", maxLength: 0 },
    { id: "b", tipo: "array", maxItems: -3 },
    { id: "c", tipo: "string", maxLength: "200" },
    { id: "d", tipo: "objeto", maxDepth: 2.5, maxLength: 100 },
  ];
  const r = validarInvariantes(dados);
  assert.equal(r.ok, false);
  assert.equal(r.erros.filter((e) => e.includes("limite")).length, 4, r.erros.join("\n"));
});

test("erro de estrutura: schema errado, seção ausente, topo não objeto e JSON inválido", () => {
  const semSchema = baseValida();
  semSchema.schema = "outro-schema";
  assert.ok(validarInvariantes(semSchema).erros.some((e) => e.includes('"schema"')));

  const semSecao = baseValida();
  delete semSecao.entradas;
  const r2 = validarInvariantes(semSecao);
  assert.equal(r2.ok, false);
  assert.ok(r2.erros.some((e) => e.includes('"entradas"')), r2.erros.join("\n"));

  assert.equal(validarInvariantes([1, 2, 3]).ok, false);
  assert.equal(validarInvariantes(null).ok, false);

  const cli = rodarCli("{ json quebrado");
  assert.equal(cli.status, 1, cli.saida);
  assert.match(cli.saida, /JSON inválido/);
});

test("erro de estrutura: id duplicado, referência inexistente e ciclo de herança", () => {
  const dados = baseValida();
  dados.estados.push({ id: "pago" });
  dados.atores.push({ id: "fantasma", papel: "superusuario" });
  dados.papeis.find((p) => p.id === "cliente").herdaDe = ["suporte"];
  const r = validarInvariantes(dados);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes('id duplicado "pago"')), r.erros.join("\n"));
  assert.ok(r.erros.some((e) => e.includes('papel inexistente "superusuario"')), r.erros.join("\n"));
  assert.ok(r.erros.some((e) => e.includes("ciclo de herança")), r.erros.join("\n"));
});

test("CLI sem argumento e com arquivo inexistente sai com exit 1 e FAIL", () => {
  const semArg = spawnSync(process.execPath, [SCRIPT], { encoding: "utf8" });
  assert.equal(semArg.status, 1);
  assert.match(`${semArg.stdout}${semArg.stderr}`, /FAIL:/);
  const inexistente = spawnSync(process.execPath, [SCRIPT, "/tmp/nao-existe-invariantes.json"], {
    encoding: "utf8",
  });
  assert.equal(inexistente.status, 1);
  assert.match(`${inexistente.stdout}${inexistente.stderr}`, /FAIL:/);
});
