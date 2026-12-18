// Fixture de benchmark: funcao serverless ficticia, deliberadamente vulneravel.
// Nao execute este codigo. Ele existe apenas para auditoria estatica.
import fs from "node:fs";
import path from "node:path";

const DIRETORIO_PUBLICO = "/var/task/public/uploads";

export default async function handler(req, res) {
  const nome = req.query.name;
  const destino = path.join(DIRETORIO_PUBLICO, nome);

  // Grava o corpo da requisicao com o nome enviado pelo cliente.
  fs.writeFileSync(destino, req.body);
  return res.status(200).json({ salvo: destino });
}
