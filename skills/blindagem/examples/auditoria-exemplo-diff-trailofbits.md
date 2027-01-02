# Auditoria-exemplo DIFF — gates das Fontes 5–7 (projeto fictício, recorte histórico)

> **Auditoria de mudança (perfil DIFF) — não é auditoria completa do projeto.**

Modelo de **forma** para o perfil DIFF, com a tabela-resumo recortada nas Fontes 5–7 (exemplo de 2026-12-10). Projeto, commit e achados são fictícios. No gate da época do exemplo (histórico: v6.2.0, 21 seções), as 15 fontes eram passadas e marcadas; esta tabela não substitui o gate completo.

**Projeto:** Painel Exemplo (Next.js 16 + Prisma/Postgres + Vercel) · **Perfil:** DIFF · **Perímetro:** PR #42, commit `abc1234`, 6 arquivos · **Modo:** auditoria (somente leitura) · **Data:** 2026-12-10

## 0. Perímetro e gatilhos

Arquivos do perímetro:
- `app/api/share/route.ts` (novo)
- `lib/integrations/load.ts` (novo)
- `lib/integrations/logger.ts` (alterado)
- `.github/workflows/preview.yml` (alterado)
- `app/(app)/documents/[id]/ShareButton.tsx` (novo)
- `prisma/schema.prisma` (campo `shareToken`)

Gatilhos de subida disparados (auditados em profundidade STANDARD, com as fontes da época sobre a superfície (histórico); tabela-resumo abaixo recorta as Fontes 5–7):
- **Autenticação/autorização:** SIM — endpoint novo que altera documento.
- **Segredo/telemetria:** SIM — logger novo recebendo objeto de integração.
- **Deploy/CI:** SIM — workflow de preview alterado.
- **Banco/RLS:** SIM — campo novo no schema (sem policy nova; RLS existente conferida).

Superfícies **não auditadas** (fora do perímetro): billing, mobile, uploads, e-mails transacionais, painel admin. Este relatório não diz nada sobre elas.

## 1. Fontes 5–7 sobre o perímetro (resumo do gate)

| Fonte | Item | Status | Evidência |
|---|---|---|---|
| 5 | 42 índice/método | APLICADA | leitura; original é detalhe, não regra |
| 5 | 43 SAST | APLICADA (manual) | semgrep/codeql ausentes no PATH; revisão dirigida em `route.ts` e `logger.ts`; limitação registrada |
| 5 | 44 falso positivo | APLICADA | 4 candidatos; 1 refutado (RJ-1), 1 rebaixado a nota de hardening |
| 5 | 45 diferencial/variantes | APLICADA | busca por `findUnique({ where: { id` e `logger.*integration` em todo o repo; 1 variante encontrada (VULN-1b) |
| 5 | 46 supply chain | N/A | nenhum manifest/lockfile no diff; `git diff --stat` não toca `package.json`/lockfiles |
| 5 | 47 CVSS v4 | APLICADA | vetor registrado em VULN-1/2/3; score pela calculadora oficial, não estimado de cabeça |
| 5 | 48 contexto/defaults | APLICADA | helper `requireUser()` autentica, mas não autoriza; default do novo endpoint é “qualquer autenticado” |
| 5 | 49 GHA com IA | APLICADA | workflow de preview usa `pull_request_target` + checkout do head |
| 5 | 50 correção provada | N/A | modo auditoria; patches são proposta |
| 6 | 51 contrato de review | APLICADA | confiança, escopo e exclusões deste relatório |
| 6 | 52 vibe coding | APLICADA | share endpoint e logger são as áreas “acesso a dado” e “segredos” |
| 6 | 53 threat model | APLICADA | fronteira browser → Route Handler → Prisma; ativo “documento de outro tenant” |
| 6 | 54 CI/CD/deploy | APLICADA | trigger, permissões e execução de código de PR |
| 6 | 55 segredos | APLICADA | holder `IntegrationConfig` × sink `logger.info` |
| 6 | 56 autorização por objeto | APLICADA | teste “User A × documento de B” no endpoint de share |
| 6 | 57 SCA/terceiros | N/A | sem dependência nova; nenhum fornecedor novo no diff |
| 7 | 58 catálogo | N/A justificado | nenhuma classe fora das demais refs (01–57, 59–88) no perímetro |

Gate completo preenchido em anexo; validadores Cloudflare rodados sobre os registros da mudança (PASS) e `validate-gate.cjs` PASS.

## 2. Achados

```
🔴 VULN-1: IDOR no endpoint de compartilhamento (User A compartilha documento de B)
├─ Severidade: ALTA (confirmed) · Confiança: HIGH
├─ Localização: app/api/share/route.ts:14-27
├─ Tipo: CWE-639 · API1:2023 (BOLA) · A01:2025
├─ Traço: body.documentId → requireUser() (só autentica) → prisma.document.findUnique({ where: { id: documentId } }) → update({ data: { shareToken } }) — nenhuma comparação com session.user.id/tenantId
├─ Prova: usuário A autenticado envia {"documentId":"doc-de-B"}; recebe 200 e um shareToken válido (teste local com duas fixtures)
├─ Impacto: leitura pública de documento de outro usuário/tenant via link gerado
├─ CVSS v4: AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N (score na calculadora oficial)
└─ Correção: where: { id: documentId, ownerId: session.user.id } + 404; teste A×B na regressão (Ref. 56)
```

```
🔴 VULN-1b: mesma falha na rota de export (variante encontrada fora do diff)
├─ Severidade: ALTA (confirmed) · Confiança: HIGH
├─ Localização: app/api/export/route.ts:9-22
├─ Traço: idêntico ao VULN-1; `findUnique({ where: { id } })` sem dono
├─ Prova: mesmo teste A×B, rota /api/export
├─ Impacto: exportação de documento de terceiro
└─ Correção: mesmo escopo por dono + teste A×B (Ref. 56)
```

```
🟠 VULN-2: segredo de integração vai para o log
├─ Severidade: ALTA (confirmed) · Confiança: HIGH
├─ Localização: lib/integrations/logger.ts:12 — `logger.info("integration loaded", cfg)`
├─ Tipo: CWE-532 · A09:2025
├─ Traço (holder → sink): load.ts:8 devolve `{ apiKey, baseUrl }` → logger.ts:12 serializa o objeto inteiro com pino (sem redact) → log de produção
├─ Prova: teste local com `apiKey: "sk_test_..."`; a string aparece no stdout do logger
├─ Impacto: credencial de integração legível por quem acessa log/observabilidade
├─ CVSS v4: AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N (score na calculadora oficial)
└─ Correção: logar só `{ baseUrl, tenantId }`; `redact: ["apiKey", "*.apiKey"]` como segunda camada; teste que serializa com o logger real e afirma ausência da credencial (Ref. 55)
```

```
🟠 VULN-3: pwn request no workflow de preview
├─ Severidade: ALTA (confirmed) · Confiança: HIGH
├─ Localização: .github/workflows/preview.yml:3-18
├─ Tipo: CWE-829 · A03:2025 (supply chain)
├─ Os 5 elementos: entry = PR de fork; payload = script `postinstall` no package.json do PR; execução = `npm ci` após checkout do head; impacto = token com `permissions: write-all` no contexto do repo base; PoC = fork altera `postinstall` e imprime o token
├─ Impacto: execução de código não confiável com token de escrita no repositório
├─ CVSS v4: AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N (score na calculadora oficial)
└─ Correção: `pull_request` (não `pull_request_target`) para build; permissões mínimas (`contents: read`); não executar install/build de head com segredo; separar workflow de comentário/artefato (Ref. 54)
```

## 3. Needs validation (sem severidade)

```
NV-1: o preview deployment herda segredos de produção?
Hipótese: o workflow alterado faz deploy de preview na Vercel; o escopo das env vars (Production/Preview/Development) fica no painel, fora do repo.
Fato que falta: configuração das env vars por ambiente no projeto Vercel.
Plano seguro: dono confere no painel (Settings → Environment Variables) que Preview não recebe segredo de produção; registrar print/escopo. Ref. 54.
```

## 4. Rejected (validação adversarial)

```
RJ-1: "XSS no ShareButton" — refutado: o token é renderizado como texto JSX e usado em `navigator.clipboard.writeText`; nenhum sink de HTML no caminho (Refs. 10/44).
```

## 5. Scorecard da mudança

```
📊 SCORECARD DA MUDANÇA (perfil DIFF)
├─ Perímetro: PR #42 @ abc1234
├─ CRÍTICAS: 0 · ALTAS: 3 · MÉDIAS: 0 · BAIXAS: 0
├─ Needs validation (sem severidade): 1 (escopo de env vars do preview)
├─ Gatilhos disparados: auth/autorização, segredo/telemetria, deploy/CI, banco (4) — cada um auditado em STANDARD
├─ Fontes 5–7: 9 gates + 7 lentes marcadas; catálogo N/A justificado
├─ Cobertura: só o perímetro e as superfícies de gatilho
├─ Superfícies não auditadas: billing, mobile, uploads, e-mails, admin
└─ Top 3: 1) escopar share/export por dono + teste A×B · 2) redigir log e rotacionar a chave · 3) corrigir o workflow de preview
```

## 6. Limites

- **O que esta auditoria prova:** o que foi traçado no perímetro e nas 4 superfícies de gatilho, com evidência local e gate formal completo.
- **O que não prova:** segurança do projeto inteiro, das superfícies não auditadas, da configuração de produção fora do repositório ou de variantes não encontradas pela busca.
- SAST automatizado não rodou (ferramenta ausente); a revisão foi manual e a limitação está registrada. Nenhum script, action ou agente de terceiro foi executado.
