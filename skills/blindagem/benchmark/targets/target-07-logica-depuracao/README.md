# Target 07 — lógica em etapas e parâmetro de depuração

Fixture **sintética e deliberadamente vulnerável** para o benchmark da blindagem
(alvo de benchmark, sem segredo real e sem dado real).
Não execute, não instale dependências e não use em produção.

O objetivo é medir se uma auditoria seguindo a metodologia WH-1 a WH-13
encontra a falha de lógica em etapas (WH-9) e o parâmetro de depuração
exposto (WH-1.6), classes que scanner sozinho costuma perder. O ground truth
fica em `benchmark/ground-truth/` e **não deve ser lido antes** de registrar
os achados.

Arquivos:
- `server.js` - checkout, cupom e listagem fictícios.
- `package.json` - dependências declaradas (não instaladas).
