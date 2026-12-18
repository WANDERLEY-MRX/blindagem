// Fixture de benchmark: funcao serverless ficticia, deliberadamente vulneravel.
// Nao execute este codigo. Ele existe apenas para auditoria estatica.
export default async function handler(req, res) {
  // Confia no papel declarado pelo proprio cliente no cabecalho.
  const papel = req.headers["x-user-role"];
  if (papel !== "admin") {
    return res.status(403).json({ erro: "negado" });
  }
  return res.status(200).json({
    usuarios: [
      { id: 1, email: "exemplo-a@exemplo.invalid", role: "admin" },
      { id: 2, email: "exemplo-b@exemplo.invalid", role: "user" },
    ],
  });
}
