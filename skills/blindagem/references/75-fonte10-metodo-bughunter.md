# Ref. 75 — Fonte 10: método bug-hunting autorizado

> Síntese própria da Fonte 10. Lente defensiva por padrão; operação só com escopo escrito do dono do alvo.

## O que aproveitar

1. **Fluxo em fases não linear:** recon → mapear e ranquear → caçar → validar → reportar, com retorno entre fases quando a superfície muda.
2. **Gate de 7 perguntas antes de reportar:** está no escopo? é reproduzível? impacto real demonstrado? duplicata conhecida? severidade honesta? evidência mínima sem dado de terceiro? correção sugerida testável?
3. **Padrões de relatório divulgado:** cada classe `hunt-*` carrega detecção, bypass e cadeia observados em relatórios reais — usar como hipótese de cobertura, nunca como prova.
4. **Cadeia antes de severidade:** achado fraco que encadeia com outro muda de classe; registrar a cadeia no ledger.
5. **Higiene de evidência:** prova mínima, sem exfiltrar dado real, sem persistência, sem degradar o alvo.

6. **Criptografia de aplicação (`hunt-crypto`, nova no pin atual):** ECB, padding oracle, extensão de comprimento e IV/chave fixa só viram achado com artefato forjado, texto recuperado ou decriptação provada. "Parece cripto fraca" não é achado.

## Regras da Blindagem sobre a Fonte 10

- Sem autorização escrita: só leitura do código do alvo e lente defensiva (o que um caçador procuraria aqui?).
- Burp MCP, scripts e payloads do original nunca executam pela Blindagem; são detalhe inerte.
- Relação: Fonte 9 (Ref. 71) dá o mapa ofensivo amplo; Fonte 10 dá profundidade por classe web e disciplina de relatório; Ref. 34 decide o que é achado; Ref. 58 cobre classes fora das duas.
- Limite honesto: padrão de relatório divulgado é viés de sobrevivência — classe sem padrão não é classe segura.
