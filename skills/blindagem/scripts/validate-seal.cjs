#!/usr/bin/env node
// validate-seal.cjs — valida o selo de prova (selo.json) de uma auditoria da blindagem v6.6.0.
// Uso: node scripts/validate-seal.cjs <pasta-da-auditoria> [--json]
//
// A pasta deve conter: checklist-uso-total.md, findings.json, coverage-ledger.json,
// achados-lifecycle.json, relatorio.md e selo.json.
//
// O que prova (PASS): gate formal PASS (validate-gate.cjs), ciclo de vida válido
// (validate-lifecycle.cjs), selo.json com schema/metadados corretos, revisão independente
// registrada por revisor diferente do auditor com hash batendo com findings.json, evidências
// relativas dentro da pasta com SHA-256 real igual ao declarado (os 5 arquivos obrigatórios
// listados), zero confirmed critical/high em aberto (corrigido_validado ou risco_aceito_formal)
// e coerência de perfil/frases no relatório. NÃO prova que a caça foi exaustiva, que o código
// não mudou depois, que a correção funciona nem que o projeto está seguro.
// Segurança: somente fs/path/crypto e os validadores internos; sem rede, sem exec, sem eval, sem env.
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { validarGate } = require("./validate-gate.cjs");
const { validarLifecyclePasta, dataValida } = require("./validate-lifecycle.cjs");

const SCHEMA = "blindagem-selo-v1";
const PERFIS = ["DIFF", "STANDARD", "DEEP"];
const SEVERIDADES = ["critical", "high", "medium", "low", "informational"];
const EVIDENCIAS_OBRIGATORIAS = [
  "checklist-uso-total.md",
  "findings.json",
  "coverage-ledger.json",
  "achados-lifecycle.json",
  "relatorio.md",
  "estado-auditoria.json",
  "invariantes.json",
];
const FRASE_DIFF = "Auditoria de mudança (perfil DIFF) — não é auditoria completa do projeto.";
const LIMITE =
  "Limite: o selo atesta gate formal, revisão independente registrada, integridade das evidências " +
  "anexadas e ausência de critical/high confirmed em aberto neste snapshot/escopo; não prova caça " +
  "exaustiva, correção futura do código nem segurança absoluta.";

function uteis(valor) {
  return typeof valor === "string" ? valor.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g, "") : "";
}

function preenchido(valor, min = 2) {
  if (typeof valor !== "string") return false;
  const t = valor.trim();
  if (!t || /^<[^>]*>$/.test(t)) return false;
  return uteis(t).length >= min;
}

function sha256Arquivo(abs) {
  return crypto.createHash("sha256").update(fs.readFileSync(abs)).digest("hex");
}

function normalizarRel(rel) {
  let n = String(rel).trim().replace(/\\/g, "/");
  while (n.startsWith("./")) n = n.slice(2);
  return n;
}

// Caminho de evidência seguro: relativo, sem "..", sem absoluto/drive, sem escape por symlink.
function resolverEvidencia(pasta, rel) {
  if (typeof rel !== "string" || !rel.trim()) return { ok: false, motivo: "arquivo vazio" };
  const norm = normalizarRel(rel);
  if (!norm) return { ok: false, motivo: "arquivo vazio" };
  if (norm.startsWith("/") || /^[A-Za-z]:/.test(norm) || path.isAbsolute(rel)) {
    return { ok: false, motivo: `caminho absoluto não permitido: ${rel}` };
  }
  if (norm.split("/").includes("..")) {
    return { ok: false, motivo: `path traversal não permitido: ${rel}` };
  }
  const raiz = path.resolve(pasta);
  const abs = path.resolve(raiz, norm);
  const relResolvido = path.relative(raiz, abs);
  if (!relResolvido || relResolvido.startsWith("..") || path.isAbsolute(relResolvido)) {
    return { ok: false, motivo: `caminho escapa da pasta da auditoria: ${rel}` };
  }
  if (!fs.existsSync(abs)) return { ok: false, motivo: `arquivo de evidência não existe: ${norm}` };
  let stat;
  try {
    stat = fs.statSync(abs);
  } catch (e) {
    return { ok: false, motivo: `não foi possível ler ${norm}: ${e.message}` };
  }
  if (!stat.isFile()) return { ok: false, motivo: `evidência não é arquivo: ${norm}` };
  try {
    const raizReal = fs.realpathSync(raiz);
    const absReal = fs.realpathSync(abs);
    const relReal = path.relative(raizReal, absReal);
    if (!relReal || relReal.startsWith("..") || path.isAbsolute(relReal)) {
      return { ok: false, motivo: `symlink escapa da pasta da auditoria: ${rel}` };
    }
  } catch (e) {
    return { ok: false, motivo: `não foi possível resolver ${norm}: ${e.message}` };
  }
  return { ok: true, abs, norm };
}

function lerJson(caminho) {
  try {
    return { ok: true, dados: JSON.parse(fs.readFileSync(caminho, "utf8")) };
  } catch (e) {
    return { ok: false, erro: e.message };
  }
}

function validarSelo(pasta) {
  const erros = [];
  const raiz = path.resolve(pasta);

  // 0) Arquivos obrigatórios da pasta
  for (const nome of [...EVIDENCIAS_OBRIGATORIAS, "selo.json"]) {
    if (!fs.existsSync(path.join(raiz, nome))) erros.push(`Arquivo ausente: ${nome} (esperado em ${path.join(raiz, nome)}).`);
  }
  const relatorioAbs = path.join(raiz, "relatorio.md");
  let relatorio = null;
  if (fs.existsSync(relatorioAbs)) {
    try {
      relatorio = fs.readFileSync(relatorioAbs, "utf8");
      if (!relatorio.trim()) erros.push("relatorio.md: arquivo vazio — o selo exige relatório técnico preenchido.");
    } catch (e) {
      erros.push(`relatorio.md: não foi possível ler — ${e.message}`);
    }
  }

  // 1) selo.json
  const seloAbs = path.join(raiz, "selo.json");
  let selo = null;
  if (fs.existsSync(seloAbs)) {
    const lido = lerJson(seloAbs);
    if (!lido.ok) erros.push(`selo.json: JSON inválido — ${lido.erro}`);
    else if (!lido.dados || typeof lido.dados !== "object" || Array.isArray(lido.dados)) {
      erros.push("selo.json: o topo deve ser um objeto JSON");
    } else selo = lido.dados;
  }

  let findingsReais = null;
  const findingsAbs = path.join(raiz, "findings.json");
  if (fs.existsSync(findingsAbs)) {
    try {
      const dados = JSON.parse(fs.readFileSync(findingsAbs, "utf8"));
      if (Array.isArray(dados)) findingsReais = dados;
    } catch {
      // erro de JSON já aparece no gate; aqui só não usamos os dados
    }
  }

  let hashFindingsReal = null;
  if (fs.existsSync(findingsAbs)) {
    try {
      hashFindingsReal = sha256Arquivo(findingsAbs);
    } catch {
      hashFindingsReal = null;
    }
  }

  let perfilDeclarado = null;
  let projetoDeclarado = null;
  let auditorDeclarado = null;

  if (selo) {
    if (selo.schema !== SCHEMA) {
      erros.push(`selo.json: schema deve ser "${SCHEMA}" (recebido: ${JSON.stringify(selo.schema)})`);
    }
    const aud = selo.auditoria;
    if (!aud || typeof aud !== "object" || Array.isArray(aud)) {
      erros.push("selo.json: auditoria ausente ou inválida");
    } else {
      if (!preenchido(aud.projeto, 3)) erros.push("selo.json: auditoria.projeto ausente/placeholder");
      else projetoDeclarado = aud.projeto.trim();
      if (!preenchido(aud.commit, 7)) erros.push("selo.json: auditoria.commit ausente/placeholder");
      if (!PERFIS.includes(aud.perfil)) {
        erros.push(`selo.json: auditoria.perfil deve ser DIFF, STANDARD ou DEEP (recebido: ${JSON.stringify(aud.perfil)})`);
      } else perfilDeclarado = aud.perfil;
      if (!dataValida(aud.data)) erros.push("selo.json: auditoria.data ausente/inválida (use YYYY-MM-DD)");
      else if (aud.data > new Date().toISOString().slice(0, 10)) erros.push("selo.json: auditoria.data no futuro");
      if (!preenchido(aud.auditor, 5)) erros.push("selo.json: auditoria.auditor ausente/placeholder");
      else auditorDeclarado = aud.auditor.trim();
    }

    const rev = selo.revisao_independente;
    if (!rev || typeof rev !== "object" || Array.isArray(rev)) {
      erros.push("selo.json: revisao_independente ausente ou inválida");
    } else {
      if (!preenchido(rev.revisor, 5)) erros.push("selo.json: revisao_independente.revisor ausente/placeholder");
      if (rev.independente !== true) erros.push("selo.json: revisao_independente.independente deve ser true");
      if (!dataValida(rev.data)) erros.push("selo.json: revisao_independente.data ausente/inválida (use YYYY-MM-DD)");
      else {
        if (rev.data > new Date().toISOString().slice(0, 10)) erros.push("selo.json: revisao_independente.data no futuro");
        if (aud && dataValida(aud.data) && rev.data < aud.data) erros.push("selo.json: revisão independente anterior à auditoria");
      }
      if (!preenchido(rev.metodo, 20)) erros.push("selo.json: revisao_independente.metodo ausente/placeholder");
      if (rev.resultado !== "aprovado") {
        erros.push(`selo.json: revisao_independente.resultado deve ser "aprovado" (recebido: ${JSON.stringify(rev.resultado)})`);
      }
      if (auditorDeclarado && preenchido(rev.revisor, 5)) {
        const a = auditorDeclarado.toLowerCase().replace(/\s+/g, " ");
        const r = rev.revisor.trim().toLowerCase().replace(/\s+/g, " ");
        if (a === r) erros.push("selo.json: revisao_independente.revisor deve ser diferente do auditor");
      }
      const h = typeof rev.hash_findings_revisados === "string" ? rev.hash_findings_revisados.trim().toLowerCase() : "";
      if (!/^[0-9a-f]{64}$/.test(h)) {
        erros.push("selo.json: revisao_independente.hash_findings_revisados ausente ou inválido (esperado SHA-256 hex de 64 caracteres)");
      } else if (hashFindingsReal && h !== hashFindingsReal) {
        erros.push(
          `selo.json: hash_findings_revisados não bate com findings.json (declarado ${h.slice(0, 12)}…, real ${hashFindingsReal.slice(0, 12)}…) — findings mudou depois da revisão; refaça a revisão`
        );
      }
    }

    const evidencias = selo.evidencias;
    if (!Array.isArray(evidencias) || evidencias.length === 0) {
      erros.push("selo.json: evidencias deve ser uma lista não vazia");
    } else {
      const listados = new Set();
      evidencias.forEach((ev, i) => {
        const rotulo = ev && typeof ev === "object" && ev.arquivo ? `"${ev.arquivo}"` : `índice ${i}`;
        if (!ev || typeof ev !== "object" || Array.isArray(ev)) {
          erros.push(`selo.json: evidência ${rotulo} não é objeto`);
          return;
        }
        const alvo = resolverEvidencia(raiz, ev.arquivo);
        if (!alvo.ok) {
          erros.push(`selo.json: evidência ${rotulo} inválida — ${alvo.motivo}`);
        } else {
          if (listados.has(alvo.norm)) {
            erros.push(`selo.json: evidência duplicada "${alvo.norm}"`);
          }
          listados.add(alvo.norm);
          const sha = typeof ev.sha256 === "string" ? ev.sha256.trim().toLowerCase() : "";
          if (!/^[0-9a-f]{64}$/.test(sha)) {
            erros.push(`selo.json: evidência ${rotulo} com sha256 ausente/inválido (esperado SHA-256 hex de 64 caracteres)`);
          } else {
            let real = null;
            try {
              real = sha256Arquivo(alvo.abs);
            } catch (e) {
              erros.push(`selo.json: não foi possível calcular SHA-256 de "${alvo.norm}": ${e.message}`);
            }
            if (real && real !== sha) {
              erros.push(
                `selo.json: evidência "${alvo.norm}" com SHA-256 divergente (declarado ${sha.slice(0, 12)}…, real ${real.slice(0, 12)}…)`
              );
            }
          }
        }
      });
      for (const obrig of EVIDENCIAS_OBRIGATORIAS) {
        if (!listados.has(obrig)) erros.push(`selo.json: evidencias não lista o arquivo obrigatório "${obrig}"`);
      }
    }
  }

  // 2) Gate formal + ciclo de vida
  const gate = validarGate(raiz);
  if (!gate.ok) for (const e of gate.erros) erros.push(`gate formal: ${e}`);
  const lifecycle = validarLifecyclePasta(raiz);
  if (!lifecycle.ok) for (const e of lifecycle.erros) erros.push(`ciclo de vida: ${e}`);

  // 3) Zero confirmed critical/high em aberto
  let registrosLifecycle = [];
  if (fs.existsSync(path.join(raiz, "achados-lifecycle.json"))) {
    try {
      const dados = JSON.parse(fs.readFileSync(path.join(raiz, "achados-lifecycle.json"), "utf8"));
      if (Array.isArray(dados)) registrosLifecycle = dados;
    } catch {
      /* já reportado pelo validador de ciclo de vida */
    }
  }
  const registrosPorFp = new Map();
  for (const reg of registrosLifecycle) {
    if (reg && typeof reg === "object" && typeof reg.fingerprint === "string" && !registrosPorFp.has(reg.fingerprint)) {
      registrosPorFp.set(reg.fingerprint, reg);
    }
  }
  if (findingsReais) {
    findingsReais.forEach((f, i) => {
      if (!f || typeof f !== "object" || f.verdict !== "confirmed") return;
      const rotulo = f.fingerprint || f.title || `índice ${i}`;
      const sev = f.severity && typeof f.severity === "object" ? f.severity.overall_severity : undefined;
      if (!SEVERIDADES.includes(sev)) {
        erros.push(
          `findings.json: confirmed "${rotulo}" sem severity.overall_severity válida — não é possível provar zero critical/high em aberto`
        );
        return;
      }
      if (sev !== "critical" && sev !== "high") return;
      const reg = registrosPorFp.get(f.fingerprint);
      if (!reg) {
        erros.push(
          `selo negado: confirmed ${sev} "${rotulo}" sem registro em achados-lifecycle.json (em aberto por omissão)`
        );
      } else if (!["corrigido_validado", "risco_aceito_formal"].includes(reg.estado)) {
        erros.push(
          `selo negado: confirmed ${sev} "${rotulo}" está com estado "${reg.estado}" — o selo exige "corrigido_validado" ou "risco_aceito_formal"`
        );
      }
    });
  }

  if (gate.resumo && gate.resumo.perfil && perfilDeclarado && gate.resumo.perfil !== perfilDeclarado) {
    erros.push(`selo.json: perfil "${perfilDeclarado}" diverge do perfil do gate "${gate.resumo.perfil}"`);
  }
  if (findingsReais) {
    const ordem = ["informational", "low", "medium", "high", "critical"];
    for (const f of findingsReais) {
      if (!f || f.verdict !== "confirmed" || !f.severity || typeof f.severity !== "object") continue;
      const overall = ordem.indexOf(f.severity.overall_severity);
      const partes = [f.severity.likelihood, f.severity.impact]
        .map((x) => (x && typeof x === "object" ? ordem.indexOf(x.score) : -1));
      const maior = Math.max(...partes);
      if (overall >= 0 && maior - overall >= 2) {
        erros.push(`findings.json: confirmed "${f.fingerprint}" com overall_severity dois ou mais degraus abaixo de likelihood/impact — severidade rebaixada sem prova`);
      }
    }
  }

  // 4) Coerência de perfil e frases proibidas no relatório
  if (relatorio !== null) {
    if (perfilDeclarado === "DIFF" && !relatorio.includes(FRASE_DIFF)) {
      erros.push(`relatorio.md: perfil DIFF exige a frase obrigatória "${FRASE_DIFF}"`);
    }
    const relNormalizado = relatorio.toLowerCase().replace(/\s+/g, " ");
    if (/completamente\s+segur[oa]|anti\s+qualquer\s+ataque|invulner|100%\s+segur|sem\s+falhas|garantid[oa]\s+segur/.test(relNormalizado)) {
      erros.push("relatorio.md: contém afirmação absoluta proibida (segurança absoluta não se promete)");
    }
    if (relatorio.trim().length < 400) {
      erros.push("relatorio.md: relatório curto demais para selo (mínimo 400 caracteres com achados, limites e risco residual)");
    }
    if (perfilDeclarado && !relatorio.includes(perfilDeclarado)) {
      erros.push(`relatorio.md: não cita o perfil declarado ${perfilDeclarado}`);
    }
    if (findingsReais) {
      for (const f of findingsReais) {
        if (f && f.verdict === "confirmed" && f.fingerprint && !relatorio.includes(f.fingerprint)) {
          erros.push(`relatorio.md: confirmed "${f.fingerprint}" não citado no relatório — prosa divergindo dos registros`);
        }
      }
    }
  }

  return {
    ok: erros.length === 0,
    erros,
    resumo: selo
      ? {
          projeto: projetoDeclarado,
          perfil: perfilDeclarado,
          auditor: auditorDeclarado,
          evidencias: Array.isArray(selo.evidencias) ? selo.evidencias.length : 0,
          findings: findingsReais ? findingsReais.length : null,
          checkboxesMarcados: gate.resumo ? gate.resumo.checkboxesMarcados : null,
          registrosLifecycle: registrosLifecycle.length,
        }
      : null,
  };
}

const AJUDA = [
  "Uso: node scripts/validate-seal.cjs <pasta-da-auditoria> [--json]",
  "A pasta deve conter checklist-uso-total.md, findings.json, coverage-ledger.json, achados-lifecycle.json, relatorio.md e selo.json.",
  LIMITE,
].join("\n");

function main() {
  const args = process.argv.slice(2);
  let json = false;
  let pasta = null;
  for (const arg of args) {
    if (arg === "--json") json = true;
    else if (arg === "--help" || arg === "-h") {
      console.log(AJUDA);
      process.exit(0);
    } else if (arg.startsWith("-")) {
      console.error(`FAIL: argumento desconhecido: ${arg}\n${AJUDA}`);
      process.exit(1);
    } else if (!pasta) pasta = arg;
    else {
      console.error(`FAIL: argumento extra: ${arg}\n${AJUDA}`);
      process.exit(1);
    }
  }
  if (!pasta) {
    console.error(AJUDA);
    process.exit(1);
  }
  if (!fs.existsSync(pasta) || !fs.statSync(pasta).isDirectory()) {
    console.error(`FAIL: a pasta indicada não existe ou não é uma pasta: ${pasta}`);
    console.error(LIMITE);
    process.exit(1);
  }
  const r = validarSelo(pasta);
  if (json) {
    console.log(JSON.stringify({ ...r, pasta }, null, 2));
    process.exit(r.ok ? 0 : 1);
  }
  if (!r.ok) {
    console.error(`FAIL: selo negado — ${r.erros.length} problema(s):`);
    for (const e of r.erros) console.error(`- ${e}`);
    console.error(LIMITE);
    process.exit(1);
  }
  const s = r.resumo;
  console.log(
    `PASS: selo concedido — ${s.projeto} (${s.perfil}, snapshot ${JSON.parse(fs.readFileSync(path.join(pasta, "selo.json"), "utf8")).auditoria.commit}): ` +
      `gate formal PASS (${s.checkboxesMarcados} checkbox(es)), revisão independente aprovada, ${s.evidencias} evidência(s) com SHA-256 conferido, ` +
      `zero critical/high confirmed em aberto.`
  );
  console.log(LIMITE);
  process.exit(0);
}

if (require.main === module) main();

module.exports = {
  SCHEMA,
  PERFIS,
  EVIDENCIAS_OBRIGATORIAS,
  FRASE_DIFF,
  LIMITE,
  resolverEvidencia,
  validarSelo,
};
