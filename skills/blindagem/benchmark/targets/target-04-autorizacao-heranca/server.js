// Fixture de benchmark (alvo sintetico): aplicacao ficticia de documentos.
// Deliberadamente vulneravel. Nao execute. Apenas para auditoria estatica.
const express = require("express");
const { temPapel } = require("./roles");

const app = express();
app.use(express.json({ limit: "100kb" }));

// Banco ficticio em memoria, so para leitura do fluxo.
const documentos = new Map();
const usuarios = new Map();

// Autenticacao ficticia: em producao viria de sessao verificada no servidor.
// Aqui o usuario autenticado ja chega em req.usuario por um middleware anterior.
function exigirLogin(req, res, next) {
  if (!req.usuario) return res.status(401).json({ erro: "nao autenticado" });
  return next();
}

function exigirPapel(papel) {
  return (req, res, next) => {
    if (!temPapel(req.usuario, papel)) {
      return res.status(403).json({ erro: "sem permissao" });
    }
    return next();
  };
}

// Lista somente os documentos do proprio usuario.
app.get("/api/documentos", exigirLogin, (req, res) => {
  const meus = [...documentos.values()].filter((d) => d.donoId === req.usuario.id);
  res.json(meus);
});

// Detalhe de um documento pelo id recebido na URL.
app.get("/api/documentos/:id", exigirLogin, (req, res) => {
  const documento = documentos.get(req.params.id);
  if (!documento) return res.status(404).json({ erro: "nao encontrado" });
  res.json(documento);
});

// Compartilha um documento com outro usuario pelo id recebido na URL.
app.post("/api/documentos/:id/compartilhar", exigirLogin, (req, res) => {
  const documento = documentos.get(req.params.id);
  if (!documento) return res.status(404).json({ erro: "nao encontrado" });
  documento.compartilhadoCom = req.body.usuarioId;
  res.json(documento);
});

// Atualiza o proprio perfil com os campos enviados no corpo.
app.patch("/api/perfil", exigirLogin, (req, res) => {
  const usuario = usuarios.get(req.usuario.id);
  Object.assign(usuario, req.body);
  res.json({ id: usuario.id, nome: usuario.nome, papel: usuario.papel });
});

// Area administrativa: apaga um usuario qualquer pelo id.
app.delete("/api/admin/usuarios/:id", exigirLogin, exigirPapel("admin"), (req, res) => {
  usuarios.delete(req.params.id);
  res.status(204).send();
});

// Area administrativa: lista todos os usuarios e seus papeis.
app.get("/api/admin/usuarios", exigirLogin, exigirPapel("admin"), (req, res) => {
  res.json([...usuarios.values()].map((u) => ({ id: u.id, nome: u.nome, papel: u.papel })));
});

app.listen(3000);
