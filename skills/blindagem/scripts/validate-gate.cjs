#!/usr/bin/env node

/**
 * validate-gate.cjs — Validador do gate USO TOTAL anti-seletivo (blindagem, v6.9.0).
 *
 * Uso: node scripts/validate-gate.cjs <pasta-da-auditoria>
 * A pasta deve conter: checklist-uso-total.md (preenchido), findings.json,
 * coverage-ledger.json e estado-auditoria.json.
 *
 * O que ele prova (desde a v6.7.0, fechando a segurança seletiva):
 * - seções 0, 0.1 e 1–26 presentes, na ordem, com piso de linhas marcadas por
 *   seção igual ao template: apagar seção, fonte ou linha reprova;
 * - Fontes 1–16 nomeadas nas suas seções e Refs. 01–94 citadas em linha de
 *   checkbox marcada: referência sem linha cobrada reprova;
 * - marcadores (Item #1–9, F9–F16, PL, PA, RT, BP, AR, triagens 24–40) como
 *   checkbox dentro da própria seção: citar em prosa não conta;
 * - cada linha com UM veredito escolhido (APLICADA ou N/A, nunca os dois),
 *   N/A com justificativa própria e `evidência:` preenchida com âncora;
 *   placeholder, evidência genérica ou repetida em bloco reprova;
 * - perfil, perímetro, sinais e veredito coerentes entre seção 0, gatilhos
 *   0.1, bloco da seção 19 e estado-auditoria.json (fontesPassadas 1–16,
 *   pendências vazias, versão da skill);
 * - checklist de metodologia web (WH-1 a WH-13, 87 itens) cobrado quando
 *   a linha F14-08 é APLICADA: arquivo ausente, item WH omitido, sem
 *   veredito ou sem evidência reprova igual ao resto do gate;
 * - findings com veredito do enum e substância mínima por veredito; ledger
 *   não vazio, sem unidade planejada/em andamento/adiada, e amarrado aos
 *   findings nos dois sentidos (confirmed e needs_validation com unidade).
 *
 * Limite honesto: continua provando consistência e completude dos registros,
 * não que a caça foi bem feita nem que o projeto está seguro. O que mudou é
 * que omitir em silêncio deixou de passar: omissão reprova ou fica declarada.
 *
 * Segurança do próprio script: somente fs/path, sem rede, sem exec, sem eval.
 */

const fs = require("fs");
const path = require("path");

const VERSAO_SKILL = "6.9.0";
const LIMITE =
  "Limite: este validador prova consistência e completude dos registros e reprova omissão silenciosa; " +
  "não prova que a caça foi bem feita, não substitui a validação adversarial e não prova que o projeto está seguro.";

// Piso de linhas marcadas por seção, igual ao template v6.9.0.
// scripts/check-skill.cjs confere o template contra este mapa.
const MINIMOS_POR_SECAO = {
  "0.1": 8, "1": 32, "2": 12, "3": 5, "4": 9, "5": 14, "6": 10, "7": 8,
  "8": 2, "9": 10, "10": 11, "11": 7, "12": 4, "13": 31, "14": 9, "15": 12,
  "16": 19, "17": 17, "18": 9, "20": 5, "21": 11, "22": 11, "23": 9,
  "24": 12, "25": 12, "26": 19,
};

const SECOES = [
  ["0", /^##\s+0\.\s+Identificação\b/, "Identificação (seção 0)"],
  ["0.1", /^##\s+0\.1\s+Gatilhos de subida\b/, "Gatilhos de subida (seção 0.1)"],
  ["1", /^##\s+1\.\s+Fonte 1\b/, "Fonte 1 — Cloudflare (seção 1)"],
  ["2", /^##\s+2\.\s+Fonte 2\b/, "Fonte 2 — AppSec Sênior (seção 2)"],
  ["3", /^##\s+3\.\s+Fonte 3\b/, "Fonte 3 — Zero-Trust (seção 3)"],
  ["4", /^##\s+4\.\s+Fonte 4\b/, "Fonte 4 — Next.js/React (seção 4)"],
  ["5", /^##\s+5\.\s+Demais refs\b/, "Demais refs obrigatórias (seção 5)"],
  ["6", /^##\s+6\.\s+Fonte 5\b/, "Fonte 5 — Trail of Bits (seção 6)"],
  ["7", /^##\s+7\.\s+Fonte 6\b/, "Fonte 6 — revisão de código/PR (seção 7)"],
  ["8", /^##\s+8\.\s+Fonte 7\b/, "Fonte 7 — catálogo (seção 8)"],
  ["9", /^##\s+9\.\s+Fonte 8\b/, "Fonte 8 — Top 9 da Snyk (seção 9)"],
  ["10", /^##\s+10\.\s+Fonte 9\b/, "Fonte 9 — ofensiva (seção 10)"],
  ["11", /^##\s+11\.\s+Fonte 10\b/, "Fonte 10 — Claude-BugHunter (seção 11)"],
  ["12", /^##\s+12\.\s+Fonte 11\b/, "Fonte 11 — Supabase oficial (seção 12)"],
  ["13", /^##\s+13\.\s+Fonte 12\b/, "Fonte 12 — agentes/MCP (seção 13)"],
  ["14", /^##\s+14\.\s+Fonte 13\b/, "Fonte 13 — qualidade de código (seção 14)"],
  ["15", /^##\s+15\.\s+Fonte 14\b/, "Fonte 14 — fontes primárias (seção 15)"],
  ["16", /^##\s+16\.\s+Fonte 15\b/, "Fonte 15 — Web Security Review (seção 16)"],
  ["17", /^##\s+17\.\s+Triagens\b/, "Triagens Refs. 24–40 (seção 17)"],
  ["18", /^##\s+18\.\s+Fechamento\b/, "Fechamento (seção 18)"],
  ["19", /^##\s+19\.\s+Fechamento por perfil\b/, "Fechamento por perfil (seção 19)"],
  ["20", /^##\s+20\.\s+Prova,\s+frescor\s+e\s+selo\b/, "Prova, frescor e selo (seção 20)"],
  ["21", /^##\s+21\.\s+Prova\s+lógica\b/, "Prova lógica (seção 21)"],
  ["22", /^##\s+22\.\s+Padrões\s+públicos\b/, "Padrões públicos (seção 22)"],
  ["23", /^##\s+23\.\s+Reteste\b/, "Reteste (seção 23)"],
  ["24", /^##\s+24\.\s+Prova contra Burp\b/, "Prova contra Burp (seção 24)"],
  ["25", /^##\s+25\.\s+Arquitetura\b/, "Arquitetura (seção 25)"],
  ["26", /^##\s+26\.\s+Fonte 16\b/, "Fonte 16 — compliance determinístico (seção 26)"],
];

function lerArquivo(pasta, nome, erros) {
  const caminho = path.join(pasta, nome);
  if (!fs.existsSync(caminho)) {
    erros.push(`Arquivo ausente: ${nome} (esperado em ${caminho}).`);
    return null;
  }
  try {
    return fs.readFileSync(caminho, "utf8");
  } catch (e) {
    erros.push(`Não foi possível ler ${nome}: ${e.message}`);
    return null;
  }
}

function lerJson(pasta, nome, erros) {
  const texto = lerArquivo(pasta, nome, erros);
  if (texto === null) return null;
  try {
    return JSON.parse(texto);
  } catch (e) {
    erros.push(`${nome}: JSON inválido — ${e.message}`);
    return null;
  }
}

function lerArrayJson(pasta, nome, erros) {
  const dados = lerJson(pasta, nome, erros);
  if (dados === null) return null;
  if (!Array.isArray(dados)) {
    erros.push(`${nome}: o topo do arquivo deve ser um array (recebido: ${typeof dados}).`);
    return null;
  }
  return dados;
}

function textoUtil(s) {
  return typeof s === "string" && s.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g, "").length >= 10;
}

// Itens do checklist de metodologia web (templates/checklist-metodologia-web.md),
// procedimento WH-1 a WH-13 da Ref. 83 (LC-05/LC-06). scripts/check-skill.cjs
// confere o template contra esta lista.
const DP_ITENS = ["DP-1", "DP-2", "DP-3", "DP-4", "DP-5", "DP-6"];
const WH_ITENS = ["WH-1.1", "WH-1.2", "WH-1.3", "WH-1.4", "WH-1.5", "WH-1.6", "WH-1.7", "WH-2.1", "WH-2.2", "WH-2.3", "WH-2.4", "WH-3.1", "WH-3.2", "WH-3.3", "WH-3.4", "WH-4.1", "WH-4.2", "WH-4.3", "WH-4.4", "WH-4.5", "WH-4.6", "WH-4.7", "WH-4.8", "WH-4.9", "WH-4.10", "WH-4.11", "WH-4.12", "WH-4.13", "WH-4.14", "WH-4.15", "WH-5.1", "WH-5.2", "WH-5.3", "WH-5.4", "WH-5.5", "WH-5.6", "WH-5.7", "WH-5.8", "WH-5.9", "WH-5.10", "WH-5.11", "WH-6.1", "WH-6.2", "WH-6.3", "WH-6.4", "WH-6.5", "WH-7.1", "WH-7.2", "WH-7.3", "WH-7.4", "WH-7.5", "WH-7.6", "WH-7.7", "WH-7.8", "WH-8.1", "WH-8.2", "WH-8.3", "WH-8.4", "WH-8.5", "WH-8.6", "WH-8.7", "WH-8.8", "WH-9.1", "WH-9.2", "WH-9.3", "WH-9.4", "WH-9.5", "WH-9.6", "WH-10.1", "WH-10.2", "WH-10.3", "WH-11.1", "WH-11.2", "WH-11.3", "WH-11.4", "WH-11.5", "WH-11.6", "WH-11.7", "WH-11.8", "WH-12.1", "WH-12.2", "WH-12.3", "WH-12.4", "WH-12.5", "WH-13.1", "WH-13.2", "WH-13.3"];

function validarMetodologiaWeb(pasta, checklist, erros) {
  const linhasGate = checklist.split(/\r?\n/);
  const linhaF1408 = linhasGate.find((l) => /^\s*-\s*\[[xX]\]/.test(l) && /\bF14-08\b/.test(l));
  const arquivo = path.join(pasta, "checklist-metodologia-web.md");
  const existe = fs.existsSync(arquivo);
  if (!linhaF1408) return 0; // marcador ausente já reprova acima
  if (/\bAPLICADA\b/.test(linhaF1408) && !existe) {
    erros.push("checklist-metodologia-web.md ausente na pasta da auditoria — F14-08 APLICADA cobra o checklist WH-1 a WH-13 preenchido (sem superfície web/API, F14-08 leva N/A justificado).");
    return 0;
  }
  if (!existe) return 0; // F14-08 N/A justificado: template não exigido
  let texto;
  try { texto = fs.readFileSync(arquivo, "utf8"); }
  catch (e) { erros.push(`Não foi possível ler checklist-metodologia-web.md: ${e.message}`); return 0; }
  const linhas = texto.split(/\r?\n/);
  const evidencias = new Map();
  let marcados = 0;
  for (const item of [...WH_ITENS, ...DP_ITENS]) {
    const re = new RegExp(`^\\s*-\\s*\\[[ xX]\\]\\s*${item.replace(".", "\\.")}\\b`);
    const idx = linhas.findIndex((l) => re.test(l));
    if (idx < 0) {
      erros.push(`checklist-metodologia-web.md: item ${item} omitido — apagar item WH ou DP é omissão silenciosa.`);
      continue;
    }
    const linha = linhas[idx];
    const numero = idx + 1;
    if (!/^\s*-\s*\[[xX]\]/.test(linha)) {
      erros.push(`checklist-metodologia-web.md linha ${numero}: item ${item} não marcado (em branco).`);
      continue;
    }
    marcados += 1;
    if (/____/.test(linha)) {
      erros.push(`checklist-metodologia-web.md linha ${numero}: item ${item} com placeholder ____ restante — veredito e evidência por preencher.`);
      continue;
    }
    const mVer = linha.match(/veredito:\s*(APLICADA|N\/A|needs_validation)\b(.*?)\s*—\s*evidência:/i);
    if (!mVer) {
      erros.push(`checklist-metodologia-web.md linha ${numero}: item ${item} sem veredito escolhido (APLICADA, N/A justificado ou needs_validation com o fato que falta): "${linha.trim().slice(0, 120)}"`);
    } else if (mVer[1].toUpperCase() !== "APLICADA") {
      const justificativa = mVer[2].replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9 ]/g, "").trim();
      if (justificativa.length < 20) {
        erros.push(`checklist-metodologia-web.md linha ${numero}: item ${item} com ${mVer[1]} sem justificativa própria escrita depois do veredito.`);
      }
    }
    const mEv = linha.match(/evidência:\s*(.+)$/i);
    const evidencia = mEv ? mEv[1].trim() : "";
    if (!mEv || evidencia.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g, "").length < 12) {
      erros.push(`checklist-metodologia-web.md linha ${numero}: item ${item} sem evidência preenchida (âncora conferível ou busca registrada).`);
    } else {
      if (!/[/.:`0-9]/.test(evidencia)) {
        erros.push(`checklist-metodologia-web.md linha ${numero}: item ${item} com evidência sem âncora: "${evidencia.slice(0, 80)}"`);
      }
      if (/^(ok|conferido|verificado|feito|sim|n\/a|aplicada)[.\s]*$/i.test(evidencia)) {
        erros.push(`checklist-metodologia-web.md linha ${numero}: item ${item} com evidência genérica: "${evidencia.slice(0, 80)}"`);
      }
      const chave = evidencia.toLowerCase();
      evidencias.set(chave, (evidencias.get(chave) || 0) + 1);
    }
  }
  for (const [ev, n] of evidencias) {
    if (n > 3) erros.push(`checklist-metodologia-web.md: evidência repetida ${n} vezes ("${ev.slice(0, 80)}") — copiar e colar não é cobertura WH.`);
  }
  return marcados;
}

function validarGate(pasta) {
  const erros = [];
  const checklist = lerArquivo(pasta, "checklist-uso-total.md", erros);
  let checkboxesMarcados = 0;
  let perfil = null;

  if (checklist !== null) {
    const linhas = checklist.split(/\r?\n/);
    if (linhas.some((l) => /^\s*-\s/.test(l) && /____/.test(l))) {
      erros.push("checklist-uso-total.md: placeholder ____ restante em linha de preenchimento — linha não preenchida não fecha gate.");
    }
    // Seções presentes e na ordem.
    const posicoes = new Map();
    for (const [chave, regex, nome] of SECOES) {
      const idx = linhas.findIndex((l) => regex.test(l));
      if (idx < 0) erros.push(`checklist-uso-total.md: seção obrigatória ausente — ${nome} (use o template v6.9).`);
      else posicoes.set(chave, idx);
    }
    const ordem = SECOES.map(([c]) => c).filter((c) => posicoes.has(c));
    for (let i = 1; i < ordem.length; i++) {
      if (posicoes.get(ordem[i]) < posicoes.get(ordem[i - 1])) {
        erros.push(`checklist-uso-total.md: seção ${ordem[i]} fora de ordem (depois da seção ${ordem[i - 1]}).`);
      }
    }
    function linhasDaSecao(chave) {
      if (!posicoes.has(chave)) return [];
      const inicio = posicoes.get(chave);
      let fim = linhas.length;
      for (let i = inicio + 1; i < linhas.length; i++) {
        if (/^##\s+\d/.test(linhas[i])) { fim = i; break; }
      }
      return linhas.slice(inicio + 1, fim);
    }
    function checkboxesDaSecao(chave) {
      return linhasDaSecao(chave).filter((l) => /^\s*-\s*\[[ xX]\]/.test(l));
    }

    // Seção 0: perfil, perímetro, projeto, sinais.
    const sec0 = linhasDaSecao("0").join("\n");
    const mPerfil = sec0.match(/Perfil USO TOTAL declarado:\s*(DIFF|STANDARD|DEEP)\b/);
    if (!mPerfil || /DIFF\s*\/\s*STANDARD/.test(sec0)) {
      erros.push("checklist-uso-total.md seção 0: perfil não declarado (escreva DIFF, STANDARD ou DEEP, um só).");
    } else perfil = mPerfil[1];
    function campoSec0(rotulo, regex, minimo) {
      const m = sec0.match(regex);
      const valor = m ? m[1].replace(/\*\*/g, "").trim() : "";
      if (!valor || valor.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g, "").length < minimo || /\(obrigatório|\(sem declaração/.test(valor)) {
        erros.push(`checklist-uso-total.md seção 0: campo obrigatório vazio ou não resolvido — ${rotulo}.`);
        return "";
      }
      return valor;
    }
    campoSec0("Projeto / repo / commit", /Projeto \/ repo \/ commit:\s*(.+)/, 3);
    campoSec0("Perímetro", /Perímetro[^:\n]*:\s*(.+)/, 10);
    campoSec0("Data e auditor", /Data e auditor:\s*(.+)/, 5);
    campoSec0("Sinais procurados", /Sinais procurados[^:\n]*:\s*(.+)/, 15);
    if (!/validate-retrieval\.cjs/.test(sec0) || !/PASS/.test(sec0)) {
      erros.push("checklist-uso-total.md seção 0: validate-retrieval.cjs PASS não registrado antes da caça.");
    }

    // Linhas de checkbox: marca, veredito único, evidência com âncora.
    const evidencias = new Map();
    let secaoAtual = null;
    linhas.forEach((linha, i) => {
      const numero = i + 1;
      const mSec = linha.match(/^##\s+(\d+(?:\.\d+)?)(?:\.|\s)/);
      if (mSec) secaoAtual = mSec[1];
      if (linha.includes("[ ]")) {
        erros.push(`checklist-uso-total.md linha ${numero}: checkbox não marcado (em branco): "${linha.trim().slice(0, 120)}"`);
      }
      if (!/^\s*-\s*\[[xX]\]/.test(linha)) return;
      checkboxesMarcados += (linha.match(/\[x\]/gi) || []).length;
      const mEv = linha.match(/evidência:\s*(.+)$/i);
      const evidencia = mEv ? mEv[1].trim() : "";
      if (!mEv || evidencia.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g, "").length < 12) {
        erros.push(`checklist-uso-total.md linha ${numero}: sem evidência preenchida (evidência: âncora conferível do projeto): "${linha.trim().slice(0, 120)}"`);
      } else {
        if (!/[/.:`0-9]/.test(evidencia)) {
          erros.push(`checklist-uso-total.md linha ${numero}: evidência sem âncora (arquivo:linha, comando, fingerprint ou busca registrada): "${evidencia.slice(0, 80)}"`);
        }
        if (/^(ok|conferido|verificado|feito|sim|n\/a|aplicada)[.\s]*$/i.test(evidencia)) {
          erros.push(`checklist-uso-total.md linha ${numero}: evidência genérica não prova nada: "${evidencia.slice(0, 80)}"`);
        }
        const chave = evidencia.toLowerCase();
        evidencias.set(chave, (evidencias.get(chave) || 0) + 1);
      }
      if (secaoAtual === "0.1") {
        const semResolvido = /SIM\s*\/\s*NÃO/.test(linha);
        const temSim = /\bSIM\b/.test(linha);
        const temNao = /\bNÃO\b/.test(linha);
        if (semResolvido || temSim === temNao) {
          erros.push(`checklist-uso-total.md linha ${numero}: gatilho 0.1 sem SIM ou NÃO escolhido (um só): "${linha.trim().slice(0, 120)}"`);
        }
      } else if (secaoAtual !== "19") {
        const temAplicada = /\bAPLICADA\b/.test(linha);
        const temNA = /\bN\/A\b/.test(linha);
        if (temAplicada && temNA) {
          erros.push(`checklist-uso-total.md linha ${numero}: veredito não escolhido (APLICADA e N/A na mesma linha; apague o termo não escolhido): "${linha.trim().slice(0, 120)}"`);
        } else if (!temAplicada && !temNA) {
          erros.push(`checklist-uso-total.md linha ${numero}: sem veredito APLICADA ou N/A: "${linha.trim().slice(0, 120)}"`);
        } else if (temNA) {
          const depois = linha.slice(linha.indexOf("N/A") + 3).split(/evidência:/i)[0];
          const justificativa = depois.replace(/^[\s:;.,()\[\]—–*_`-]+/, "").replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9 ]/g, "").trim();
          if (justificativa.length < 20) {
            erros.push(`checklist-uso-total.md linha ${numero}: N/A sem justificativa própria do perímetro (mínimo de substância, não frase do template): "${linha.trim().slice(0, 120)}"`);
          }
        }
      }
    });
    for (const [ev, n] of evidencias) {
      if (n > 3) erros.push(`checklist-uso-total.md: evidência repetida ${n} vezes ("${ev.slice(0, 80)}") — copiar e colar não é cobertura.`);
    }
    if (checkboxesMarcados === 0) {
      erros.push("checklist-uso-total.md: nenhum checkbox marcado encontrado — o gate parece não preenchido.");
    }

    // Piso por seção: apagar linha ou seção reprova.
    for (const [chave, minimo] of Object.entries(MINIMOS_POR_SECAO)) {
      const marcadas = checkboxesDaSecao(chave).filter((l) => /\[x\]/i.test(l)).length;
      if (posicoes.has(chave) && marcadas < minimo) {
        erros.push(`checklist-uso-total.md: seção ${chave} com ${marcadas} linha(s) marcada(s), abaixo do piso ${minimo} do template — linha apagada é omissão.`);
      }
    }

    // Marcadores como checkbox dentro da própria seção.
    function exigirMarcadores(secao, codigos, nome) {
      const linhasSec = checkboxesDaSecao(secao);
      for (const codigo of codigos) {
        const re = new RegExp(`${codigo.replace("#", "#")}\\b`);
        if (!linhasSec.some((l) => re.test(l))) {
          erros.push(`checklist-uso-total.md: seção ${secao} sem o marcador obrigatório — ${nome} ${codigo} (checkbox dentro da seção; prosa não conta).`);
        }
      }
    }
    const faixa = (prefixo, total) => Array.from({ length: total }, (_, i) => `${prefixo}-${String(i + 1).padStart(2, "0")}`);
    exigirMarcadores("9", Array.from({ length: 9 }, (_, i) => `Item #${i + 1}`), "Fonte 8");
    exigirMarcadores("10", faixa("F9", 10), "Fonte 9");
    exigirMarcadores("11", faixa("F10", 6), "Fonte 10");
    exigirMarcadores("12", faixa("F11", 4), "Fonte 11");
    exigirMarcadores("13", faixa("F12", 26), "Fonte 12");
    exigirMarcadores("14", faixa("F13", 8), "Fonte 13");
    exigirMarcadores("15", faixa("F14", 11), "Fonte 14");
    exigirMarcadores("16", faixa("F15", 18), "Fonte 15");
    exigirMarcadores("17", Array.from({ length: 17 }, (_, i) => `Ref. ${24 + i}`), "Triagem");
    exigirMarcadores("21", faixa("PL", 10), "prova lógica");
    exigirMarcadores("22", faixa("PA", 10), "padrões públicos");
    exigirMarcadores("23", faixa("RT", 8), "reteste");
    exigirMarcadores("24", faixa("BP", 12), "prova Burp");
    exigirMarcadores("25", faixa("AR", 12), "arquitetura");
    exigirMarcadores("26", faixa("F16", 18), "Fonte 16");
    // Linhas de conteúdo das seções 20–25.
    const conteudo = [
      ["20", [["Ref. 66", /Ref\.\s*66\b/], ["Ref. 67", /Ref\.\s*67\b/], ["Ref. 68", /Ref\.\s*68\b/], ["Ref. 69", /Ref\.\s*69\b/],
        ["freshness.cjs", /freshness\.cjs/], ["validate-lifecycle.cjs", /validate-lifecycle\.cjs/], ["validate-seal.cjs", /validate-seal\.cjs/]]],
      ["21", [["Ref. 86", /Ref\.\s*86\b/], ["Ref. 87", /Ref\.\s*87\b/], ["contraexemplo", /contraexemplo/i],
        ["needs_validation", /needs_validation/], ["invariantes.json", /invariantes\.json/],
        ["validate-invariants.cjs", /validate-invariants\.cjs/], ["propriedade", /propriedade/i],
        ["fuzz", /fuzz/i], ["concorrência", /concorrência/i], ["diferencial", /diferencial/i]]],
      ["23", [["Ref. 90", /Ref\.\s*90\b/], ["caso que falhava", /caso que falhava/i],
        ["regressão completa", /regressão completa/i], ["tirar de vista", /tirad[oa] de vista|tirar de vista/i],
        ["corrigido_validado", /corrigido_validado/]]],
      ["24", [["Ref. 91", /Ref\.\s*91\b/], ["recon", /recon/i], ["IDOR", /IDOR/], ["OOB", /OOB/],
        ["invariante", /invariante/i], ["payload original", /payload original/i]]],
      ["25", [["Ref. 92", /Ref\.\s*92\b/], ["Zero Trust", /Zero Trust/], ["SLSA", /SLSA/],
        ["restauração testada", /restauração testada/i], ["invariante", /invariante/i]]],
      ["26", [["Refs. 93–94", /Refs\.\s*93[–-]94\b/], ["aplicabilidade", /aplicabilidade/i],
        ["evidência", /evidência/i], ["nenhuma alegação de conformidade sem evidência", /nenhuma alegação de conformidade sem evidência/i]]],
    ];
    for (const [secao, itens] of conteudo) {
      const linhasSec = checkboxesDaSecao(secao);
      for (const [nome, regex] of itens) {
        if (!linhasSec.some((l) => regex.test(l))) {
          erros.push(`checklist-uso-total.md: seção ${secao} sem a linha obrigatória — ${nome} (checkbox dentro da seção).`);
        }
      }
    }

    // Refs. 01–94 citadas em linha marcada.
    const linhasMarcadas = linhas.filter((l) => /^\s*-\s*\[[xX]\]/.test(l));
    for (let ref = 1; ref <= 94; ref++) {
      const re = new RegExp(`Ref\\.\\s*0?${ref}\\b`);
      const cobertaPorFaixa = linhasMarcadas.some((l) => {
        for (const m of l.matchAll(/Refs\.\s*(\d+)\s*[–-]\s*(\d+)/g)) {
          if (ref >= Number(m[1]) && ref <= Number(m[2])) return true;
        }
        return false;
      });
      if (!cobertaPorFaixa && !linhasMarcadas.some((l) => re.test(l))) {
        erros.push(`checklist-uso-total.md: Ref. ${String(ref).padStart(2, "0")} sem linha cobrada no gate — referência omitida.`);
      }
    }

    // Gatilhos SIM em DIFF exigem registro de onde subiu.
    const linhas01 = linhasDaSecao("0.1");
    const algumSim = linhas01.some((l) => /^\s*-\s*\[[xX]\]/.test(l) && /\bSIM\b/.test(l) && !/SIM\s*\/\s*NÃO/.test(l));
    if (perfil === "DIFF" && algumSim) {
      const registro = linhas01.find((l) => /Gatilhos disparados/.test(l));
      const valor = registro ? registro.split(":").slice(1).join(":").trim() : "";
      if (valor.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g, "").length < 15) {
        erros.push("checklist-uso-total.md seção 0.1: gatilho SIM em DIFF sem registro de onde a superfície foi auditada em STANDARD.");
      }
    }

    // Seção 19: só o bloco do perfil, veredito coerente.
    const sec19 = linhasDaSecao("19");
    const temDiff = linhas.some((l) => /^###\s+19-DIFF\b/.test(l));
    const temStd = linhas.some((l) => /^###\s+19-STANDARD\b/.test(l));
    if (perfil === "DIFF") {
      if (!temDiff) erros.push("checklist-uso-total.md seção 19: bloco 19-DIFF ausente para perfil DIFF.");
      if (temStd) erros.push("checklist-uso-total.md seção 19: bloco STANDARD/DEEP presente em auditoria DIFF — apague o bloco que não é o seu perfil.");
      const marcadas = sec19.filter((l) => /\[x\]/i.test(l)).length;
      if (temDiff && marcadas < 5) erros.push(`checklist-uso-total.md seção 19-DIFF com ${marcadas} linha(s), abaixo do piso 5.`);
      if (!/Veredito do gate \(mudança\):\*\*\s*MUDANÇA COMPLETA\b/.test(sec19.join("\n")) || /MUDANÇA INCOMPLETA/.test(sec19.join("\n"))) {
        erros.push("checklist-uso-total.md seção 19: veredito DIFF deve ser MUDANÇA COMPLETA para gate PASS (nunca COMPLETA do projeto).");
      }
    } else if (perfil === "STANDARD" || perfil === "DEEP") {
      if (!temStd) erros.push(`checklist-uso-total.md seção 19: bloco 19-STANDARD/DEEP ausente para perfil ${perfil}.`);
      if (temDiff) erros.push(`checklist-uso-total.md seção 19: bloco DIFF presente em auditoria ${perfil} — apague o bloco que não é o seu perfil.`);
      const soDeep = sec19.filter((l) => /\(Só DEEP\)/.test(l) && /\[x\]/i.test(l)).length;
      if (perfil === "STANDARD" && sec19.some((l) => /\(Só DEEP\)/.test(l))) {
        erros.push("checklist-uso-total.md seção 19: linhas (Só DEEP) presentes em STANDARD — apague, não tique o que não fez.");
      }
      if (perfil === "DEEP" && soDeep < 2) {
        erros.push("checklist-uso-total.md seção 19: DEEP sem as 2 linhas (Só DEEP) marcadas — DEEP não é STANDARD com outro nome.");
      }
      const marcadas = sec19.filter((l) => /\[x\]/i.test(l)).length;
      const piso19 = perfil === "DEEP" ? 3 : 1;
      if (temStd && marcadas < piso19) erros.push(`checklist-uso-total.md seção 19 com ${marcadas} linha(s), abaixo do piso ${piso19} para ${perfil}.`);
      if (!/Veredito do gate \(projeto\):\*\*\s*COMPLETA\b/.test(sec19.join("\n")) || /INCOMPLETA/.test(sec19.join("\n"))) {
        erros.push(`checklist-uso-total.md seção 19: veredito ${perfil} deve ser COMPLETA para gate PASS.`);
      }
    }
  }

  let itensWH = 0;
  if (checklist !== null) itensWH = validarMetodologiaWeb(pasta, checklist, erros);

  // findings.json — enum, substância mínima, fingerprints únicos.
  const findings = lerArrayJson(pasta, "findings.json", erros);
  const fingerprints = new Map();
  if (findings !== null) {
    findings.forEach((f, i) => {
      if (!f || typeof f !== "object" || Array.isArray(f)) {
        erros.push(`findings.json índice ${i}: registro não é objeto.`);
        return;
      }
      const rotulo = f.fingerprint || `índice ${i}`;
      if (!["confirmed", "needs_validation", "rejected"].includes(f.verdict)) {
        erros.push(`findings.json: registro "${rotulo}" com verdict fora do enum (confirmed/needs_validation/rejected): ${JSON.stringify(f.verdict)}.`);
      }
      if (typeof f.fingerprint !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._:/@+-]*$/.test(f.fingerprint)) {
        erros.push(`findings.json índice ${i}: fingerprint ausente ou inválido.`);
      } else if (fingerprints.has(f.fingerprint)) {
        erros.push(`findings.json: fingerprint duplicado "${f.fingerprint}".`);
      } else fingerprints.set(f.fingerprint, f);
      if (!textoUtil(f.title)) erros.push(`findings.json: registro "${rotulo}" sem título com substância.`);
      if (f.verdict === "confirmed") {
        const sev = f.severity && (f.severity.overall_severity || f.severity);
        if (!["critical", "high", "medium", "low", "info", "informational"].includes(String(sev).toLowerCase())) {
          erros.push(`findings.json: confirmed "${rotulo}" sem severidade válida.`);
        }
        if (!Array.isArray(f.trace) || f.trace.length === 0) erros.push(`findings.json: confirmed "${rotulo}" sem trace (traço do ataque).`);
        if (!Array.isArray(f.evidence) || f.evidence.length === 0) erros.push(`findings.json: confirmed "${rotulo}" sem evidence.`);
        if (!textoUtil(f.root_cause)) erros.push(`findings.json: confirmed "${rotulo}" sem root_cause com substância.`);
      }
      if (f.verdict === "needs_validation") {
        if (Object.prototype.hasOwnProperty.call(f, "severity") && f.severity !== null && f.severity !== undefined) {
          erros.push(`findings.json: needs_validation "${rotulo}" contém severity — needs_validation nunca recebe severidade.`);
        }
        if (!Array.isArray(f.blockers) || f.blockers.length === 0) erros.push(`findings.json: needs_validation "${rotulo}" sem blockers (fato exato que falta).`);
        if (!f.validation_plan || typeof f.validation_plan !== "object") erros.push(`findings.json: needs_validation "${rotulo}" sem validation_plan.`);
      }
      if (f.verdict === "rejected" && !textoUtil(f.reason)) {
        erros.push(`findings.json: rejected "${rotulo}" sem reason da refutação.`);
      }
    });
  }

  // coverage-ledger.json — não vazio, terminal, amarrado aos findings.
  const ledger = lerArrayJson(pasta, "coverage-ledger.json", erros);
  if (ledger !== null) {
    if (ledger.length === 0) {
      erros.push("coverage-ledger.json: ledger vazio — cobertura sem unidade registrada é omissão silenciosa.");
    }
    const fingerprintsNoLedger = new Set();
    ledger.forEach((u, i) => {
      if (!u || typeof u !== "object" || Array.isArray(u)) {
        erros.push(`coverage-ledger.json índice ${i}: unidade não é objeto.`);
        return;
      }
      const rotulo = u.coverage_id || `índice ${i}`;
      if (!textoUtil(u.coverage_id) && typeof u.coverage_id !== "string") {
        erros.push(`coverage-ledger.json índice ${i}: coverage_id ausente.`);
      }
      if (["planned", "in_progress", "deferred"].includes(u.status)) {
        erros.push(`coverage-ledger.json: unidade "${rotulo}" com status ${u.status} — gate PASS exige unidade terminal (covered/candidate/blocked/not_applicable/out_of_scope).`);
      } else if (!["covered", "candidate", "blocked", "not_applicable", "out_of_scope"].includes(u.status)) {
        erros.push(`coverage-ledger.json: unidade "${rotulo}" com status inválido: ${JSON.stringify(u.status)}.`);
      }
      if (u.status === "covered" && (!Array.isArray(u.reviewed_paths) || u.reviewed_paths.length === 0)) {
        erros.push(`coverage-ledger.json: unidade covered "${rotulo}" sem reviewed_paths — coberta sem caminho revisado não prova cobertura.`);
      }
      if (u.status === "blocked" && (!Array.isArray(u.unresolved) || u.unresolved.length === 0)) {
        erros.push(`coverage-ledger.json: unidade blocked "${rotulo}" sem unresolved declarado.`);
      }
      const resultados = Array.isArray(u.result_fingerprints) ? u.result_fingerprints : [];
      if (u.status === "candidate" && resultados.length === 0) {
        erros.push(`coverage-ledger.json: unidade candidate "${rotulo}" sem result_fingerprints.`);
      }
      for (const fp of resultados) {
        fingerprintsNoLedger.add(fp);
        if (findings !== null && !fingerprints.has(fp)) {
          erros.push(`coverage-ledger.json: unidade "${rotulo}" aponta fingerprint inexistente em findings.json: "${fp}".`);
        }
      }
    });
    if (findings !== null) {
      for (const [fp, f] of fingerprints) {
        if ((f.verdict === "confirmed" || f.verdict === "needs_validation") && !fingerprintsNoLedger.has(fp)) {
          erros.push(`findings.json: ${f.verdict} "${fp}" sem unidade no coverage-ledger — achado sem cobertura registrada.`);
        }
      }
    }
  }

  // estado-auditoria.json — coerente com gate e perfil.
  const estado = lerJson(pasta, "estado-auditoria.json", erros);
  if (estado !== null) {
    if (!estado || typeof estado !== "object" || Array.isArray(estado)) {
      erros.push("estado-auditoria.json: o topo deve ser um objeto.");
    } else {
      if (perfil && estado.perfil !== perfil) {
        erros.push(`estado-auditoria.json: perfil "${estado.perfil}" diverge do gate "${perfil}".`);
      }
      if (estado.versaoSkill !== VERSAO_SKILL) {
        erros.push(`estado-auditoria.json: versaoSkill "${estado.versaoSkill}" diverge da skill atual ${VERSAO_SKILL}.`);
      }
      const fontes = Array.isArray(estado.fontesPassadas) ? estado.fontesPassadas : [];
      const numeros = new Set(fontes.map((f) => {
        const m = String(f).match(/(\d+)/);
        return m ? Number(m[1]) : NaN;
      }));
      for (let fonte = 1; fonte <= 16; fonte++) {
        if (!numeros.has(fonte)) erros.push(`estado-auditoria.json: fontesPassadas sem a Fonte ${fonte} — fonte omitida no estado.`);
      }
      if (Array.isArray(estado.pendencias) && estado.pendencias.length > 0) {
        erros.push("estado-auditoria.json: pendencias abertas com gate PASS — feche ou declare a auditoria incompleta.");
      }
      if (!estado.escopo || !textoUtil(estado.escopo.perimetro)) {
        erros.push("estado-auditoria.json: escopo.perimetro vazio ou sem substância.");
      }
    }
  }

  return {
    ok: erros.length === 0,
    erros,
    resumo: {
      checkboxesMarcados,
      itensWH,
      perfil,
      findings: findings ? findings.length : null,
      unidadesLedger: ledger ? ledger.length : null,
    },
  };
}

const AJUDA = [
  "Uso: node scripts/validate-gate.cjs <pasta-da-auditoria>",
  "A pasta deve conter checklist-uso-total.md (preenchido), findings.json, coverage-ledger.json e estado-auditoria.json; com superfície web/API, também checklist-metodologia-web.md preenchido (WH-1 a WH-13).",
  "Exit 0 com PASS quando o gate de 26 seções está completo sem omissão silenciosa; exit 1 com FAIL e um motivo por linha.",
  LIMITE,
].join("\n");

function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && (args[0] === "--help" || args[0] === "-h")) {
    console.log(AJUDA);
    process.exit(0);
  }
  if (args.length > 1 || (args[0] && args[0].startsWith("-"))) {
    console.error(`FAIL: uso inválido: ${args.join(" ")}. Passe só a pasta da auditoria, sem opções.`);
    console.error(AJUDA);
    process.exit(1);
  }
  const pasta = args[0];
  if (!pasta) {
    console.error(AJUDA);
    process.exit(1);
  }
  if (!fs.existsSync(pasta) || !fs.statSync(pasta).isDirectory()) {
    console.error(`FAIL: a pasta indicada não existe ou não é uma pasta: ${pasta}.`);
    console.error(LIMITE);
    process.exit(1);
  }
  const resultado = validarGate(pasta);
  if (!resultado.ok) {
    console.error(`FAIL: gate incompleto ou inconsistente — ${resultado.erros.length} problema(s):`);
    for (const erro of resultado.erros) console.error(`- ${erro}`);
    console.error(LIMITE);
    process.exit(1);
  }
  console.log(
    `PASS: gate completo sem omissão silenciosa — perfil ${resultado.resumo.perfil}, ${resultado.resumo.checkboxesMarcados} checkbox(es) marcados com evidência, ` +
      `findings.json com ${resultado.resumo.findings} registro(s), coverage-ledger.json com ${resultado.resumo.unidadesLedger} unidade(s) terminal(is), estado coerente.`
  );
  console.log(LIMITE);
  process.exit(0);
}

if (require.main === module) main();

module.exports = { validarGate, validarMetodologiaWeb, MINIMOS_POR_SECAO, WH_ITENS, DP_ITENS, VERSAO_SKILL };
