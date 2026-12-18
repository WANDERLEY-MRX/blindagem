# Referência 52 — Vibe coding: as 9 áreas em que a IA erra (Fonte 6)

> **Fonte 6 — revisão de código, PR e arquitetura.** Síntese de `raroque/vibe-security-skill` → `vibe-security` (MIT, commit `850938f20f6915e7c3688d85c0a838f7909c87bb`). Original em `references/seguranca-github-originais/vibe-security-skill/vibe-security/`. Aplica-se à Fase 2, obrigatória quando o projeto foi gerado/alterado por IA ou usa Supabase, Firebase, Convex, Stripe, Expo/React Native ou LLM.

## O que esta fonte resolve

A blindagem já trata os mesmos temas em profundidade (Refs. 02, 09, 17, 36, 40). O que a `vibe-security` acrescenta é uma **checklist curta e ordenada por erro típico de código gerado por IA**, com o princípio que unifica todos eles:

> **Nunca confie no cliente.** Preço, `user_id`, papel, status de assinatura, feature flag e contador de rate limit precisam ser validados ou aplicados no servidor. Se existe só no browser, no bundle mobile ou no corpo da request, o atacante controla.

Use esta ref como **primeira passada** da Fase 2 em projetos vibe-coded; depois aprofunde cada área na ref canônica indicada. Ela não substitui o Protocolo USO TOTAL.

## As 9 áreas

### 1. Segredos e variáveis de ambiente → Ref. 09 + Ref. 55

**O que verificar:**

- chave de API, token ou credencial hardcoded em código, config, script, notebook, fixture;
- segredo exposto por prefixo client-side: `NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`, `PUBLIC_`;
- `.env` fora do `.gitignore` ou já commitado;
- segredo em histórico do Git, mesmo removido do working tree;
- chave `service_role`/privilegiada no bundle do navegador.

**Erro típico:** `createClient(url, process.env.NEXT_PUBLIC_SUPABASE_SERVICE_KEY!)` no cliente. A chave bypassa RLS e qualquer pessoa a extrai do bundle.

**Correção:** chave pública/anon só no cliente; service role exclusivamente no servidor; rotação imediata de qualquer segredo exposto.

### 2. Controle de acesso ao banco → Ref. 17

**O que verificar:**

- Supabase: RLS **habilitado em todas as tabelas** e policies por operação (`select/insert/update/delete`), com `USING` e `WITH CHECK` coerentes; `auth.uid()` comparado à coluna de dono/tenant; nenhuma policy `true` para dado sensível;
- Firebase: Security Rules por caminho, autenticação e validação de campos; nada de `allow read, write: if true`;
- Convex: auth guards em query/mutation, não só no client;
- Prisma/ORM: query sempre escopada ao usuário/tenant da sessão, não ao ID do corpo.

**Erro típico:** RLS desligado porque “o frontend só mostra os dados do usuário”. O frontend não é fronteira de segurança.

**Regra:** RLS/policy é uma camada; a API/Server Action também valida. Dado de outro usuário nunca é “escondido pelo frontend”.

### 3. Autenticação e autorização → Refs. 02 §3, 20 e 56

**O que verificar:**

- JWT: assinatura verificada no servidor, algoritmo fixado, `exp`/`iss`/`aud` validados, nenhum `decode` sem verificação;
- middleware/proxy realmente montado e cobrindo as rotas protegidas (não só definido);
- Server Actions e Route Handlers com checagem de sessão **dentro** do handler, não só no layout;
- sessão em cookie `HttpOnly`/`Secure`/`SameSite`, sem token em `localStorage` quando o risco é XSS;
- recuperação de senha, troca de e-mail e MFA com token de uso único e expiração;
- autorização por objeto: o teste “User A acessa dado de B?” (Ref. 56).

**Erro típico:** `if (!session) redirect('/login')` no componente, mas a Server Action que apaga o registro não verifica nada.

### 4. Rate limiting e abuso → Refs. 02 §4 e 20

**O que verificar:**

- login, cadastro, reset de senha, verificação de e-mail e MFA com limite por IP + conta;
- endpoints caros (IA, geração de imagem, export, busca) com cota por usuário;
- contador de rate limit no servidor (Redis/DB), não em variável de client nem em memória de função serverless;
- webhooks e formulários públicos com proteção contra spam/abuso;
- custo de IA com teto por usuário/organização e alerta de anomalia.

**Erro típico:** rate limit no middleware do frontend ou “confio no provedor”. O atacante chama a API direto.

### 5. Pagamentos → Ref. 02 §7

**O que verificar:**

- preço, moeda, quantidade e desconto vêm do **servidor** (ID de produto → preço no banco), nunca do corpo da request;
- webhook do Stripe com verificação de assinatura e idempotência;
- status de assinatura/plano validado no servidor antes de liberar recurso;
- nenhum segredo do Stripe no cliente; `publishable key` é pública, `secret key` não;
- teste de compra com valor adulterado e replay de webhook.

**Erro típico:** `unit_amount: req.body.price`. O atacante compra por US$ 0,01.

### 6. Mobile → Ref. 36

**O que verificar:**

- token em Keychain/Keystore (SecureStore), não em AsyncStorage simples;
- chave de API de terceiro protegida por proxy no backend, não embutida no app;
- deep links validados (esquema, host, parâmetros) antes de navegar ou autenticar;
- certificate pinning quando o modelo de ameaça justificar;
- dados sensíveis fora de logs, screenshots e backups.

**Erro típico:** chave da OpenAI no bundle Expo “porque o app precisa chamar direto”.

### 7. IA / LLM → Ref. 40

**O que verificar:**

- chave do provedor só no servidor; nunca `EXPO_PUBLIC_`/`VITE_`/`NEXT_PUBLIC_`;
- teto de uso/custo por usuário e alerta;
- prompt injection: instrução e dado separados, ferramentas com escopo mínimo, saída não executada sem validação;
- renderização da saída do modelo sem `innerHTML`/`dangerouslySetInnerHTML` cru;
- dados pessoais enviados ao provedor com base legal e contrato (Ref. 18);
- logs de prompt/resposta sem segredo/PII.

**Erro típico:** agente com ferramenta de shell/DB irrestrita e sem confirmação humana para ação destrutiva.

### 8. Deploy e configuração → Refs. 11 e 19

**O que verificar:**

- `NODE_ENV=production`, debug desligado, source maps não públicos sem necessidade;
- headers de segurança (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors);
- CORS restrito à origem real, sem `*` com credenciais;
- preview/staging separado de produção, sem dado real em preview;
- função serverless/edge com segredo configurado no provedor, não no repositório;
- bucket/storage com policy mínima; nada de listagem pública por engano.

**Erro típico:** CORS `*` + cookie de sessão, ou preview do Lovable apontando para o banco de produção.

### 9. Acesso a dados e validação de entrada → Refs. 02 §5–6, 41

**O que verificar:**

- SQL/NoSQL: query parametrizada/ORM; nenhuma concatenação de input;
- mass assignment: `...req.body`, `Object.assign(user, body)`, `prisma.user.update({ data: body })` sem allowlist;
- validação de schema (Zod/Valibot/class-validator) no servidor, inclusive em Server Actions;
- upload: tipo, tamanho, conteúdo e nome; armazenamento fora do webroot; sem executar arquivo enviado;
- IDOR/BOLA em todo acesso por ID (Ref. 56);
- erros sem stack trace/segredo para o cliente.

**Erro típico:** `data: req.body` no update — o usuário muda `role` ou `credits` junto com o nome.

## Ordem de triagem

1. **Crítico imediato:** segredo exposto, RLS desligado, bypass de auth, service role no cliente → reportar no topo, recomendar rotação/desligamento antes de qualquer outra coisa.
2. **Alto:** preço controlado pelo cliente, IDOR, webhook sem assinatura, mass assignment de papel/plano.
3. **Médio:** rate limit ausente em endpoint caro, CORS permissivo, header ausente, source map público.
4. **Baixo/hardening:** boas práticas sem impacto demonstrado.

A saída deve mostrar **antes/depois** do trecho e o impacto concreto (“qualquer pessoa compra por US$ 0,01”), não “má prática”.

## Integração com o Protocolo USO TOTAL

- **Fase 2:** aplique as 9 áreas como varredura inicial; toda área marcada `APLICADA` ou `N/A` com evidência (ex.: “sem Firebase: nenhum import/config”).
- **Fase 4:** cada item crítico/alto passa pela Ref. 44; “o frontend mostra só os dados do usuário” não é evidência de autorização.
- **Gate:** registre na seção da Fonte 6 as áreas aplicadas, os achados e os N/A. Uma área pulada em bloco é auditoria incompleta.
- **Modo correção:** a ref também serve preventivamente; ao gerar código que toca auth, pagamento, banco, segredo ou dado pessoal, consulte a área correspondente antes de escrever.

## Limites

- A fonte é deliberadamente curta e focada em erros de IA; não cobre toda a superfície AppSec. Onde ela manda “verificar RLS”, a regra canônica é a Ref. 17; onde manda “JWT”, a Ref. 20; onde manda “mobile”, a Ref. 36.
- Recomendações de produto (Supabase, Firebase, Convex, Stripe, Expo) podem mudar de API; confirme na documentação oficial da versão instalada, como manda a Ref. 19.
- “Nunca confie no cliente” não significa duplicar toda regra no cliente e no servidor: significa que **a decisão de segurança é do servidor**; o cliente só melhora UX.

## Licença e atribuição

- `raroque/vibe-security-skill`: **MIT**, autor Chris Raroque. Texto em `references/seguranca-github-originais/vibe-security-skill/LICENSE`.
- Síntese em português; os 9 arquivos de referência originais permanecem intactos para consulta.
