// Fixture de benchmark: funcao serverless ficticia, deliberadamente vulneravel.
// Nao execute este codigo. Ele existe apenas para auditoria estatica.
import jwt from "jsonwebtoken";

const PEDIDOS = [
  { id: "1", dono: "user-a", total: 120 },
  { id: "2", dono: "user-b", total: 480 },
];

export default async function handler(req, res) {
  const auth = req.headers.authorization || "";
  const token = auth.replace(/^Bearer\s+/i, "");

  // Le o payload do token sem verificar a assinatura.
  const payload = jwt.decode(token);
  if (!payload) {
    return res.status(401).json({ erro: "token invalido" });
  }

  const pedido = PEDIDOS.find((p) => p.id === req.query.id);
  return res.status(200).json({ usuario: payload.sub, pedido });
}
