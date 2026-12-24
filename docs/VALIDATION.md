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

`validate-repo.cjs` confere a estrutura pública, o frontmatter da skill, as 88 referências, JSONs da raiz, links relativos da documentação e padrões óbvios de segredo ou caminho local no material próprio.

`check-skill.cjs` confere versão, índice, manifestos SHA-256, contagem dos originais, templates, benchmark de 5 alvos, matriz de frescor e testes internos. Se passar, a pasta instalada é a pasta publicada.

`freshness.cjs` classifica as 27 âncoras como `atual`, `revisar` ou `vencido`. Âncora vencida exige releitura da fonte primária antes de publicar uma edição nova, para a auditoria não cobrar uma regra que já mudou.

Nenhum desses comandos prova que um projeto auditado está seguro. Eles provam consistência, integridade e frescor declarado da skill. O veredito sobre o seu projeto vem da auditoria, com evidência e limite escrito.
