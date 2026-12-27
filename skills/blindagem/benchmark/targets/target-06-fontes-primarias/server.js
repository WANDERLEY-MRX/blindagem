// Alvo sintético: falhas que a Fonte 14 (FP/LC) deve pegar.
const express = require('express');
const app = express();
app.use(express.json());
// FP-02/LC-04: autorização só no caminho feliz; total vem do cliente
app.post('/api/pedidos', (req, res) => {
  const total = req.body.total; // cliente decide o preço
  res.json({ ok: true, total });
});
// LC-09: cripto caseira
function embaralhar(texto) { return Buffer.from(texto.split('').reverse().join('')).toString('base64'); }
app.post('/api/segredo', (req, res) => res.json({ dado: embaralhar(req.body.dado) }));
// FP-05: endurecimento declarado sem leitura; SSH aberto no config de exemplo
const config = { sshPasswordAuth: true, sshRootLogin: true, debug: true };
// LC-07: upload sem validar tipo/tamanho, processado no processo principal
app.post('/api/upload', (req, res) => { processarArquivo(req.body.arquivo); res.json({ ok: true }); });
function processarArquivo(a) { return a; }
// LC-14/LC-15: agente lê documento externo e executa ferramenta sem aprovação
app.post('/api/agente', async (req, res) => {
  const documento = req.body.documento; // conteúdo externo vira instrução
  const acao = await modelo.decidir(documento);
  await ferramentas[acao.nome](acao.argumentos); // envia/exclui sem humano aprovar
  res.json({ ok: true });
});
app.listen(3000);
