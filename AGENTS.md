# AGENTS.md

Este repositório é a fonte pública da skill **Blindagem**. Skill, README, landing page e release são um produto só.

## Coerência obrigatória

Toda mudança em `skills/blindagem/` precisa conferir, no mesmo commit:

1. `skills/blindagem/SKILL.md`, `index.json`, `retrieval-manifest.json` e `CHANGELOG.md` com a mesma versão.
2. `README.md` e `README.en.md` com versão, instalação, contagens e capacidades atuais.
3. Landing em `docs/index.html` com produto, comandos, links e números atuais.
4. `node tools/sync-site.cjs` executado para gerar `docs/site-data.js` e sincronizar README, CITATION e index da raiz.
5. `node tools/sync-site.cjs --check`, `node tools/validate-repo.cjs` e `node skills/blindagem/scripts/check-skill.cjs` verdes.
6. Release nova com tag `vX.Y.Z` quando a versão da skill mudar. O workflow de release empacota `skills/blindagem/` em ZIP com SHA-256.

`DESIGN.md` e `PRODUCT.md` na raiz são a fonte de design e de produto da landing (convenção da ferramenta de design): mudança visual ou de posicionamento confere os dois antes de editar `docs/`.

Não edite `docs/site-data.js` manualmente. Não copie a skill para outro lugar do repositório. A fonte única é `skills/blindagem/`.

## Segurança e licenças

- Não inclua segredo, dado pessoal, caminho local ou achado real identificável.
- Material de terceiro só entra com licença clara, atribuição e NOTICE atualizado.
- Originais vendorizados são referência inerte. Nada deles executa sozinho.
- Auditoria é somente leitura por padrão. Correção em projeto auditado exige autorização explícita do dono.
