# Referência 90 — Reteste: correção só fecha provada de novo

> Princípio da casa, formalizado na v6.4.0: **toda correção pede um reteste; testar tudo de novo; tirar de vista não é fechar de vez.** Vale para achado de segurança, bug, regressão e publicação. Sem reteste verde e evidência registrada, o item continua aberto.

## As três regras

### 1. Toda correção pede um reteste
Achado corrigido só fecha depois de reexecutar o caso que falhava, nas mesmas condições em que falhava, e confirmar que não falha mais. O reteste usa a prova original do achado (PoC, teste negativo, reprodução) sempre que ela existir. Se a prova original não puder rodar de novo, o motivo fica registrado e o estado é `corrigido_nao_validado`, nunca fechado por presunção.

### 2. Testar tudo de novo
Depois da correção, rode a regressão completa do escopo afetado, não só o ponto corrigido. Correção quebra vizinho: rota irmã, papel vizinho, tema claro e escuro, fluxo que compartilha a mesma função. O escopo da regressão é declarado antes de rodar: suíte do projeto, superfícies tocadas e superfícies que dependem delas. Suíte que não rodou entra no relatório como não executada, com o motivo.

### 3. Tirar de vista não é fechar de vez
Esconder o sintoma não é corrigir a causa. Não fecha achado: remover o elemento da tela, suprimir erro, log ou alerta, desativar ou pular teste, filtrar a saída do scanner, renomear a rota, fechar a issue sem prova. Fechamento exige três coisas juntas: causa tratada, reteste verde e evidência registrada no gate (seção 23, marcadores RT-01 a RT-08).

## Critério de fechamento de achado

Um achado só sai de aberto para `corrigido_validado` quando o registro mostra:

1. causa raiz nomeada, não só o sintoma;
2. caso que falhava reexecutado depois da correção, com comando ou passo, ambiente e saída;
3. regressão do escopo afetado executada, com resultado e o que ficou fora declarado;
4. conferência de que nada foi apenas escondido: teste continua ativo, log e alerta continuam acendendo onde devem, erro continua visível para quem precisa ver;
5. evidência ligada ao `fingerprint` do achado no gate e no ciclo de vida (`validate-lifecycle.cjs` cobra `reteste` e `regressao` preenchidos na transição para `corrigido_validado`).

Faltou qualquer item: o estado honesto é `corrigido_nao_validado` ou continua `aberto`, com o que falta nomeado. Pressa, severidade baixa e "já olhei e parece bom" não substituem reteste.

## Como registrar

No passo do histórico que entra em `corrigido_validado`, além de `evidencia`, preencha:

- `reteste`: o caso que falhava, reexecutado, e o resultado (ex.: "PoC IDOR user A→B: antes 200 com dado alheio, depois 403").
- `regressao`: o escopo retestado por inteiro e o resultado (ex.: "suíte completa 214/214, rotas irmãs de pedidos e temas claro/escuro conferidos").

## Limites

Reteste prova que aquele caso, naquele ambiente e snapshot, não falha mais. Não prova ausência de variante nem de falha nova em outro lugar. Variante do mesmo root cause entra no reteste quando conhecida (Ref. 50). Publicação também é correção: depois de publicar, confira ao vivo como visitante e registre a evidência, em vez de confiar no "subiu".
