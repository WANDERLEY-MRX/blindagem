# Ref. 76 — Fonte 11: Supabase oficial (agent-skills)

> Original inerte em `seguranca-github-originais/supabase-agent-skills/` (61 arquivos (60 do original + symlink CLAUDE.md materializado), commit `c9be0e931b7930f7d02126d04774d904c381e7d7`, 2026-10-02, MIT). `AGENTS.md`/`CLAUDE.md` renomeados com sufixo `-original-supabase`. Nada executa.

## Conteúdo

- Skill `supabase`: uso da plataforma, CLI, MCP, Auth, Storage, Edge Functions e feedback.
- Skill `supabase-postgres-best-practices`: 34 referências de Postgres (schema, índices, RLS, pooling, locks, monitoramento).
- Scripts de release e teste de sanidade do upstream: detalhe inerte.

## Papel na Blindagem

Fonte oficial de frescor Supabase junto da Ref. 17: quando a Ref. 17 e a Fonte 11 divergirem em fato de plataforma, a Fonte 11 (oficial) vence no fato e a divergência é registrada; regra de severidade, gate e autorização continuam do SKILL.md. Divergência conhecida nesta pinagem: nenhuma que derrube a Ref. 17 — RLS, `service_role` fora do cliente e políticas por operação seguem alinhados.

## Status no USO TOTAL (gate seção 12)

| Linha | Item |
|---|---|
| F11-01 | Skill `supabase` (plataforma/Auth/Storage/Functions) |
| F11-02 | Skill Postgres: schema, índices e consultas |
| F11-03 | Skill Postgres: RLS, privilégios e performance de política |
| F11-04 | Skill Postgres: conexões, pooling, locks e monitoramento |

## Referências Postgres vendorizadas (34)

| Arquivo |
|---|
| `_contributing.md` |
| `_sections.md` |
| `_template.md` |
| `advanced-full-text-search.md` |
| `advanced-jsonb-indexing.md` |
| `conn-idle-timeout.md` |
| `conn-limits.md` |
| `conn-pooling.md` |
| `conn-prepared-statements.md` |
| `data-batch-inserts.md` |
| `data-n-plus-one.md` |
| `data-pagination.md` |
| `data-upsert.md` |
| `lock-advisory.md` |
| `lock-deadlock-prevention.md` |
| `lock-short-transactions.md` |
| `lock-skip-locked.md` |
| `monitor-explain-analyze.md` |
| `monitor-pg-stat-statements.md` |
| `monitor-vacuum-analyze.md` |
| `query-composite-indexes.md` |
| `query-covering-indexes.md` |
| `query-index-types.md` |
| `query-missing-indexes.md` |
| `query-partial-indexes.md` |
| `schema-constraints.md` |
| `schema-data-types.md` |
| `schema-foreign-key-indexes.md` |
| `schema-lowercase-identifiers.md` |
| `schema-partitioning.md` |
| `schema-primary-keys.md` |
| `security-privileges.md` |
| `security-rls-basics.md` |
| `security-rls-performance.md` |
