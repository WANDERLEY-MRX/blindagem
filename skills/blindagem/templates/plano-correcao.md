# Plano de correção — <projeto> (auditoria <data>, perfil <DIFF|STANDARD|DEEP>)

> **Regra:** o plano não cria achado nem muda severidade: cada linha vem de `findings.json`
> (`confirmed`) e do estado em `achados-lifecycle.json`. "Corrigido" só vale com estado
> `corrigido_validado` e evidência de reteste do caso que falhava e regressão do escopo afetado (Refs. 68 e 90); tirar de vista não fecha achado. Remova todo `<...>` antes de entregar.
> Correção só acontece no **modo correção**, com autorização explícita (Ref. 60).

## 1. Resumo da fila (só `confirmed`)

| Prioridade | Critério | Quantidade |
|---|---|---|
| P0 | `critical` aberto | <n> |
| P1 | `high` aberto | <n> |
| P2 | `medium` aberto | <n> |
| P3 | `low` / `informational` aberto | <n> |
| — | corrigido validado / risco aceito formal | <n> / <n> |

## 2. Itens

| # | Fingerprint | Severidade | Título curto | Dono | Esforço | Prazo sugerido | Dependência | Teste que prova a correção | Estado atual |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `<fp>` | CRITICAL | <...> | <pessoa/time> | <P/M/G> | <ex.: 24h> | <...> | <teste A×B / regressão / re-scan / comando no sandbox Ref. 69> | `aberto` |
| 2 | `<fp>` | HIGH | <...> | <...> | <...> | <...> | <...> | <...> | `em_correcao` |

**Campos obrigatórios por item:** o teste que prova a correção (o que será executado e qual
resultado observado muda o estado para `corrigido_validado`); se não for possível testar agora,
registrar o fato exato que falta — nunca "corrigido" sem prova (Ref. 68).

## 3. Ordem sugerida e dependências

1. <Ex.: rotacionar/revogar segredos expostos antes de qualquer patch de código (segredo já exposto continua válido).>
2. <Ex.: fechar acesso (IDOR/BOLA/admin) antes de hardening.>
3. <...>

## 4. Critérios de aceite da correção (modo correção)

- [ ] Plano aprovado pelo dono antes de editar (autorização por item ou lote — Ref. 60).
- [ ] Mudança mínima no ponto de decisão confiável; arquitetura/design comercial preservados.
- [ ] Teste de regressão adicionado para achado importante; A×B obrigatório quando toca dado de usuário (Ref. 56).
- [ ] Re-scan + validadores Cloudflare + `validate-gate` rodados de novo; saídas anexadas.
- [ ] `achados-lifecycle.json` atualizado com a transição e a evidência; máximo de 3 tentativas por item; item revertido se piorar (Ref. 60).
- [ ] Se o selo for reemitido: nova revisão independente e novos hashes em `selo.json` (Ref. 68).

## 5. Riscos de não corrigir (para o dono decidir)

| Fingerprint | Consequência concreta se ficar aberto | Mitigação temporária possível | Aceite formal? |
|---|---|---|---|
| `<fp>` | <...> | <...> | <não | sim, com aprovador/justificativa/data_revisao no ciclo de vida> |
