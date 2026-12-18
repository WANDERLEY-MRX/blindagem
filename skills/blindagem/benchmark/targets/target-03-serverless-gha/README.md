# Target 03 — SPA + serverless + GitHub Actions (fictício)

Fixture **deliberadamente vulnerável** para o benchmark da blindagem.
Não execute, não instale dependências e não use em produção.

Objetivo: exercitar classes de cliente, API serverless, supply chain e CI/CD
(Actions). O ground truth fica em `benchmark/ground-truth/target-03.json` e
**não deve ser lido antes** de registrar os achados (ver `benchmark/README.md`).

Arquivos:
- `client/app.js` — script de navegador (busca e mensagens).
- `api/orders.js`, `api/preview.js`, `api/upload.js`, `api/admin.js` — funções serverless.
- `.github/workflows/deploy.yml` — workflow de deploy.
- `package.json` — dependências declaradas (não instaladas).
