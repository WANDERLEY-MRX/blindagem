#!/usr/bin/env node
// validate-lifecycle.test.cjs — Testes do scripts/validate-lifecycle.cjs (blindagem, v5.0.0).
"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "validate-lifecycle.cjs");
const { validarLifecycle, validarLifecyclePasta } = require("./validate-lifecycle.cjs");

const FINDINGS = [
  { verdict: "confirmed", fingerprint: "fp-sql", severity: { overall_severity: "critical" } },
  { verdict: "confirmed", fingerprint: "fp-idor", severity: { overall_severity: "high" } },
  { verdict: "confirmed", fingerprint: "fp-cors", severity: { overall_severity: "medium" } },
  { verdict: "needs_validation", fingerprint: "fp-hsts" },
  { verdict: "rejected", fingerprint: "fp-xss" },
];

function reg(over = {}) {
  return { fingerprint: "fp-sql", estado: "aberto", historico: [], ...over };
}

const REGISTROS_TODOS = [
  reg(),
  reg({ fingerprint: "fp-idor" }),
  reg({ fingerprint: "fp-cors" }),
  reg({ fingerprint: "fp-hsts" }),
  reg({ fingerprint: "fp-xss", estado: "descartado_nao_e_achado" }),
];
function montarPasta({ findings = FINDINGS, registros = REGISTROS_TODOS } = {}) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "blindagem-life-"));
  if (findings !== null) fs.writeFileSync(path.join(pasta, "findings.json"), typeof findings === "string" ? findings : JSON.stringify(findings), "utf8");
  if (registros !== null) fs.writeFileSync(path.join(pasta, "achados-lifecycle.json"), typeof registros === "string" ? registros : JSON.stringify(registros), "utf8");
  return pasta;
}

function rodar(args) {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8" });
  return { status: r.status, saida: `${r.stdout || ""}${r.stderr || ""}` };
}

test("ciclo de vida válido com todos os estados finais → PASS", () => {
  const registros = [
    reg(),
    reg({
      fingerprint: "fp-idor",
      estado: "corrigido_validado",
      historico: [
        { data: "2026-12-18", de: "aberto", para: "em_correcao", ator: "dev" },
        { data: "2026-12-19", de: "em_correcao", para: "corrigido_nao_validado", ator: "dev" },
        { data: "2026-12-20", de: "corrigido_nao_validado", para: "corrigido_validado", ator: "auditor", evidencia: "teste A×B + re-scan PASS", reteste: "caso IDOR A para B reexecutado: antes 200, depois 403", regressao: "suite completa e rotas irmas retestadas, tudo verde" },
      ],
    }),
    reg({
      fingerprint: "fp-cors",
      estado: "risco_aceito_formal",
      aprovador: "Diretoria de Tecnologia",
      justificativa: "CORS é restringido na borda; fato confirmado com o dono em 2026-12-19.",
      data_revisao: "2027-06-30",
      historico: [{ data: "2026-12-19", de: "aberto", para: "risco_aceito_formal", ator: "dono" }],
    }),
    reg({ fingerprint: "fp-xss", estado: "descartado_nao_e_achado" }),
    reg({ fingerprint: "fp-hsts", estado: "aberto" }),
  ];
  const r = validarLifecycle(FINDINGS, registros);
  assert.equal(r.ok, true, r.erros.join("\n"));
  assert.equal(r.resumo.porEstado.corrigido_validado, 1);
  assert.equal(r.resumo.porEstado.risco_aceito_formal, 1);
  assert.equal(r.resumo.porEstado.descartado_nao_e_achado, 1);
  assert.deepEqual(r.resumo.confirmadosSemRegistro, []);
});

test("CLI válido → PASS exit 0; --json parseável", () => {
  const pasta = montarPasta();
  const r = rodar([pasta]);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /PASS/);
  assert.match(r.saida, /Limite:/);
  const rj = rodar([pasta, "--json"]);
  assert.equal(rj.status, 0, rj.saida);
  const j = JSON.parse(rj.saida);
  assert.equal(j.ok, true);
  assert.equal(j.resumo.totalFindings, 5);
});

test("fingerprint desconhecido e duplicado → FAIL", () => {
  let r = validarLifecycle(FINDINGS, [reg({ fingerprint: "fp-fantasma" })]);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes("não existe em findings.json")));
  r = validarLifecycle(FINDINGS, [reg(), reg()]);
  assert.equal(r.ok, false);
  assert.ok(r.erros.some((e) => e.includes("duplicado")));
});

test("estado inválido, histórico vazio fora de aberto e primeiro passo fora de aberto → FAIL", () => {
  let r = validarLifecycle(FINDINGS, [reg({ estado: "resolvido" })]);
  assert.ok(r.erros.some((e) => e.includes("estado inválido")));
  r = validarLifecycle(FINDINGS, [reg({ estado: "em_correcao", historico: [] })]);
  assert.ok(r.erros.some((e) => e.includes("exige histórico não vazio")));
  r = validarLifecycle(FINDINGS, [
    reg({ estado: "em_correcao", historico: [{ data: "2026-12-18", de: "em_correcao", para: "em_correcao", ator: "dev" }] }),
  ]);
  assert.ok(r.erros.some((e) => e.includes('deve partir de "aberto"')));
});

test("cadeia quebrada, estado final divergente e transição proibida → FAIL", () => {
  let r = validarLifecycle(FINDINGS, [
    reg({
      estado: "corrigido_validado",
      historico: [
        { data: "2026-12-18", de: "aberto", para: "em_correcao", ator: "dev" },
        { data: "2026-12-19", de: "aberto", para: "corrigido_validado", ator: "auditor", evidencia: "teste ok" },
      ],
    }),
  ]);
  const txt = r.erros.join("\n");
  assert.match(txt, /quebra a cadeia/);
  assert.match(txt, /transição não permitida/);
  r = validarLifecycle(FINDINGS, [
    reg({
      fingerprint: "fp-idor",
      estado: "em_correcao",
      historico: [
        { data: "2026-12-18", de: "aberto", para: "em_correcao", ator: "dev" },
        { data: "2026-12-19", de: "em_correcao", para: "corrigido_validado", ator: "auditor", evidencia: "teste ok" },
      ],
    }),
  ]);
  assert.ok(r.erros.some((e) => e.includes("diferente do último passo")));
});

test("datas inválidas, ator ausente e corrigido_validado sem evidência → FAIL", () => {
  const r = validarLifecycle(FINDINGS, [
    reg({
      fingerprint: "fp-idor",
      estado: "corrigido_validado",
      historico: [
        { data: "2026-02-30", de: "aberto", para: "em_correcao", ator: "" },
        { data: "2026-12-19", de: "em_correcao", para: "corrigido_validado", ator: "auditor", evidencia: "<...>" },
      ],
    }),
  ]);
  assert.equal(r.ok, false);
  const txt = r.erros.join("\n");
  assert.match(txt, /data ausente\/inválida/);
  assert.match(txt, /sem ator preenchido/);
  assert.match(txt, /sem "evidencia" preenchida/);
});

test("risco_aceito_formal exige aprovador, justificativa e data_revisao válidos", () => {
  const r = validarLifecycle(FINDINGS, [
    reg({
      fingerprint: "fp-cors",
      estado: "risco_aceito_formal",
      aprovador: "<quem>",
      justificativa: "",
      data_revisao: "31/12/2027",
      historico: [{ data: "2026-12-19", de: "aberto", para: "risco_aceito_formal", ator: "dono" }],
    }),
  ]);
  assert.equal(r.ok, false);
  const txt = r.erros.join("\n");
  assert.match(txt, /sem "aprovador"/);
  assert.match(txt, /sem "justificativa"/);
  assert.match(txt, /"data_revisao" válida/);
});

test("coerência com veredito: rejected só descartado, needs_validation não vira corrigido, confirmed não é descartado", () => {
  let r = validarLifecycle(FINDINGS, [
    reg({ fingerprint: "fp-xss", estado: "em_correcao", historico: [{ data: "2026-12-18", de: "aberto", para: "em_correcao", ator: "dev" }] }),
  ]);
  assert.ok(r.erros.some((e) => e.includes('"rejected"') && e.includes("descartado_nao_e_achado")));
  r = validarLifecycle(FINDINGS, [
    reg({
      fingerprint: "fp-hsts",
      estado: "corrigido_validado",
      historico: [
        { data: "2026-12-18", de: "aberto", para: "em_correcao", ator: "dev" },
        { data: "2026-12-19", de: "em_correcao", para: "corrigido_validado", ator: "auditor", evidencia: "confirmado no dono" },
      ],
    }),
  ]);
  assert.ok(r.erros.some((e) => e.includes('"needs_validation"')));
  r = validarLifecycle(FINDINGS, [reg({ fingerprint: "fp-sql", estado: "descartado_nao_e_achado" })]);
  assert.ok(r.erros.some((e) => e.includes('"confirmed"') && e.includes("descartado_nao_e_achado")));
});

test("confirmed sem registro reprova; arquivos ausentes/JSON inválido → FAIL", () => {
  const r = validarLifecycle(FINDINGS, [reg()]);
  assert.equal(r.ok, false);
  assert.deepEqual(r.resumo.confirmadosSemRegistro, ["fp-idor", "fp-cors"]);
  assert.ok(r.erros.some((e) => e.includes("sem registro de ciclo de vida")));
  const pastaSem = montarPasta({ registros: null });
  const r1 = validarLifecyclePasta(pastaSem);
  assert.equal(r1.ok, false);
  assert.ok(r1.erros.some((e) => e.includes("Arquivo ausente: achados-lifecycle.json")));
  const p2 = montarPasta({ registros: "{ quebrado" });
  const r2 = rodar([p2]);
  assert.equal(r2.status, 1);
  assert.match(r2.saida, /JSON inválido/);
  const r3 = rodar([]);
  assert.equal(r3.status, 1);
  assert.match(r3.saida, /Uso:/);
});
