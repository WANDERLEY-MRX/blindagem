# Resumo executivo — <projeto> (auditoria blindagem <perfil>)

> **Regra:** 1–2 páginas. Não introduza achado, severidade ou veredito que não exista no
> relatório técnico (`relatorio.md`) e nos registros (`findings.json`, `coverage-ledger.json`).
> Remova todo `<...>` antes de entregar. Em perfil DIFF, mantenha a frase obrigatória da primeira
> página: **"Auditoria de mudança (perfil DIFF) — não é auditoria completa do projeto."**

## 1. Veredito (em uma frase)

- **Gate formal:** <COMPLETA | INCOMPLETA | MUDANÇA COMPLETA | MUDANÇA INCOMPLETA> — motivo se incompleta: <...>
- **Selo:** <não solicitado | SELO CONCEDIDO via validate-seal.cjs | SELO NEGADO — motivo>
- **Escopo:** <projeto inteiro no commit X | somente a mudança Y>
- **Data da auditoria / âncoras:** <YYYY-MM-DD>; âncoras verificadas em <data> (Ref. 67; frescor: <atual/revisar/vencido>)

## 2. Placar (somente `confirmed`; `needs_validation` não conta)

| Severidade | Quantidade | Em aberto | Corrigido validado | Risco aceito formal |
|---|---|---|---|---|
| CRITICAL | <n> | <n> | <n> | <n> |
| HIGH | <n> | <n> | <n> | <n> |
| MEDIUM | <n> | <n> | <n> | <n> |
| LOW | <n> | <n> | <n> | <n> |
| INFORMATIONAL | <n> | <n> | <n> | <n> |

- `needs_validation`: <n> (fato que falta + plano seguro no relatório técnico)
- `rejected`: <n>

## 3. Top riscos em linguagem de negócio (no máximo 5)

| # | Risco (o que pode acontecer) | Ativo/processo afetado | Severidade | Estado | Achado (fingerprint) |
|---|---|---|---|---|---|
| 1 | <ex.: acesso a pedidos de outros clientes> | <base de pedidos> | HIGH | aberto | `<fingerprint>` |
| 2 | <...> | <...> | <...> | <...> | <...> |

## 4. Decisão pedida ao dono

- <ex.: autorizar correção do achado X em até N dias; aprovar formalmente risco Y; fornecer fato Z para validar hipótese W>
- Prazo/risco regulatório (só se houver, com a norma e data — Ref. 67): <... | não aplicável neste escopo>
- **Nada disso é parecer jurídico.**

## 5. O que o selo (se houver) não cobre

<O selo atesta gate formal, revisão independente registrada, hashes das evidências e zero
critical/high em aberto neste snapshot; não atesta ausência de vulnerabilidades, cobertura
exaustiva nem segurança absoluta. Se não houver selo, escrever "não há selo nesta auditoria".>

## 6. Limites e próximos passos

- Fora do escopo / não auditado: <...>
- Limitação de ferramenta/execução (Ref. 69): <...>
- Próxima revisão recomendada: <data ou gatilho (ex.: mudança em auth/pagamento)>.
- Relatório completo: `relatorio.md`; registros: `findings.json`, `coverage-ledger.json`,
  `achados-lifecycle.json`; gate: `checklist-uso-total.md`.
