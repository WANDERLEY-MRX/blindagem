# Ref. 79 — Fonte 13: índice e status (audit-code-quality, Vulk)

> Original completo e inerte em `seguranca-github-originais/audit-code-quality/` (3 arquivos, commit `222811765d87062dc230aa36db46a55aacb87477`, 2026-05-19, MIT © Vulk). Nada executa: a fonte é texto de método, sem script. Incorporada em 2026-12-18 a pedido do usuário ("quero essa fonte tambem mas como auditoria de codigo, sem erros"), absorvida na v6.0.0 ainda não lançada.

## O que é

`vulk-corp/audit-code-quality` é uma skill de **auditoria de qualidade de código** voltada a projetos feitos com ferramentas de IA (Lovable/Bolt/v0/Replit): ela caça os problemas estruturais que fazem a IA — e o humano — perder o fio do projeto. Não é auditoria de segurança e não substitui nenhuma das Fontes 1–12; na Blindagem ela entra como **lente de qualidade que afeta segurança e manutenção** (método na Ref. 80).

## Inventário do original (conferido arquivo a arquivo)

| Arquivo | Bytes | Papel |
|---|---:|---|
| `SKILL.md` | 2.765 | A skill: 8 pontos de checagem, formato de relatório, regra de não modificar |
| `README.md` | 1.836 | Importação no Lovable, como funciona, coleção production-audit, licença |
| `LICENSE` | 1.061 | MIT, © 2026 Vulk |

Total: **3 arquivos, 5.662 bytes, 1 skill, 0 scripts**. Cópia idêntica ao original (hashes no `MANIFEST.sha256` da pasta); só `.git/` ficou fora. Nenhuma exclusão, nenhuma renomeação: o `SKILL.md` aninhado em `references/` é texto de referência e não vira skill ativa.

## Comparação com a skill separada já instalada

A cópia instalada em `custom-skills/audit-code-quality/` (enviada pelo usuário em 2026-11-23) é **byte a byte idêntica** ao upstream pinado: os 3 arquivos conferem por SHA-256. Não mudou nada e não falta nada em relação a ela. A skill separada continua existindo por conta própria; dentro da Blindagem, a mesma fonte passa a ser a Fonte 13, subordinada às regras-mestras do `SKILL.md`.

## Os 8 pontos do original (status no USO TOTAL)

| Linha do gate | Ponto do original | Limiar do original |
|---|---|---|
| F13-01 | Tamanho de arquivo | listar todo arquivo com mais de 300 linhas; mais de 500 excede a janela de contexto da maioria das ferramentas de IA |
| F13-02 | God components | UI + busca de dados + lógica de negócio no mesmo componente |
| F13-03 | Lógica duplicada | chamadas de API, validações e utilitários repetidos |
| F13-04 | Nomeação e estrutura | consistência de nomes, estrutura clara, arquivo diz o que faz pelo nome/local |
| F13-05 | Separação de responsabilidades | UI × acesso a dados × lógica de negócio |
| F13-06 | Código morto | blocos comentados, imports não usados, funções nunca chamadas, ramos inalcançáveis |
| F13-07 | Complexidade de função | mais de 5 ramos; aninhamento de 4+ níveis; ternários aninhados |
| F13-08 | Valores hardcoded | números mágicos, URLs, strings repetidas, config espalhada fora de constante/env |

Relatório do original: achados numerados, severidade própria **CRITICAL/HIGH/OK**, arquivo e linha, o que está errado, o que pode acontecer se não corrigir, como corrigir e o que pode quebrar; ordenado por severidade e por rapidez do dano. Regra de ouro do original, que a Blindagem mantém integral: **auditoria não modifica código**; correção só quando o usuário pedir explicitamente.

## Limites honestos da fonte

- Os limiares (300/500 linhas, 5 ramos, 4 níveis) são heurísticas do original, não leis: arquivo gerado, tabela de dados, teste longo ou parser podem passar do limiar sem ser defeito. A Ref. 80 manda registrar o porquê antes de virar achado.
- A severidade CRITICAL/HIGH/OK é **taxonomia de qualidade**, separada da taxonomia-mestra de segurança. Qualidade ruim sozinha não vira `critical` de segurança: só vira achado de segurança com fronteira e dano provados (Ref. 80).
- O README cita a coleção production-audit da Vulk (audit-secrets, audit-access, audit-costs, audit-monitoring, audit-legal) e um serviço contínuo (BWORLDS). Essas skills irmãs **não** foram incorporadas — o pedido foi só esta fonte; os temas delas já são cobertos pelas Fontes 1–12. Fica registrado como não incorporado, não como falta escondida.
