# Referência 63 — Trilha de aprendizado de segurança a partir do repositório (Snyk Learning Path, Fonte 8 item #7)

> Origem: `snyk-labs/snyk-learning-path-skill`, citado no artigo da Snyk (licença não especificada).
> **Limite declarado:** em 2026-12-13 o repositório **não respondeu** a clone/ls-remote (comportamento
> de repo inexistente ou privado), então não há commit pinado nem inspeção do original; esta ref é
> síntese do **método descrito no artigo**, sem cópia. Se o repo voltar a responder, re-inspecionar
> (licença, scripts, `allowed-tools`) antes de incorporar qualquer texto dele.

## O que é — e o que não é

É um **modo aprendizagem opcional**: transformar "sei que meu código tem problema" em trilha curta
de estudo ligada à stack real do projeto. **Não é auditoria**: não emite veredito, nota, scorecard
nem `confirmed`/`needs_validation`; não substitui nenhuma fonte do USO TOTAL. Pedido de aprender
não vira scan, e scan não vira aula sem o usuário pedir.

## Método adaptado

1. **Ler a stack do repo** (manifestos, config de framework, Dockerfile, IaC) — só leitura, sem
   executar nada e sem enviar código a serviço de terceiro.
2. **Parâmetros:** função de quem aprende (backend, frontend, security champion, DevOps), tempo por
   semana (padrão 1h) e foco opcional (SAST, IaC, contêiner, dependência). Sem parâmetro, deduzir
   da stack e **declarar a dedução**.
3. **Trilha de 6–10 lições**, cada uma com: conceito em linguagem simples, por que o padrão é
   perigoso, como aparece **neste** tipo de aplicação, e exercício no próprio repo em ambiente
   seguro (achar o padrão, corrigir um caso de teste, endurecer uma config) — exercício nunca é
   exploração contra sistema real nem correção em produção sem autorização (modo correção, Ref. 60).
4. **Ordem por risco da stack**, não por catálogo genérico: dependência/supply chain, injeção,
   auth/autorização, segredo, contêiner/IaC, CI — o que a stack tiver, na ordem das Refs. 02/03.
5. **Fechamento honesto:** o que a trilha cobre, o que ficou fora e qual ref da blindagem aprofunda
   cada lição. Catálogo externo de cursos (ex.: Snyk Learn) pode ser **indicado como link**; a
   blindagem não depende dele nem exige conta.

## Gate

Item #7 da Fonte 8: `APLICADA` só quando o pedido for aprender/treinar (registrar parâmetros e
trilha entregue); em scan/auditoria, `N/A` justificado ("pedido é auditoria, não aprendizagem —
trilha não emite veredito"). Nunca marcar `APLICADA` para "completar" um scan.
