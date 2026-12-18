# Referência 20 — Superfícies modernas: GraphQL, WebSocket/Realtime, MFA/Passkeys, OAuth/OIDC/JWT

Aplicar a seção quando a superfície existir no projeto. Cada item segue as leis da Ref. 03 e os vereditos da Ref. 01.

## 1. GraphQL
- Autorização **por campo/resolver**, não só no endpoint: query anônima não alcança dado de usuário; mutation segue Lei 6 por objeto (BOLA é o achado nº 1 em GraphQL).
- Introspection desligada (ou restrita) em produção quando o schema não é público por design; profundidade e complexidade de query limitadas (alias/batch abuse = DoS e bypass de rate limit por operação).
- Erro não vaza schema/caminho interno; batching não multiplica tentativa de login sem rate limit por tentativa real.
- Subscription = WebSocket: vale §2.

## 2. WebSocket / Realtime (socket.io, ws, Supabase Realtime, Pusher etc.)
- Handshake autenticado (token/cookie validado na conexão, não só ao entrar na página); token expirado encerra/renova a conexão.
- Autorização **por canal/sala**: entrar em canal de outro usuário/tenant sem checagem = IDOR em tempo real. Mensagem recebida é input hostil (Lei 1): validar schema por evento, sem confiar em `userId`/`role` do payload.
- Rate limit por conexão e por evento; tamanho máximo de mensagem; nada de broadcast com dado de outro tenant.

## 3. MFA e Passkeys/WebAuthn
- Conta com privilégio (admin do app, do Supabase, do GitHub, da Vercel, do provedor de e-mail) **sem MFA = achado de governança** (severidade pelo que a conta alcança; registrar como `needs_validation` quando a verificação é fora do código, com o passo manual).
- TOTP: segredo por usuário, códigos de recuperação com hash e uso único, rate limit na verificação, MFA exigido de novo em ação sensível (trocar e-mail/senha, payout).
- Passkeys/WebAuthn: verificar `challenge` de uso único, `origin`/`rpId` conferidos no servidor, contador de assinatura quando suportado; nunca aceitar assertion sem verificação completa da biblioteca.
- Recuperação de conta não pode ser mais fraca que o MFA (suporte/e-mail não pode virar bypass documentado).

## 4. OAuth / OIDC / JWT
- Fluxo: Authorization Code + PKCE para app público/SPA; nada de Implicit; `state` e `nonce` validados; `redirect_uri` por allowlist exata (sem curinga que aceite subdomínio do atacante).
- Token no SPA: preferir BFF/cookie httpOnly; token em `localStorage` é roubável por qualquer XSS — registrar o trade-off como risco quando existir.
- JWT: algoritmo por allowlist (rejeitar `none` e confusão RS256→HS256 com chave pública), `iss`/`aud`/`exp` validados, `kid` sem path traversal/URL remota controlada, segredo forte e fora do cliente (Leis 5/11). `jwt.decode` sem `verify` em decisão de segurança = HIGH/CRITICAL conforme o efeito.
- Sessão pós-login: rotação de ID, logout invalida refresh, refresh token com detecção de reuso quando o provedor oferece.
