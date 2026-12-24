#!/usr/bin/env node
// validate-invariants.cjs - Valida um arquivo de invariantes de segurança (blindagem v6.2.0, Ref. 86).
//
// Uso:
//   node scripts/validate-invariants.cjs <arquivo.json>
//
// Saída: "PASS: ..." com exit 0, ou "FAIL:" seguido de um motivo por linha, com exit 1.
// Sem dependências (somente fs/path do Node). Não executa nada do arquivo validado: apenas le JSON.
//
// O que confere:
//   1. Estrutura e tipos das seções obrigatórias (schema, regras, papeis, privilegedRoles,
//      atores, objetos, acoes, estados, transicoes, limites, entradas) e ids únicos.
//   2. Referências cruzadas: papel herdado, papel de ator, objeto e papéis de ação e
//      ação de transição precisam existir.
//   3. Transicao (permitida ou proibida) para estado inexistente.
//   4. Escalada por herança: papel fora de privilegedRoles que alcança um papel privilegiado
//      seguindo herdaDe (fecho transitivo) reprova, com o caminho da escalada na mensagem.
//      Ciclo de herança também reprova.
//   5. Limite ausente em entrada declarada, conforme o tipo:
//        string  -> maxLength
//        array   -> maxItems
//        objeto  -> maxDepth e maxLength
//        arquivo -> maxLength (tamanho em bytes)
//        requisicao -> maxLength e timeoutMs
//        operacao   -> timeoutMs
//        numero  -> maximo
//      Limite presente precisa ser número positivo (inteiro em maxLength/maxItems/maxDepth).
//
// Limite honesto: validar o arquivo de invariantes prova que a regra foi escrita de forma
// coerente e sem escalada declarada. Não prova que o código do projeto cumpre a regra;
// isso exige teste executável (Ref. 87) no projeto auditado e com autorização.
"use strict";

const fs = require("fs");
const path = require("path");

const SCHEMA = "blindagem-invariantes-v1";

// Limites obrigatórios por tipo de entrada declarada.
const LIMITES_POR_TIPO = {
  string: ["maxLength"],
  array: ["maxItems"],
  objeto: ["maxDepth", "maxLength"],
  arquivo: ["maxLength"],
  requisicao: ["maxLength", "timeoutMs"],
  operacao: ["timeoutMs"],
  numero: ["maximo"],
};
const LIMITES_INTEIROS = new Set(["maxLength", "maxItems", "maxDepth"]);
const SECOES_LISTA = [
  "regras",
  "papeis",
  "privilegedRoles",
  "atores",
  "objetos",
  "acoes",
  "estados",
  "transicoes",
  "limites",
  "entradas",
];

function ehObjeto(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
function ehTexto(v) {
  return typeof v === "string" && v.trim().length > 0;
}

// Coleta ids de uma seção de objetos {id: "..."}; registra erro de tipo e duplicidade.
function coletarIds(dados, secao, erros) {
  const ids = new Set();
  const lista = dados[secao];
  if (!Array.isArray(lista)) return ids;
  lista.forEach((item, i) => {
    const rotulo = `${secao}[${i}]`;
    if (!ehObjeto(item)) {
      erros.push(`${rotulo}: deve ser um objeto com "id" (recebido: ${JSON.stringify(item)})`);
      return;
    }
    if (!ehTexto(item.id)) {
      erros.push(`${rotulo}: campo "id" ausente ou vazio`);
      return;
    }
    if (ids.has(item.id)) erros.push(`${secao}: id duplicado "${item.id}"`);
    ids.add(item.id);
  });
  return ids;
}

function validarInvariantes(dados) {
  const erros = [];
  if (!ehObjeto(dados)) {
    return { ok: false, erros: ["o topo do arquivo deve ser um objeto JSON"] };
  }
  if (dados.schema !== SCHEMA) {
    erros.push(`campo "schema" deve ser "${SCHEMA}" (recebido: ${JSON.stringify(dados.schema)})`);
  }
  for (const secao of SECOES_LISTA) {
    if (!Array.isArray(dados[secao])) {
      erros.push(`seção "${secao}" ausente ou não é uma lista`);
    }
  }
  if (erros.length && SECOES_LISTA.some((s) => !Array.isArray(dados[s]))) {
    // Sem as listas não há como conferir o resto com segurança.
    return { ok: false, erros };
  }
  if (dados.transicoesProibidas !== undefined && !Array.isArray(dados.transicoesProibidas)) {
    erros.push(`seção "transicoesProibidas" deve ser uma lista quando presente`);
  }

  // Regras: id + descricao legível (a regra escrita antes do achado, Ref. 86 seção 1).
  const regraIds = coletarIds(dados, "regras", erros);
  if (dados.regras.length === 0) erros.push(`seção "regras" vazia: declare ao menos uma invariante`);
  dados.regras.forEach((r, i) => {
    if (ehObjeto(r) && !ehTexto(r.descricao)) {
      erros.push(`regras[${i}] (${r.id || "sem id"}): campo "descricao" ausente ou vazio`);
    }
  });
  void regraIds;

  // Papéis e herança.
  const papelIds = coletarIds(dados, "papeis", erros);
  if (dados.papeis.length === 0) erros.push(`seção "papeis" vazia: declare ao menos um papel`);
  const herdaDe = new Map();
  dados.papeis.forEach((p, i) => {
    if (!ehObjeto(p) || !ehTexto(p.id)) return;
    const pais = p.herdaDe === undefined ? [] : p.herdaDe;
    if (!Array.isArray(pais) || pais.some((x) => !ehTexto(x))) {
      erros.push(`papeis[${i}] (${p.id}): "herdaDe" deve ser lista de ids de papel`);
      herdaDe.set(p.id, []);
      return;
    }
    for (const pai of pais) {
      if (pai === p.id) erros.push(`papel "${p.id}" herda de si mesmo`);
      else if (!papelIds.has(pai)) erros.push(`papel "${p.id}" herda de papel inexistente "${pai}"`);
    }
    herdaDe.set(p.id, pais.filter((pai) => papelIds.has(pai) && pai !== p.id));
  });

  // Papéis privilegiados: quem pode alcançar poder alto sem isso ser escalada.
  const privilegiados = new Set();
  dados.privilegedRoles.forEach((nome, i) => {
    if (!ehTexto(nome)) {
      erros.push(`privilegedRoles[${i}]: deve ser o id de um papel (texto não vazio)`);
      return;
    }
    if (!papelIds.has(nome)) erros.push(`privilegedRoles: papel inexistente "${nome}"`);
    privilegiados.add(nome);
  });

  // Fecho transitivo da herança, com caminho, e detecção de ciclo.
  // alcança(origem) devolve Map papelAlcancado -> caminho [origem, ..., papelAlcancado].
  function alcança(origem) {
    const vistos = new Map([[origem, [origem]]]);
    const fila = [origem];
    while (fila.length) {
      const atual = fila.shift();
      for (const pai of herdaDe.get(atual) || []) {
        if (!vistos.has(pai)) {
          vistos.set(pai, [...vistos.get(atual), pai]);
          fila.push(pai);
        }
      }
    }
    return vistos;
  }
  for (const papel of papelIds) {
    // Ciclo: papel alcança a si mesmo por caminho de comprimento maior que zero.
    const pilha = (herdaDe.get(papel) || []).map((p) => [p, [papel, p]]);
    const visitados = new Set();
    let ciclo = null;
    while (pilha.length && !ciclo) {
      const [atual, caminho] = pilha.pop();
      if (atual === papel) ciclo = caminho;
      else if (!visitados.has(atual)) {
        visitados.add(atual);
        for (const pai of herdaDe.get(atual) || []) pilha.push([pai, [...caminho, pai]]);
      }
    }
    if (ciclo) erros.push(`ciclo de herança de papéis: ${ciclo.join(" -> ")}`);
  }
  for (const papel of papelIds) {
    if (privilegiados.has(papel)) continue;
    const alcançados = alcança(papel);
    for (const alvo of privilegiados) {
      if (alcançados.has(alvo)) {
        erros.push(
          `escalada por herança: papel "${papel}" não é privilegiado, mas alcança o papel ` +
            `privilegiado "${alvo}" pelo caminho ${alcançados.get(alvo).join(" -> ")}`
        );
      }
    }
  }

  // Atores: papel (ou papeis) precisa existir.
  coletarIds(dados, "atores", erros);
  dados.atores.forEach((a, i) => {
    if (!ehObjeto(a)) return;
    const papeisDoAtor = a.papeis !== undefined ? a.papeis : a.papel !== undefined ? [a.papel] : null;
    if (!Array.isArray(papeisDoAtor) || papeisDoAtor.length === 0 || papeisDoAtor.some((x) => !ehTexto(x))) {
      erros.push(`atores[${i}] (${a.id || "sem id"}): declare "papel" (texto) ou "papeis" (lista de ids)`);
      return;
    }
    for (const p of papeisDoAtor) {
      if (!papelIds.has(p)) erros.push(`ator "${a.id}" tem papel inexistente "${p}"`);
    }
  });

  // Objetos e acoes.
  const objetoIds = coletarIds(dados, "objetos", erros);
  const acaoIds = coletarIds(dados, "acoes", erros);
  dados.acoes.forEach((a, i) => {
    if (!ehObjeto(a)) return;
    if (a.objeto !== undefined && !objetoIds.has(a.objeto)) {
      erros.push(`acoes[${i}] (${a.id || "sem id"}): objeto inexistente ${JSON.stringify(a.objeto)}`);
    }
    if (a.papeisPermitidos !== undefined) {
      if (!Array.isArray(a.papeisPermitidos) || a.papeisPermitidos.some((x) => !ehTexto(x))) {
        erros.push(`acoes[${i}] (${a.id || "sem id"}): "papeisPermitidos" deve ser lista de ids de papel`);
      } else {
        for (const p of a.papeisPermitidos) {
          if (!papelIds.has(p)) erros.push(`acao "${a.id}" permite papel inexistente "${p}"`);
        }
      }
    }
    if (a.exigeDono !== undefined && typeof a.exigeDono !== "boolean") {
      erros.push(`acoes[${i}] (${a.id || "sem id"}): "exigeDono" deve ser true ou false`);
    }
  });

  // Estados e transicoes.
  const estadoIds = coletarIds(dados, "estados", erros);
  if (dados.estados.length === 0) erros.push(`seção "estados" vazia: declare ao menos um estado`);
  function conferirTransicoes(lista, nomeSecao) {
    lista.forEach((t, i) => {
      const rotulo = `${nomeSecao}[${i}]`;
      if (!ehObjeto(t)) {
        erros.push(`${rotulo}: deve ser um objeto com "de" e "para"`);
        return;
      }
      for (const campo of ["de", "para"]) {
        if (!ehTexto(t[campo])) erros.push(`${rotulo}: campo "${campo}" ausente ou vazio`);
        else if (!estadoIds.has(t[campo])) {
          erros.push(`${rotulo}: transição ${campo === "de" ? "a partir de" : "para"} estado inexistente "${t[campo]}"`);
        }
      }
      if (t.acao !== undefined && !acaoIds.has(t.acao)) {
        erros.push(`${rotulo}: ação inexistente ${JSON.stringify(t.acao)}`);
      }
    });
  }
  conferirTransicoes(dados.transicoes, "transicoes");
  if (Array.isArray(dados.transicoesProibidas)) {
    conferirTransicoes(dados.transicoesProibidas, "transicoesProibidas");
    const permitidas = new Set(
      dados.transicoes.filter(ehObjeto).map((t) => `${t.de}->${t.para}`)
    );
    dados.transicoesProibidas.forEach((t, i) => {
      if (ehObjeto(t) && permitidas.has(`${t.de}->${t.para}`)) {
        erros.push(
          `transicoesProibidas[${i}]: "${t.de} -> ${t.para}" também está em "transicoes" (contradição)`
        );
      }
    });
  }

  // Limites numericos nomeados do sistema.
  coletarIds(dados, "limites", erros);
  dados.limites.forEach((l, i) => {
    if (!ehObjeto(l)) return;
    if (typeof l.valor !== "number" || !Number.isFinite(l.valor) || l.valor <= 0) {
      erros.push(`limites[${i}] (${l.id || "sem id"}): "valor" deve ser número positivo`);
    }
  });

  // Entradas declaradas e seus limites obrigatórios por tipo.
  coletarIds(dados, "entradas", erros);
  dados.entradas.forEach((e, i) => {
    if (!ehObjeto(e)) return;
    const rotulo = `entradas[${i}] (${e.id || "sem id"})`;
    if (!ehTexto(e.tipo) || !Object.prototype.hasOwnProperty.call(LIMITES_POR_TIPO, e.tipo)) {
      erros.push(
        `${rotulo}: "tipo" inválido ${JSON.stringify(e.tipo)} ` +
          `(use ${Object.keys(LIMITES_POR_TIPO).join(", ")})`
      );
      return;
    }
    for (const campo of LIMITES_POR_TIPO[e.tipo]) {
      const valor = e[campo];
      if (valor === undefined || valor === null) {
        erros.push(`${rotulo}: entrada do tipo "${e.tipo}" sem limite obrigatório "${campo}"`);
      } else if (typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0) {
        erros.push(`${rotulo}: limite "${campo}" deve ser número positivo (recebido: ${JSON.stringify(valor)})`);
      } else if (LIMITES_INTEIROS.has(campo) && !Number.isInteger(valor)) {
        erros.push(`${rotulo}: limite "${campo}" deve ser inteiro (recebido: ${valor})`);
      }
    }
    // Limite opcional presente também precisa ser número positivo.
    for (const campo of ["maxLength", "maxItems", "maxDepth", "timeoutMs", "maximo", "minimo"]) {
      const valor = e[campo];
      if (valor === undefined || LIMITES_POR_TIPO[e.tipo].includes(campo)) continue;
      if (typeof valor !== "number" || !Number.isFinite(valor)) {
        erros.push(`${rotulo}: limite "${campo}" deve ser número (recebido: ${JSON.stringify(valor)})`);
      }
    }
  });

  return { ok: erros.length === 0, erros };
}

const AJUDA = [
  "Uso: node scripts/validate-invariants.cjs <arquivo.json>",
  "",
  "Valida o arquivo de invariantes (schema blindagem-invariantes-v1, ver templates/invariantes.json):",
  "estrutura e tipos, transição para estado inexistente, escalada de papel privilegiado por",
  "herança (fecho transitivo) e limite ausente em entrada declarada conforme o tipo.",
  "Exit 0 com PASS, exit 1 com FAIL e um motivo por linha.",
].join("\n");

function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && (args[0] === "--help" || args[0] === "-h")) {
    console.log(AJUDA);
    process.exit(0);
  }
  if (args.length !== 1 || args[0].startsWith("-")) {
    console.error(`FAIL: informe exatamente um arquivo JSON de invariantes, sem opções. Recebido: ${args.join(" ") || "(nada)"}.\n\n${AJUDA}`);
    process.exit(1);
  }
  const caminho = path.resolve(args[0]);
  let texto;
  try {
    texto = fs.readFileSync(caminho, "utf8");
  } catch (e) {
    console.error(`FAIL: não foi possível ler o arquivo ${args[0]}: ${e.message}. Confira o caminho; o modelo fica em templates/invariantes.json.`);
    process.exit(1);
  }
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch (e) {
    console.error(`FAIL: JSON inválido em ${args[0]}: ${e.message}`);
    process.exit(1);
  }
  const { ok, erros } = validarInvariantes(dados);
  if (!ok) {
    console.error(`FAIL: ${args[0]} reprovado com ${erros.length} motivo(s):`);
    for (const erro of erros) console.error(`- ${erro}`);
    process.exit(1);
  }
  console.log(
    `PASS: ${args[0]} - estrutura coerente, sem transição para estado inexistente, ` +
      `sem escalada para papel privilegiado por herança e sem entrada declarada sem limite.`
  );
  process.exit(0);
}

if (require.main === module) main();

module.exports = { SCHEMA, LIMITES_POR_TIPO, validarInvariantes };
