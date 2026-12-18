# Referência 02 — Checklist AppSec Sênior (Fonte 2)

Aplicar conforme a stack **real** encontrada. Item que não se aplica: registrar explicitamente, não forçar.

## 1. Segredos e variáveis de ambiente
Procurar: API keys, access/refresh tokens, senhas de banco, credenciais SMTP, chaves privadas, segredos JWT, tokens de webhook, credenciais de pagamento, de IA, de nuvem/storage, `.env` exposto/versionado, segredo hardcoded, segredo em config/log/docs/**histórico do Git**, bundle, source map e artefato de build.
Correções aplicáveis:
- Segredo sai do código → variável de ambiente (servidor) ou gerenciador de segredos.
- `.env.example` só com nomes e valores fictícios; `.env*` real no `.gitignore` (sem ignorar o example).
- Separar pública × privada. `NEXT_PUBLIC_*` (Next.js), `VITE_*` (Vite), `EXPO_PUBLIC_*` entram no bundle do navegador — **nunca** segredo nelas. Mover segredo para outra variável pública **não** é correção.
- Nome não óbvio ou arquivo separado não torna chave segura.
- Vazamento com evidência → **rotação/revogação imediata**; tirar do código não invalida a chave exposta.
- Credenciais distintas dev/teste/produção; menor privilégio por serviço.
- Nunca imprimir valor secreto em relatório, erro ou terminal.

## 2. Banco de dados
Geral: consultas parametrizadas/ORM seguro (nada de concatenar input em SQL); validar tipo/formato/tamanho/limite; menor privilégio (sem conta admin para operação comum); restringir exposição pública e conexões; TLS quando suportado; nunca expor connection string/credencial/erro SQL no frontend; avaliar backup, restore e acesso aos backups; inspecionar migrations sem executá-las em produção.
**Supabase:** RLS habilitado em **toda** tabela exposta pela API; policies reais de SELECT/INSERT/UPDATE/DELETE por regra de negócio, usando a identidade autenticada (`auth.uid()`) e a relação dono↔registro; revisar views, RPCs, buckets de Storage e funções — incl. `SECURITY DEFINER` e grants para `anon`/`authenticated`; RLS ligado **não** basta — validar as policies efetivas; testar como anônimo, autenticado sem direito, dono do registro e admin; `service_role` **jamais** no navegador. Chave pública no frontend é por design em alguns serviços — isso não substitui auth, autorização e RLS.
**MySQL/PostgreSQL/Oracle:** privilégios por usuário/schema; parâmetros; portas/acesso remoto/firewall; TLS e rotação de senha; procedures/views/functions que ampliam privilégio.

## 3. Autenticação e autorização
- Endpoint privado exige auth **no servidor**; identidade validada no backend.
- Autorização verificada em **cada** operação sensível — inclusive edição e exclusão.
- Rota admin inacessível a usuário comum; trocar ID não pode abrir registro de terceiro (IDOR/BOLA).
- Token: assinatura, emissor, audiência e expiração validados conforme o mecanismo; refresh token com validade/revogação/reuso controlado.
- Recuperação de senha não revela se o e-mail existe; rate limit em login e recuperação.
- Sessão invalidada após logout e eventos de segurança relevantes.
- Não criar auth própria se já existe provedor confiável adequado.
- **Nunca** confiar em checagem só no frontend (esconder botão, bloquear página por estado local, validar permissão só em JS).

## 4. Senhas, hashing e sessões
- Senha nunca em texto puro; hashing apropriado e atual (Argon2id/bcrypt/scrypt) via biblioteca confiável. SHA-256 isolado **não** é armazenamento de senha. Nada de criptografia inventada.
- Senha fora de log, resposta de API e erro. Token de recuperação protegido e invalidado após o uso; mensagens não revelam existência da conta.
- Cookies de sessão: `HttpOnly` quando o JS não precisa acessar; `Secure` em produção HTTPS; `SameSite` conforme o fluxo (não aplicar cego: considerar subdomínios, OAuth, integrações); avaliar CSRF onde cookie vai automaticamente; expiração/renovação adequadas; ID de sessão imprevisível; proteção contra fixation e encerramento correto.

## 5. APIs e backend
Para **cada** endpoint inventariar: público ou privado, o que recebe, o que retorna, auth exigida, permissão, validação de entrada, limites, dados sensíveis que acessa, efeito sobre terceiros.
- **Injeção/validação:** SQL/NoSQL/command injection, path traversal, mass assignment, injeção de parâmetro, arquivo inválido, payload gigante, tipo inesperado/campo não permitido. Schema de validação adequado à stack (ex.: Zod ou equivalente); whitelist explícita de campos por operação — usuário nunca envia `role`, `isAdmin`, `ownerId`, `accountId` sem regra de autorização específica.
- **Limites/abuso:** rate limiting em endpoint sensível (login, recuperação, mensagens, formulários, relatórios, operação cara), por IP/usuário/chave; limite de tamanho de payload; timeouts; nada de loop/consulta/processamento ilimitado; custo inesperado de API externa é risco. Múltiplas instâncias → rate limiting compartilhado, não só memória local.
- **CORS:** lista explícita de origens reais; nunca origem irrestrita com credenciais; revisar métodos/headers. CORS ≠ autenticação/autorização.
- **Erros/logs:** sem stack trace ao cliente em produção; sem caminho interno, SQL, segredo ou detalhe de infra na resposta; log de evento de segurança sem senha/token/dado pessoal desnecessário; ID de requisição para investigação.
- **Webhooks/integrações:** validar assinatura criptográfica do provedor; timestamp/anti-replay quando houver; nunca confiar em `status=paid` vindo do cliente; idempotência; validar formato/origem; proteger segredo da integração; não logar payload sensível; timeout e tratamento de falha externa.
- **SSRF:** se o servidor busca URL controlada pelo usuário, restringir destino/protocolo; bloquear rede interna e metadados de nuvem (ver lista na Ref. 03, Lei 12).

## 6. Frontend
- Segredo no JS entregue ao navegador; confiança cega em `localStorage`/`sessionStorage`/cookie/parâmetro de URL.
- XSS: dado externo renderizado como HTML sem sanitização; `innerHTML`, `dangerouslySetInnerHTML` e equivalentes inseguros; URL dinâmica com esquema perigoso; link externo em nova aba sem proteção apropriada.
- Erro que vaza dado sensível; source map expondo o que deveria ser privado; dependência frontend desatualizada/vulnerável; dado confidencial transmitido sem necessidade; formulário sem validação/tratamento adequado.
- Cabeçalhos (no servidor/CDN/plataforma — **não** via JS do frontend): CSP, HSTS quando aplicável, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, anti-clickjacking (`frame-ancestors`/equivalente), cache adequado para página sensível.
- Nada de `eval`/execução dinâmica de código/HTML não confiável sem necessidade justificada e análise específica.

## 7. Autorização por recurso e mass assignment
Cenários a caçar: trocar o ID de outro usuário; mudar o dono de um registro; virar admin mudando o próprio `role`; alterar preço/desconto/status de pagamento; mudar limite/crédito/saldo; atualizar propriedade interna invisível na UI; consultar registro de outra conta.
Por operação: whitelist de campos; identidade a partir de fonte confiável no servidor; verificar propriedade e permissão; pensar concorrência; testar com perfis diferentes. Endpoint não é seguro porque a interface esconde a função.

## 8. Uploads e arquivos (quando existirem)
Validar tamanho e tipo — sem confiar só em extensão/MIME do cliente (magic bytes, Ref. 03 Lei 12); nome de arquivo gerado com segurança; caminho nunca controlado pelo usuário; armazenar sem execução do conteúdo; restringir acesso a arquivo privado; proteger download/visualização; antivírus/inspeção quando o risco justificar; limites de upload/processamento. Não adicionar upload onde o projeto não tem.

## 9. Dependências e supply chain
Auditoria com a ferramenta do gerenciador real (npm/pnpm/yarn audit etc.); diretas e transitivas; biblioteca abandonada/incompatível; preservar lockfile; revisar script de install/execução suspeito; dependência desnecessária; versão/suporte de segurança do runtime. **Sem update em massa nem `fix` automático sem avaliar impacto.** Diferenciar CVE explorável neste contexto de alerta que pede análise.

## 10. Infraestrutura, deploy e CI/CD
Permissões de ambiente/serviço; credencial de deploy restrita; separar dev/homologação/produção; segredo fora de log de CI/CD; Docker: sem root desnecessário, imagem base mantida, `.env` fora de imagem pública; portas/serviços expostos; IAM/conta de serviço com menor privilégio; firewall e storage; painel admin/banco/ferramenta interna nunca público sem controle; IaC revisada nas permissões declaradas. Sem acesso e evidência, não afirme que um serviço externo está seguro. Falha de build/teste de segurança pode bloquear deploy quando o risco justificar.

## 11. Logs, monitoramento, privacidade e recuperação
Logar evento importante de auth/autorização e tentativa indevida; monitorar erro/anomalia; nunca logar senha/token/chave; coletar o mínimo de dado pessoal; retenção definida; acesso ao log protegido; backup existe **e** restore foi testado (config de backup ≠ backup funcional); procedimento de restauração documentado; backup/export protegido contra acesso indevido; um incidente precisa ser investigável com o que foi registrado.

## 12. Testes de segurança
Após corrigir, rodar o possível sem tocar dado real/terceiro: testes existentes (unit/integração), typecheck, lint, build de produção, auditoria de dependências, testes de auth/autorização, isolamento entre usuários, validação de entrada, acesso sem auth, rate limiting, varredura de segredos, cabeçalhos. Ferramenta compatível com o projeto; ambiente local/homologação. Nada de teste destrutivo, exploração agressiva ou fuzzing indiscriminado sem autorização. **Teste não executado é declarado como não executado.**

## 13. Referências cruzadas (v4.0.0)
- §1 (segredos) + **Ref. 55**: vazamento indireto por serialização/log/telemetria e histórico do Git.
- §3 e §7 (autorização por recurso) + **Ref. 56**: procedimento “User A × dado de B” por recurso × operação.
- §9 (dependências) + **Refs. 46 e 57**: supply chain, reachability e risco de terceiro.
- §10 (infra/CI-CD) + **Ref. 54**: GitHub Actions, deploy e prontidão.
- §12 (testes) + **Refs. 50 e 51**: correção provada/regressão e contrato de review de diff.
- Achado de código novo: **Ref. 44** (refutação/triagem) antes de publicar.
