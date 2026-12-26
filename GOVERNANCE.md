# Governança

A Blindagem é mantida por Wanderley (`WANDERLEY-MRX`). Decisão de método,
severidade, fonte nova e versão é do mantenedor, registrada no changelog com
o motivo. Contribuição entra por issue e pull request, com o padrão de
[CONTRIBUTING.md](CONTRIBUTING.md): evidência, licença clara e limite
declarado.

## Regras que não mudam por conveniência

1. Auditoria é somente leitura por padrão. Correção em projeto de terceiro
   exige autorização explícita do dono.
2. Achado só é confirmado com traço do ataque e tentativa de refutação.
3. Nenhuma alegação de endosso, selo, parceria ou certificação de agência,
   instituto ou empresa sem documento público que prove. Citar fonte pública
   como referência técnica não é endosso.
4. Promessa pública sem prova é corrigida ou ganha prova. A lista conferida
   fica em [docs/PROMESSAS-E-PROVAS.md](docs/PROMESSAS-E-PROVAS.md).
5. Material de terceiro só entra com licença clara, atribuição e NOTICE
   atualizado. Originais vendorizados são referência inerte.
6. Skill, README, landing e release mudam juntos, com validação verde antes
   de publicar.

## Release

Versão nova sai com tag, ZIP da skill e SHA-256 publicados na release do
GitHub. Quem instala pode conferir o checksum antes de usar. Procedência dos
arquivos da skill pode ser gerada localmente com
`node tools/provenance.cjs`, que lista caminho, tamanho e SHA-256 de cada
arquivo em JSON, sem rede e sem dependência.

## Divulgação responsável

Falha neste repositório se reporta pelo canal privado descrito em
[SECURITY.md](SECURITY.md). Achado em projeto auditado pertence ao dono
daquele projeto.
