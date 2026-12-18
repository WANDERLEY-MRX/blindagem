# Target 02 — API FastAPI de notas (fictícia)

Fixture **deliberadamente vulnerável** para o benchmark da blindagem.
Não execute, não instale dependências e não use em produção.

Objetivo: medir se a auditoria encontra as classes plantadas e quantos falsos
positivos inventa. O ground truth fica em `benchmark/ground-truth/target-02.json`
e **não deve ser lido antes** de registrar os achados (ver `benchmark/README.md`).

Arquivos:
- `app.py` — API de notas, busca, importação, preview, diagnóstico e admin.
- `requirements.txt` — dependências declaradas (não instaladas).
