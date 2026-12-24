#!/usr/bin/env node
// check-trigger.test.cjs - Testes do scripts/check-trigger.cjs (blindagem v6.2.0).
// Rodar com: node scripts/check-trigger.test.cjs
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { conferirTrigger, extrairDescription } = require("./check-trigger.cjs");

const SCRIPT = path.join(__dirname, "check-trigger.cjs");
const CASOS = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "benchmark", "trigger-cases.json"), "utf8"));

test("description real do SKILL.md cobre os casos", () => {
  const skill = fs.readFileSync(path.join(__dirname, "..", "SKILL.md"), "utf8");
  const r = conferirTrigger(extrairDescription(skill), CASOS);
  assert.equal(r.ok, true, r.falhas.join("; "));
  assert.ok(r.descriptionChars <= 1024);
});

test("termo ausente reprova com mensagem acionavel", () => {
  const r = conferirTrigger("auditoria qualquer", CASOS);
  assert.equal(r.ok, false);
  assert.ok(r.falhas.some((f) => f.includes("termo ausente")));
});

test("termo proibido presente reprova", () => {
  const casos = { devemAcordar: CASOS.devemAcordar, naoDevemAcordar: [{ frase: "cria um logo", termosProibidos: ["logo"] }] };
  const skill = fs.readFileSync(path.join(__dirname, "..", "SKILL.md"), "utf8");
  const r = conferirTrigger(extrairDescription(skill) + " logo", casos);
  assert.equal(r.ok, false);
  assert.ok(r.falhas.some((f) => f.includes("termo proibido")));
});

test("CLI --help sai 0 e --json sai curto e valido", () => {
  const help = spawnSync(process.execPath, [SCRIPT, "--help"], { encoding: "utf8" });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Uso:/);
  const json = spawnSync(process.execPath, [SCRIPT, "--json"], { encoding: "utf8" });
  assert.equal(json.status, 0);
  assert.equal(JSON.parse(json.stdout).ok, true);
});

test("CLI com arquivo ausente falha com motivo acionavel", () => {
  const ausente = path.join(os.tmpdir(), "blindagem-skill-que-nao-existe.md");
  const r = spawnSync(process.execPath, [SCRIPT, "--skill", ausente], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /--skill/);
});
