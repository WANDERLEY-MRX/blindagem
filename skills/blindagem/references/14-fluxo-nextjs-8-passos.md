# Referência 14 — Fluxo em 8 passos para Next.js/React (Fonte 4: skill security-audit, Sujeito Programador)

Usar quando o projeto auditado for **Next.js / React / TypeScript** (com ou sem Auth.js, Prisma, Stripe, Zod). Para outras stacks, vale o fluxo geral da skill (Refs. 01–05). Relatório em português; termos OWASP/CVE em inglês quando for o padrão.

## Princípios desta especialização
1. **Versão instalada > última lançada** — auditar CVE e API na versão do lockfile; "há versão mais nova" sem advisory é só INFO.
2. **Evidência > padrão** — não reportar só por `dangerouslySetInnerHTML`, ausência de `middleware.ts` em Next 16+ (procurar `proxy.ts`) ou CSP/HSTS ausente em `next.config`.
3. **Rastrear imports** — auth pode estar em helper (`auth()`, wrapper, `canPermission`), layout ou route group, não no mesmo arquivo.
4. **Auto-verificação obrigatória** — todo achado passa pela Ref. 10 (falsos positivos) antes de entrar no relatório.
5. **Patch é proposta** — nesta especialização, patch entra como proposta before/after para CRITICAL/HIGH; aplicar continua exigindo a autorização do modo correção da skill.

## Os 8 passos (ordem fixa)
1. **Escopo, stack e versões** — path informado limita o escopo (monorepo: package daquele workspace). Obrigatório: Ref. 06 (versões instaladas via `npm ls next react react-dom --depth=0` + lockfile `package-lock.json`/`pnpm-lock.yaml`/`yarn.lock`; gates de major Next 14/15/16 e React 18/19; Next ≥16 → Ref. 12). Depois Ref. 07 + mapa de superfície da Ref. 08 §1. Comparar com a latest do registry é opcional e só INFO.
2. **Dependências deste projeto** — `npm audit --omit=dev` (ou equivalente pnpm/yarn). CVE/GHSA só de pacote deste lockfile, na versão instalada; sem CVE → no máximo INFO; devDependency sem uso em runtime não vira achado.
3. **Segredos e exposição** — Ref. 09: `git ls-files` para arquivo sensível **tracked**, CI/CD, `next.config`, Docker, scripts do `package.json`, histórico Git.
4. **Scan profundo de código** — Ref. 08, marcando item conforme a dependência detectada (sem Stripe → pular webhook): injeção (Prisma/Drizzle raw, XSS real, SSRF), AuthN/AuthZ (Server Actions, `route.ts`, BOLA/IDOR, sessão), dados (PII em log/API, rota pública), crypto, lógica (webhook, race, rate limit), config (`NEXT_PUBLIC_*`, `serverActions.allowedOrigins`; CSP/HSTS só pela Ref. 11). Fora do padrão: não auditar Python/Java/Go salvo pedido explícito.
5. **Fluxo entre arquivos** — Entrada → validação → auth → autorização → sink (DB, fetch, HTML, fs, pagamento). Next ≥15: proteção na página **não** substitui auth dentro da Server Action — action é entry point separado.
6. **Anti-falso-positivo** — Ref. 10: descartar ou rebaixar; listar os descartes no relatório (transparência aumenta a confiança).
7. **Relatório** — Ref. 13: tabela resumo primeiro, achados por **categoria** (não só por arquivo), path+linha+snippet, bloco **Stack detectado (instalado)** sempre no cabeçalho, confiança (HIGH/MEDIUM/LOW) em todo card — confiança LOW sem vulnerabilidade clara vai para "descartados", não vira achado.
8. **Patches (só CRITICAL e HIGH)** — before/after no estilo do projeto, com a frase obrigatória no modo auditoria/proposta: **"Revise cada patch antes de aplicar. Nada foi alterado no repositório."** No modo correção autorizado (regra-mestra do SKILL.md), a frase é substituída pelo registro do que foi alterado, arquivo a arquivo. Sem patch genérico de CSP/HSTS em `next.config` — isso é texto INFO de hardening na Ref. 11 §7.

## Severidade nesta especialização
| Nível | Significado |
|---|---|
| CRITICAL | Exploração imediata: SQLi, RCE, bypass de auth, secret live no Git |
| HIGH | Exploit claro: IDOR, XSS stored, webhook sem assinatura |
| MEDIUM | Exige condição ou encadeamento (ex.: CSRF com proxy mal configurado) |
| LOW | Boa prática pontual (ex.: `target="_blank"` sem `rel` = tabnabbing LOW, não HIGH) |
| INFO | Sem CVE; versão atrás da latest; CSP/HSTS não customizado no Next config |

Convive com as âncoras da Ref. 01: em conflito, prevalece a leitura mais conservadora (a que exige evidência) — e o veredito continua sendo `confirmed` / `needs_validation` / `rejected`.

## Atalhos de grep (pistas, nunca achados — confirmar contexto antes de reportar)
```
dangerouslySetInnerHTML   $queryRawUnsafe   Prisma.sql   'use server'
export const GET = auth   proxy.ts          middleware.ts
constructEvent            sk_live_
```

## Cruzamento com as Fontes 5–7 (v4.0.0)
| Passo deste fluxo | Ref. que aprofunda |
|---|---|
| 2 — dependências | **Ref. 57** (reachability, não só CVE) + **Ref. 46** (supply chain) |
| 3 — segredos | **Ref. 55** (serialização/log/telemetria/histórico, além do hardcoded) |
| 4 — scan de código | **Ref. 43** (SAST) + **Ref. 56** (autorização por objeto) + **Ref. 52** (9 áreas de IA) |
| 6 — anti-falso-positivo | **Ref. 44** (gate formal de refutação) |
| 7 — relatório | **Ref. 51** (review de diff) quando o pedido for PR/mudança |
| 8 — patches | **Ref. 50** (correção provada e regressão) |
