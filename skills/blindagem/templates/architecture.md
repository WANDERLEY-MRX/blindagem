# Architecture — <projeto> (Fase 1, Ref. 01)

- **Repo / ref auditada:** <caminho, commit, worktree limpa ou suja>
- **Data / auditor / perfil:** <data> · <quem> · quick | standard | deep | scoped (<escopo>)
- **Stack detectado (instalado, do lockfile):** <framework@versão, runtime, banco/BaaS, auth, hospedagem>
- **Âncoras usadas:** OWASP Top 10:2025 · API Security 2023 · ASVS 5.0.0 · CWE (edições verificadas em 2026-12-06; a cada auditoria, verificar se há edição mais recente e registrar edição + data)

## Arquitetura em 5 linhas
<frontend, backend/API, banco, auth, integrações — o que conversa com o quê>

## Fronteiras de confiança
| # | De (menor confiança) | Para (maior) | Controle pretendido | Onde ele mora (arquivo/serviço) |
|---|---|---|---|---|
| B1 | navegador/anônimo | API | <auth/RLS/validação> | <path> |

## Superfícies de entrada
- Rotas públicas: <…> · Rotas autenticadas: <…> · Admin: <…>
- Server Actions / endpoints de mutação: <…>
- Webhooks: <…> · Uploads: <…> · Fetch server-side de URL externa: <…>
- Formulários/captura de leads (LGPD Ref. 18): <…>

## Fluxos críticos
Login · cadastro · recuperação de senha · pagamento · pedido/WhatsApp · operação admin — um por linha, com o arquivo de entrada.

## Fora de alcance / não verificável pelo repo
<config de provedor, painel, CDN — cada item vira needs_validation com o passo manual (Ref. 01)>
