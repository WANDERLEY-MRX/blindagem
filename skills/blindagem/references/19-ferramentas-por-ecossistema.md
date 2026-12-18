# Referência 19 — Ferramentas e comandos por ecossistema

A skill manda auditar; esta ref diz **com quê**. Regras: ferramenta oficial/consolidada, versão conferida na hora (não presuma que está instalada — verifique e, sem ela, registre o passo manual equivalente); nada de instalar ferramenta nova no projeto auditado sem autorização; rodar alvo/build só nas condições de sandbox do SKILL.md. Saída de ferramenta é **pista** — todo achado passa pela validação adversarial (Ref. 01/10) antes de virar `confirmed`.

## Segredos (código + histórico)
| Ferramenta | Uso | Comando-base |
|---|---|---|
| gitleaks | segredo no repo e no histórico Git | `gitleaks detect --redact` / `gitleaks git` |
| trufflehog | idem, com verificação de credencial viva (só leitura local; **não** validar contra o provedor sem autorização) | `trufflehog git file://. --only-verified=false` |
| grep dirigido | triagem rápida | padrões das Refs. 09 e 03 (Lei 11) + `git ls-files` p/ `.env*` tracked |

## Dependências / SCA
| Ecossistema | Comando |
|---|---|
| Node (npm/pnpm/yarn) | `npm audit --omit=dev` · `pnpm audit` · `yarn npm audit` |
| Multi-ecossistema | `osv-scanner -r .` (usa OSV.dev; conferir política de rede do ambiente) |
| Python | `pip-audit` |
| Go | `govulncheck ./...` |
| Ruby/PHP/Rust/.NET | `bundler-audit` · `composer audit` · `cargo audit` · `dotnet list package --vulnerable` |
| Container/IaC | `trivy fs .` / `trivy image <img>` (imagem, config e segredo) |

## SAST (código)
- **Semgrep** — `semgrep scan --config auto` como triagem; regras `p/owasp-top-ten`, `p/javascript`, `p/typescript`, `p/react`, `p/nextjs` conforme a stack. Falso positivo de SAST é esperado: Ref. 10 se aplica.
- TypeScript/JS: `eslint` com `eslint-plugin-security` quando já houver ESLint no projeto (não impor plugin novo sem autorização).
- Segredo + SAST + SCA no CI: usar `templates/github-actions-security.yml`.

## Headers / TLS / superfície publicada (só com autorização e sobre ativo do usuário)
- Headers: resposta real do host (Vercel/CDN) via `curl -sI <url>` — registrar que header de borda não se prova pelo repo (Refs. 04/11).
- TLS/config: relatório do provedor/CDN; ferramenta externa de scan só sobre domínio do próprio usuário e com autorização explícita.

## Supabase / banco
- Matriz de papéis da Ref. 17 §3 executada no SQL editor/CLI com usuários de teste — nunca com dado real de cliente.
- `supabase db lint` / advisors do painel quando houver acesso; sem acesso → `needs_validation` com o passo manual.

## Preflight padronizado (scripts/preflight.cjs — v4.0.0)
Toda auditoria STANDARD/DEEP começa registrando o bloco do preflight: rode `node scripts/preflight.cjs` e cole a saída no relatório, antes da caça. O script só verifica a presença de **gitleaks, trufflehog, semgrep, osv-scanner, codeql, actionlint e trivy** lendo os diretórios do PATH — não executa binário nenhum (nem com `--version`), não instala nada, não acessa rede e não executa o alvo; por isso a versão de cada ferramenta presente é registrada por quem audita, rodando `<ferramenta> --version` e colando a saída. O bloco do preflight é item registrado da auditoria: ferramenta **ausente** vira limitação declarada com o passo manual equivalente que o próprio bloco imprime — nunca resultado simulado, nunca "rodou" sem ter rodado. Presença também não é resultado: a ferramenta ainda precisa ser executada no escopo da auditoria, e a saída dela continua sendo pista até a validação adversarial.

## Referências cruzadas (v4.0.0)
- SAST: **Ref. 43** (Semgrep/CodeQL/SARIF) e **Ref. 54** (SAST de código).
- SCA/reachability: **Ref. 57**; supply chain/proveniência: **Ref. 46**.
- GitHub Actions: **Refs. 49 e 54**; deploy: **Ref. 54**.
- Toda saída de ferramenta passa por **Ref. 44** (falso positivo/triagem) antes de `confirmed`.

## O que registrar no relatório
Ferramenta, versão, comando exato, escopo e data — e separar "a ferramenta apontou" de "a validação confirmou". Ferramenta que não rodou (não instalada/sem acesso) entra como limitação, nunca como resultado simulado.
