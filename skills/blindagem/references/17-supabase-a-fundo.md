# Referência 17 — Supabase a fundo (Auth, RLS, Storage, Edge Functions, Realtime)

Complementa a Ref. 02 §4.2 com procedimento executável. Aplicar sempre que o projeto usa Supabase — inclusive quando o frontend é Vite/Next e o Supabase é "só o banco".

## 1. Inventário
- Tabelas e schemas expostos (`public` e qualquer schema na lista de exposed schemas), views, functions/RPC, buckets de Storage, Edge Functions, Realtime (publicações), Auth (providers, templates de e-mail, URLs de redirect).
- Quais chaves existem onde: `anon` (pública, sempre com RLS), `service_role` (bypassa RLS — **só** servidor/Edge Function com segredo; no cliente = CRITICAL).

## 2. RLS — o coração
Para **cada** tabela exposta, registrar em tabela no relatório: RLS ligado? Policies de SELECT/INSERT/UPDATE/DELETE? Expressão usa `auth.uid()`/claims? Há `USING (true)` ou policy ausente com RLS ligado (nega tudo — quebra silenciosa) ou RLS desligado (expõe tudo)?
- `WITH CHECK` em INSERT/UPDATE: sem ele, usuário insere/atualiza registro **em nome de outro** mesmo com `USING` correto no SELECT.
- Policy por comando, não uma policy "all" permissiva.
- Views: view roda com permissão do dono (bypassa RLS da tabela base em Postgres < 15/`security_invoker` off) — view sobre tabela com RLS é vazamento clássico; exigir `security_invoker = on` (PG15+) ou RLS equivalente.
- Functions `SECURITY DEFINER`: rodam como dono — revisar `search_path` fixo (sem ele, hijack de schema), grants de EXECUTE para `anon`/`authenticated` só onde é negócio.
- Colunas sensíveis: RLS é por linha, não por coluna — coluna secreta na mesma tabela vaza pelo SELECT; separar tabela/uso de grants por coluna.

## 3. Matriz de testes por papel (obrigatória antes de `confirmed`/`rejected`)
Executar (ou especificar para execução local/com projeto de teste) e registrar resultado:
| Teste | Esperado |
|---|---|
| `anon` lê tabela de dados de usuário | nega / 0 linhas |
| Usuário A lê registro do B (trocar id) | nega / 0 linhas |
| A atualiza registro do B | nega |
| A insere com `user_id` do B | nega (WITH CHECK) |
| A deleta registro do B | nega |
| Dono lê/edita o próprio | permite |
| Admin (role/claim) acessa o escopo admin | permite só o escopo |
| Bucket privado: URL direta sem token | nega |
| Bucket: A lista/baixa arquivo do B | nega |

## 4. Auth
- Redirect URLs e Site URL restritos aos domínios reais (redirect aberto = roubo de token de recuperação).
- Confirmação de e-mail e recuperação com expiração padrão; não revelar existência de conta.
- JWT: expiração, refresh rotation do provedor; claims customizadas (role/tenant) só via hook/fonte confiável — claim editável pelo usuário é escalação.
- Senha vazada: ativar proteção contra senhas vazadas (HaveIBeenPwned) quando disponível no plano; MFA para conta admin do projeto (Ref. 20).

## 5. Storage
- Bucket público × privado por necessidade real; policy de Storage por dono/pasta (`(storage.foldername(name))[1] = auth.uid()` ou equivalente), nunca policy ampla de leitura em bucket com documento pessoal.
- Upload: tamanho/tipo na policy e na Edge Function quando houver processamento (Ref. 02 §8); URL assinada com expiração curta para arquivo privado.

## 6. Edge Functions e Realtime
- Edge Function valida JWT e autorização **dentro** da função; `service_role` dentro dela não dispensa checar o dono do recurso (Lei 6).
- Segredos da função em `secrets` do Supabase, nunca no código da função nem no repo.
- Realtime: canal/RLS de `realtime.messages` e tabelas com replication — tabela com Realtime ligado sem RLS vaza mudança de todos (vale a matriz §3).

## 7. Projeto e operação
- MFA na conta dona do projeto Supabase; acesso ao dashboard com menor privilégio; backups/PITR conforme plano — declarar o que **não** foi verificável sem acesso ao painel como `needs_validation` com o passo manual exato (Ref. 01).

## 8. Edge Functions — checklist por função (v3.2)
A seção 6 dá a regra; esta seção é o procedimento. **Cada** Edge Function do inventário (§1) ganha uma linha preenchida nesta tabela no relatório — função sem linha é função não auditada:

| Campo por função | O que registrar |
|---|---|
| Nome/rota e gatilho | Quem chama (cliente, webhook, cron) e com que frequência |
| Verificação de JWT ligada? | A opção de verificar JWT da plataforma está ativa **ou** a função valida manualmente — uma das duas, provada no código/config, nunca presumida |
| Autorização dentro da função | Além de "está logado": a função confere dono do recurso/papel antes de agir (Lei 6)? Onde, em que linha |
| Chave usada | `anon` com RLS × `service_role` — `service_role` exige a autorização da linha anterior redobrada, porque ela ignora RLS |
| Input validado | Tipo/tamanho/campos permitidos conferidos na função; input de webhook com assinatura do provedor verificada |
| Segredos | Só via `secrets` da plataforma; grep da função e do repo por literal (Ref. 09) |
| Erro de saída | Resposta genérica, sem stack/detalhe de banco; detalhe só em log do servidor, sem dado pessoal desnecessário |
| CORS da função | Origens restritas às reais do projeto — `*` em função autenticada é achado |

- Função pública por desenho (webhook, callback) é a exceção declarada: ela entra na tabela com a compensação que a protege (assinatura, segredo de rota, rate limit) — "é pública" sem compensação é achado.
- Função que ninguém chama (órfã no deploy) continua sendo superfície: registrar e recomendar remoção; código esquecido não recebe correção de segurança de ninguém.

## 9. Advisors do painel como passo registrado (v3.2)
O painel do Supabase traz verificações próprias (Security Advisor e Performance Advisor: RLS desligado, policy ausente, `SECURITY DEFINER` exposto, entre outros). Elas fazem parte da auditoria, com registro — não como substituto dela:
1. **Com acesso ao painel (autorizado pelo dono):** abrir os advisors, registrar data, e transcrever cada alerta para a caça como **candidato** — alerta de advisor é pista (como saída de ferramenta, Ref. 19): só vira `confirmed` depois da validação adversarial sobre o código/estado real, e alerta que não se confirma vira `rejected` com o motivo.
2. **Sem acesso ao painel:** o passo **não some** — vira `needs_validation` com o passo manual exato para o dono (projeto → Advisors → Security, o que fotografar/colar de volta), igual ao tratamento de limites de plano da Ref. 41 §7. Advisor não consultado e não registrado = item não feito.
3. Divergência advisor × código (advisor limpo mas o código mostra policy permissiva, ou o contrário) é registrada como divergência, nunca resolvida em silêncio: vale a evidência direta (policy/estado), e o advisor entra como contexto.

## 10. Matriz de papéis como artefato obrigatório (v3.2)
A matriz da §3 deixa de ser só uma tabela dentro do relatório:
- Ela é entregue como **artefato anexo da auditoria** (arquivo próprio na pasta da auditoria, ex.: `matriz-papeis.md`/`.json`), um por projeto auditado, com: data, ambiente onde rodou (projeto de teste/local — nunca produção com dado real), usuários de teste usados (fictícios), e **resultado observado** por linha (não só o esperado).
- Linha não executada fica marcada `NÃO EXECUTADO` com o motivo — matriz com esperado preenchido e observado vazio não prova nada e não sustenta `confirmed`/`rejected` de RLS.
- O relatório cita o artefato e resume os desvios; a matriz completa não é resumida fora de existência. Auditoria Supabase sem o artefato = auditoria incompleta declarada, no mesmo espírito do gate.
- Reauditoria compara com a matriz anterior: linha que mudou de resultado sem mudança de policy correspondente é investigada como regressão ou erro de teste, e a divergência é registrada.

## 11. Checklist rápido Supabase (v3.2)
- [ ] Inventário completo: tabelas/schemas expostos, views, RPCs, buckets, Edge Functions, Realtime, Auth (§1)
- [ ] RLS por tabela com policy por comando e `WITH CHECK`; views com `security_invoker`; `SECURITY DEFINER` com `search_path` fixo (§2)
- [ ] Matriz de papéis executada e entregue como **artefato anexo** com resultado observado (§§3, 10)
- [ ] Auth: redirects restritos, claims só de fonte confiável, proteção de senha vazada, MFA do admin (§4)
- [ ] Storage: bucket público × privado por necessidade, policy por dono/pasta, URL assinada curta (§5)
- [ ] Edge Functions: uma linha por função na tabela do §8, sem órfãs fora do inventário
- [ ] Advisors do painel registrados (alertas viram candidatos) ou `needs_validation` com passo manual (§9)
- [ ] Operação: MFA da conta dona, menor privilégio no dashboard, backup/PITR como fato de painel (§7)
