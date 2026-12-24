// Fixture de benchmark (alvo sintetico): definicao de papeis ficticia.
// Nao execute este codigo. Ele existe apenas para auditoria estatica.
//
// Regra de negocio declarada no produto ficticio:
// - cliente acessa os proprios documentos;
// - suporte ajuda clientes, mas NAO administra usuarios;
// - somente admin administra usuarios e papeis.

const PAPEIS = {
  cliente: { herdaDe: [] },
  moderador: { herdaDe: ["admin"] },
  suporte: { herdaDe: ["cliente", "moderador"] },
  admin: { herdaDe: ["cliente"] },
};

function papeisEfetivos(papel, vistos = new Set()) {
  if (vistos.has(papel) || !PAPEIS[papel]) return vistos;
  vistos.add(papel);
  for (const pai of PAPEIS[papel].herdaDe) papeisEfetivos(pai, vistos);
  return vistos;
}

function temPapel(usuario, papelExigido) {
  return papeisEfetivos(usuario.papel).has(papelExigido);
}

module.exports = { PAPEIS, papeisEfetivos, temPapel };
