#!/usr/bin/env node
// check-trigger.cjs - confere se a description do SKILL.md cobre os termos dos
// casos de gatilho em benchmark/trigger-cases.json (blindagem v6.2.0).
// Uso: node scripts/check-trigger.cjs [--json] [--skill <SKILL.md>] [--cases <trigger-cases.json>]
// Limite: isto prova cobertura de termos na description, nao prova que um agente
// real vai acordar a skill. Quem decide o gatilho e o agente que le a description.
"use strict";
const fs = require("fs");
const path = require("path");

const AJUDA = [
  "Uso: node scripts/check-trigger.cjs [--json] [--skill <SKILL.md>] [--cases <trigger-cases.json>]",
  "",
  "Confere, sem rede e sem executar nada do alvo:",
  "  - cada frase de devemAcordar tem todos os termos presentes na description;",
  "  - nenhum termoProibido de naoDevemAcordar aparece na description;",
  "  - a description tem no maximo 1024 caracteres.",
  "",
  "Opcoes:",
  "  --json            saida JSON curta (ok, descriptionChars, falhas)",
  "  --skill <arquivo> SKILL.md a conferir (padrao: ../SKILL.md)",
  "  --cases <arquivo> casos de gatilho (padrao: ../benchmark/trigger-cases.json)",
  "  -h, --help        mostra esta ajuda",
  "",
  "Exit 0: cobertura completa. Exit 1: falha de cobertura ou de uso, com o motivo.",
].join("\n");

function normalizar(texto) {
  return String(texto).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function extrairDescription(skillTexto) {
  const m = skillTexto.match(/^description:\s*"([\s\S]*?)"\s*$/m);
  return m ? m[1] : null;
}

function conferirTrigger(description, casos) {
  const falhas = [];
  if (typeof description !== "string" || description.length === 0) {
    return { ok: false, descriptionChars: 0, falhas: ["description nao encontrada no frontmatter do SKILL.md; confira a linha description: \"...\""] };
  }
  if (description.length > 1024) {
    falhas.push(`description com ${description.length} caracteres, acima do limite de 1024; encurte mantendo as frases de gatilho`);
  }
  const descNorm = normalizar(description);
  const devem = Array.isArray(casos && casos.devemAcordar) ? casos.devemAcordar : [];
  const naoDevem = Array.isArray(casos && casos.naoDevemAcordar) ? casos.naoDevemAcordar : [];
  if (devem.length < 15) falhas.push(`trigger-cases.json: devemAcordar com ${devem.length} casos, minimo 15`);
  if (naoDevem.length < 10) falhas.push(`trigger-cases.json: naoDevemAcordar com ${naoDevem.length} casos, minimo 10`);
  for (const caso of devem) {
    for (const termo of caso.termos || []) {
      if (!descNorm.includes(normalizar(termo))) {
        falhas.push(`termo ausente na description: "${termo}" (frase: "${caso.frase}"); acrescente o termo ou ajuste o caso`);
      }
    }
  }
  for (const caso of naoDevem) {
    for (const termo of caso.termosProibidos || []) {
      if (descNorm.includes(normalizar(termo))) {
        falhas.push(`termo proibido presente na description: "${termo}" (frase fora de escopo: "${caso.frase}"); remova a promessa da description`);
      }
    }
  }
  return { ok: falhas.length === 0, descriptionChars: description.length, devemAcordar: devem.length, naoDevemAcordar: naoDevem.length, falhas };
}

function main(argv) {
  const args = argv.slice(2);
  let json = false;
  let skillPath = path.join(__dirname, "..", "SKILL.md");
  let casesPath = path.join(__dirname, "..", "benchmark", "trigger-cases.json");
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--help" || arg === "-h") { console.log(AJUDA); return 0; }
    else if (arg === "--json") json = true;
    else if (arg === "--skill" && args[i + 1]) skillPath = args[++i];
    else if (arg === "--cases" && args[i + 1]) casesPath = args[++i];
    else {
      console.error(`FAIL: opcao desconhecida ou sem valor: ${arg}`);
      console.error(AJUDA);
      return 1;
    }
  }
  let skillTexto, casos;
  try { skillTexto = fs.readFileSync(skillPath, "utf8"); }
  catch (e) { console.error(`FAIL: nao consegui ler o SKILL.md em ${skillPath} (${e.code || e.message}). Confira o caminho ou passe --skill <arquivo>.`); return 1; }
  try { casos = JSON.parse(fs.readFileSync(casesPath, "utf8")); }
  catch (e) { console.error(`FAIL: nao consegui ler ou interpretar os casos em ${casesPath} (${e.message}). Confira se o arquivo existe e e JSON valido, ou passe --cases <arquivo>.`); return 1; }

  const resultado = conferirTrigger(extrairDescription(skillTexto), casos);
  if (json) {
    console.log(JSON.stringify(resultado));
  } else if (resultado.ok) {
    console.log(`PASS: description com ${resultado.descriptionChars} caracteres cobre ${resultado.devemAcordar} frases que devem acordar e nenhuma promessa fora de escopo (${resultado.naoDevemAcordar} casos).`);
    console.log("Limite: cobertura de termos nao prova que um agente real acorda a skill.");
  } else {
    console.error(`FAIL: cobertura de gatilho incompleta (${resultado.falhas.length} problema(s)):`);
    for (const f of resultado.falhas) console.error(`- ${f}`);
  }
  return resultado.ok ? 0 : 1;
}

if (require.main === module) process.exit(main(process.argv));
module.exports = { conferirTrigger, extrairDescription, normalizar };
