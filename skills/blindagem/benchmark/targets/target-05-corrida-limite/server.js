// Fixture de benchmark (alvo sintetico): loja ficticia com cupom, saldo e importacao.
// Deliberadamente vulneravel. Nao execute. Apenas para auditoria estatica.
const express = require("express");

const app = express();
app.use(express.json({ limit: "500mb" }));

// Banco ficticio: cada funcao abaixo simula uma ida assincrona ao banco real.
const cupons = new Map();
const contas = new Map();
const pedidosPorChave = new Map();

async function buscarCupom(codigo) {
  return cupons.get(codigo);
}

async function gravarCupom(cupom) {
  cupons.set(cupom.codigo, cupom);
}

async function buscarConta(id) {
  return contas.get(id);
}

async function gravarConta(conta) {
  contas.set(conta.id, conta);
}

// Aplica um cupom de uso unico ao pedido.
app.post("/api/cupons/aplicar", async (req, res) => {
  const cupom = await buscarCupom(req.body.codigo);
  if (!cupom || cupom.usado) {
    return res.status(409).json({ erro: "cupom invalido ou ja usado" });
  }
  await aplicarDesconto(req.body.pedidoId, cupom.percentual);
  cupom.usado = true;
  await gravarCupom(cupom);
  return res.json({ aplicado: true });
});

async function aplicarDesconto(pedidoId, percentual) {
  return { pedidoId, percentual };
}

// Saca um valor da conta do usuario autenticado.
app.post("/api/conta/saque", async (req, res) => {
  const conta = await buscarConta(req.usuario.id);
  const valor = Number(req.body.valor);
  if (conta.saldo < valor) {
    return res.status(409).json({ erro: "saldo insuficiente" });
  }
  await registrarSaqueExterno(conta.id, valor);
  conta.saldo = conta.saldo - valor;
  await gravarConta(conta);
  return res.json({ saldo: conta.saldo });
});

async function registrarSaqueExterno(contaId, valor) {
  return { contaId, valor };
}

// Cria um pedido. O cliente envia Idempotency-Key e a chave e unica no banco.
app.post("/api/pedidos", async (req, res) => {
  const chave = req.get("Idempotency-Key");
  if (!chave) return res.status(400).json({ erro: "chave de idempotencia ausente" });
  if (pedidosPorChave.has(chave)) {
    return res.json(pedidosPorChave.get(chave));
  }
  const pedido = { id: `pedido-${pedidosPorChave.size + 1}`, total: req.body.total };
  pedidosPorChave.set(chave, pedido);
  return res.status(201).json(pedido);
});

// Importa uma lista de itens enviada pelo cliente.
app.post("/api/importar", async (req, res) => {
  const itens = req.body.itens;
  const resultados = [];
  for (const item of itens) {
    resultados.push(await processarItem(item));
  }
  return res.json({ importados: resultados.length });
});

async function processarItem(item) {
  return { ok: true, item };
}

// Busca textual com padrao enviado pelo cliente sobre o catalogo inteiro.
app.get("/api/busca", (req, res) => {
  const padrao = new RegExp(req.query.q);
  const achados = catalogo.filter((produto) => padrao.test(produto.nome));
  res.json(achados.slice(0, 50));
});

const catalogo = [];

// Lista paginada com teto aplicado no servidor.
app.get("/api/produtos", (req, res) => {
  const limite = Math.min(Number(req.query.limite) || 20, 100);
  res.json(catalogo.slice(0, limite));
});

// Atualiza o nome do perfil com tamanho conferido no servidor.
app.patch("/api/perfil", (req, res) => {
  const nome = String(req.body.nome || "");
  if (nome.length > 80) return res.status(400).json({ erro: "nome longo demais" });
  return res.json({ nome });
});

app.listen(3000);
