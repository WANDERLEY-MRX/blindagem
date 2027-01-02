#!/usr/bin/env node
// validate-retrieval.cjs — valida o manifesto de recuperação (retrieval-manifest.json) da
// blindagem v6.9.0.
// Uso: node scripts/validate-retrieval.cjs [--json] [--root <pasta-da-skill>]
// O que prova: o manifesto é bem formado, todo caminho citado existe dentro da skill, toda
// referência numerada do disco (NN-*.md) aparece em alguma rota e a rota "sempre" inclui o
// núcleo obrigatório (01, 02, 03, 05, 21, 66, 67, 68, 69, 88).
// Limite: prova consistência estática do manifesto com o disco; não prova que um agente
// carregou ou aplicou as referências na auditoria.
// Segurança: somente fs/path; sem rede, sem execução de alvo, sem env.
"use strict";

const fs = require("fs");
const path = require("path");

const SCHEMA = "blindagem-retrieval-v1";
const CORE_SEMPRE = [
  "references/01-cloudflare-method.md",
  "references/02-appsec-checklist.md",
  "references/03-zero-trust-15-leis.md",
  "references/05-relatorio-e-testes.md",
  "references/21-frameworks-crosswalk.md",
  "references/66-canon-livros-autores-red-blue-team.md",
  "references/67-estado-da-arte-2026-e-frescor.md",
  "references/68-selo-prova-executavel-ciclo-de-vida.md",
  "references/69-sandbox-execucao-segura-receita.md",
  "references/88-principios-e-mapa.md",
];

function listarRefsNumeradas(root) {
  const dir = path.join(root, "references");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /^\d+-.*\.md$/.test(f))
    .sort();
}

function normalizarRel(rel) {
  return String(rel).replace(/\\/g, "/");
}

const ROTAS_ESPERADAS = [
  "sempre","nextjs-react","vite-estatico","supabase","serverless-neon","triagens-24-40",
  "fonte5-trailofbits","fonte6-revisao","vibe-coding-ia","fonte7-catalogo","fonte8-snyk",
  "owasp-asvs-ia","correcao-autorizada","pentest-autorizado","aprendizado",
  "arquitetura-compliance-iam","incidente-lgpd","prova-selo-frescor","execucao-sandbox",
  "benchmark-calibracao","retrieval-roteamento","fonte9-ofensiva","fonte10-bughunter",
  "fonte11-supabase","fonte12-agentes-mcp","fonte13-qualidade-codigo",
  "fonte14-fontes-primarias","fonte15-web-security-review", "fonte16-compliance-deterministico","prova-logica","principios-mapa",
  "reteste-fechamento","prova-burp-pentester","arquitetura-avancada",
];

function caminhoSeguro(root, rel) {
  if (typeof rel !== "string" || !rel.trim()) return { ok: false, motivo: "caminho vazio" };
  const norm = normalizarRel(rel);
  if (norm.startsWith("/") || /^[A-Za-z]:/.test(norm) || norm.split("/").includes("..")) {
    return { ok: false, motivo: `caminho fora da skill ou não relativo: ${rel}` };
  }
  const abs = path.resolve(root, norm);
  const raiz = path.resolve(root);
  if (abs !== raiz && !abs.startsWith(raiz + path.sep)) return { ok: false, motivo: `caminho escapa da skill: ${rel}` };
  if (!fs.existsSync(abs)) return { ok: false, motivo: `arquivo não existe: ${norm}` };
  const st = fs.lstatSync(abs);
  if (!st.isFile()) return { ok: false, motivo: `não é arquivo regular: ${norm}` };
  if (st.size === 0) return { ok: false, motivo: `arquivo vazio não cobre referência: ${norm}` };
  const real = fs.realpathSync(abs);
  const raizReal = fs.realpathSync(raiz);
  if (real !== raizReal && !real.startsWith(raizReal + path.sep)) {
    return { ok: false, motivo: `symlink escapa da skill: ${norm}` };
  }
  return { ok: true, abs, norm };
}

function validarRetrieval(root, dados) {
  const erros = [];
  const refsDisco = listarRefsNumeradas(root);
  const refsNaSkill = new Set(refsDisco.map((f) => `references/${f}`));
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    return { ok: false, erros: ["manifesto: o topo deve ser um objeto JSON"], resumo: null };
  }
  if (dados.schema !== SCHEMA) erros.push(`manifesto: schema deve ser "${SCHEMA}" (recebido: ${JSON.stringify(dados.schema)})`);
  if (typeof dados.version !== "string" || !/^\d+\.\d+\.\d+$/.test(dados.version)) {
    erros.push("manifesto: version ausente ou fora do formato X.Y.Z");
  }
  if (!Array.isArray(dados.routes) || dados.routes.length === 0) {
    erros.push("manifesto: routes deve ser um array não vazio");
    return { ok: false, erros, resumo: null };
  }
  const ids = new Set();
  const cobertas = new Set();
  const rotasPorId = new Map();
  let totalEntradas = 0;
  dados.routes.forEach((rota, i) => {
    const rotulo = rota && rota.id ? rota.id : `índice ${i}`;
    if (!rota || typeof rota !== "object" || Array.isArray(rota)) {
      erros.push(`manifesto: rota ${rotulo} não é objeto`);
      return;
    }
    if (typeof rota.id !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(rota.id)) {
      erros.push(`manifesto: rota ${rotulo} com id inválido (use minúsculas, dígitos e hífen)`);
    } else if (ids.has(rota.id)) {
      erros.push(`manifesto: id de rota duplicado "${rota.id}"`);
    } else {
      ids.add(rota.id);
      rotasPorId.set(rota.id, rota);
    }
    if (!Array.isArray(rota.quando) || rota.quando.length === 0 || rota.quando.some((q) => typeof q !== "string" || !q.trim())) {
      erros.push(`manifesto: rota ${rotulo} com quando vazio ou inválido (use array de gatilhos textuais)`);
    }
    if (!Array.isArray(rota.carregar) || rota.carregar.length === 0) {
      erros.push(`manifesto: rota ${rotulo} com carregar vazio ou inválido`);
    } else {
      for (const rel of rota.carregar) {
        totalEntradas += 1;
        const r = caminhoSeguro(root, rel);
        if (!r.ok) {
          erros.push(`manifesto: rota ${rotulo} — ${r.motivo}`);
          continue;
        }
        if (refsNaSkill.has(r.norm)) cobertas.add(r.norm);
      }
    }
    if (rota.opcional !== undefined) {
      if (!Array.isArray(rota.opcional)) erros.push(`manifesto: rota ${rotulo} com opcional que não é array`);
      else {
        for (const rel of rota.opcional) {
          const r = caminhoSeguro(root, rel);
          if (!r.ok) erros.push(`manifesto: rota ${rotulo} (opcional) — ${r.motivo}`);
        }
      }
    }
    if (typeof rota.gate !== "string" || !/(seç|gate|protocolo|leitura)/i.test(rota.gate)) {
      erros.push(`manifesto: rota ${rotulo} sem gate válido (declare a seção do gate que cobra a rota)`);
    }
  });
  // Cobertura: toda ref numerada do disco em alguma rota; e nada de ref numerada "fantasma"
  // (caminho inexistente já foi reprovado acima).
  for (const rel of refsNaSkill) {
    if (!cobertas.has(rel)) erros.push(`manifesto: referência numerada do disco fora de todas as rotas: ${rel}`);
  }
  for (const id of ROTAS_ESPERADAS) {
    if (!ids.has(id)) erros.push(`manifesto: rota obrigatória ausente "${id}" — fonte sem rota é segurança seletiva`);
  }
  const prefixos = new Map();
  for (const f of refsDisco) {
    const prefixo = f.slice(0, 2);
    prefixos.set(prefixo, (prefixos.get(prefixo) || 0) + 1);
  }
  for (const [prefixo, n] of prefixos) {
    if (n > 1 && prefixo !== "70") erros.push(`manifesto: prefixo de referência duplicado ${prefixo} (${n} arquivos; só o 70 pode duplicar)`);
  }
  const sempre = rotasPorId.get("sempre");
  if (!sempre) erros.push('manifesto: rota obrigatória "sempre" ausente');
  else if (Array.isArray(sempre.carregar)) {
    const set = new Set(sempre.carregar.map(normalizarRel));
    for (const core of CORE_SEMPRE) {
      if (!set.has(core)) erros.push(`manifesto: rota "sempre" não inclui o núcleo obrigatório ${core}`);
    }
  }
  return {
    ok: erros.length === 0,
    erros,
    resumo: {
      rotas: dados.routes.length,
      refsNumeradasNoDisco: refsDisco.length,
      refsCobertas: cobertas.size,
      entradas: totalEntradas,
    },
  };
}

function carregarManifesto(root) {
  return JSON.parse(fs.readFileSync(path.join(root, "retrieval-manifest.json"), "utf8"));
}

function main() {
  const args = process.argv.slice(2);
  let root = path.join(__dirname, "..");
  let json = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--json") json = true;
    else if (args[i] === "--root") root = path.resolve(args[++i] || "");
    else if (args[i] === "--help" || args[i] === "-h") {
      console.log("Uso: node scripts/validate-retrieval.cjs [--json] [--root <pasta-da-skill>]");
      console.log("Limite: prova consistência do manifesto com o disco; não prova que as refs foram aplicadas na auditoria.");
      process.exit(0);
    } else {
      console.error(`FAIL: argumento desconhecido: ${args[i]}`);
      process.exit(1);
    }
  }
  let dados;
  try {
    dados = carregarManifesto(root);
  } catch (e) {
    console.error(`FAIL: não foi possível ler retrieval-manifest.json em ${root}: ${e.message}`);
    process.exit(1);
  }
  const r = validarRetrieval(root, dados);
  if (json) {
    console.log(JSON.stringify({ ...r, root }, null, 2));
    process.exit(r.ok ? 0 : 1);
  }
  if (r.ok) {
    console.log(
      `PASS: manifesto de recuperação válido — ${r.resumo.rotas} rotas, ${r.resumo.refsCobertas}/${r.resumo.refsNumeradasNoDisco} referências numeradas cobertas, ${r.resumo.entradas} entradas.`
    );
  } else {
    console.error(`FAIL: manifesto de recuperação inválido — ${r.erros.length} problema(s):`);
    for (const e of r.erros) console.error(`- ${e}`);
  }
  console.log("Limite: prova consistência do manifesto com o disco; não prova que as refs foram carregadas ou aplicadas na auditoria.");
  process.exit(r.ok ? 0 : 1);
}

if (require.main === module) main();

module.exports = { SCHEMA, CORE_SEMPRE, ROTAS_ESPERADAS, listarRefsNumeradas, validarRetrieval, carregarManifesto };
