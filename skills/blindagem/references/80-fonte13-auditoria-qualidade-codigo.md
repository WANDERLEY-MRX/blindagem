# Ref. 80 — Fonte 13: auditoria de qualidade de código (método)

> Síntese própria em PT-BR do método de `vulk-corp/audit-code-quality` (MIT, original inerte na Ref. 79). A Fonte 13 é **auditoria de código**, não de segurança: ela entra no USO TOTAL porque qualidade estrutural decide onde a fronteira de segurança fica visível — e onde ela some.

## Por que qualidade entra numa auditoria de segurança

| Problema de qualidade | Como vira risco de segurança/manutenção |
|---|---|
| Arquivo gigante / god component | Esconde a fronteira: auth, validação, query e renderização misturados fazem a revisão pular justamente o trecho que decide acesso |
| Lógica duplicada | A correção de segurança entra numa cópia e não na outra; a cópia velha continua explorável |
| Nomeação/estrutura confusa | Rota, hook ou utilitário com nome que mente faz o revisor (humano ou IA) auditar o arquivo errado e declarar cobertura que não houve |
| Sem separação de responsabilidades | UI chamando banco direto e regra de negócio no cliente são o caminho clássico do "segurança só no cliente" |
| Código morto | Superfície esquecida: rota antiga, função comentada com credencial, import que mantém dependência vulnerável viva |
| Complexidade alta | Ramo que ninguém testa é onde o bypass mora; condição densa esconde o caso que pula a checagem |
| Valor hardcoded | URL, chave, papel, limite e config espalhados: segredo em código e ambiente errado em produção |

## Método item a item (F13-01 a F13-08)

Em qualquer perfil, cada linha é `APLICADA` ou `N/A` com justificativa ligada a evidência do perímetro. Em DIFF, a lente passa sobre os arquivos tocados e os vizinhos que a mudança afeta; em STANDARD/DEEP, sobre o projeto inteiro.

1. **F13-01 Tamanho de arquivo.** Listar todo arquivo de código com mais de 300 linhas do perímetro; acima de 500, marcar com destaque (excede a janela de contexto da maioria das ferramentas de IA, segundo o original). Para cada um: o que ele faz, se faz coisas demais e como quebraria em arquivos focados. Exceções registradas, não achado automático: arquivo gerado, fixture/tabela de dados, snapshot, teste longo e coeso. Arquivo gigante que mistura fronteira de segurança (auth/RLS/pagamento) sobe de prioridade na hora.
2. **F13-02 God components.** Componente que renderiza, busca dados, guarda estado, valida e decide regra no mesmo arquivo. Registrar onde a busca de dados e a regra sairiam do componente. Cruzamento de segurança: god component que decide permissão no cliente é candidato a achado das Fontes 2/6, não só de qualidade.
3. **F13-03 Lógica duplicada.** Chamadas de API parecidas, validação repetida, utilitário copiado. Para cada grupo: quantas cópias, se já divergiram e qual é a fonte única proposta. Duplicação de validação/autorização é a mais grave: divergência entre cópias é achado de segurança em potencial.
4. **F13-04 Nomeação e estrutura.** Consistência de caixa (camelCase/kebab-case/PascalCase), estrutura legível (páginas/componentes/hooks/utils/tipos ou equivalente da stack), arquivo que diz o que faz pelo nome e pelo lugar, relacionados agrupados. Nome que mente sobre o conteúdo (ex.: `utils.ts` que faz chamada autenticada) é registrado como risco de revisão.
5. **F13-05 Separação de responsabilidades.** UI, acesso a dados e lógica de negócio separados de verdade, não só em pastas. Registrar vazamentos: componente com query direta, regra de negócio em handler de clique, validação só na tela. Cada vazamento aponta para a ref de segurança correspondente (02/17/41/56).
6. **F13-06 Código morto.** Blocos comentados, imports não usados, funções/componentes nunca chamados, ramos inalcançáveis. Antes de declarar morto, provar: busca de referências no projeto inteiro, incluindo rota dinâmica, registro por string e export público. Código morto com segredo, rota antiga alcançável ou dependência mantida viva deixa de ser só qualidade.
7. **F13-07 Complexidade de função.** Função com mais de 5 ramos (if/else, switch, ternário), aninhamento de 4+ níveis, ternário aninhado ou one-liner denso com várias condições. Registrar a função, o ponto mais fundo e o ramo sem teste. Complexidade em decisão de acesso/pagamento/validação é prioridade máxima da fonte.
8. **F13-08 Valores hardcoded.** Números mágicos, URLs, strings repetidas e config espalhada fora de constante ou variável de ambiente. Separar três classes: segredo hardcoded (vai direto para as Fontes 2/6 como achado de segurança), config de ambiente hardcoded (risco de produção apontando para o lugar errado) e número/string mágica (qualidade). Só a terceira fica só nesta fonte.

## Taxonomias não se misturam

- Achado da Fonte 13 usa a severidade própria do original: **CRITICAL/HIGH/OK de qualidade**, em seção própria do relatório.
- Ele só entra nos `findings.json` de segurança se passar pelo mesmo crivo de qualquer achado: fronteira, traço e resultado provados, com veredito `confirmed`/`needs_validation`/`rejected` e a taxonomia-mestra (`critical`–`informational`). "Arquivo grande" não é `high` de segurança; "validação duplicada divergiu e a cópia velha aceita o que a nova recusa, provado no código" pode ser.
- Scorecard de segurança conta só `confirmed` de segurança. A seção de qualidade tem contagem própria e nunca infla nem dilui a nota de segurança.
- `needs_validation` continua sem severidade, também quando nasce de um cruzamento com a Fonte 13.

## Formato do relatório da Fonte 13

Seção própria, depois dos achados de segurança, ordenada por severidade de qualidade e por rapidez do dano:

- Número, severidade de qualidade (CRITICAL/HIGH/OK), arquivo e linha.
- O que está errado (uma frase), o que pode acontecer se não corrigir (uma frase), como corrigir e o que pode quebrar (uma frase cada) — formato do original.
- Cruzamento quando houver: "também é candidato de segurança → ver achado F-xxx" ou "sem fronteira provada, fica só qualidade".
- Fecho da seção: contagem por severidade e os 3 itens que mais destravam a próxima auditoria (normalmente o god component da fronteira, a duplicação de validação e o arquivo que ninguém consegue ler inteiro).

## Regra de ouro

Auditoria não modifica código — nem a de qualidade, nem a de segurança. A Fonte 13 sugere a correção e o risco dela; aplicar é modo correção, com autorização explícita do usuário, arquivo a arquivo, com teste de regressão como manda a Fonte 5 (Ref. 50). Refatoração sugerida pela Fonte 13 nunca é aplicada "de passagem" durante uma correção de segurança sem entrar no plano aprovado.
