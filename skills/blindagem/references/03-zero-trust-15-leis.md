# Referência 03 — Zero-Trust Universal: 15 leis, 12 vetores, anti-padrões A1–A10 (Fonte 3)

Contexto que motiva esta referência: pesquisas de 2025–2026 citadas na fonte apontam ~25% do código gerado por IA com falhas de segurança, 45% introduzindo vulnerabilidades do OWASP Top 10, dezenas de CVEs rastreados a código gerado por IA e dezenas de milhões de segredos hardcoded em commits públicos. Agentes de código priorizam "funcionar" sobre "ser seguro": removem validação, relaxam policy de banco e desligam auth para resolver erro de runtime. Esta referência é a última linha de defesa antes do deploy. Trate os números como contexto da fonte, não como medição do projeto auditado.

## As 15 leis imutáveis
Se uma lei não se aplica ao projeto, registre explicitamente o porquê.

### Camada 1 — Perímetro e entrada
**Lei 1 — Nunca confie no cliente.** Todo dado de frontend, app mobile, CLI ou agente externo é território hostil: form data, query params, headers customizados, cookies, localStorage, dados de SDK client-side. Validação client-side nunca substitui a server-side.
**Lei 2 — Schema restrito (anti mass assignment).** Toda mutação/endpoint define explicitamente os campos aceitos via schema tipado; campo extra é rejeitado ou descartado por regra consistente. Proibido sem whitelist: `...req.body`, `Object.assign(model, input)`, spread direto de input no banco.
**Lei 3 — Limites de tamanho e taxa (anti-DoS).** Texto com `maxLength`, array com `maxItems`, payload com limite, endpoint crítico com rate limiting, upload com limite, listagem com paginação obrigatória e `pageSize` máximo. Armazenamento custa dinheiro: um usuário não pode encher o banco.
**Lei 4 — Proteção de perímetro.** Middleware/gateway/proxy valida: CORS estrito, anti-CSRF em mutação, headers obrigatórios, prevenção de parameter pollution (`?role=admin&role=user`), mitigação de replay (nonce/timestamp). **Anti-padrão clássico: middleware definido mas nunca montado/registrado nas rotas.**

### Camada 2 — Identidade e autorização
**Lei 5 — Identidade extraída, nunca recebida (anti-IDOR/BOLA).** `userId`, roles e permissões vêm da sessão/token **verificado no backend** (`ctx.auth`, `req.user`, JWT validado, session store). Nunca de argumento, body ou query param.
**Lei 6 — Autorização em cada operação.** Autenticação ≠ autorização. Cada operação verifica (a) role necessária **e** (b) o recurso pertence ao usuário ou há permissão explícita. Anti-padrão: `if (user)` sem `if (user.id === resource.ownerId)`.
**Lei 7 — RLS e isolamento de tenant.** BaaS com RLS (Supabase/PostgreSQL): RLS habilitado, policies restringindo SELECT/INSERT/UPDATE/DELETE por `auth.uid()`. Multi-tenant: nenhuma query sem filtro de tenant. Anti-padrão: desligar RLS ou policy `USING (true)` para "fazer funcionar".

### Camada 3 — Lógica de negócio e dados
**Lei 8 — Atomicidade transacional (anti race condition).** Saldo, contador, estoque, matrícula, voto, compra, like, cupom e qualquer recurso limitado: ler o estado e aplicar a mudança **na mesma transação atômica**. Proibir double-spending, estorno duplicado, resgate múltiplo de cupom e exploit de concorrência.
**Lei 9 — Exposição mínima de dados.** Query/endpoint retorna **só** os campos necessários, com projeção/select explícito. Nunca retornar: hash de senha, token interno, e-mail de outro usuário, saldo oculto, dado de billing, ID interno de infra.
**Lei 10 — Sanitização de output (anti XSS/injection).** Dado do backend renderizado no frontend é escapado pelo framework ou sanitizado. Vetores: `dangerouslySetInnerHTML`, `v-html`, `innerHTML`, `eval()`, `new Function()`, template literal em SQL/shell, `$where` em MongoDB, serialização sem schema.

### Camada 4 — Infraestrutura e supply chain
**Lei 11 — Segredos nunca no bundle.** Nenhuma credencial, API key, chave privada, connection string ou service role key em: código client-side, variável pública (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`), log exposto ao usuário, resposta de erro de API ou arquivo commitado. Anti-padrão nº 1 de IA: hardcodar API key no topo de arquivo client-side para "resolver" erro de conexão.
**Lei 12 — Upload e SSRF zero-trust.** Validar magic bytes (não só extensão/MIME); reprocessar imagem para eliminar payload embutido (arquivo polyglot). Fetch server-side de URL do usuário: allowlist de domínios e bloquear `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.169.254` (IMDS AWS/GCP), `fd00::/8`, `[::1]`.
**Lei 13 — Dependências e supply chain.** Avaliar: CVE conhecido, pacote abandonado (sem commit há >12 meses), uso inseguro de API de biblioteca (`jwt.decode()` sem `verify`, bcrypt com rounds <10, ORM com raw query sem parâmetro, `yaml.load()` sem SafeLoader). Anti-padrão: recomendar pacote popular no treino mas vulnerável hoje, ou **alucinar pacote que não existe** (phantom package) — confira sempre se o pacote existe no registry oficial.
**Lei 14 — Logging seguro e observável.** Erro de segurança logado com contexto (IP, user agent, userId, timestamp, ação tentada); ao cliente, mensagem genérica; ao log interno, detalhe. Nunca logar senha, token, número de cartão ou body completo com dado sensível; nunca expor stack trace em produção. Anti-padrão: `catch (e) {}` ou `catch (e) { console.log(e) }` sem tratamento — vulnerabilidade invisível.
**Lei 15 — Configuração segura por padrão.** Headers obrigatórios: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (ou CSP `frame-ancestors`), `Content-Security-Policy`. Cookie de sessão `HttpOnly` + `Secure` + `SameSite=Strict/Lax`. Debug/development desligado em produção; source map não exposto em produção; porta administrativa não exposta publicamente.

## 12 vetores — checklist sistemático por trecho de código
| # | Vetor | Pergunta-chave |
|---|---|---|
| 1 | BOLA/IDOR | Usuário A lê/edita/apaga recurso do B trocando um ID? |
| 2 | Broken Access Control | Usuário comum acessa função admin/moderador? Rota protegida abre sem auth? |
| 3 | Race Conditions | 10 requests simultâneos de comprar/sacar/curtir geram saldo negativo ou duplicação? |
| 4 | Business Logic Flaws | Brecha em estorno, cupom, trial, referral, compra? (compra → saca comissão → reembolsa?) |
| 5 | SSRF | Proxy/fetch server-side aceita URL arbitrária? Alcança rede interna/metadata? |
| 6 | Injection | Input concatenado em SQL, NoSQL, comando de SO, template, LDAP, header HTTP? |
| 7 | Data Exposure | API retorna campo sensível que o frontend não precisa? Erro expõe internal? |
| 8 | Auth Bypass | Rota protegida sem token? Token manipulável (alg `none`, secret fraco)? |
| 9 | Insecure Deserialization | Objeto do cliente desserializado sem validação de schema? |
| 10 | Secrets Leakage | Credencial em código, log, resposta de erro, variável client-side, `.env` commitado? |
| 11 | Missing RLS / Tenant Leak | Query sem filtro de ownership/tenant? RLS desligado ou permissivo? |
| 12 | Phantom Dependencies | Import de pacote inexistente no registry? Versão desatualizada com CVE? |

## Anti-padrões de vibe coding A1–A10 — buscar ativamente
| # | Anti-padrão | Como se manifesta |
|---|---|---|
| A1 | Segurança só no cliente | Auth check, role guard e validação só no frontend; backend aceita qualquer coisa. |
| A2 | Auth removido para "resolver bug" | Middleware de auth, verificação de token ou `requireAuth()` removidos para corrigir erro de runtime. |
| A3 | Secrets hardcoded | API key, database URL, service role key direto no fonte — sobretudo em arquivo client-side. |
| A4 | RLS desabilitado | `DISABLE ROW LEVEL SECURITY` ou policy `USING (true)`. |
| A5 | Middleware fantasma | Rate limiter, CORS, helmet, CSRF importados/configurados mas nunca montados (`app.use()` ou equivalente). |
| A6 | Error swallowing | `catch (e) {}` / `catch (e) { console.log(e) }` sem re-throw, tratamento ou log adequado. |
| A7 | Permissões excessivas | Service role onde anon key bastava; IAM com `*`; `chmod 777`; token sem expiração. |
| A8 | Validação ausente em Server Action/API Route | Next.js Server Actions, Remix actions, SvelteKit form actions confiando no `FormData` bruto. |
| A9 | Admin exposto por padrão | Painel admin, `/api/admin/*`, console de debug acessível sem auth em produção. |
| A10 | Paginação sem limite | `SELECT *` / listagem sem `LIMIT` — dump completo via `?pageSize=999999`. |

## Ordem de leitura por risco (Passo 2 da fonte)
1. Auth e middleware (config, sessão) → 2. API routes/Server Actions/mutations (todo endpoint que aceita input) → 3. Schema do banco e policies (RLS, índices) → 4. Proxy e integrações externas (fetch server-side com URL dinâmica) → 5. Cliente sensível (forms, auth guard no frontend, storage de token) → 6. Config e deploy (env, headers, CORS, CSP) → 7. Dependências (manifest + lockfile).
