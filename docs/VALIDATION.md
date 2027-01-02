# Validação

Rode estes comandos para saber se a cópia que você tem está íntegra e coerente antes de confiar numa auditoria feita com ela.

## Comandos

```bash
node tools/sync-site.cjs --check
node tools/validate-repo.cjs
node skills/blindagem/scripts/check-skill.cjs
node skills/blindagem/scripts/freshness.cjs --fail-on-vencido
```

## O que cada comando prova

`sync-site.cjs --check` confere se landing, README, CITATION e index da raiz continuam coerentes com a versão e as contagens da skill. Se falhar, algum número da página não é o número da skill instalada.

`validate-repo.cjs` confere a estrutura pública, o frontmatter da skill, as 94 referências, JSONs da raiz, links relativos da documentação, padrões óbvios de segredo ou caminho local no material próprio e número velho em superfície atual: contagem de referências abaixo de 92, gate abaixo de 26 seções, benchmark abaixo de 7 alvos ou versão anterior à atual fora de changelog e de linha histórica rotulada reprovam.

`check-skill.cjs` confere versão, índice, manifestos SHA-256, contagem dos originais, templates, benchmark de 7 alvos, matriz de frescor e testes internos. Se passar, a pasta instalada é a pasta publicada.

`freshness.cjs` classifica as 32 âncoras como `atual`, `revisar` ou `vencido`. Âncora vencida exige releitura da fonte primária antes de publicar uma edição nova, para a auditoria não cobrar uma regra que já mudou.

Nenhum desses comandos prova que um projeto auditado está seguro. Eles provam consistência, integridade e frescor declarado da skill. O veredito sobre o seu projeto vem da auditoria, com evidência e limite escrito.

## Limite do site: headers no GitHub Pages

A landing e o guia são servidos pelo GitHub Pages, que não deixa configurar header HTTP próprio. Na prática: não dá para enviar `Content-Security-Policy`, `X-Content-Type-Options` nem `Permissions-Policy` como header, e `frame-ancestors` não funciona dentro da meta CSP — ou seja, não prometemos que outra página não consiga embutir este site num iframe.

O que está aplicado de verdade: CSP restritiva via meta nas três páginas (landing, guia e 404), `referrer` restrito, nenhum script externo, nenhum formulário, nenhum login e nenhuma ação sensível para sequestrar por clique. O risco que sobra é baixo por esse desenho, e ele fica declarado aqui em vez de escondido. Se um dia o site sair do Pages para uma borda com headers próprios, `frame-ancestors 'none'` e os demais headers entram na resposta e esta seção muda.
