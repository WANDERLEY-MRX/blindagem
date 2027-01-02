# Uso

Você pede em linguagem normal e recebe um veredito com prova: o que foi olhado, o que foi confirmado com traço do ataque, o que foi refutado e o que ainda falta confirmar. Nada no seu código muda sem você autorizar.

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

Diga o alvo e o limite: o limite que você escreve é o limite que vale.

## Modos

| Modo | O que você recebe |
|---|---|
| Pergunta/orientação | Resposta teórica para decidir o próximo passo, sem código concreto e sem veredito de auditoria |
| Auditoria completa | Protocolo USO TOTAL: ledger, validação adversarial, gate de 26 seções e relatório |
| Correção | Mudança no código só depois do relatório e com a sua autorização explícita |
| Aprendizagem | Trilha de estudo ligada à sua stack, sem nota sobre o código |

## Perfis

`DIFF` cobre uma mudança delimitada, como um PR ou uma rota, e o veredito vale só para ela. Se ela tocar autenticação, pagamento, dado pessoal, banco/RLS, segredo ou deploy, essa superfície sobe para profundidade `STANDARD`. A escalada é regra da skill, você não precisa lembrar.

`STANDARD` é o padrão e cobre o projeto inteiro, com as 16 fontes item por item. `DEEP` adiciona ondas de crítica e verificação independente em duas etapas, para quando deixar passar um achado custa caro.

## Artefatos esperados

Uma auditoria completa entrega arquitetura e fronteiras, ledger de cobertura, achados com veredito, evidência e crosswalk (mapa de controles: cada achado ligado ao framework e ao controle correspondente), itens `needs_validation` com o fato que falta, gate preenchido, saída dos validadores e ciclo de vida dos achados. Com isso você decide o que corrigir agora, o que confirmar no painel e o que aceitar como risco conhecido. O selo é opcional e só aparece com `validate-seal.cjs` em `PASS`.

## Regra de segurança

Não peça para a skill testar produção, usar credencial real ou executar código do alvo fora de sandbox. Pentest, bug bounty e CTF exigem escopo autorizado por escrito.
