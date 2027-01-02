# Promessas e provas

Toda promessa pública da Blindagem confrontada com a prova que existe hoje,
conferida em 01/01/2027. Promessa sem prova foi corrigida até a v6.8.0 ou está
declarada aqui como limite. Esta página existe para você conferir, não para
impressionar.

| Promessa | Prova | Limite honesto |
|---|---|---|
| 15 fontes, 92 referências, gate de 25 seções | Contagem no repositório, conferida por `check-skill` e `validate-repo` no CI | As seções 0 e 0.1 do gate são identificação e gatilhos, fora da conta das 22 |
| Linha em branco reprova a auditoria | `validate-gate.cjs` reprova checkbox vazio e N/A sem justificativa, com testes | Só reprova se o agente rodar o validador; nada força a execução |
| Somente leitura, correção só com autorização | Regra dura da skill e template de autorização e escopo | É instrução ao agente, sem trava técnica; depende da obediência dele |
| Achado confirmado só com traço do ataque | Regras duras, tentativa de refutação registrada, regra formal nas classes críticas | Método escrito; a execução é do agente que roda a skill |
| Regra formal antes do achado | Ref. 86, gate seção 21, validador de invariantes com testes | O validador confere a coerência da regra escrita, não o momento em que foi escrita |
| Prova executável | Receitas da Ref. 87 por stack, com comando e critério de falha | Executar exige autorização e sandbox; receita não executada fica declarada |
| Selo com revisão independente | `validate-seal.cjs` confere hash da evidência, zero crítico/alto aberto e revisor diferente | Independência é autodeclarada no registro; o script não prova quem revisou |
| Benchmark de 7 alvos com gabarito | Alvos, gabaritos e harness com testes no repositório | Instrumento para medir; nenhum resultado de auditoria cega publicado ainda, nenhum número de precisão prometido |
| Âncoras de frescor com fonte e prazo | Matriz com 31 âncoras e `freshness.cjs` no CI | Prova o frescor da matriz, não a leitura correta de cada fonte |
| Grátis e público | Repositório público, preço zero | Material original sem licença aberta escolhida: baixar é grátis, reutilizar não é livre |
| Formato aberto Agent Skills | SKILL.md padrão e comando de instalação por agente | Teste real publicado por agente ainda não existe |
| Release com ZIP e SHA-256 | Workflow de release empacota e publica checksum | Confira o checksum da release que você baixar |
| Cobertura AppSec, RLS, LGPD, CI/CD, agentes | Referência dedicada por domínio e mapa de cobertura com nível por área | Profundidade varia por domínio; triagem fora do núcleo não sustenta achado confirmado sozinha |
| Padrões públicos de agências | Ref. 89 e gate seção 22, com fonte oficial de cada padrão | Referência técnica pública. Sem endosso, selo, parceria ou certificação de NIST, CISA, NSA, FBI ou MITRE |
| Nada de terceiro roda sozinho | Originais vendorizados inertes com manifesto de hashes; scripts próprios só com biblioteca padrão do Node | Vale para o fluxo da skill; script de terceiro executado por você é decisão sua |
| Não promete segurança absoluta | Regra dura, validador de selo reprova afirmação absoluta, limite escrito no relatório | É a promessa central: evidência e limite, não garantia |

Achou promessa fora desta lista ou prova que não bate? Abra uma issue. A
correção entra na próxima versão com registro no changelog.
