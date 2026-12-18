# Referência 65 — Threat model, compliance, IAM e defesa em profundidade (Agentic Framework, Fonte 8 item #9)

> Origem: `dralgorhythm/claude-agentic-framework`, commit
> `6436a20fadad6de8e48aebfb6821d7269341c057`. **Sem licença** — o próprio README declara que o repo
> não traz `LICENSE` e que nada ali é concessão de licença; por isso **síntese completa do método,
> sem cópia verbatim**. **Divergências do artigo declaradas:** a Snyk falava em "5 skills de
> segurança + defense-in-depth" e OWASP Top 10 **2021**; o repo em 2026-12-13 é um framework geral
> de agentes (146 arquivos) cuja parte de segurança visível é `security-auditor` (workflow) +
> `security/threat-modeling`, com `AGENTS.md`/`CLAUDE.md`, hooks, scripts e `.mcp.json` que **não
> entram**. OWASP 2021 está **desatualizado**: valem Top 10:2025/ASVS 5.0.0 (Ref. 62).
> Canônicos: threat model/arquitetura **Ref. 53**, governança/compliance **Ref. 39** (triagem),
> IAM/identidade **Ref. 31** (triagem), filosofia de camadas no `SKILL.md`.

## O que foi incorporado (método defensivo)

1. **Threat model sistemático (STRIDE por fronteira):** para cada componente/fluxo, perguntar
   spoofing, tampering, repudiation, information disclosure, denial of service e elevation of
   privilege; registrar ameaça, mitigação existente, risco residual e disposição (mitigar/aceitar/
   transferir/evitar). Pontuação tipo DREAD/CVSS só como priorização interna declarada — severidade
   de achado continua a taxonomia da casa + CVSS v4 quando aplicável (Ref. 47), nunca DREAD como
   severidade oficial.
2. **Revisão de segurança por checklist de áreas:** auth, autorização, validação de entrada,
   encoding de saída, cripto, erro e log — é a mesma varredura das Refs. 02/62; esta lente só
   garante que nenhuma área fique sem linha no ledger quando o pedido é "revisão de arquitetura".
3. **Compliance como mapa, não como selo:** listar framework aplicável (ex.: LGPD — Ref. 18;
   CSF/ISO/CIS — Ref. 39), requisito, evidência no projeto e lacuna. Checklist de compliance
   **não** prova segurança nem substitui achado provado; lacuna sem impacto demonstrado é item de
   governança, não vulnerabilidade com severidade inventada.
4. **IAM como desenho:** identidade por pessoa/serviço (sem conta compartilhada), menor privilégio,
   credencial curta e escopada por tarefa, revisão periódica de acesso, separação de quem aprova
   de quem executa em ação destrutiva. Detalhe operacional na Ref. 31; autorização por objeto no
   código é Ref. 56.
5. **Defesa em profundidade como teste de camadas:** para cada ativo crítico, nomear as camadas
   independentes (cliente, borda, backend, banco, detecção) e o que acontece se uma cair
   (assume breach). Camada única segurando ativo crítico = achado de arquitetura a registrar;
   camada redundante que já impede o ataque rebaixa o candidato a hardening (Fase 4 do SKILL.md).
6. **Guardrails de agente (lição do framework, sem importar o framework):** regra de permissão que
   nega caminho de segredo, hook que bloqueia comando destrutivo e revisão multi-perspectiva de
   mudança gerada por IA são **controles de processo** a recomendar no projeto auditado quando
   faltarem — recomendação registrada, nunca instalação automática de hook/MCP de terceiro.

## Gate

Item #9 da Fonte 8: `APLICADA` quando houver threat model, compliance, IAM ou desenho de camadas
no perímetro (registrar fronteiras/ativos e risco residual); senão `N/A` justificado (ex.: "diff
sem mudança de arquitetura, identidade ou requisito de compliance — Refs. 53/39/31 marcadas à
parte"). Não usar esta lente para reabrir OWASP 2021 nem para importar hook/script do original.
