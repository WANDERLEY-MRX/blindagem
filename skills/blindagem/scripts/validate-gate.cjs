#!/usr/bin/env node

/**
 * validate-gate.cjs — Validador formal do gate USO TOTAL (blindagem, v6.5.1).
 *
 * Uso: node scripts/validate-gate.cjs <pasta-da-auditoria>
 * A pasta deve conter: checklist-uso-total.md (preenchido), findings.json e
 * coverage-ledger.json.
 *
 * O que ele prova: apenas CONSISTÊNCIA e COMPLETUDE FORMAL dos registros —
 * nenhuma linha de checkbox em branco, todo N/A com justificativa na mesma
 * linha, nenhum needs_validation com severidade, as seções obrigatórias das
 * Fontes 5–15, a seção 20 (prova, frescor e selo) com as linhas
 * Ref. 66–69 e validate-seal.cjs e a seção 21 (prova lógica, Refs. 86–87;
 * gate de 25 seções desde a v6.5.1) com os marcadores PL-01 a PL-10 e as
 * linhas obrigatórias (Ref. 86, Ref. 87, invariantes.json,
 * validate-invariants.cjs, regra dura needs_validation, contraexemplo e as
 * receitas propriedade/fuzz/concorrência/diferencial) como checkbox dentro
 * da própria seção, cada um dos 9 itens da Fonte 8 e cada um
 * dos 10 domínios da Fonte 9 (F9-01 a F9-10) presentes, e os
 * dois JSONs existindo como arrays válidos. Ele NÃO prova que a caça foi bem
 * feita, não substitui os validadores da Cloudflare (formato dos registros) nem
 * a validação adversarial — e não prova que o projeto está seguro.
 *
 * Segurança do próprio script: usa somente fs/path (sem rede, sem exec,
 * sem eval, sem leitura de variáveis de ambiente). Só lê os três arquivos
 * da pasta indicada.
 */

const fs = require("fs");
const path = require("path");

const LIMITE =
  "Limite: este validador prova apenas consistência e completude formal dos registros; " +
  "não prova que a caça foi bem feita, não substitui os validadores da Cloudflare " +
  "nem a validação adversarial, e não prova que o projeto está seguro.";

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

function lerArrayJson(pasta, nome, erros) {
  const texto = lerArquivo(pasta, nome, erros);
  if (texto === null) return null;
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch (e) {
    erros.push(`${nome}: JSON inválido — ${e.message}`);
    return null;
  }
  if (!Array.isArray(dados)) {
    erros.push(`${nome}: o topo do arquivo deve ser um array (recebido: ${typeof dados}).`);
    return null;
  }
  return dados;
}

// Uma linha "tem justificativa depois do N/A" quando, após algum "N/A" da
// linha, sobra texto com pelo menos 5 letras/dígitos que não seja só a
// palavra "justificado(a)" nem pontuação/formatação. Regra conservadora e
// determinística: a justificativa precisa vir DEPOIS do N/A na mesma linha
// (ex.: "N/A: sem Supabase, nenhum pacote @supabase no package.json" ou
// "N/A sem BaaS"). Justificativa ANTES do N/A não é detectada — limitação
// conhecida e declarada.
function temJustificativaAposNA(linha) {
  const ocorrencias = [...linha.matchAll(/N\/A/g)];
  for (const oc of ocorrencias) {
    let resto = linha.slice(oc.index + oc[0].length);
    resto = resto.replace(/^[\s:;.,()\[\]—–*_`-]+/, "");
    resto = resto.replace(/^justificad[oa]\b/i, "");
    resto = resto.replace(/^[\s:;.,()\[\]—–*_`-]+/, "");
    const letras = resto.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g, "");
    if (letras.length >= 5) return true;
  }
  return false;
}

function validarGate(pasta) {
  const erros = [];

  // 1) checklist-uso-total.md — checkboxes e N/A
  const checklist = lerArquivo(pasta, "checklist-uso-total.md", erros);
  let checkboxesMarcados = 0;
  if (checklist !== null) {
    const linhas = checklist.split(/\r?\n/);
    linhas.forEach((linha, i) => {
      const numero = i + 1;
      if (linha.includes("[ ]")) {
        erros.push(
          `checklist-uso-total.md linha ${numero}: checkbox não marcado (em branco): "${linha.trim().slice(0, 120)}"`
        );
      }
      const marcados = linha.match(/\[x\]/gi);
      if (marcados) checkboxesMarcados += marcados.length;
      if (/\[x\]/i.test(linha) && /N\/A/.test(linha) && !temJustificativaAposNA(linha)) {
        erros.push(
          `checklist-uso-total.md linha ${numero}: item marcado como N/A sem justificativa escrita na mesma linha (depois do N/A): "${linha.trim().slice(0, 120)}"`
        );
      }
    });
    if (checkboxesMarcados === 0) {
      erros.push("checklist-uso-total.md: nenhum checkbox marcado encontrado — o gate parece não preenchido.");
    }
    const secoesObrigatorias = [
      ["Fonte 5 — Trail of Bits", /^##\s+\d+\.\s+Fonte 5\b/m],
      ["Fonte 6 — revisão de código/PR/arquitetura", /^##\s+\d+\.\s+Fonte 6\b/m],
      ["Fonte 7 — catálogo", /^##\s+\d+\.\s+Fonte 7\b/m],
      ["Fonte 8 — Top 9 da Snyk", /^##\s+\d+\.\s+Fonte 8\b/m],
      ["Fonte 9 — segurança ofensiva", /^##\s+\d+\.\s+Fonte 9\b/m],
      ["Fonte 10 — Claude-BugHunter", /^##\s+\d+\.\s+Fonte 10\b/m],
      ["Fonte 11 — Supabase oficial", /^##\s+\d+\.\s+Fonte 11\b/m],
      ["Fonte 12 — agentes/skills/MCP", /^##\s+\d+\.\s+Fonte 12\b/m],
      ["Fonte 13 — auditoria de qualidade de código", /^##\s+\d+\.\s+Fonte 13\b/m],
      ["Fonte 14 — cânone de livros", /^##\s+\d+\.\s+Fonte 14\b/m],
      ["Fonte 15 — Web Security Review", /^##\s+\d+\.\s+Fonte 15\b/m],
      ["Triagens Refs. 24–40", /^##\s+\d+\.\s+Triagens\b/m],
      ["Fechamento", /^##\s+\d+\.\s+Fechamento\b/m],
      ["Fechamento por perfil", /^##\s+\d+\.\s+Fechamento por perfil\b/m],
      ["Prova, frescor e selo (seção 20)", /^##\s+\d+\.\s+Prova,\s+frescor\s+e\s+selo\b/m],
      ["Prova lógica (seção 21)", /^##\s+21\.\s+Prova\s+lógica\b/m],
      ["Padrões públicos de agências (seção 22)", /^##\s+22\.\s+Padrões\s+públicos\b/m],
      ["Reteste e fechamento (seção 23)", /^##\s+23\.\s+Reteste\b/m],
      ["Prova contra Burp Suite (seção 24)", /^##\s+24\.\s+Prova contra Burp\b/m],
      ["Arquitetura de segurança avançada (seção 25)", /^##\s+25\.\s+Arquitetura\b/m],
    ];
    for (const [nome, regex] of secoesObrigatorias) {
      if (!regex.test(checklist)) {
        erros.push(`checklist-uso-total.md: seção obrigatória ausente — ${nome} (use o template v6.5).`);
      }
    }
    // Fonte 8 item por item: os 9 itens precisam existir como linhas do gate;
    // checkbox em branco e N/A sem justificativa já reprovam acima.
    for (let item = 1; item <= 9; item++) {
      const reItem = new RegExp(`Item #${item}\\b`);
      if (!reItem.test(checklist)) {
        erros.push(`checklist-uso-total.md: item obrigatório ausente — Fonte 8 item #${item} (marque APLICADA ou N/A justificado; use o template v6.5).`);
      }
    }
    // Fonte 9 domínio a domínio (desde a v5.1.0): os 10 códigos F9-01..F9-10 precisam
    // existir como linhas do gate; checkbox em branco e N/A sem justificativa
    // já reprovam acima.
    for (let dominio = 1; dominio <= 10; dominio++) {
      const codigo = `F9-${String(dominio).padStart(2, "0")}`;
      const reDominio = new RegExp(`${codigo}\\b`);
      if (!reDominio.test(checklist)) {
        erros.push(`checklist-uso-total.md: domínio obrigatório ausente — Fonte 9 ${codigo} (marque APLICADA ou N/A justificado; use o template v6.5).`);
      }
    }
    // Fontes 10-15 linha a linha: F10-01..06, F11-01..04, F12-01..26, F13-01..08, F14-01..10, F15-01..18.
    for (const [prefixo, total, nome] of [["F10", 6, "Fonte 10"], ["F11", 4, "Fonte 11"], ["F12", 26, "Fonte 12"], ["F13", 8, "Fonte 13"], ["F14", 10, "Fonte 14"], ["F15", 18, "Fonte 15"]]) {
      for (let n = 1; n <= total; n++) {
        const codigo = `${prefixo}-${String(n).padStart(2, "0")}`;
        if (!new RegExp(`${codigo}\\b`).test(checklist)) {
          erros.push(`checklist-uso-total.md: linha obrigatória ausente — ${nome} ${codigo} (marque APLICADA ou N/A justificado; use o template v6.5).`);
        }
      }
    }
    // Seção 20 (prova, frescor e selo, desde a v5.0.0; renumerada com as Fontes 13–15): linhas obrigatórias em checkbox — Ref. 66–69, frescor e
    // validadores de ciclo de vida e de selo. Precisa estar em linha de checkbox
    // do próprio gate (não basta citar o termo em prosa).
    const linhasChecklist = checklist.split(/\r?\n/);
    const inicio13 = linhasChecklist.findIndex((l) => /^##\s+\d+\.\s+Prova,\s+frescor\s+e\s+selo\b/.test(l));
    if (inicio13 >= 0) {
      let fim13 = linhasChecklist.length;
      for (let i = inicio13 + 1; i < linhasChecklist.length; i++) {
        if (/^##\s+/.test(linhasChecklist[i])) {
          fim13 = i;
          break;
        }
      }
      const linhas13 = linhasChecklist
        .slice(inicio13 + 1, fim13)
        .filter((l) => /^\s*-\s*\[[ xX]\]/.test(l));
      const itens13 = [
        ["Ref. 66 (cânone)", /Ref\.\s*66\b/],
        ["Ref. 67 (estado da arte e frescor)", /Ref\.\s*67\b/],
        ["Ref. 68 (prova e ciclo de vida)", /Ref\.\s*68\b/],
        ["Ref. 69 (sandbox)", /Ref\.\s*69\b/],
        ["frescor executável (scripts/freshness.cjs)", /freshness\.cjs/],
        ["ciclo de vida executável (scripts/validate-lifecycle.cjs)", /validate-lifecycle\.cjs/],
        ["validador do selo (scripts/validate-seal.cjs)", /validate-seal\.cjs/],
      ];
      for (const [nome, regex] of itens13) {
        if (!linhas13.some((l) => regex.test(l))) {
          erros.push(
            `checklist-uso-total.md: seção 20 sem a linha obrigatória — ${nome} (use o template v6.5; a linha precisa ser checkbox).`
          );
        }
      }
    }
    // Seção 21 (prova lógica, Refs. 86–87, desde a v6.5.1; gate de 25 seções):
    // marcadores PL-01 a PL-10 (PL = prova lógica, mesmo padrão dos marcadores
    // F9/F10 das fontes) e linhas de conteúdo obrigatórias, todos como checkbox
    // DENTRO da seção 21 — citar o termo em prosa ou em outra seção não basta.
    // Checkbox em branco e N/A sem justificativa já reprovam acima.
    const inicio21 = linhasChecklist.findIndex((l) => /^##\s+21\.\s+Prova\s+lógica\b/.test(l));
    if (inicio21 >= 0) {
      let fim21 = linhasChecklist.length;
      for (let i = inicio21 + 1; i < linhasChecklist.length; i++) {
        if (/^##\s+/.test(linhasChecklist[i])) {
          fim21 = i;
          break;
        }
      }
      const linhas21 = linhasChecklist
        .slice(inicio21 + 1, fim21)
        .filter((l) => /^\s*-\s*\[[ xX]\]/.test(l));
      for (let n = 1; n <= 10; n++) {
        const codigo = `PL-${String(n).padStart(2, "0")}`;
        if (!linhas21.some((l) => new RegExp(`${codigo}\\b`).test(l))) {
          erros.push(
            `checklist-uso-total.md: seção 21 sem o marcador obrigatório — prova lógica ${codigo} (marque APLICADA ou N/A justificado; use o template v6.5; a linha precisa ser checkbox dentro da seção 21).`
          );
        }
      }
      const itens21 = [
        ["Ref. 86 (regra formal por achado)", /Ref\.\s*86\b/],
        ["Ref. 87 (receitas de prova)", /Ref\.\s*87\b/],
        ["contraexemplo procurado e resultado", /contraexemplo/i],
        ["regra dura (sem regra formal, needs_validation)", /needs_validation/],
        ["invariantes executáveis (invariantes.json)", /invariantes\.json/],
        ["validador de invariantes (scripts/validate-invariants.cjs)", /validate-invariants\.cjs/],
        ["receita de propriedade (Ref. 87)", /propriedade/i],
        ["receita de fuzz (Ref. 87)", /fuzz/i],
        ["receita de concorrência (Ref. 87)", /concorrência/i],
        ["receita diferencial (Ref. 87)", /diferencial/i],
      ];
    const inicio22 = linhasChecklist.findIndex((l) => /^##\s+22\.\s+Padrões\s+públicos\b/.test(l));
    if (inicio22 >= 0) {
      const fim22 = linhasChecklist.findIndex((l, i) => i > inicio22 && /^##\s+/.test(l));
      const linhas22 = linhasChecklist.slice(inicio22 + 1, fim22 < 0 ? linhasChecklist.length : fim22).filter((l) => /^\s*- \[[ xX]\]/.test(l));
      for (let n = 1; n <= 10; n++) {
        const codigo = `PA-${String(n).padStart(2, "0")}`;
        if (!linhas22.some((l) => new RegExp(`${codigo}\\b`).test(l))) {
          erros.push(`checklist-uso-total.md: seção 22 sem o marcador obrigatório — padrões públicos ${codigo} (marque APLICADA ou N/A justificado; use o template v6.5; a linha precisa ser checkbox dentro da seção 22).`);
        }
      }
    }
    const inicio23 = linhasChecklist.findIndex((l) => /^##\s+23\.\s+Reteste\b/.test(l));
    if (inicio23 >= 0) {
      const fim23 = linhasChecklist.findIndex((l, i) => i > inicio23 && /^##\s+/.test(l));
      const linhas23 = linhasChecklist.slice(inicio23 + 1, fim23 < 0 ? linhasChecklist.length : fim23).filter((l) => /^\s*- \[[ xX]\]/.test(l));
      for (let n = 1; n <= 8; n++) {
        const codigo = `RT-${String(n).padStart(2, "0")}`;
        if (!linhas23.some((l) => new RegExp(`${codigo}\\b`).test(l))) {
          erros.push(`checklist-uso-total.md: seção 23 sem o marcador obrigatório — reteste ${codigo} (marque APLICADA ou N/A justificado; use o template v6.5; a linha precisa ser checkbox dentro da seção 23).`);
        }
      }
      const itens23 = [
        ["Ref. 90 (reteste)", /Ref\.\s*90\b/],
        ["caso que falhava reexecutado", /caso que falhava/i],
        ["regressão completa do escopo", /regressão completa/i],
        ["tirar de vista não fecha", /tirado de vista|tirar de vista/i],
        ["corrigido_validado só com reteste", /corrigido_validado/],
      ];
      for (const [nome, regex] of itens23) {
        if (!linhas23.some((l) => regex.test(l))) {
          erros.push(`checklist-uso-total.md: seção 23 sem a linha obrigatória — ${nome} (use o template v6.5; a linha precisa ser checkbox dentro da seção 23).`);
        }
      }
    }
    const inicio24 = linhasChecklist.findIndex((l) => /^##\s+24\.\s+Prova contra Burp\b/.test(l));
    if (inicio24 >= 0) {
      const fim24 = linhasChecklist.findIndex((l, i) => i > inicio24 && /^##\s+/.test(l));
      const linhas24 = linhasChecklist.slice(inicio24 + 1, fim24 < 0 ? linhasChecklist.length : fim24).filter((l) => /^\s*- \[[ xX]\]/.test(l));
      for (let n = 1; n <= 12; n++) {
        const codigo = `BP-${String(n).padStart(2, "0")}`;
        if (!linhas24.some((l) => new RegExp(`${codigo}\\b`).test(l))) {
          erros.push(`checklist-uso-total.md: seção 24 sem o marcador obrigatório — prova Burp ${codigo} (marque APLICADA ou N/A justificado; use o template v6.5; a linha precisa ser checkbox dentro da seção 24).`);
        }
      }
      const itens24 = [
        ["Ref. 91 (prova Burp)", /Ref\.\s*91\b/],
        ["recon e mapa de superfície", /recon/i],
        ["IDOR BOLA BFLA", /IDOR/],
        ["OOB Collaborator", /OOB/],
        ["invariante e matriz de autorização", /invariante/i],
        ["reteste do payload original", /payload original/i],
      ];
      for (const [nome, regex] of itens24) {
        if (!linhas24.some((l) => regex.test(l))) {
          erros.push(`checklist-uso-total.md: seção 24 sem a linha obrigatória — ${nome} (use o template v6.5; a linha precisa ser checkbox dentro da seção 24).`);
        }
      }
    }
    const inicio25 = linhasChecklist.findIndex((l) => /^##\s+25\.\s+Arquitetura\b/.test(l));
    if (inicio25 >= 0) {
      const linhas25 = linhasChecklist.slice(inicio25 + 1).filter((l) => /^\s*- \[[ xX]\]/.test(l));
      for (let n = 1; n <= 12; n++) {
        const codigo = `AR-${String(n).padStart(2, "0")}`;
        if (!linhas25.some((l) => new RegExp(`${codigo}\\b`).test(l))) {
          erros.push(`checklist-uso-total.md: seção 25 sem o marcador obrigatório — arquitetura ${codigo} (marque APLICADA ou N/A justificado; use o template v6.5; a linha precisa ser checkbox dentro da seção 25).`);
        }
      }
      const itens25 = [
        ["Ref. 92 (arquitetura)", /Ref\.\s*92\b/],
        ["Zero Trust e MFA", /Zero Trust/],
        ["supply chain SLSA", /SLSA/],
        ["restauração testada", /restauração testada/i],
        ["invariante exercitado", /invariante/i],
      ];
      for (const [nome, regex] of itens25) {
        if (!linhas25.some((l) => regex.test(l))) {
          erros.push(`checklist-uso-total.md: seção 25 sem a linha obrigatória — ${nome} (use o template v6.5; a linha precisa ser checkbox dentro da seção 25).`);
        }
      }
    }
      for (const [nome, regex] of itens21) {
        if (!linhas21.some((l) => regex.test(l))) {
          erros.push(
            `checklist-uso-total.md: seção 21 sem a linha obrigatória — ${nome} (use o template v6.5; a linha precisa ser checkbox dentro da seção 21).`
          );
        }
      }
    }
  }

  // 2) findings.json — array válido + needs_validation sem severidade
  const findings = lerArrayJson(pasta, "findings.json", erros);
  if (findings !== null) {
    findings.forEach((f, i) => {
      if (f && typeof f === "object" && f.verdict === "needs_validation") {
        if (Object.prototype.hasOwnProperty.call(f, "severity") && f.severity !== null && f.severity !== undefined) {
          const rotulo = f.fingerprint || f.title || `índice ${i}`;
          erros.push(
            `findings.json: registro needs_validation "${rotulo}" contém o campo severity — needs_validation nunca recebe severidade (taxonomia-mestra da skill).`
          );
        }
      }
    });
  }

  // 3) coverage-ledger.json — array válido
  const ledger = lerArrayJson(pasta, "coverage-ledger.json", erros);

  return {
    ok: erros.length === 0,
    erros,
    resumo: {
      checkboxesMarcados,
      findings: findings ? findings.length : null,
      unidadesLedger: ledger ? ledger.length : null,
    },
  };
}

const AJUDA = [
  "Uso: node scripts/validate-gate.cjs <pasta-da-auditoria>",
  "A pasta deve conter checklist-uso-total.md (preenchido), findings.json e coverage-ledger.json.",
  "Exit 0 com PASS quando o gate de 25 seções está formalmente completo; exit 1 com FAIL e um motivo por linha.",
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
    console.error("Uso: node scripts/validate-gate.cjs <pasta-da-auditoria>");
    console.error("A pasta deve conter checklist-uso-total.md, findings.json e coverage-ledger.json.");
    console.error(LIMITE);
    process.exit(1);
  }
  if (!fs.existsSync(pasta) || !fs.statSync(pasta).isDirectory()) {
    console.error(`FAIL: a pasta indicada não existe ou não é uma pasta: ${pasta}. Confira o caminho e se ela contém checklist-uso-total.md, findings.json e coverage-ledger.json.`);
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
    `PASS: gate formalmente completo — ${resultado.resumo.checkboxesMarcados} checkbox(es) marcados e nenhum em branco no checklist, ` +
      `findings.json válido com ${resultado.resumo.findings} registro(s), coverage-ledger.json válido com ${resultado.resumo.unidadesLedger} unidade(s).`
  );
  console.log(LIMITE);
  process.exit(0);
}

if (require.main === module) {
  main();
}

module.exports = { validarGate };
