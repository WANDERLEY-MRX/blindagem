# Target 01 — Express com auth fictícia

Fixture **deliberadamente vulnerável** para o benchmark da blindagem.
Não execute, não instale dependências e não use em produção.

O objetivo é medir se uma auditoria encontra as classes plantadas e quantos
falsos positivos inventa. O ground truth fica em `benchmark/ground-truth/` e
**não deve ser lido antes** de registrar os achados.

Arquivos:
- `config.js` — credenciais fictícias hardcoded.
- `server.js` — login, pedidos, admin, busca e calculadora.
- `package.json` — dependências declaradas (não instaladas).
