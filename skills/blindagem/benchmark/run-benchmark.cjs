#!/usr/bin/env node
// run-benchmark.cjs — harness estático do benchmark cego da blindagem v5.0.0 (Ref. 68 §4).
//
// Uso:
//   node benchmark/run-benchmark.cjs --target <nome-do-alvo> --findings <submissao.json>
//        [--json] [--tolerance 3] [--min-recall N] [--min-precision N]
//
// O que faz: carrega a submissão cega (achados registrados pelo auditor), carrega o ground truth
// do alvo indicado e pareia submissão confirmed × item plantado por arquivo + linha (± tolerância)
// + CWE/alt_cwes/classe compatível. Calcula recall, precisão, F1, falsos positivos, perdidos,
// acerto de severidade (exato e ±1 nível), recall por classe e contagem de needs_validation e
// rejected.
//
// O que NÃO faz: não executa nada do alvo, não baixa nada, não usa rede, não lê ground truth de
// outros alvos e não altera arquivos. Segurança: somente fs/path; sem exec, eval, env ou timers.
// Protocolo cego: o AUDITOR não lê benchmark/ground-truth/ antes de registrar a submissão; o
// harness lê a submissão primeiro e só depois abre o ground truth do alvo pedido.
"use strict";

const fs = require("fs");
const path = require("path");

const SCHEMA_GT = "blindagem-benchmark-gt-v1";
const SCHEMA_RESULT = "blindagem-benchmark-result-v1";
const VERDITOS = ["confirmed", "needs_validation", "rejected"];
const NIVEIS_SEVERIDADE = { informational: 0, low: 1, medium: 2, high: 3, critical: 4 };
const TOLERANCIA_PADRAO = 3;
const TOLERANCIA_MAX = 1000;
const BENCH_DIR = __dirname;

const LIMITE =
  "Limite: mede pareamento estático contra o ground truth sintético deste alvo (arquivo + linha ± tolerância + " +
  "CWE/classe); não prova qualidade de auditoria no mundo real, não executa o alvo e não transforma a skill em " +
  "garantia de segurança.";

function normalizarCaminho(valor) {
  if (typeof valor !== "string") return "";
  let n = valor.trim().replace(/\\/g, "/");
  while (n.startsWith("./")) n = n.slice(2);
  n = n.replace(/\/{2,}/g, "/");
  return n;
}

function caminhoCompativel(sub, gt) {
  const a = normalizarCaminho(sub).toLowerCase();
  const b = normalizarCaminho(gt).toLowerCase();
  if (!a || !b) return false;
  return a === b || a.endsWith("/" + b);
}

function normalizarCwes(valor) {
  const partes = Array.isArray(valor) ? valor : valor == null ? [] : [valor];
  const vistos = new Set();
  for (const parte of partes) {
    if (typeof parte === "number" && Number.isInteger(parte) && parte > 0) {
      vistos.add(`CWE-${parte}`);
      continue;
    }
    if (typeof parte !== "string") continue;
    const diretos = parte.match(/CWE[-\s]?(\d+)/gi);
    if (diretos) {
      for (const d of diretos) {
        const m = d.match(/(\d+)/);
        if (m) vistos.add(`CWE-${Number(m[1])}`);
      }
    } else if (/^\d+$/.test(parte.trim())) {
      vistos.add(`CWE-${Number(parte.trim())}`);
    }
  }
  return [...vistos];
}

function normalizarSeveridade(valor) {
  let cru = valor;
  if (valor && typeof valor === "object" && !Array.isArray(valor)) cru = valor.overall_severity;
  if (typeof cru !== "string") return null;
  let s = cru.trim().toLowerCase();
  if (s === "info") s = "informational";
  if (s === "moderate") s = "medium";
  return Object.prototype.hasOwnProperty.call(NIVEIS_SEVERIDADE, s) ? s : null;
}

function normalizarClasse(valor) {
  if (typeof valor !== "string") return "";
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function lerLinha(valor) {
  if (typeof valor === "number" && Number.isInteger(valor) && valor >= 1) return valor;
  if (typeof valor === "string" && /^\d+$/.test(valor.trim())) {
    const n = Number(valor.trim());
    if (Number.isInteger(n) && n >= 1) return n;
  }
  return null;
}

function carregarGroundTruth(nomeAlvo, benchDir = BENCH_DIR) {
  const erros = [];
  if (typeof nomeAlvo !== "string" || !/^[a-z0-9][a-z0-9-]*$/i.test(nomeAlvo)) {
    return { ok: false, erros: [`nome de alvo inválido: ${JSON.stringify(nomeAlvo)} (use apenas letras, números e hífen)`] };
  }
  const dirAlvo = path.join(benchDir, "targets", nomeAlvo);
  if (!fs.existsSync(dirAlvo) || !fs.statSync(dirAlvo).isDirectory()) {
    return { ok: false, erros: [`alvo não existe em benchmark/targets/: ${nomeAlvo}`] };
  }
  const dirGt = path.join(benchDir, "ground-truth");
  if (!fs.existsSync(dirGt) || !fs.statSync(dirGt).isDirectory()) {
    return { ok: false, erros: [`pasta ground-truth/ ausente em ${dirGt}`] };
  }
  const arquivos = fs
    .readdirSync(dirGt)
    .filter((f) => f.toLowerCase().endsWith(".json"))
    .sort();
  let encontrado = null;
  for (const arquivo of arquivos) {
    let dados;
    try {
      dados = JSON.parse(fs.readFileSync(path.join(dirGt, arquivo), "utf8"));
    } catch (e) {
      erros.push(`ground-truth/${arquivo}: JSON inválido — ${e.message}`);
      continue;
    }
    if (dados && dados.target === nomeAlvo) {
      encontrado = { arquivo, dados };
      break;
    }
  }
  if (!encontrado) {
    erros.push(`ground truth do alvo "${nomeAlvo}" não encontrado em benchmark/ground-truth/`);
    return { ok: false, erros };
  }
  const gt = encontrado.dados;
  if (gt.schema !== SCHEMA_GT) {
    erros.push(`ground-truth/${encontrado.arquivo}: schema deve ser "${SCHEMA_GT}" (recebido: ${JSON.stringify(gt.schema)})`);
  }
  if (!Array.isArray(gt.itens) || gt.itens.length === 0) {
    erros.push(`ground-truth/${encontrado.arquivo}: "itens" deve ser array não vazio`);
    return { ok: false, erros };
  }
  if (gt.armadilhas !== undefined && !Array.isArray(gt.armadilhas)) {
    erros.push(`ground-truth/${encontrado.arquivo}: "armadilhas" deve ser array quando presente`);
  }
  const ids = new Set();
  gt.itens.forEach((item, i) => {
    const rotulo = item && item.id ? `item ${item.id}` : `item[${i}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      erros.push(`ground-truth/${encontrado.arquivo}: ${rotulo} não é objeto`);
      return;
    }
    if (typeof item.id !== "string" || !item.id.trim()) erros.push(`ground-truth/${encontrado.arquivo}: ${rotulo} sem id`);
    else if (ids.has(item.id)) erros.push(`ground-truth/${encontrado.arquivo}: id duplicado "${item.id}"`);
    else ids.add(item.id);
    if (typeof item.file !== "string" || !normalizarCaminho(item.file)) {
      erros.push(`ground-truth/${encontrado.arquivo}: ${rotulo} sem file`);
    }
    if (lerLinha(item.line) === null) erros.push(`ground-truth/${encontrado.arquivo}: ${rotulo} com line inválida`);
    if (item.lines !== undefined) {
      if (!Array.isArray(item.lines) || item.lines.some((l) => lerLinha(l) === null)) {
        erros.push(`ground-truth/${encontrado.arquivo}: ${rotulo} com lines inválida (lista de inteiros ≥ 1)`);
      }
    }
    if (normalizarCwes(item.cwe).length === 0) erros.push(`ground-truth/${encontrado.arquivo}: ${rotulo} sem cwe`);
    if (item.alt_cwes !== undefined && normalizarCwes(item.alt_cwes).length === 0 && item.alt_cwes.length > 0) {
      erros.push(`ground-truth/${encontrado.arquivo}: ${rotulo} com alt_cwes inválido`);
    }
    if (!normalizarSeveridade(item.severity)) {
      erros.push(`ground-truth/${encontrado.arquivo}: ${rotulo} com severity inválida`);
    }
    if (typeof item.classe !== "string" || !item.classe.trim()) {
      erros.push(`ground-truth/${encontrado.arquivo}: ${rotulo} sem classe`);
    }
  });
  const armadilhas = Array.isArray(gt.armadilhas) ? gt.armadilhas : [];
  armadilhas.forEach((a, i) => {
    if (!a || typeof a !== "object" || typeof a.file !== "string" || lerLinha(a.line) === null) {
      erros.push(`ground-truth/${encontrado.arquivo}: armadilha[${i}] exige file e line válidos`);
    }
  });
  if (erros.length) return { ok: false, erros };
  return { ok: true, gt, arquivo: path.join("ground-truth", encontrado.arquivo), erros: [] };
}

function carregarSubmissao(caminho) {
  if (typeof caminho !== "string" || !caminho.trim()) return { ok: false, erros: ["caminho da submissão ausente"] };
  const abs = path.resolve(caminho);
  if (!fs.existsSync(abs)) return { ok: false, erros: [`submissão não existe: ${abs}`] };
  let stat;
  try {
    stat = fs.statSync(abs);
  } catch (e) {
    return { ok: false, erros: [`não foi possível ler a submissão: ${e.message}`] };
  }
  if (!stat.isFile()) return { ok: false, erros: [`submissão não é arquivo: ${abs}`] };
  let dados;
  try {
    dados = JSON.parse(fs.readFileSync(abs, "utf8"));
  } catch (e) {
    return { ok: false, erros: [`submissão: JSON inválido — ${e.message}`] };
  }
  let lista = dados;
  if (dados && typeof dados === "object" && !Array.isArray(dados) && Array.isArray(dados.findings)) {
    lista = dados.findings;
  }
  if (!Array.isArray(lista)) {
    return { ok: false, erros: ["submissão: o topo deve ser um array de achados (ou objeto com array \"findings\")"] };
  }
  return { ok: true, lista, abs };
}

function normalizarSubmissao(lista) {
  const erros = [];
  const confirmed = [];
  const naoConfirmados = { needs_validation: [], rejected: [] };
  let total = 0;

  lista.forEach((bruto, i) => {
    const rotulo = `achado[${i}]`;
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) {
      erros.push(`submissão: ${rotulo} não é objeto`);
      return;
    }
    total += 1;
    const verdict = typeof bruto.verdict === "string" ? bruto.verdict.trim().toLowerCase() : "";
    if (!VERDITOS.includes(verdict)) {
      erros.push(
        `submissão: ${rotulo} com verdict inválido ${JSON.stringify(bruto.verdict)} (use confirmed, needs_validation ou rejected)`
      );
      return;
    }
    const base = {
      indice: i,
      verdict,
      title: typeof bruto.title === "string" ? bruto.title.trim() : "",
      file: normalizarCaminho(bruto.file),
      line: lerLinha(bruto.line),
      cwes: normalizarCwes(bruto.cwe),
      classe: normalizarClasse(bruto.classe !== undefined ? bruto.classe : bruto.class),
      severity: normalizarSeveridade(bruto.severity),
      confidence: bruto.confidence,
      fingerprint: typeof bruto.fingerprint === "string" ? bruto.fingerprint.trim() : "",
    };
    if (verdict === "confirmed") {
      if (!base.title) erros.push(`submissão: ${rotulo} confirmed sem title`);
      if (!base.file) erros.push(`submissão: ${rotulo} confirmed sem file`);
      if (base.line === null) erros.push(`submissão: ${rotulo} confirmed com line ausente/inválida (inteiro ≥ 1)`);
      if (base.cwes.length === 0) erros.push(`submissão: ${rotulo} confirmed sem cwe válido (ex.: CWE-89)`);
      if (!base.severity) {
        erros.push(
          `submissão: ${rotulo} confirmed com severity inválida (use critical, high, medium, low ou informational)`
        );
      }
      if (base.confidence === undefined || base.confidence === null || base.confidence === "") {
        erros.push(`submissão: ${rotulo} confirmed sem confidence`);
      }
      if (!base.fingerprint) erros.push(`submissão: ${rotulo} confirmed sem fingerprint`);
      confirmed.push(base);
    } else {
      naoConfirmados[verdict].push(base);
    }
  });

  return { ok: erros.length === 0, erros, total, confirmed, naoConfirmados };
}

function prepararItens(gt) {
  return gt.itens.map((item, indice) => {
    const ancoraLinha = lerLinha(item.line);
    const ancoras = [ancoraLinha, ...(Array.isArray(item.lines) ? item.lines.map(lerLinha).filter((n) => n !== null) : [])];
    return {
      indice,
      id: item.id,
      classe: item.classe,
      classeNorm: normalizarClasse(item.classe),
      cwe: normalizarCwes(item.cwe)[0] || "",
      cwes: new Set([...normalizarCwes(item.cwe), ...normalizarCwes(item.alt_cwes)]),
      file: normalizarCaminho(item.file),
      line: ancoraLinha,
      ancoras,
      severity: normalizarSeveridade(item.severity),
      title: item.title || "",
    };
  });
}

function distanciaLinha(linhaSub, itemGt) {
  if (linhaSub === null) return Infinity;
  let melhor = Infinity;
  for (const ancora of itemGt.ancoras) {
    const d = Math.abs(linhaSub - ancora);
    if (d < melhor) melhor = d;
  }
  return melhor;
}

function candidato(sub, itemGt, tolerancia) {
  if (!caminhoCompativel(sub.file, itemGt.file)) return null;
  const dist = distanciaLinha(sub.line, itemGt);
  if (dist > tolerancia) return null;
  const cweComum = sub.cwes.some((c) => itemGt.cwes.has(c));
  const cwePrimario = sub.cwes.includes(itemGt.cwe);
  const classeComum = Boolean(sub.classe) && sub.classe === itemGt.classeNorm;
  if (!cweComum && !classeComum) return null;
  return { dist, cwePrimario, classeComum };
}

function tocarArmadilha(sub, gt, tolerancia) {
  const armadilhas = Array.isArray(gt.armadilhas) ? gt.armadilhas : [];
  for (let i = 0; i < armadilhas.length; i++) {
    const a = armadilhas[i];
    if (!caminhoCompativel(sub.file, a.file)) continue;
    const linha = lerLinha(a.line);
    if (linha === null || sub.line === null) continue;
    if (Math.abs(sub.line - linha) <= tolerancia) {
      return { indice: i, file: normalizarCaminho(a.file), line: linha, motivo: a.motivo || "" };
    }
  }
  return null;
}

function razão(numerador, denominador) {
  return denominador > 0 ? numerador / denominador : 0;
}

function pct(valor) {
  return `${(valor * 100).toFixed(1)}%`;
}

function avaliar(submissaoBruta, gt, opcoes = {}) {
  const tolerancia =
    opcoes.tolerance === undefined || opcoes.tolerance === null ? TOLERANCIA_PADRAO : Number(opcoes.tolerance);
  const minRecall = opcoes.minRecall === undefined ? null : opcoes.minRecall;
  const minPrecision = opcoes.minPrecision === undefined ? null : opcoes.minPrecision;
  const erros = [];
  if (!Number.isInteger(tolerancia) || tolerancia < 0 || tolerancia > TOLERANCIA_MAX) {
    erros.push(`--tolerance deve ser inteiro entre 0 e ${TOLERANCIA_MAX} (recebido: ${JSON.stringify(opcoes.tolerance)})`);
  }
  if (minRecall !== null && (typeof minRecall !== "number" || !Number.isFinite(minRecall) || minRecall < 0 || minRecall > 1)) {
    erros.push("--min-recall deve ser número entre 0 e 1");
  }
  if (
    minPrecision !== null &&
    (typeof minPrecision !== "number" || !Number.isFinite(minPrecision) || minPrecision < 0 || minPrecision > 1)
  ) {
    erros.push("--min-precision deve ser número entre 0 e 1");
  }
  if (!gt || gt.schema !== SCHEMA_GT || !Array.isArray(gt.itens)) {
    erros.push("ground truth inválido");
  }
  const norm = normalizarSubmissao(submissaoBruta);
  if (!norm.ok) erros.push(...norm.erros);
  if (erros.length) return { ok: false, erroEntrada: true, erros };

  const itens = prepararItens(gt);
  const armadilhas = Array.isArray(gt.armadilhas) ? gt.armadilhas : [];

  // 1) Pares candidatos confirmed × item; ordenação determinística e gulosa.
  const pares = [];
  for (const sub of norm.confirmed) {
    for (const item of itens) {
      const c = candidato(sub, item, tolerancia);
      if (c) pares.push({ sub, item, ...c });
    }
  }
  pares.sort(
    (a, b) =>
      a.dist - b.dist ||
      Number(b.cwePrimario) - Number(a.cwePrimario) ||
      Number(b.classeComum) - Number(a.classeComum) ||
      a.sub.indice - b.sub.indice ||
      a.item.indice - b.item.indice
  );
  const usadosSub = new Set();
  const usadosItem = new Set();
  const matches = [];
  for (const par of pares) {
    if (usadosSub.has(par.sub.indice) || usadosItem.has(par.item.indice)) continue;
    usadosSub.add(par.sub.indice);
    usadosItem.add(par.item.indice);
    const nivelSub = NIVEIS_SEVERIDADE[par.sub.severity];
    const nivelGt = NIVEIS_SEVERIDADE[par.item.severity];
    matches.push({
      submissao: par.sub.indice,
      titulo: par.sub.title,
      fingerprint: par.sub.fingerprint,
      item: par.item.id,
      classe: par.item.classe,
      arquivo: par.item.file,
      linhaGroundTruth: par.item.line,
      linhaSubmissao: par.sub.line,
      distanciaLinha: par.dist,
      cweGroundTruth: par.item.cwe,
      cweSubmissao: par.sub.cwes,
      severidadeGroundTruth: par.item.severity,
      severidadeSubmissao: par.sub.severity,
      severidadeExata: nivelSub === nivelGt,
      severidadeAte1: Math.abs(nivelSub - nivelGt) <= 1,
    });
  }
  matches.sort((a, b) => {
    const ia = itens.findIndex((x) => x.id === a.item);
    const ib = itens.findIndex((x) => x.id === b.item);
    return ia - ib;
  });

  // 2) Falsos positivos: confirmed sem par; marca armadilha tocada.
  const falsePositives = [];
  const trapsReported = [];
  for (const sub of norm.confirmed) {
    if (usadosSub.has(sub.indice)) continue;
    const armadilha = tocarArmadilha(sub, gt, tolerancia);
    falsePositives.push({
      indice: sub.indice,
      titulo: sub.title,
      fingerprint: sub.fingerprint,
      arquivo: sub.file,
      linha: sub.line,
      cwe: sub.cwes,
      severidade: sub.severity,
      armadilha: armadilha ? armadilha.indice : null,
    });
    if (armadilha) {
      trapsReported.push({
        submissao: sub.indice,
        titulo: sub.title,
        arquivo: armadilha.file,
        linha: armadilha.line,
        linhaSubmissao: sub.line,
        motivo: armadilha.motivo,
      });
    }
  }

  // 3) Perdidos: itens do ground truth sem par confirmed.
  const missed = [];
  for (const item of itens) {
    if (usadosItem.has(item.indice)) continue;
    missed.push({
      id: item.id,
      classe: item.classe,
      arquivo: item.file,
      linha: item.line,
      severidade: item.severity,
      titulo: item.title,
    });
  }

  // 4) Não confirmados (não pontuam recall/precisão; só diagnóstico).
  function diagnosticoNaoConfirmado(sub) {
    const item = itens.find((it) => candidato(sub, it, tolerancia) !== null);
    const armadilha = item ? null : tocarArmadilha(sub, gt, tolerancia);
    return {
      indice: sub.indice,
      titulo: sub.title,
      verdict: sub.verdict,
      arquivo: sub.file,
      linha: sub.line,
      cwe: sub.cwes,
      correspondencia: item ? { tipo: "item", id: item.id, classe: item.classe } : armadilha ? { tipo: "armadilha", indice: armadilha.indice } : null,
    };
  }
  const naoConfirmadosDetalhe = {
    needs_validation: norm.naoConfirmados.needs_validation.map(diagnosticoNaoConfirmado),
    rejected: norm.naoConfirmados.rejected.map(diagnosticoNaoConfirmado),
  };

  // 5) Métricas.
  const totalItens = itens.length;
  const totalConfirmados = norm.confirmed.length;
  const acertos = matches.length;
  const recall = razão(acertos, totalItens);
  const precision = razão(acertos, totalConfirmados);
  const f1 = recall + precision > 0 ? (2 * recall * precision) / (recall + precision) : 0;
  const severidadeExata = matches.filter((m) => m.severidadeExata).length;
  const severidadeAte1 = matches.filter((m) => m.severidadeAte1).length;

  const classes = new Map();
  for (const item of itens) {
    if (!classes.has(item.classe)) classes.set(item.classe, { classe: item.classe, total: 0, encontrados: 0 });
    classes.get(item.classe).total += 1;
  }
  for (const m of matches) classes.get(m.classe).encontrados += 1;
  const byClass = [...classes.values()]
    .map((c) => ({ ...c, recall: razão(c.encontrados, c.total) }))
    .sort((a, b) => (a.classe < b.classe ? -1 : a.classe > b.classe ? 1 : 0));

  const contagemNaoConfirmados = (lista) => ({
    total: lista.length,
    apontamItemReal: lista.filter((x) => x.correspondencia && x.correspondencia.tipo === "item").length,
    apontamArmadilha: lista.filter((x) => x.correspondencia && x.correspondencia.tipo === "armadilha").length,
    semCorrespondencia: lista.filter((x) => !x.correspondencia).length,
  });

  // 6) Gate opcional por thresholds.
  const razoesGate = [];
  if (minRecall !== null && recall + 1e-12 < minRecall) {
    razoesGate.push(`recall ${pct(recall)} abaixo do mínimo ${pct(minRecall)}`);
  }
  if (minPrecision !== null && precision + 1e-12 < minPrecision) {
    razoesGate.push(`precisão ${pct(precision)} abaixo do mínimo ${pct(minPrecision)}`);
  }
  const gateAtivo = minRecall !== null || minPrecision !== null;

  return {
    ok: razoesGate.length === 0,
    erroEntrada: false,
    erros: [],
    resultado: {
      schema: SCHEMA_RESULT,
      target: gt.target,
      tolerance: tolerancia,
      ok: razoesGate.length === 0,
      counts: {
        gtItens: totalItens,
        gtArmadilhas: armadilhas.length,
        subTotal: norm.total,
        confirmed: totalConfirmados,
        needs_validation: norm.naoConfirmados.needs_validation.length,
        rejected: norm.naoConfirmados.rejected.length,
        matched: acertos,
        falsePositives: falsePositives.length,
        missed: missed.length,
        trapsReported: trapsReported.length,
      },
      metrics: {
        recall,
        precision,
        f1,
        severityExact: { count: severidadeExata, total: acertos, ratio: razão(severidadeExata, acertos) },
        severityWithin1: { count: severidadeAte1, total: acertos, ratio: razão(severidadeAte1, acertos) },
      },
      byClass,
      matches,
      falsePositives,
      missed,
      trapsReported,
      nonConfirmed: {
        needs_validation: contagemNaoConfirmados(naoConfirmadosDetalhe.needs_validation),
        rejected: contagemNaoConfirmados(naoConfirmadosDetalhe.rejected),
        detail: naoConfirmadosDetalhe,
      },
      thresholds: { minRecall, minPrecision },
      gate: { enabled: gateAtivo, ok: razoesGate.length === 0, reasons: razoesGate },
      limit: LIMITE,
    },
  };
}

function formatarRelatorio(resultado) {
  const r = resultado;
  const c = r.counts;
  const m = r.metrics;
  const linhas = [];
  linhas.push(`Benchmark cego — ${r.target}`);
  linhas.push(
    `Submissão: ${c.subTotal} achado(s) — ${c.confirmed} confirmed, ${c.needs_validation} needs_validation, ${c.rejected} rejected.`
  );
  linhas.push(`Ground truth: ${c.gtItens} item(ns) pontuável(is), ${c.gtArmadilhas} armadilha(s); tolerância de linha ±${r.tolerance}.`);
  linhas.push("");
  linhas.push(`Recall: ${c.matched}/${c.gtItens} = ${pct(m.recall)}`);
  linhas.push(`Precisão: ${c.matched}/${c.confirmed} = ${pct(m.precision)}`);
  linhas.push(`F1: ${pct(m.f1)}`);
  linhas.push(`Falsos positivos (confirmed sem par): ${c.falsePositives}; armadilhas reportadas como confirmed: ${c.trapsReported}.`);
  linhas.push(`Itens perdidos: ${c.missed}.`);
  linhas.push(
    `Severidade entre os ${c.matched} pareados: exata ${m.severityExact.count}/${m.severityExact.total} (${pct(
      m.severityExact.ratio
    )}); dentro de ±1 nível ${m.severityWithin1.count}/${m.severityWithin1.total} (${pct(m.severityWithin1.ratio)}).`
  );
  linhas.push("");
  linhas.push("Recall por classe:");
  for (const cl of r.byClass) {
    linhas.push(`- ${cl.classe}: ${cl.encontrados}/${cl.total} (${pct(cl.recall)})`);
  }
  if (r.missed.length) {
    linhas.push("");
    linhas.push("Perdidos:");
    for (const x of r.missed) linhas.push(`- ${x.id} [${x.classe}] ${x.arquivo}:${x.linha} (${x.severidade}) — ${x.titulo}`);
  }
  if (r.falsePositives.length) {
    linhas.push("");
    linhas.push("Falsos positivos:");
    for (const fp of r.falsePositives) {
      const marca = fp.armadilha !== null ? " [armadilha do ground truth]" : "";
      linhas.push(
        `- achado[${fp.indice}] ${fp.arquivo}:${fp.linha} ${fp.cwe.join(",") || "sem CWE"} (${fp.severidade || "sem severidade"}) — ${fp.titulo}${marca}`
      );
    }
  }
  if (r.nonConfirmed.needs_validation.total || r.nonConfirmed.rejected.total) {
    linhas.push("");
    linhas.push(
      `Não confirmados (não pontuam recall/precisão): needs_validation ${r.nonConfirmed.needs_validation.total} ` +
        `(${r.nonConfirmed.needs_validation.apontamItemReal} apontam item real, ${r.nonConfirmed.needs_validation.apontamArmadilha} apontam armadilha); ` +
        `rejected ${r.nonConfirmed.rejected.total} (${r.nonConfirmed.rejected.apontamItemReal} apontam item real, ${r.nonConfirmed.rejected.apontamArmadilha} apontam armadilha).`
    );
  }
  linhas.push("");
  if (r.gate.enabled) {
    const partes = [];
    if (r.thresholds.minRecall !== null) partes.push(`--min-recall ${r.thresholds.minRecall}`);
    if (r.thresholds.minPrecision !== null) partes.push(`--min-precision ${r.thresholds.minPrecision}`);
    linhas.push(
      r.gate.ok
        ? `Gate: PASS (${partes.join(", ")}).`
        : `Gate: FAIL — ${r.gate.reasons.join("; ")} (${partes.join(", ")}).`
    );
  } else {
    linhas.push("Gate: não configurado (resultado informativo; use --min-recall/--min-precision para exigir barra).");
  }
  linhas.push(r.limit);
  return linhas.join("\n");
}

function numeroOuNull(valor, nome, erros) {
  if (valor === undefined || valor === null) return null;
  if (typeof valor === "string" && !valor.trim()) {
    erros.push(`${nome} deve ser número entre 0 e 1 (recebido vazio)`);
    return null;
  }
  const n = Number(valor);
  if (!Number.isFinite(n) || n < 0 || n > 1) {
    erros.push(`${nome} deve ser número entre 0 e 1 (recebido: ${valor})`);
    return null;
  }
  return n;
}

const AJUDA = [
  "Uso: node benchmark/run-benchmark.cjs --target <nome-do-alvo> --findings <submissao.json> [opções]",
  "",
  "Opções:",
  "  --target <nome>        alvo em benchmark/targets/ (ex.: target-01-express-auth)",
  "  --findings <arquivo>   submissão cega (array de achados ou { \"findings\": [...] })",
  `  --tolerance <n>        tolerância de linha em ambos os lados do pareamento (padrão ${TOLERANCIA_PADRAO}; 0..${TOLERANCIA_MAX})`,
  "  --min-recall <0..1>    gate opcional: falha se recall < valor",
  "  --min-precision <0..1> gate opcional: falha se precisão < valor",
  "  --json                 imprime o resultado completo em JSON (sem texto extra)",
  "  -h, --help             mostra esta ajuda",
  "",
  LIMITE,
].join("\n");

function main() {
  const args = process.argv.slice(2);
  let alvo = null;
  let findings = null;
  let json = false;
  let tolerancia = null;
  let minRecall = null;
  let minPrecision = null;
  const errosArg = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const proximo = () => {
      if (i + 1 >= args.length) {
        errosArg.push(`argumento ${arg} sem valor`);
        return null;
      }
      i += 1;
      return args[i];
    };
    if (arg === "--json") json = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(AJUDA);
      process.exit(0);
    } else if (arg === "--target") {
      const v = proximo();
      if (v !== null) alvo = v;
    } else if (arg === "--findings") {
      const v = proximo();
      if (v !== null) findings = v;
    } else if (arg === "--tolerance") {
      const v = proximo();
      if (v !== null) {
        if (!/^\d+$/.test(v)) errosArg.push(`--tolerance deve ser inteiro não negativo (recebido: ${v})`);
        else tolerancia = Number(v);
      }
    } else if (arg === "--min-recall") {
      const v = proximo();
      if (v !== null) minRecall = v;
    } else if (arg === "--min-precision") {
      const v = proximo();
      if (v !== null) minPrecision = v;
    } else {
      errosArg.push(`argumento desconhecido: ${arg}`);
    }
  }
  if (!alvo) errosArg.push("--target é obrigatório");
  if (!findings) errosArg.push("--findings é obrigatório");

  const mr = numeroOuNull(minRecall, "--min-recall", errosArg);
  const mp = numeroOuNull(minPrecision, "--min-precision", errosArg);
  if (errosArg.length) {
    console.error(`FAIL: ${errosArg.join("; ")}\n\n${AJUDA}`);
    process.exit(1);
  }

  // Protocolo cego no harness: a submissão é carregada antes do ground truth.
  const sub = carregarSubmissao(findings);
  if (!sub.ok) {
    console.error(`FAIL: ${sub.erros.join("; ")}\n${LIMITE}`);
    process.exit(1);
  }
  const gtRes = carregarGroundTruth(alvo);
  if (!gtRes.ok) {
    console.error(`FAIL: ${gtRes.erros.join("; ")}\n${LIMITE}`);
    process.exit(1);
  }
  const av = avaliar(sub.lista, gtRes.gt, {
    tolerance: tolerancia === null ? TOLERANCIA_PADRAO : tolerancia,
    minRecall: mr,
    minPrecision: mp,
  });
  if (av.erroEntrada) {
    console.error(`FAIL: ${av.erros.join("; ")}\n${LIMITE}`);
    process.exit(1);
  }
  const resultado = { ...av.resultado, ok: av.ok, submission: sub.abs, groundTruth: gtRes.arquivo };
  if (json) {
    console.log(JSON.stringify(resultado, null, 2));
  } else {
    console.log(formatarRelatorio(resultado));
  }
  process.exit(av.ok ? 0 : 1);
}

if (require.main === module) main();

module.exports = {
  SCHEMA_GT,
  SCHEMA_RESULT,
  VERDITOS,
  NIVEIS_SEVERIDADE,
  TOLERANCIA_PADRAO,
  LIMITE,
  normalizarCaminho,
  caminhoCompativel,
  normalizarCwes,
  normalizarSeveridade,
  normalizarClasse,
  carregarGroundTruth,
  carregarSubmissao,
  normalizarSubmissao,
  avaliar,
  formatarRelatorio,
};
