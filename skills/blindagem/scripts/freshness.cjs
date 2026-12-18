#!/usr/bin/env node
// freshness.cjs — frescor das âncoras da blindagem (v5.0.0).
// Uso: node scripts/freshness.cjs [--json] [--date YYYY-MM-DD] [--fail-on-vencido] [--matrix <arquivo>]
// Lê references/freshness-matrix.json (ou --matrix) e calcula, para cada âncora:
//   atual   = ainda fora da janela de revisão
//   revisar = está na janela final: 20% da cadência, limitada entre 7 e 30 dias antes do vencimento
//   vencido = passou da data de vencimento (verificado_em + cadencia_dias)
// Segurança do próprio script: somente fs/path, sem rede, sem execução de alvo, sem env.
// Limite: prova frescor DATADO da matriz; não prova que a versão é a mais nova se a data
// de verificação estiver errada nem que a fonte citada foi lida corretamente.
"use strict";

const fs = require("fs");
const path = require("path");

const MATRIZ_PADRAO = path.join(__dirname, "..", "references", "freshness-matrix.json");
const JANELA_REVISAR_MIN = 7;
const JANELA_REVISAR_MAX = 30;
const SCHEMA = "blindagem-freshness-v1";
const DIA_MS = 24 * 60 * 60 * 1000;

function lerDataUtc(texto) {
  if (typeof texto !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return null;
  const [a, m, d] = texto.split("-").map(Number);
  const ms = Date.UTC(a, m - 1, d);
  const dt = new Date(ms);
  if (dt.getUTCFullYear() !== a || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return ms;
}

function formatarData(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function janelaRevisar(cadenciaDias) {
  return Math.max(JANELA_REVISAR_MIN, Math.min(JANELA_REVISAR_MAX, Math.floor(cadenciaDias / 5)));
}

function preenchido(valor) {
  return typeof valor === "string" && valor.trim().length > 0;
}

function validarMatriz(dados) {
  const erros = [];
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    return ["matriz: o topo deve ser um objeto JSON"];
  }
  if (dados.schema !== SCHEMA) erros.push(`matriz: schema deve ser "${SCHEMA}" (recebido: ${JSON.stringify(dados.schema)})`);
  if (lerDataUtc(dados.verified_at) === null) erros.push("matriz: verified_at ausente ou inválido (YYYY-MM-DD)");
  if (!Array.isArray(dados.items) || dados.items.length === 0) {
    erros.push("matriz: items deve ser um array não vazio");
    return erros;
  }
  const vistos = new Set();
  dados.items.forEach((item, i) => {
    const rotulo = item && item.id ? item.id : `índice ${i}`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      erros.push(`matriz: item ${rotulo} não é objeto`);
      return;
    }
    if (!preenchido(item.id)) erros.push(`matriz: item ${rotulo} sem id válido`);
    else if (vistos.has(item.id)) erros.push(`matriz: id duplicado "${item.id}"`);
    else vistos.add(item.id);
    if (!preenchido(item.nome)) erros.push(`matriz: item ${rotulo} sem nome`);
    if (!preenchido(item.versao)) erros.push(`matriz: item ${rotulo} sem versao`);
    if (typeof item.fonte !== "string" || !/^https?:\/\//.test(item.fonte)) erros.push(`matriz: item ${rotulo} sem fonte http(s)`);
    if (lerDataUtc(item.verificado_em) === null) erros.push(`matriz: item ${rotulo} com verificado_em inválido (YYYY-MM-DD)`);
    if (!Number.isInteger(item.cadencia_dias) || item.cadencia_dias <= 0) erros.push(`matriz: item ${rotulo} com cadencia_dias inválida (inteiro > 0)`);
    if (item.nota !== undefined && typeof item.nota !== "string") erros.push(`matriz: item ${rotulo} com nota não textual`);
  });
  return erros;
}

function statusItem(item, dataRefMs) {
  const verificacaoMs = lerDataUtc(item.verificado_em);
  if (verificacaoMs === null) throw new Error(`verificado_em inválido em ${item.id}`);
  const vencimentoMs = verificacaoMs + item.cadencia_dias * DIA_MS;
  const diasRestantes = Math.round((vencimentoMs - dataRefMs) / DIA_MS);
  const janela = janelaRevisar(item.cadencia_dias);
  let status;
  if (diasRestantes < 0) status = "vencido";
  else if (diasRestantes <= janela) status = "revisar";
  else status = "atual";
  return {
    id: item.id,
    nome: item.nome,
    versao: item.versao,
    fonte: item.fonte,
    verificado_em: item.verificado_em,
    cadencia_dias: item.cadencia_dias,
    vencimento: formatarData(vencimentoMs),
    janela_revisar_dias: janela,
    dias_restantes: diasRestantes,
    status,
  };
}

function avaliarMatriz(dados, dataRefTexto) {
  const erros = validarMatriz(dados);
  if (erros.length) return { ok: false, erros, data_ref: dataRefTexto || null, resumo: null, itens: [] };
  const dataRefMs = dataRefTexto ? lerDataUtc(dataRefTexto) : lerDataUtc(formatarData(Date.now()));
  if (dataRefMs === null) {
    return { ok: false, erros: [`data de referência inválida: ${dataRefTexto} (use YYYY-MM-DD)`], data_ref: dataRefTexto || null, resumo: null, itens: [] };
  }
  const itens = dados.items.map((item) => statusItem(item, dataRefMs));
  const resumo = { total: itens.length, atual: 0, revisar: 0, vencido: 0 };
  for (const item of itens) resumo[item.status] += 1;
  return { ok: true, erros: [], data_ref: formatarData(dataRefMs), resumo, itens };
}

function carregarMatriz(caminho) {
  const alvo = caminho || MATRIZ_PADRAO;
  const texto = fs.readFileSync(alvo, "utf8");
  return JSON.parse(texto);
}

function parseArgs(argv) {
  const opcoes = { json: false, failOnVencido: false, date: null, matrix: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") opcoes.json = true;
    else if (arg === "--fail-on-vencido") opcoes.failOnVencido = true;
    else if (arg === "--date") { opcoes.date = argv[++i] || ""; }
    else if (arg === "--matrix") { opcoes.matrix = argv[++i] || ""; }
    else if (arg === "--help" || arg === "-h") opcoes.help = true;
    else return { erro: `argumento desconhecido: ${arg}` };
  }
  return opcoes;
}

const AJUDA = [
  "Uso: node scripts/freshness.cjs [--json] [--date YYYY-MM-DD] [--fail-on-vencido] [--matrix <arquivo>]",
  "Sem --date, usa a data UTC atual. Sem --matrix, usa references/freshness-matrix.json.",
  "Status: atual (fora da janela) | revisar (janela final: 20% da cadência, entre 7 e 30 dias antes de vencer) | vencido (passou do vencimento).",
  "Exit 0 se a matriz é válida (e, com --fail-on-vencido, nenhum item vencido); exit 1 caso contrário.",
  "Limite: prova frescor datado da matriz; não prova que a fonte foi lida corretamente.",
].join("\n");

function main() {
  const opcoes = parseArgs(process.argv.slice(2));
  if (opcoes.help) { console.log(AJUDA); process.exit(0); }
  if (opcoes.erro) { console.error(`FAIL: ${opcoes.erro}\n${AJUDA}`); process.exit(1); }
  let dados;
  try {
    dados = carregarMatriz(opcoes.matrix);
  } catch (e) {
    console.error(`FAIL: não foi possível ler a matriz: ${e.message}`);
    process.exit(1);
  }
  const resultado = avaliarMatriz(dados, opcoes.date);
  if (!resultado.ok) {
    console.error(`FAIL: matriz de frescor inválida — ${resultado.erros.length} problema(s):`);
    for (const erro of resultado.erros) console.error(`- ${erro}`);
    process.exit(1);
  }
  const vencidos = resultado.itens.filter((i) => i.status === "vencido");
  const codigo = opcoes.failOnVencido && vencidos.length > 0 ? 1 : 0;
  if (opcoes.json) {
    console.log(JSON.stringify(resultado, null, 2));
    process.exit(codigo);
  }
  const { resumo } = resultado;
  console.log(`Frescor das âncoras — data de referência ${resultado.data_ref} — total ${resumo.total}: atual ${resumo.atual}, revisar ${resumo.revisar}, vencido ${resumo.vencido}`);
  for (const item of resultado.itens) {
    const rotulo = item.status === "vencido" ? "VENCIDO" : item.status === "revisar" ? "REVISAR" : "ATUAL  ";
    console.log(`[${rotulo}] ${item.id} — ${item.versao} — vence ${item.vencimento} (${item.dias_restantes} dia(s)) — ${item.fonte}`);
  }
  console.log("Limite: prova frescor datado da matriz; não prova que a fonte foi lida corretamente. Vencido = releia a fonte primária antes de publicar.");
  if (opcoes.failOnVencido && vencidos.length > 0) {
    console.error(`FAIL: ${vencidos.length} âncora(s) vencida(s) com --fail-on-vencido.`);
  }
  process.exit(codigo);
}

if (require.main === module) main();

module.exports = { MATRIZ_PADRAO, JANELA_REVISAR_MIN, JANELA_REVISAR_MAX, SCHEMA, lerDataUtc, formatarData, janelaRevisar, validarMatriz, statusItem, avaliarMatriz, carregarMatriz };
