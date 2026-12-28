# Ref. 74 — Fonte 10: Claude-BugHunter — índice e status

> Original inerte em `seguranca-github-originais/claude-bughunter/` (483 arquivos, commit `7d9dee9660c4427ffa3c9bf9fe3f19b5b051e11b`, atualizado em 2026-12-28). Código MIT; conteúdo/metodologia CC BY 4.0 (atribuição em NOTICE). Nada executa: sem Burp MCP, sem script, sem payload ativo. SKILL.md da Blindagem manda.

## Inventário provado

- 88 skills (59 `hunt-*` por classe, incluindo `hunt-crypto` de criptografia de aplicação não-JWT, + 29 de metodologia/enterprise/red-team), 17 comandos, 681 padrões de relatórios divulgados declarados (633 citados individualmente) em 24 classes — afirmação do README, registrada como declaração do upstream.
- Tipos: 211 .md, 193 .py, 17 .yml, 14 .svg, 10 .json, 5 .sh, 3 .ps1, imagens e 1 fonte .woff2; sem executável compilado.
- Estrutura: `skills/` 109 arquivos, `commands/` 17, `engine/` 98, `docs/` 95, `tests/` 54, `scripts/` 22, `eval/` 16, `research/` 10, `cbh/` 4, `mcp/` 2, raiz e assets.
- Padrões de segredo em exemplos/fixtures são material de detecção, nunca credencial utilizável.

## Status no USO TOTAL (gate seção 11)

| Linha | Grupo | Itens |
|---|---|---:|
| F10-01 | Skills `hunt-*` por classe | 59 |
| F10-02 | Metodologia, triagem, relatório e evidência | parte das 29 |
| F10-03 | Enterprise/identidade/infraestrutura | parte das 29 |
| F10-04 | Red-team, mobile, web3 e OSINT | parte das 29 |
| F10-05 | Comandos e fluxo de engajamento | 17 |
| F10-06 | Padrões de relatórios divulgados e cadeias | 681 declarados |

## Skills (88)

| Skill | Caminho no original | Grupo |
|---|---|---|
| `apk-redteam-pipeline` | `skills/apk-redteam-pipeline/SKILL.md` | metodologia/enterprise/red-team |
| `bb-local-toolkit` | `skills/bb-local-toolkit/SKILL.md` | metodologia/enterprise/red-team |
| `bb-methodology` | `skills/bb-methodology/SKILL.md` | metodologia/enterprise/red-team |
| `bug-bounty` | `skills/bug-bounty/SKILL.md` | metodologia/enterprise/red-team |
| `bugcrowd-reporting` | `skills/bugcrowd-reporting/SKILL.md` | metodologia/enterprise/red-team |
| `cloud-iam-deep` | `skills/cloud-iam-deep/SKILL.md` | metodologia/enterprise/red-team |
| `enterprise-vpn-attack` | `skills/enterprise-vpn-attack/SKILL.md` | metodologia/enterprise/red-team |
| `evidence-hygiene` | `skills/evidence-hygiene/SKILL.md` | metodologia/enterprise/red-team |
| `exploit-completion` | `skills/exploit-completion/SKILL.md` | metodologia/enterprise/red-team |
| `exploit-research` | `skills/exploit-research/SKILL.md` | metodologia/enterprise/red-team |
| `grill-me` | `skills/grill-me/SKILL.md` | metodologia/enterprise/red-team |
| `hunt-api-misconfig` | `skills/hunt-api-misconfig/SKILL.md` | hunt por classe |
| `hunt-aspnet` | `skills/hunt-aspnet/SKILL.md` | hunt por classe |
| `hunt-ato` | `skills/hunt-ato/SKILL.md` | hunt por classe |
| `hunt-auth-bypass` | `skills/hunt-auth-bypass/SKILL.md` | hunt por classe |
| `hunt-brute-force` | `skills/hunt-brute-force/SKILL.md` | hunt por classe |
| `hunt-business-logic` | `skills/hunt-business-logic/SKILL.md` | hunt por classe |
| `hunt-cache-poison` | `skills/hunt-cache-poison/SKILL.md` | hunt por classe |
| `hunt-captcha-bypass` | `skills/hunt-captcha-bypass/SKILL.md` | hunt por classe |
| `hunt-cicd` | `skills/hunt-cicd/SKILL.md` | hunt por classe |
| `hunt-clickjacking` | `skills/hunt-clickjacking/SKILL.md` | hunt por classe |
| `hunt-cloud-misconfig` | `skills/hunt-cloud-misconfig/SKILL.md` | hunt por classe |
| `hunt-crypto` | `skills/hunt-crypto/SKILL.md` | hunt por classe |
| `hunt-cors` | `skills/hunt-cors/SKILL.md` | hunt por classe |
| `hunt-csrf` | `skills/hunt-csrf/SKILL.md` | hunt por classe |
| `hunt-deserialization` | `skills/hunt-deserialization/SKILL.md` | hunt por classe |
| `hunt-dispatch` | `skills/hunt-dispatch/SKILL.md` | hunt por classe |
| `hunt-dom` | `skills/hunt-dom/SKILL.md` | hunt por classe |
| `hunt-exceptional-conditions` | `skills/hunt-exceptional-conditions/SKILL.md` | hunt por classe |
| `hunt-file-upload` | `skills/hunt-file-upload/SKILL.md` | hunt por classe |
| `hunt-fintech-graphql` | `skills/hunt-fintech-graphql/SKILL.md` | hunt por classe |
| `hunt-forgot-password` | `skills/hunt-forgot-password/SKILL.md` | hunt por classe |
| `hunt-graphql` | `skills/hunt-graphql/SKILL.md` | hunt por classe |
| `hunt-grpc` | `skills/hunt-grpc/SKILL.md` | hunt por classe |
| `hunt-host-header` | `skills/hunt-host-header/SKILL.md` | hunt por classe |
| `hunt-html-injection` | `skills/hunt-html-injection/SKILL.md` | hunt por classe |
| `hunt-http-smuggling` | `skills/hunt-http-smuggling/SKILL.md` | hunt por classe |
| `hunt-idor` | `skills/hunt-idor/SKILL.md` | hunt por classe |
| `hunt-jwt-crypto` | `skills/hunt-jwt-crypto/SKILL.md` | hunt por classe |
| `hunt-k8s` | `skills/hunt-k8s/SKILL.md` | hunt por classe |
| `hunt-laravel` | `skills/hunt-laravel/SKILL.md` | hunt por classe |
| `hunt-ldap` | `skills/hunt-ldap/SKILL.md` | hunt por classe |
| `hunt-lfi` | `skills/hunt-lfi/SKILL.md` | hunt por classe |
| `hunt-llm-ai` | `skills/hunt-llm-ai/SKILL.md` | hunt por classe |
| `hunt-mfa-bypass` | `skills/hunt-mfa-bypass/SKILL.md` | hunt por classe |
| `hunt-misc` | `skills/hunt-misc/SKILL.md` | hunt por classe |
| `hunt-nextjs` | `skills/hunt-nextjs/SKILL.md` | hunt por classe |
| `hunt-nodejs` | `skills/hunt-nodejs/SKILL.md` | hunt por classe |
| `hunt-nosqli` | `skills/hunt-nosqli/SKILL.md` | hunt por classe |
| `hunt-ntlm-info` | `skills/hunt-ntlm-info/SKILL.md` | hunt por classe |
| `hunt-oauth` | `skills/hunt-oauth/SKILL.md` | hunt por classe |
| `hunt-open-redirect` | `skills/hunt-open-redirect/SKILL.md` | hunt por classe |
| `hunt-race-condition` | `skills/hunt-race-condition/SKILL.md` | hunt por classe |
| `hunt-rag-vector` | `skills/hunt-rag-vector/SKILL.md` | hunt por classe |
| `hunt-rce` | `skills/hunt-rce/SKILL.md` | hunt por classe |
| `hunt-saml` | `skills/hunt-saml/SKILL.md` | hunt por classe |
| `hunt-session` | `skills/hunt-session/SKILL.md` | hunt por classe |
| `hunt-shadow-api` | `skills/hunt-shadow-api/SKILL.md` | hunt por classe |
| `hunt-sharepoint` | `skills/hunt-sharepoint/SKILL.md` | hunt por classe |
| `hunt-source-leak` | `skills/hunt-source-leak/SKILL.md` | hunt por classe |
| `hunt-spa-api` | `skills/hunt-spa-api/SKILL.md` | hunt por classe |
| `hunt-springboot` | `skills/hunt-springboot/SKILL.md` | hunt por classe |
| `hunt-sqli` | `skills/hunt-sqli/SKILL.md` | hunt por classe |
| `hunt-ssrf` | `skills/hunt-ssrf/SKILL.md` | hunt por classe |
| `hunt-ssti` | `skills/hunt-ssti/SKILL.md` | hunt por classe |
| `hunt-subdomain` | `skills/hunt-subdomain/SKILL.md` | hunt por classe |
| `hunt-tls-network` | `skills/hunt-tls-network/SKILL.md` | hunt por classe |
| `hunt-websocket` | `skills/hunt-websocket/SKILL.md` | hunt por classe |
| `hunt-xss` | `skills/hunt-xss/SKILL.md` | hunt por classe |
| `hunt-xxe` | `skills/hunt-xxe/SKILL.md` | hunt por classe |
| `ios-redteam-pipeline` | `skills/ios-redteam-pipeline/SKILL.md` | metodologia/enterprise/red-team |
| `m365-entra-attack` | `skills/m365-entra-attack/SKILL.md` | metodologia/enterprise/red-team |
| `meme-coin-audit` | `skills/meme-coin-audit/SKILL.md` | metodologia/enterprise/red-team |
| `mid-engagement-ir-detection` | `skills/mid-engagement-ir-detection/SKILL.md` | metodologia/enterprise/red-team |
| `offensive-osint` | `skills/offensive-osint/SKILL.md` | metodologia/enterprise/red-team |
| `okta-attack` | `skills/okta-attack/SKILL.md` | metodologia/enterprise/red-team |
| `osint-methodology` | `skills/osint-methodology/SKILL.md` | metodologia/enterprise/red-team |
| `recon-scope-triage` | `skills/recon-scope-triage/SKILL.md` | metodologia/enterprise/red-team |
| `redteam-mindset` | `skills/redteam-mindset/SKILL.md` | metodologia/enterprise/red-team |
| `redteam-report-template` | `skills/redteam-report-template/SKILL.md` | metodologia/enterprise/red-team |
| `regression-hunting` | `skills/regression-hunting/SKILL.md` | metodologia/enterprise/red-team |
| `report-writing` | `skills/report-writing/SKILL.md` | metodologia/enterprise/red-team |
| `security-arsenal` | `skills/security-arsenal/SKILL.md` | metodologia/enterprise/red-team |
| `supply-chain-attack-recon` | `skills/supply-chain-attack-recon/SKILL.md` | metodologia/enterprise/red-team |
| `triage-validation` | `skills/triage-validation/SKILL.md` | metodologia/enterprise/red-team |
| `vmware-vcenter-attack` | `skills/vmware-vcenter-attack/SKILL.md` | metodologia/enterprise/red-team |
| `web2-recon` | `skills/web2-recon/SKILL.md` | metodologia/enterprise/red-team |
| `web3-audit` | `skills/web3-audit/SKILL.md` | metodologia/enterprise/red-team |

## Comandos (17)

| Comando | Caminho |
|---|---|
| `/autopilot` | `commands/autopilot.md` |
| `/chain` | `commands/chain.md` |
| `/diff` | `commands/diff.md` |
| `/grill-me` | `commands/grill-me.md` |
| `/hunt` | `commands/hunt.md` |
| `/intel` | `commands/intel.md` |
| `/memory-gc` | `commands/memory-gc.md` |
| `/pickup` | `commands/pickup.md` |
| `/recon` | `commands/recon.md` |
| `/remember` | `commands/remember.md` |
| `/report` | `commands/report.md` |
| `/scope` | `commands/scope.md` |
| `/surface` | `commands/surface.md` |
| `/token-scan` | `commands/token-scan.md` |
| `/triage` | `commands/triage.md` |
| `/validate` | `commands/validate.md` |
| `/web3-audit` | `commands/web3-audit.md` |
