# Referência 60 — Correção validada em lote (método Snyk Fix adaptado, Fonte 8 item #3)

> Origem: `snyk/studio-recipes`, skill `snyk-fix` em
> `command_directives/synchronous_remediation/skills/snyk-fix/` (caminho conferido em 2026-12-13;
> o artigo da Snyk cita um caminho antigo com `claude_code/`), commit
> `3752dd05a462184dcce44af3c247f287b41e35de`, Apache-2.0. Síntese própria + **original vendorizado
> inerte** (v4.1.1) em `references/seguranca-github-originais/snyk-studio-recipes/` (4 arquivos:
> LICENSE, README do repo, `SKILL.md`+README da skill no caminho upstream); nenhum MCP instalado. Canônico de correção continua a **Ref. 50** (patch provado/regressão);
> SCA/reachability, **Ref. 57**; supply chain, **Ref. 46**. Esta ref só adiciona o **fluxo em lote
> com re-scan** e a disciplina de parada/reversão.

## Regra dura (diferença para o original)

O original foi feito para corrigir de forma autônoma, inclusive decidindo sozinho em modo
autônomo e criando PR após confirmação. Na blindagem, **não**: correção só no **modo correção com
autorização explícita** do usuário, por achado ou por lote nomeado. Nunca correção automática,
nunca PR automático, nunca commit/push sem ordem. Sem autorização, o fluxo para no plano
(Fase 1 abaixo) e vira proposta no relatório.

## Fluxo adaptado (7 fases, com portões)

1. **Interpretar e delimitar:** modo (um tipo de vulnerabilidade × lote), tipo de scan (código
   SAST × dependência SCA × ambos), alvo (ID/CVE/pacote/arquivo) e teto do lote. Lote exige plano
   numerado (tipo, severidade, alvo, nº de instâncias, arquivos/pacotes tocados) **aprovado antes**
   de qualquer edição. Tetos de referência do original, adotados como padrão salvo ordem diversa:
   máx. 20 vulnerabilidades, 15 arquivos, 3 tentativas por item.
2. **Descobrir:** scan com a ferramenta disponível e autorizada (Ref. 19). O original exige o MCP
   da Snyk (`snyk_code_scan`/`snyk_sca_scan`, conta autenticada) — na blindagem isso é **opcional e
   só com decisão expressa do usuário**; sem ele, usa-se o SAST/SCA já previsto nas Refs. 43/57 e
   registra-se a limitação. Achado de ferramenta é pista, não `confirmed` (Refs. 43/44).
3. **Agrupar:** todas as instâncias do mesmo tipo no mesmo arquivo entram juntas; em SCA, registrar
   pacote, versão atual, versão de correção e caminho da dependência (direta × transitiva).
   **Sem caminho de correção conhecido, não inventar correção:** relatório "sem correção
   disponível" com alternativas (monitorar, trocar pacote, workaround manual, aceitar risco
   registrado) e parada.
4. **Corrigir (código):** entender causa-raiz, plano curto, menor mudança eficaz no ponto de
   decisão confiável, todas as instâncias do grupo, sem refatorar o resto nem mudar regra de
   negócio. Padrões canônicos ficam nas Refs. 02/48/52 — não redefinir aqui.
5. **Corrigir (SCA):** escolher e registrar a estratégia — (A) upgrade direto, (B) upgrade do pai
   que puxa a transitiva corrigida, (C) resolução da transitiva pelo mecanismo mais estreito do
   ecossistema (refresh de lockfile antes de override; pin duro só como último recurso). Antes de
   aplicar, avaliar risco de quebra: distância semver × uso real no código (import direto da
   transitiva conta). Risco alto = apresentar trade-off e esperar decisão do usuário; nunca decidir
   sozinho em nome dele. Versão escolhida = corrige + menor risco de quebra + menor versão como
   desempate (não "a menor que corrige" cegamente).
6. **Validar:** re-scan com o mesmo alvo/parâmetros + testes do projeto + lint/typecheck quando
   houver. Máx. 3 tentativas por item. Se a correção introduzir vulnerabilidade nova de severidade
   igual/maior, ou teste quebrar sem ajuste mecânico legítimo, ou exigir mudar regra de negócio:
   **reverter o item inteiro** e registrar como não corrigido, com motivo. Correção parcial
   quebrada não fica no código. Prova segue a Ref. 50; autorização tocada exige teste A×B (Ref. 56).
7. **Resumir e parar:** tabela por item (corrigido/parcial/falhado/não aplicado + motivo),
   validação executada (re-scan, testes — não executado é declarado), estratégia e risco de quebra
   em SCA. PR/commit só se o usuário pedir, depois do resumo. Telemetria/feedback para terceiro
   (o original envia `send_feedback` à Snyk) **não** é enviado pela blindagem.

## Gate

No gate USO TOTAL, item #3 da Fonte 8: `APLICADA` só em modo correção autorizado (registrar
autorização, plano do lote e resultado por item); em auditoria somente leitura, `N/A` com
justificativa do tipo "modo auditoria, sem autorização de correção — plano entregue como proposta".
