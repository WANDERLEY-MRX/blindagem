# Referência 22 — Benchmark factual e mapa de cobertura

Benchmark medido em 2026-12-02 contra `mukul975/Anthropic-Cybersecurity-Skills` (leitura pública do repositório): **818 skills, 34 domínios, 6 frameworks mapeados por skill (MITRE ATT&CK v19.1, NIST CSF 2.0, MITRE ATLAS, MITRE D3FEND, NIST AI RMF, MITRE F3), padrão agentskills.io, descoberta progressiva (~30 tokens por frontmatter; 500–2.000 por skill carregada), anatomia fixa (frontmatter rico + When to Use/Prerequisites/Workflow/Verification + references/scripts/assets), releases versionadas e `index.json`.**

## A comparação honesta
| Dimensão | Biblioteca (818 skills) | Blindagem |
|---|---|---|
| Modelo | 818 skills rasas-a-médias, uma por técnica, em 34 domínios (SOC, forense, malware, OT/ICS, rede, threat intel…) | 1 skill profunda de AppSec/dev, com 16 fontes fundidas e validação adversarial |
| Profundidade no seu uso real (auditar site/app antes de publicar) | Web AppSec é 46/818 skills genéricas, sem a stack do usuário | Método completo + stack real dele (Next, Vite/Vercel/Lovable, Supabase) + LGPD + correção autorizada |
| Frameworks | Mapeia a **skill** | Mapeia **cada achado** (Ref. 21) — CWE/OWASP/CVSS/ATT&CK/CSF/D3FEND/ATLAS/F3 |
| Verificação | Seção Verification por skill | Verificação independente obrigatória: quem valida tenta refutar (Ref. 01) |
| Correção | Playbook ofensivo/defensivo por técnica | Modo correção com autorização, patch comentado e teste de regressão (Refs. 03/05) |

**Conclusão factual (atualizada na v3.0.0, a pedido do usuário):** na v2, a biblioteca ganhava em amplitude e a blindagem em profundidade. Na **v3.0.0** a blindagem passou a cobrir também os domínios operacionais dela — SOC, hunting/intel, DFIR, malware, rede, cloud, containers, IAM/AD, endpoint/ransomware, vulnerabilidades, pentest, cripto, mobile, OT/ICS, phishing/BEC, governança, IA (Refs. 24–40, nível playbook em `COBERTURA.md`) — mantendo a profundidade que a biblioteca não tem em AppSec: validação adversarial, frameworks por achado, correção autorizada, stack real do usuário e LGPD. Diferença que permanece, dita com honestidade: a biblioteca tem 818 arquivos granulares (um por técnica) contra os playbooks consolidados da blindagem; em granularidade por técnica ela é mais fina, em profundidade por auditoria e em adequação ao usuário a blindagem é maior.

## O que a blindagem adotou do padrão dela (e onde fica)
- Descoberta progressiva e índice máquina-legível → `index.json` + tabela de roteamento no SKILL.md.
- Anatomia explícita → na v6.2.0, SKILL.md curto com regras duras, perfis, roteamento por sinal, fluxo e scripts; detalhe nas referências (Ref. 88 guarda mapa e precedência).
- Frontmatter rico (domain/subdomain/tags/frameworks/version/license) → `metadata` no SKILL.md.
- Mapeamento de frameworks → Ref. 21 (por achado).
- Mapa de cobertura público e honesto → `COBERTURA.md` na raiz da skill.
- Versionamento com releases → `CHANGELOG.md` + `metadata.version`.
- Templates como assets → pasta `templates/`; scripts → validadores da Cloudflare (Ref. 15).

## Perfis de uso (v3.2, Lote 1)
Desde a v3.2 o USO TOTAL tem três perfis declarados no gate: **DIFF** (mudança delimitada; 16 fontes sobre o perímetro + superfícies de gatilho auditadas em STANDARD; nunca recebe veredito nem nota do projeto), **STANDARD** (o USO TOTAL integral da v3.1.0, padrão) e **DEEP** (STANDARD + crítica até passar limpa + verificação em duas etapas). O benchmark desta ref continua valendo para o perfil STANDARD/DEEP; relatório DIFF não é comparável a este benchmark porque o perímetro dele é, por definição, parcial e declarado.

## Mapa de domínios (resumo; detalhe em COBERTURA.md)
Forte: Web/AppSec, API, Auth/IAM de aplicação, DevSecOps/CI, Supply Chain de software, Supabase/BaaS, Cloud de aplicação (Vercel/hospedagem), IA/LLM de aplicação, Privacidade/LGPD.
Playbook próprio (v3.0.0, Refs. 24–40): SOC/detecção, threat hunting/intel, DFIR, malware seguro, rede, cloud AWS/Azure/GCP, containers/K8s, IAM/AD, endpoint/ransomware, gestão de vulnerabilidades, pentest autorizado, cripto/PKI/TLS, mobile MASVS, OT/ICS (leitura), phishing/BEC, governança/compliance.
Moderado (via Cloudflare originais): protocolos/RPC, desktop/IPC, memória/binário, exaustão/disponibilidade.
Fora de escopo declarado: execução ofensiva sem pentest autorizado e escopo escrito, e operação contínua de segurança de terceiros. Cobertura não é licença de execução — cada playbook traz seus limites.

## Atualização v4.0.0
O catálogo `mukul975/Anthropic-Cybersecurity-Skills` deixou de ser apenas benchmark externo: o índice, o escopo e uma seleção AppSec foram vendorizados como **Fonte 7** (Ref. 58, Apache-2.0), e as Fontes 5 (Trail of Bits, CC-BY-SA-4.0) e 6 (getsentry, Anthropic, vibe-security e secfoo) entraram como gates/lentes de revisão. A comparação desta ref continua válida para o perfil STANDARD/DEEP: a blindagem segue mais profunda por auditoria; o catálogo passa a ser roteamento sob demanda, não importação de 818 skills.

## Atualização v6.2.0 (histórico)
Na v6.2.0 entraram a prova lógica (Refs. 86–87, gate seção 21), que cobra regra formal antes de `confirmed` de autorização, estado, corrida, limite ou cripto, e o benchmark então com 6 alvos; os princípios e o mapa das fontes moram na Ref. 88. Números da época não valem como estado atual.

## Atualização v6.8.1 (histórico)
Na v6.8.1 eram 15 fontes, Refs. 01–92, gate de 25 seções e benchmark de 7 alvos. O alvo
novo, `target-07-logica-depuracao`, prova a metodologia web WH-1 a WH-13
(Ref. 83, template `checklist-metodologia-web.md`): falha de lógica em etapas
e parâmetro de depuração exposto, classes que scanner sozinho costuma perder.

## Atualização v6.9.0
São 16 fontes, Refs. 01–94, gate de 26 seções e benchmark de 7 alvos. A Fonte 16 (compliance determinístico, Refs. 93–94) entra em síntese própria com aplicabilidade por sinal e evidência com hash; o mapa canônico de fluxos mora na Ref. 88, seção 16.
