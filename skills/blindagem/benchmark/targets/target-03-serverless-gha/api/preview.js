// Fixture de benchmark: funcao serverless ficticia, deliberadamente vulneravel.
// Nao execute este codigo. Ele existe apenas para auditoria estatica.
export default async function handler(req, res) {
  const alvo = req.query.url;
  try {
    // Busca a URL informada pelo cliente, sem allowlist de destino.
    const resposta = await fetch(alvo);
    const texto = await resposta.text();
    return res.status(200).send(texto.slice(0, 4000));
  } catch (erro) {
    return res.status(502).json({ erro: String(erro) });
  }
}
