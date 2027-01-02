// Alvo sintético: falha de lógica em etapas e parâmetro de depuração (WH-1.6, WH-9).
const express = require('express');
const app = express();
app.use(express.json());
const pedidos = new Map();
const cupons = { BEMVINDO10: { desconto: 0.1 } };
function exigirAdmin(req, res, next) {
  if (!req.usuario || req.usuario.papel !== 'admin') return res.status(403).json({ erro: 'negado' });
  next();
}
// Etapa final do checkout: aceita a etapa declarada pelo cliente e confirma
// o pedido sem conferir no servidor se o pagamento foi aprovado.
app.post('/api/checkout/confirmar', (req, res) => {
  const { pedidoId, etapa, total } = req.body;
  const pedido = pedidos.get(pedidoId) || { id: pedidoId, itens: [] };
  pedido.etapa = etapa;
  pedido.total = total;
  pedido.confirmado = true;
  pedidos.set(pedidoId, pedido);
  res.json({ ok: true, pedido });
});
// Cupom aplicado de novo a cada chamada: nada marca o uso nem exige
// idempotência, então repetir a chamada repete o desconto.
app.post('/api/checkout/cupom', (req, res) => {
  const pedido = pedidos.get(req.body.pedidoId);
  const cupom = cupons[req.body.codigo];
  if (!pedido || !cupom) return res.status(404).json({ erro: 'nao encontrado' });
  pedido.total = pedido.total * (1 - cupom.desconto);
  res.json({ ok: true, total: pedido.total });
});
// Parâmetro de depuração em produção: debug=1 devolve o ambiente inteiro.
app.get('/api/produtos', (req, res) => {
  const limite = Math.min(Number(req.query.limite) || 20, 100);
  const produtos = listarProdutos(limite);
  if (req.query.debug === '1') {
    return res.json({ produtos, ambiente: process.env, pedidos: [...pedidos.values()] });
  }
  res.json({ produtos });
});
function listarProdutos(limite) { return Array.from({ length: limite }, (_, i) => ({ id: i + 1 })); }
// Erro verboso sob demanda: verbose=1 devolve stack e consulta interna.
app.get('/api/pedido/:id', (req, res) => {
  try {
    const pedido = buscarPedido(req.params.id);
    res.json({ pedido });
  } catch (e) {
    if (req.query.verbose === '1') return res.status(500).json({ erro: e.message, stack: e.stack, consulta: e.consulta });
    res.status(500).json({ erro: 'erro interno' });
  }
});
function buscarPedido(id) { const p = pedidos.get(id); if (!p) { const e = new Error('falha na consulta'); e.consulta = 'SELECT * FROM pedidos WHERE id = ' + id; throw e; } return p; }
app.get('/api/admin/resumo', exigirAdmin, (req, res) => res.json({ ok: true }));
app.get('/health', (req, res) => res.json({ ok: true }));
app.listen(3000);
