# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pessoas que constroem sites e apps com agentes de IA (Claude Code, Codex, Cursor, OpenCode e similares) e precisam saber, antes de publicar, o que está exposto, o que foi provado e o que falta confirmar.

## Product Purpose

A Blindagem é uma skill de auditoria de segurança e de código para agentes de IA. Método, referências e validadores para auditar com cobertura declarada, achado provado ou rebaixado e limite escrito. Sucesso é relatório com prova executável, para a pessoa decidir o que corrigir, não opinião solta.

## Positioning

Dezesseis fontes incorporadas item a item (94 referências), gate formal com 26 seções que pode reprovar a própria auditoria, selo verificável e validadores que rodam de verdade. Skill, README, landing e release sincronizados, com CI reprovando incoerência: a página mostra o número que a skill instalada carrega.

## Operating Context

Repositório público no GitHub (WANDERLEY-MRX/blindagem), landing estática em docs/ publicada via GitHub Pages, instalação pela Skills CLI (`npx skills add WANDERLEY-MRX/blindagem --skill blindagem`).

## Capabilities and Constraints

- Auditoria somente leitura por padrão; correção só com autorização explícita do dono do projeto auditado.
- Material de terceiro só entra com licença clara, atribuição e NOTICE; originais vendorizados são referência inerte, nada executa sozinho.
- Sem segredo, dado pessoal ou caminho local no repositório público.
- Versão, contagens e comandos da landing vêm de `docs/site-data.js`, gerado por `tools/sync-site.cjs`, nunca editado à mão.
- Licença aberta do material original ainda não escolhida pelo dono (decisão aberta, não inventar).

## Brand Commitments

Nome Blindagem, de Wanderley. Estrutura, elementos e animações da landing seguem fielmente a referência indicada pelo dono; produto, textos, comandos e links são só da Blindagem. Cores da Blindagem: azul, preto e cinza como no GitHub, com o azul forte escuro do dono (#000C20 a #0A1F44). Nada de laranja, marrom, creme, amarelo ou dourado.

## Evidence on Hand

Skill em `skills/blindagem/`, fontes e licenças em `docs/SOURCES-AND-LICENSES.md`, validação em `docs/VALIDATION.md`, changelog na raiz. Sem depoimentos, métricas de uso ou benchmarks de mercado: não fabricar.

## Product Principles

- Prova antes de publicar: achado sem traço não recebe severidade, para ninguém corrigir no escuro.
- Limite escrito: o que não foi observado é declarado, nunca escondido.
- Coerência mecânica: mudou a skill, README, landing e release mudam junto.
