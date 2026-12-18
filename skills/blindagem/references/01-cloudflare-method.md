# Referência 01 — Método Cloudflare security-audit (síntese adaptada)

Fonte: `cloudflare/security-audit-skill` (MIT) — https://github.com/cloudflare/security-audit-skill
Isto é uma **síntese em texto próprio** do método, para uso dentro desta skill fundida. Os arquivos originais foram incorporados depois, com autorização explícita do usuário em 2026-12-02, em `references/cloudflare-originais/` (índice e revisão de segurança na Ref. 15) — esta síntese continua sendo o mapa rápido; o detalhe literal está nos originais.

## Ideia central
Transformar a auditoria num processo com cobertura mensurável e verificação independente, em vez de uma leitura única que "acha o que vê":

1. **Reconnaissance** — mapear arquitetura, fronteiras de confiança, superfícies de entrada e evidências anteriores em `architecture.md` + ledger de cobertura (`coverage-ledger.json`: unidades estáveis superfície × fronteira × classe de ataque × subsistema).
2. **Coverage-led hunting** — caçadores isolados recebem unidades do ledger, registram o que checaram; críticos de cobertura procuram os buracos entre uma onda e outra.
3. **Candidate validation** — cada candidato único vai para um verificador **novo**, que tenta refutá-lo.
4. **Structured output** — registros `confirmed` / `needs_validation` / `rejected` em `findings.json`, conferidos contra um schema.
5. **Independent record verification** — agentes novos conferem as afirmações finais contra o código; substituição material de um registro exige outro verificador independente.
6. **Target-neutral reporting** — `REPORT.md`, `FINDINGS-DETAIL.md` e `NEEDS-VALIDATION.md` derivados dos registros verificados e do ledger, sem instruções de probe em ambiente real.

Nesta skill fundida (v3.1.0, Protocolo USO TOTAL; mantido na v4.0.0) os validadores originais **existem** em `references/cloudflare-originais/` e rodá-los é obrigatório em todo scan prático: `validate-coverage-ledger.cjs` sobre o ledger e `validate-findings.cjs` sobre o `findings.json`, com a saída registrada no relatório. No Windows, rode-os pelo wrapper `scripts/cloudflare-validate.cjs` (shim de plataforma, sem alterar os originais). Não existe conferência manual como substituto. Se por algum motivo um validador não puder rodar, a auditoria é **INCOMPLETA** e o relatório diz isso na primeira página — nunca afirme que um validador rodou se não rodou.

## Vereditos
- **confirmed**: traço completo no código (fonte → controle que deveria barrar → fronteira cruzada → resultado) + resultado limitado e observado/observável pelo dono. Único veredito com severidade.
- **needs_validation**: hipótese concreta fundamentada no código, bloqueada por **um fato exato** fora do alcance (config de provedor, proxy, IdP, topologia). Sem severidade. Sempre nomeie o fato e o plano seguro de verificação.
- **rejected**: candidato refutado na validação; mantenha o registro e o motivo — ele suprime só aquela alegação exata, só enquanto o código relevante não mudar.

## Âncoras de severidade (só para confirmed)
- **critical** — ator não autenticado obtém execução de código, acesso total ao banco ou takeover de contas arbitrárias.
- **high** — derrota completa de um controle explícito com consequência real: bypass de auth, leitura/escrita cross-tenant, XSS armazenado afetando outros usuários, execução de código autenticada, parada remota não autenticada de serviço compartilhado.
- **medium** — violação real de fronteira com blast radius limitado, pré-condições incomuns ou recurso restrito.
- **low** — exposição de internos não secretos, ou efeito que exige esforço sustentado para ganho mínimo.
- **informational** — observação confirmada de impacto mínimo, útil sobretudo como pré-requisito de um achado maior.
Discriminador high × medium: o resultado demonstrado **derrota por completo** um controle explícito para uma ação com consequência real, ou só o enfraquece? Sem dano concreto enunciável, baixe a severidade.

## Perfis de execução
- **quick** — alvos pequenos/reexecução: unidades grossas, exatamente 1 onda de caça + 1 crítica final, 1 verificador por candidato acumulando validação e verificação final. Descobertas extras da crítica viram `deferred`, não nova onda.
- **standard** — o fluxo como escrito.
- **deep** — alto risco/grande: unidades por subsistema e modo de ciclo de vida, críticas até passe limpo, validação e verificação final como agentes separados, segunda passada independente nas unidades já cobertas.
- **scoped** — subconjunto nomeado (paths, subsistema, domínio, diff entre refs): o resto é `out_of_scope`, nunca `covered`. Apresente-se como cobertura parcial.
Perfil muda amplitude e redundância, **nunca** a barra de evidência. Orçamento (nº máx. de agentes) definido pelo usuário deve ser respeitado: reserve críticos e verificadores **antes** de gastar com caçadores; se o orçamento não financia o mínimo, não rode e diga por quê.

## Corridas anteriores são aditivas
Leia ledgers/findings anteriores compatíveis antes de planejar. `confirmed` anterior só é carregado se o código relevante e as condições estiverem **inalterados** e a evidência ainda cumprir o contrato atual — e mesmo assim passa pela verificação final da corrida atual. Código mudou → unidade de revalidação. `needs_validation`/`deferred`/`blocked` anteriores viram trabalho atual. Uma corrida nunca esgota o alvo: em testes da Cloudflare, uma passada achou cerca de metade do total que passadas repetidas acharam.

## Anti-padrões de auditoria (os 10 da fonte)
1. Desvio de checklist apresentado como vulnerabilidade.
2. Conselho de defesa em profundidade sem violação de fronteira alcançável.
3. Teste em ambiente real/compartilhado quando a evidência local limitada não basta — em vez de marcar `needs_validation`.
4. Chutar comportamento de provedor/proxy/browser/IdP/deploy que não está no código.
5. Tratar autoridade legítima do próprio principal ou impacto em si mesmo como resultado cross-boundary.
6. Relatar efeito de parser/runtime mais forte do que o efeito observado.
7. Resultado de caçador em prosa solta, impossível de deduplicar/verificar.
8. Re-relatar `confirmed` carregado de corrida anterior ou usá-lo como exemplo que ancora a caça.
9. Atribuir severidade a `needs_validation`.
10. Escrever o relatório antes da verificação independente, ou deixar prosa e JSON divergirem.

## Classes de caça por domínio (companheiros da fonte, resumidos)
Use a classe quando o alvo a tiver; senão registre "não se aplica":
- **Web/protocolo/auth:** request smuggling/framing, cache poisoning/deception, protocolos de autenticação (OAuth/OIDC/SAML/JWT), sessões.
- **Cliente/browser:** injeção DOM, confiança em `postMessage`, UI redress/clickjacking, prototype pollution.
- **Supply chain/release:** dependências, CI, assinatura, update, plugins/extensões.
- **Cloud/deploy:** IAM, IaC, containers, serverless, ingress, config de runtime.
- **Protocolos/RPC/mensageria:** serialização, filas, brokers, webhooks, streaming.
- **Exaustão/disponibilidade:** recursos compartilhados, cotas, filas, workers, gasto do operador (ex.: API paga chamada em loop).
- **Isolamento de dados/ciclo de vida:** tenant, cache, busca, export, backup, migração, exclusão, restore.
- **Desktop/mobile/IPC local:** deep links, webviews, componentes exportados, helpers/daemons, IPC local.
- **IA/LLM:** prompt injection (direta/indireta), abuso de ferramentas/agentes, saída do modelo renderizada sem sanitização, vazamento de contexto/segredos.
- **Memória/binário:** memory safety, fronteiras de parsing, kernel — só em alvos nativos.
