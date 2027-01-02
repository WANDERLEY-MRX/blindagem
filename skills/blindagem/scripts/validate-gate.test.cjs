#!/usr/bin/env node
/**
 * validate-gate.test.cjs — Testes do gate anti-seletivo (blindagem v6.9.0).
 * A fixture completa nasce do template real preenchido (preenche-gate-fixture.cjs);
 * cada teste planta uma omissão e exige FAIL. Nenhum dado real.
 */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { preencherTemplate, preencherMetodologiaWeb } = require("./preenche-gate-fixture.cjs");

const VALIDADOR = path.join(__dirname, "validate-gate.cjs");
const FINDINGS = [
  { verdict: "confirmed", fingerprint: "fixture-confirmado", title: "Exemplo ficticio confirmado com substancia",
    root_cause: "handler sem verificar dono do objeto", severity: { overall_severity: "low" },
    trace: [{ kind: "entrypoint", file: "src/a.ts", line: 1, scope: "POST", description: "entrada" }],
    evidence: [{ file: "src/a.ts", line: 1, description: "sem dono" }] },
  { verdict: "needs_validation", fingerprint: "fixture-a-validar", title: "Exemplo ficticio a validar com substancia",
    blockers: ["fato fora do repo"], validation_plan: { local: "revisar config" } },
];
const LEDGER = [
  { coverage_id: "fixture::u1", surface: "rota fixture", status: "covered", reviewed_paths: ["src/a.ts"], result_fingerprints: ["fixture-confirmado"] },
  { coverage_id: "fixture::u2", surface: "borda fixture", status: "candidate", result_fingerprints: ["fixture-a-validar"] },
];
function estado(perfil) {
  return { perfil, versaoSkill: "6.9.0", fontesPassadas: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16],
    pendencias: [], escopo: { perimetro: "projeto fixture inteiro commit 0000000" } };
}
function montar({ perfil = "STANDARD", checklist, metodologia, findings = FINDINGS, ledger = LEDGER, estadoObj } = {}) {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "blindagem-gate-"));
  fs.writeFileSync(path.join(pasta, "checklist-uso-total.md"), checklist ?? preencherTemplate(perfil), "utf8");
  if (metodologia !== null) fs.writeFileSync(path.join(pasta, "checklist-metodologia-web.md"), metodologia ?? preencherMetodologiaWeb(), "utf8");
  if (findings !== null) fs.writeFileSync(path.join(pasta, "findings.json"), JSON.stringify(findings), "utf8");
  if (ledger !== null) fs.writeFileSync(path.join(pasta, "coverage-ledger.json"), JSON.stringify(ledger), "utf8");
  if (estadoObj !== null) fs.writeFileSync(path.join(pasta, "estado-auditoria.json"), JSON.stringify(estadoObj ?? estado(perfil)), "utf8");
  return pasta;
}
function rodar(pasta) {
  const r = spawnSync(process.execPath, [VALIDADOR, pasta], { encoding: "utf8" });
  return { status: r.status, saida: `${r.stdout || ""}${r.stderr || ""}` };
}
function deveFalhar(opcoes, padrao) {
  const r = rodar(montar(opcoes));
  assert.equal(r.status, 1, `esperava FAIL, saída: ${r.saida.slice(0, 600)}`);
  assert.match(r.saida, padrao);
}

test("template real preenchido passa nos três perfis", () => {
  for (const perfil of ["STANDARD", "DIFF", "DEEP"]) {
    const r = rodar(montar({ perfil }));
    assert.equal(r.status, 0, `${perfil}: ${r.saida.slice(0, 600)}`);
    assert.match(r.saida, /sem omissão silenciosa/);
  }
});
test("apagar Fontes 1–4 reprova", () => {
  const c = preencherTemplate().replace(/## 1\. Fonte 1[\s\S]*?(?=## 6\. Fonte 5)/, "");
  deveFalhar({ checklist: c }, /seção obrigatória ausente — Fonte 1/);
});
test("apagar uma linha do gate reprova pelo piso da seção", () => {
  const c = preencherTemplate().replace(/- \[x\] F15-18[^\n]*\n/, "");
  deveFalhar({ checklist: c }, /seção 16 com \d+ linha.*abaixo do piso/);
});
test("marcador em prosa não conta", () => {
  const c = preencherTemplate().replace(/- \[x\] (F12-26[^\n]*)/, "prosa $1");
  deveFalhar({ checklist: c }, /seção 13 sem o marcador obrigatório — Fonte 12 F12-26/);
});
test("tique sem evidência reprova", () => {
  const c = preencherTemplate().replace(/evidência: src\/fixture-50\.ts:50 conferido nesta fixture/, "evidência: ____");
  deveFalhar({ checklist: c }, /placeholder|sem evidência/);
});
test("evidência copiada em bloco reprova", () => {
  const c = preencherTemplate().replace(/evidência: src\/fixture-\d+\.ts:\d+ conferido nesta fixture/g,
    "evidência: src/mesmo.ts:1 conferido nesta fixture");
  deveFalhar({ checklist: c }, /evidência repetida/);
});
test("veredito não escolhido (APLICADA e N/A) reprova", () => {
  const c = preencherTemplate().replace(/(- \[x\] F11-01[^\n]*?)APLICADA/, "$1APLICADA / N/A: sem Supabase neste projeto fixture");
  deveFalhar({ checklist: c }, /veredito não escolhido/);
});
test("N/A sem justificativa própria reprova", () => {
  const c = preencherTemplate().replace(/(- \[x\] F11-01[^\n]*?)APLICADA/, "$1N/A: nao usa");
  deveFalhar({ checklist: c }, /N\/A sem justificativa própria/);
});
test("perfil não declarado reprova", () => {
  const c = preencherTemplate().replace("**Perfil USO TOTAL declarado: STANDARD**",
    "**Perfil USO TOTAL declarado: DIFF / STANDARD / DEEP** (sem declaração = STANDARD):");
  deveFalhar({ checklist: c }, /perfil não declarado/);
});
test("bloco do outro perfil presente reprova", () => {
  const c = preencherTemplate("STANDARD") + "\n### 19-DIFF (perfil DIFF)\n";
  deveFalhar({ checklist: c }, /bloco DIFF presente/);
});
test("gatilho sem SIM/NÃO escolhido reprova", () => {
  const c = preencherTemplate().replace("Upload de arquivo — NÃO", "Upload de arquivo — SIM / NÃO");
  deveFalhar({ checklist: c }, /gatilho 0\.1 sem SIM ou NÃO/);
});
test("ledger vazio reprova", () => deveFalhar({ ledger: [] }, /ledger vazio/));
test("ledger planned reprova", () => {
  deveFalhar({ ledger: [{ coverage_id: "u", surface: "s", status: "planned", result_fingerprints: [] }] },
    /status planned/);
});
test("confirmed sem unidade no ledger reprova", () => {
  deveFalhar({ ledger: [LEDGER[1]] }, /sem unidade no coverage-ledger/);
});
test("fingerprint fantasma no ledger reprova", () => {
  const ledger = structuredClone(LEDGER);
  ledger[0].result_fingerprints = ["fantasma-1", "fixture-confirmado"];
  deveFalhar({ ledger }, /fingerprint inexistente/);
});
test("verdict fora do enum reprova", () => {
  const findings = structuredClone(FINDINGS);
  findings[0].verdict = "Confirmed";
  deveFalhar({ findings }, /verdict fora do enum/);
});
test("needs_validation com severity reprova", () => {
  const findings = structuredClone(FINDINGS);
  findings[1].severity = { overall_severity: "high" };
  deveFalhar({ findings }, /needs_validation.*severity/);
});
test("estado sem Fonte 14 reprova", () => {
  const e = estado("STANDARD");
  e.fontesPassadas = e.fontesPassadas.filter((f) => f !== 14);
  deveFalhar({ estadoObj: e }, /fontesPassadas sem a Fonte 14/);
});
test("estado ausente reprova", () => deveFalhar({ estadoObj: null }, /Arquivo ausente: estado-auditoria\.json/));
test("referência apagada reprova", () => {
  const c = preencherTemplate().replace(/- \[x\] Ref\. 73[^\n]*\n/, "");
  deveFalhar({ checklist: c }, /Ref\. 73 sem linha cobrada|abaixo do piso/);
});
test("item DP omitido reprova", () => {
  const m = preencherMetodologiaWeb().replace(/- \[x\] DP-3[^\n]*\n/, "");
  deveFalhar({ metodologia: m }, /item DP-3 omitido/);
});
test("item DP sem evidência reprova", () => {
  const m = preencherMetodologiaWeb().replace(/(DP-1[^\n]*evidência: )[^\n]*/, "$1ok");
  deveFalhar({ metodologia: m }, /item DP-1 sem evidência/);
});

test("linha F16 apagada reprova", () => {
  const c = preencherTemplate().replace(/- \[x\] F16-18[^\n]*\n/, "");
  deveFalhar({ checklist: c }, /seção 26 sem o marcador obrigatório — Fonte 16 F16-18|seção 26 com \d+ linha.*abaixo do piso/);
});
test("seção 26 apagada reprova", () => {
  const c = preencherTemplate().replace(/## 26\. Fonte 16[\s\S]*$/, "");
  deveFalhar({ checklist: c }, /seção obrigatória ausente — Fonte 16/);
});
test("estado sem Fonte 16 reprova", () => {
  const e = estado("STANDARD");
  e.fontesPassadas = e.fontesPassadas.filter((f) => f !== 16);
  deveFalhar({ estadoObj: e }, /fontesPassadas sem a Fonte 16/);
});
test("N/A copiado na Fonte 16 reprova", () => {
  const c = preencherTemplate().replace(/(- \[x\] F16-05[^\n]*?)APLICADA/, "$1N/A: nao se aplica");
  deveFalhar({ checklist: c }, /N\/A sem justificativa própria/);
});
test("linha F14-11 (Erickson) apagada reprova", () => {
  const c = preencherTemplate().replace(/- \[x\] F14-11[^\n]*\n/, "");
  deveFalhar({ checklist: c }, /seção 15 sem o marcador obrigatório — Fonte 14 F14-11/);
});
