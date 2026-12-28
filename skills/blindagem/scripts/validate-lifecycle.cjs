#!/usr/bin/env node
// validate-lifecycle.cjs — valida o ciclo de vida de achados (achados-lifecycle.json) contra
// findings.json (blindagem, v5.0.0).
// Uso: node scripts/validate-lifecycle.cjs <pasta-da-auditoria> [--json]
// A pasta deve conter: findings.json e achados-lifecycle.json.
//
// O que prova: o ciclo de vida é bem formado e coerente com os vereditos de findings.json —
// fingerprints existem, não há duplicata, estados e transições são permitidos, o histórico é
// encadeado (aberto → ... → estado final), risco aceito tem aprovador/justificativa/data_revisao
// e corrigido_validado tem evidência, reteste do caso que falhava e regressão do escopo (Ref. 90). NÃO prova que a correção foi bem feita, nem que o
// relatório está correto, nem que o projeto está seguro.
// Segurança: usa somente fs/path; sem rede, sem exec, sem eval, sem env. Só lê os dois JSONs.
"use strict";

const fs = require("fs");
const path = require("path");

const ESTADOS = [
  "aberto",
  "em_correcao",
  "corrigido_nao_validado",
  "corrigido_validado",
  "risco_aceito_formal",
  "descartado_nao_e_achado",
];

// Estados que podem existir sem histórico (estado inicial direto).
const ESTADOS_INICIAIS = ["aberto", "descartado_nao_e_achado"];

// Entradas permitidas por estado (de → para). "aberto" só existe como estado inicial.
const TRANSICOES = {
  em_correcao: ["aberto"],
  corrigido_nao_validado: ["aberto", "em_correcao"],
  corrigido_validado: ["em_correcao", "corrigido_nao_validado"],
  risco_aceito_formal: ["aberto", "em_correcao", "corrigido_nao_validado"],
  descartado_nao_e_achado: ["aberto"],
};

const LIMITE =
  "Limite: prova consistência formal do ciclo de vida com findings.json; não prova que a correção " +
  "funciona, que o relatório é verdadeiro nem que o projeto está seguro.";

function dataValida(texto) {
  if (typeof texto !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [a, m, d] = texto.split("-").map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function uteis(valor) {
  if (typeof valor !== "string") return "";
  return valor.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9]/g, "");
}

// Texto preenchido de verdade: não vazio, não placeholder "<...>", com pelo menos `min` úteis.
function textoPreenchido(valor, min = 3) {
  if (typeof valor !== "string") return false;
  const t = valor.trim();
  if (!t) return false;
  if (/^<[^>]*>$/.test(t)) return false;
  return uteis(t).length >= min;
}

function lerArrayJson(caminho, nome, erros) {
  if (!fs.existsSync(caminho)) {
    erros.push(`Arquivo ausente: ${nome} (esperado em ${caminho}).`);
    return null;
  }
  let texto;
  try {
    texto = fs.readFileSync(caminho, "utf8");
  } catch (e) {
    erros.push(`Não foi possível ler ${nome}: ${e.message}`);
    return null;
  }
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

function validarLifecycle(findings, registros) {
  const erros = [];
  if (!Array.isArray(findings)) {
    return { ok: false, erros: ["findings.json: deve ser um array"], resumo: null };
  }
  if (!Array.isArray(registros)) {
    return { ok: false, erros: ["achados-lifecycle.json: deve ser um array"], resumo: null };
  }

  // Mapa fingerprint → veredito (findings.json)
  const vereditoPorFingerprint = new Map();
  findings.forEach((f, i) => {
    const rotulo = f && f.fingerprint ? f.fingerprint : `índice ${i}`;
    if (!f || typeof f !== "object" || Array.isArray(f)) {
      erros.push(`findings.json: registro ${rotulo} não é objeto`);
      return;
    }
    if (typeof f.fingerprint !== "string" || !f.fingerprint.trim()) {
      erros.push(`findings.json: registro ${rotulo} sem fingerprint textual`);
      return;
    }
    if (vereditoPorFingerprint.has(f.fingerprint)) {
      erros.push(`findings.json: fingerprint duplicado "${f.fingerprint}"`);
      return;
    }
    vereditoPorFingerprint.set(f.fingerprint, f.verdict);
  });

  const vistos = new Set();
  const porEstado = Object.fromEntries(ESTADOS.map((e) => [e, 0]));
  registros.forEach((reg, i) => {
    const rotulo = reg && reg.fingerprint ? `"${reg.fingerprint}"` : `índice ${i}`;
    if (!reg || typeof reg !== "object" || Array.isArray(reg)) {
      erros.push(`achados-lifecycle.json: registro ${rotulo} não é objeto`);
      return;
    }
    if (!textoPreenchido(reg.fingerprint, 2)) {
      erros.push(`achados-lifecycle.json: registro ${rotulo} sem fingerprint válido`);
      return;
    }
    if (vistos.has(reg.fingerprint)) {
      erros.push(`achados-lifecycle.json: fingerprint duplicado "${reg.fingerprint}"`);
      return;
    }
    vistos.add(reg.fingerprint);
    if (!vereditoPorFingerprint.has(reg.fingerprint)) {
      erros.push(`achados-lifecycle.json: fingerprint "${reg.fingerprint}" não existe em findings.json`);
    }
    if (!ESTADOS.includes(reg.estado)) {
      erros.push(
        `achados-lifecycle.json: registro ${rotulo} com estado inválido ${JSON.stringify(reg.estado)} (permitidos: ${ESTADOS.join(", ")})`
      );
      return;
    }
    porEstado[reg.estado] += 1;

    const historico = reg.historico;
    if (!Array.isArray(historico)) {
      erros.push(`achados-lifecycle.json: registro ${rotulo} com historico que não é array`);
      return;
    }
    if (historico.length === 0) {
      if (!ESTADOS_INICIAIS.includes(reg.estado)) {
        erros.push(
          `achados-lifecycle.json: registro ${rotulo} com estado "${reg.estado}" exige histórico não vazio (histórico vazio só é válido em "aberto" ou "descartado_nao_e_achado")`
        );
      }
    } else if (reg.estado === "aberto") {
      erros.push(`achados-lifecycle.json: registro ${rotulo} está "aberto" e não pode ter histórico (estado inicial)`);
    } else {
      let anteriorPara = "aberto";
      historico.forEach((passo, j) => {
        const pos = `histórico[${j}]`;
        if (!passo || typeof passo !== "object" || Array.isArray(passo)) {
          erros.push(`achados-lifecycle.json: ${rotulo} ${pos} não é objeto`);
          return;
        }
        if (!dataValida(passo.data)) {
          erros.push(`achados-lifecycle.json: ${rotulo} ${pos} com data ausente/inválida (use YYYY-MM-DD)`);
        }
        if (!textoPreenchido(passo.ator, 3)) {
          erros.push(`achados-lifecycle.json: ${rotulo} ${pos} sem ator preenchido`);
        }
        if (!ESTADOS.includes(passo.de)) {
          erros.push(`achados-lifecycle.json: ${rotulo} ${pos} com "de" inválido: ${JSON.stringify(passo.de)}`);
        }
        if (!ESTADOS.includes(passo.para)) {
          erros.push(`achados-lifecycle.json: ${rotulo} ${pos} com "para" inválido: ${JSON.stringify(passo.para)}`);
        }
        if (j === 0 && passo.de !== "aberto") {
          erros.push(`achados-lifecycle.json: ${rotulo} ${pos} deve partir de "aberto" (recebido: ${JSON.stringify(passo.de)})`);
        }
        if (j > 0 && passo.de !== anteriorPara) {
          erros.push(
            `achados-lifecycle.json: ${rotulo} ${pos} quebra a cadeia: "de" é ${JSON.stringify(passo.de)} mas o passo anterior terminou em ${JSON.stringify(anteriorPara)}`
          );
        }
        if (ESTADOS.includes(passo.de) && ESTADOS.includes(passo.para)) {
          const permitidos = TRANSICOES[passo.para] || [];
          if (!permitidos.includes(passo.de)) {
            erros.push(
              `achados-lifecycle.json: ${rotulo} ${pos} transição não permitida de "${passo.de}" para "${passo.para}"`
            );
          }
        }
        if (passo.para === "corrigido_validado" && !textoPreenchido(passo.reteste, 5)) {
          erros.push(
            `achados-lifecycle.json: ${rotulo} ${pos} entra em "corrigido_validado" sem "reteste" preenchido (Ref. 90: reexecutar o caso que falhava e registrar o resultado; sem reteste, use "corrigido_nao_validado")`
          );
        }
        if (passo.para === "corrigido_validado" && !textoPreenchido(passo.regressao, 5)) {
          erros.push(
            `achados-lifecycle.json: ${rotulo} ${pos} entra em "corrigido_validado" sem "regressao" preenchida (Ref. 90: testar tudo de novo no escopo afetado e registrar o resultado)`
          );
        }
        if (passo.para === "corrigido_validado" && !textoPreenchido(passo.evidencia, 5)) {
          erros.push(
            `achados-lifecycle.json: ${rotulo} ${pos} entra em "corrigido_validado" sem "evidencia" preenchida (mínimo 5 caracteres úteis)`
          );
        }
        anteriorPara = passo.para;
      });
      const ultimo = historico[historico.length - 1];
      if (ultimo && ultimo.para !== reg.estado) {
        erros.push(
          `achados-lifecycle.json: ${rotulo} com estado final "${reg.estado}" diferente do último passo do histórico (${JSON.stringify(ultimo.para)})`
        );
      }
    }

    if (reg.estado === "risco_aceito_formal") {
      if (!textoPreenchido(reg.aprovador, 5)) {
        erros.push(`achados-lifecycle.json: ${rotulo} em "risco_aceito_formal" sem "aprovador" preenchido (mínimo 5 caracteres úteis)`);
      }
      if (!textoPreenchido(reg.justificativa, 5)) {
        erros.push(`achados-lifecycle.json: ${rotulo} em "risco_aceito_formal" sem "justificativa" preenchida (mínimo 5 caracteres úteis)`);
      }
      if (!dataValida(reg.data_revisao)) {
        erros.push(`achados-lifecycle.json: ${rotulo} em "risco_aceito_formal" sem "data_revisao" válida (YYYY-MM-DD)`);
      } else if (reg.data_revisao < new Date().toISOString().slice(0, 10)) {
        erros.push(`achados-lifecycle.json: ${rotulo} em "risco_aceito_formal" com data_revisao vencida (${reg.data_revisao}) — risco aceito expirado não fecha achado`);
      }
    }

    const veredito = vereditoPorFingerprint.get(reg.fingerprint);
    if (veredito === "rejected" && reg.estado !== "descartado_nao_e_achado") {
      erros.push(
        `achados-lifecycle.json: registro ${rotulo} é "rejected" em findings.json e deve ficar em "descartado_nao_e_achado" (está "${reg.estado}")`
      );
    }
    if (veredito === "needs_validation" && !["aberto", "descartado_nao_e_achado"].includes(reg.estado)) {
      erros.push(
        `achados-lifecycle.json: registro ${rotulo} é "needs_validation" e só pode ficar em "aberto" ou "descartado_nao_e_achado" (está "${reg.estado}")`
      );
    }
    if (veredito === "confirmed" && reg.estado === "descartado_nao_e_achado") {
      erros.push(
        `achados-lifecycle.json: registro ${rotulo} é "confirmed" em findings.json e não pode ser "descartado_nao_e_achado" (mude o veredito para rejected se não é achado)`
      );
    }
  });

  const confirmadosSemRegistro = [];
  for (const [fp, veredito] of vereditoPorFingerprint) {
    if (veredito === "confirmed" && !vistos.has(fp)) {
      confirmadosSemRegistro.push(fp);
      erros.push(`achados-lifecycle.json: confirmed "${fp}" sem registro de ciclo de vida — achado sem destino é omissão`);
    }
    if (!["confirmed", "needs_validation", "rejected"].includes(veredito)) {
      erros.push(`findings.json: registro "${fp}" com verdict fora do enum: ${JSON.stringify(veredito)}`);
    }
  }

  return {
    ok: erros.length === 0,
    erros,
    resumo: {
      totalFindings: findings.length,
      totalRegistros: registros.length,
      porEstado,
      confirmadosSemRegistro,
    },
  };
}

function validarLifecyclePasta(pasta) {
  const errosLeitura = [];
  const findings = lerArrayJson(path.join(pasta, "findings.json"), "findings.json", errosLeitura);
  const registros = lerArrayJson(path.join(pasta, "achados-lifecycle.json"), "achados-lifecycle.json", errosLeitura);
  if (errosLeitura.length) return { ok: false, erros: errosLeitura, resumo: null };
  return validarLifecycle(findings, registros);
}

const AJUDA = [
  "Uso: node scripts/validate-lifecycle.cjs <pasta-da-auditoria> [--json]",
  "A pasta deve conter findings.json e achados-lifecycle.json (arrays no topo).",
  "Estados: " + ESTADOS.join(" | "),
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
  const r = validarLifecyclePasta(pasta);
  if (json) {
    console.log(JSON.stringify({ ...r, pasta }, null, 2));
    process.exit(r.ok ? 0 : 1);
  }
  if (!r.ok) {
    console.error(`FAIL: ciclo de vida inválido — ${r.erros.length} problema(s):`);
    for (const e of r.erros) console.error(`- ${e}`);
    console.error(LIMITE);
    process.exit(1);
  }
  const s = r.resumo;
  console.log(
    `PASS: ciclo de vida válido — ${s.totalRegistros} registro(s) para ${s.totalFindings} finding(s); ` +
      `aberto ${s.porEstado.aberto}, em_correcao ${s.porEstado.em_correcao}, corrigido_nao_validado ${s.porEstado.corrigido_nao_validado}, ` +
      `corrigido_validado ${s.porEstado.corrigido_validado}, risco_aceito_formal ${s.porEstado.risco_aceito_formal}, descartado_nao_e_achado ${s.porEstado.descartado_nao_e_achado}.`
  );
  console.log(LIMITE);
  process.exit(0);
}

if (require.main === module) main();

module.exports = {
  ESTADOS,
  ESTADOS_INICIAIS,
  TRANSICOES,
  LIMITE,
  dataValida,
  textoPreenchido,
  validarLifecycle,
  validarLifecyclePasta,
};
