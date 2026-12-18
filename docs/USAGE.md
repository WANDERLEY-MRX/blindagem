# Uso

## Pedidos que funcionam bem

```text
Use a skill blindagem e audite este projeto antes de publicar.
```

```text
Revise este PR com a blindagem em perfil DIFF. Não altere código.
```

```text
Audite autenticação, autorização e RLS. Marque como needs_validation o que depender do painel.
```

```text
Depois do relatório, corrija só os achados critical e high confirmados.
```

## Modos

| Modo | O que acontece |
|---|---|
| Orientação | Pergunta teórica, sem código concreto e sem veredito |
| Auditoria completa | Protocolo USO TOTAL, ledger, validação adversarial, gate e relatório |
| Correção | Só depois do relatório e com autorização explícita |
| Aprendizagem | Trilha de estudo ligada à stack, sem nota sobre o código |

## Perfis

`DIFF` cobre uma mudança delimitada. Se ela tocar autenticação, pagamento, dado pessoal, banco/RLS, segredo ou deploy, essa superfície sobe para profundidade `STANDARD`.

`STANDARD` é o padrão e cobre o projeto inteiro. `DEEP` adiciona ondas de crítica e verificação independente em duas etapas.

## Artefatos esperados

Uma auditoria completa entrega arquitetura e fronteiras, ledger de cobertura, achados com veredito, evidência e crosswalk, itens `needs_validation` com o fato que falta, gate preenchido, saída dos validadores e ciclo de vida dos achados. O selo é opcional e só aparece com `validate-seal.cjs` em `PASS`.

## Regra de segurança

Não peça para a skill testar produção, usar credencial real ou executar código do alvo fora de sandbox. Pentest, bug bounty e CTF exigem escopo autorizado por escrito.
