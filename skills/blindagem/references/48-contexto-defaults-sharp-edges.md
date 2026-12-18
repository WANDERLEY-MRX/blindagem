# Referência 48 — Contexto de código, defaults inseguros e sharp edges (Fonte 5)

> **Gate 48 da Fonte 5 — Trail of Bits.** Síntese de `audit-context-building`, `sharp-edges` e `insecure-defaults`, commit `149d7b2`, CC-BY-SA-4.0. Originais em `references/trailofbits-originais/plugins/audit-context-building/`, `.../sharp-edges/` e `.../insecure-defaults/`. Aplica-se à Fase 1 (contexto) e à Fase 2 (caça), e alimenta a Fase 3 como nota de hardening.

## O que esta gate resolve

Três falhas clássicas de auditoria:

1. **Caçar antes de entender** — acha padrão, não entende fronteira, e produz FP.
2. **Confundir API ergonômica com API segura** — o "jeito fácil" leva ao estado inseguro.
3. **Tratar default perigoso como detalhe** — o sistema fica inseguro quando ninguém configura nada.

A gate não emite veredito sozinha. Ela produz **contexto**, **suspeitas de design** e **candidatos de default**, que a Ref. 44 valida.

---

# Parte A — Contexto de código (audit-context-building)

## A.1 Princípio

**Construa entendimento, não veredito.** Nesta parte, não se nomeia vulnerabilidade, não se sugere correção, não se atribui severidade. Quando o código conta com algo que ninguém garante, registre `nothing found` e siga. O julgamento vem depois.

## A.2 O que registrar por função/módulo

| Campo | Pergunta |
|---|---|
| **Garantias** | O que esta função sempre assegura? Cite a linha que mostra. |
| **Premissas** | O que ela assume que é verdade? Quem garante? |
| **Dependências** | O que ela chama e do que depende do retorno? |
| **Efeitos** | O que muda no banco, storage, rede, sessão, fila? |
| **Erros** | O que acontece em falha? Nega ou segue? |
| **Aberto** | O que ainda não está claro? |

**A regra que mais importa: siga as chamadas.** Uma função parece correta porque o valor veio de um helper cujo nome sugere validação. Leia o helper. Siga todos os caminhos, não só o de sucesso. Cada afirmação cita linha; o que não tem garantia vira `nothing found` ou pergunta aberta.

## A.3 Adaptação para app web

Monte o **dossiê de contexto** com:

### Fronteiras de confiança

- browser → CDN/borda → app → função/edge → banco/storage → serviços externos;
- usuário anônimo vs autenticado vs admin vs service role;
- webhook externo, cron, job, fila, chamada server-to-server;
- preview/deploy (Lovable/Vercel) vs produção.

### Superfícies de entrada

- rotas (App Router/Pages Router), Route Handlers, Server Actions;
- APIs REST/GraphQL/RPC;
- webhooks, uploads, formulários, OAuth callback;
- headers, cookies, query, body, path params;
- jobs/cron, mensageria, integrações.

### Controles por superfície

| Superfície | Controles a mapear |
|---|---|
| Rota/ação | sessão, role, tenant, CSRF/origin, validação, rate limit |
| Query | ORM parametrizado, RLS/policy, filtro por dono |
| Upload | tipo, tamanho, conteúdo, nome, bucket, URL assinada |
| Webhook | assinatura, timestamp, replay, idempotência |
| Auth | provedor, callback, state/PKCE, cookie, expiração, revogação |
| Deploy | env, headers, CDN, flags, segredo no provedor |

### O que anotar como `nothing found`

- "A rota confia em `x-user-id` do header, e nada no repo prova que a borda remove esse header."
- "A query filtra por `id`, e nada garante que `tenantId` seja aplicado por policy."
- "O upload valida MIME do cliente, e nada valida o conteúdo no servidor."
- "O webhook verifica assinatura, e nada garante que o segredo não seja o default de exemplo."

Essas frases são ouro para a Fase 2. Elas não são achados ainda; são hipóteses com fonte.

## A.4 Formato do dossiê

```
CONTEXTO — <projeto/commit>
1. Stack e versões instaladas
2. Componentes e data flow
3. Fronteiras de confiança
4. Principais e permissões
5. Superfícies de entrada
6. Controles por superfície
7. Invariantes do sistema
8. Premissas sem garantia (`nothing found`)
9. Perguntas abertas
10. Fora de escopo
```

O dossiê alimenta o `architecture.md` da Fonte 1 (template em `templates/architecture.md`) e o ledger de cobertura.

## A.5 Limites

- Contexto não é auditoria; mapear não é provar.
- Dossiê desatualizado é pior que nenhum: registre commit/data.
- Em código já conhecido, não gaste tokens repetindo; atualize só o delta.

---

# Parte B — Sharp edges (APIs que facilitam o erro)

## B.1 Princípio: pit of success

**O uso seguro deve ser o caminho de menor resistência.** Se o desenvolvedor precisa entender criptografia, ler documentação com atenção ou lembrar de uma regra especial para não criar vulnerabilidade, a API falhou.

O relatório de sharp edge é **design/hardening**, não vulnerabilidade confirmada — a menos que exista caminho concreto de exploração (aí vira candidato normal, Ref. 44).

## B.2 Categorias e exemplos web

### 1. Seleção de algoritmo/modo

API deixa o caller escolher `algorithm`, `mode`, `cipher`, `hash`. JWT aceita `alg: none` ou confusão RS256→HS256; `password_hash` aceita md5; `crypto.createCipher` sem IV.

**Correção:** remova a escolha ou restrinja a uma allowlist segura; não aceite algoritmo vindo do token/input.

### 2. Defaults perigosos

`timeout=0`, `max_attempts=0`, `key=""`, `verify_ssl=false`, `auth_required=false`, `debug=true`, `NODE_TLS_REJECT_UNAUTHORIZED=0`.

**Perguntas:** o que acontece com zero/vazio/null/negativo? O default é o mais seguro? Algum valor desliga o controle?

### 3. Primitivo vs semântico

API recebe `string`/`bytes` para chave, nonce, ciphertext e assinatura; trocar a ordem não dá erro de tipo. Comparação de HMAC com `==` em vez de `timingSafeEqual`.

**Correção:** tipos semânticos, wrappers, comparação constante, API de alto nível.

### 4. Config cliffs

Uma flag desliga tudo; combinação de flags se anula; typo (`verify_ssl: fasle`) é aceito; `session_timeout: -1` significa "nunca expira"; `health_check_path: "/"` com bypass de auth.

**Correção:** valide config no boot, rejeite combinações perigosas, falhe fechado, documente o efeito.

### 5. Falhas silenciosas

`catch {}` vazio; erro de auth que retorna `true`; queda para cache/arquivo/default; promise sem await; transação que commita parcial.

**Correção:** propague erro, log sem segredo, fail-closed, teste de caminho de erro.

### 6. Numéricos e limites

`parseInt` sem radix, `Number` de string gigante, negativo em preço/quantidade, overflow em soma, `slice(0, -1)`, limite de upload só no cliente.

**Correção:** schema com min/max/int, aritmética segura, limite no servidor, rejeição explícita.

### 7. Concorrência e idempotência

Check-then-act em saldo, cupom, estoque, convite, webhook; retry sem idempotency key; transação read-modify-write sem lock.

**Correção:** transação serializável/lock, constraint única, idempotência, compare-and-set.

### 8. Autorização como opção

`if (options.skipAuth)`, `allowAnonymous`, `publicByDefault`, `ownerId` opcional, policy que só existe em comentário.

**Correção:** auth obrigatória por padrão; opt-out explícito, auditado e testado.

## B.3 Como reportar

```
SHARP EDGE — <ID>
Superfície: <API/config/interface>
Categoria: <1–8>
Por que é fácil errar: ...
Caminho concreto (se houver): ...
Impacto potencial: ...
Classificação: hardening | candidato a vulnerabilidade
Correção de design: ...
```

Sem caminho concreto, não inflacione para CRITICAL. Sharp edge é dívida de design; o exploit é o que define severidade.

---

# Parte C — Defaults inseguros (insecure-defaults)

## C.1 Critério de reporte

**Reporte quando:** o valor usado na ausência de configuração **desliga um controle de segurança**. O estado inseguro é o estado não configurado.

**Não reporte quando:**

- o default é o seguro;
- a flag é lida mas nunca consultada no ponto de enforcement;
- o valor está em docs/README/fixture e não em código executável;
- o controle é apenas defense-in-depth e o primário impede.

**Leia o default, não o nome da flag.** `REQUIRE_AUTH=false` não exige nada. `ALLOW_ANONYMOUS=true` libera. `DEBUG=false` é o seguro.

## C.2 As seis classes

| Classe | O que é | Exemplo web | Correção |
|---|---|---|---|
| **Fail-open** | Erro/ausência resulta em permissão | `catch { return true }` em auth; policy que não encontrou nada e libera; `try { verify() } catch { next() }` | Fail-closed; negar em erro/ambiguidade; teste de falha |
| **Credenciais default** | Conta/senha/chave que autentica de verdade | `admin/admin` semeado no first boot; JWT secret `changeme`; API key de exemplo | Sem default; gerar segredo; forçar troca; desabilitar conta |
| **Segredo de fallback** | Se env ausente, usa segredo hardcoded | `process.env.JWT_SECRET \|\| "dev-secret"` em produção | Falhar no boot se ausente; sem fallback; rotação |
| **Acesso permissivo** | Default `*`, `public`, `authenticated` sem policy | Storage bucket público; tabela com grant para `anon`; CORS `*`; role `service_role` no cliente | Default deny; policy explícita; least privilege |
| **Cripto fraca** | Algoritmo/modo/hash inadequado por default | md5/sha1 para senha; ECB; RSA 1024; `Math.random()` para token | Argon2/bcrypt/scrypt; AES-GCM; CSPRNG; chave gerenciada |
| **Debug features** | Diagnóstico ligado em produção | Stack trace ao cliente; GraphQL introspection; `/debug`; source map público; `NODE_ENV=development` | Desligar por default; gate por ambiente; teste de produção |

## C.3 Padrões de detecção

```bash
# fail-open
rg -n "catch\s*\([^)]*\)\s*\{\s*\}|catch\s*\{[^}]*return\s+true" --glob '*.{ts,tsx,js,jsx}'
rg -n "if\s*\(!.*\)\s*return\s+true" --glob '*.{ts,tsx,js,jsx}'

# segredo fallback
rg -n "(SECRET|TOKEN|KEY|PASSWORD)\s*\|\|\s*['\"][^'\"]+['\"]" --glob '*.{ts,tsx,js,jsx}'
rg -n "process\.env\.\w+\s*\?\?" --glob '*.{ts,tsx,js,jsx}'

# default permissivo
rg -n "allowAnonymous|skipAuth|publicByDefault|authRequired\s*[:=]\s*false|verify_ssl\s*[:=]\s*false" -i
rg -n "service_role|SUPABASE_SERVICE_ROLE|NEXT_PUBLIC_.*(SECRET|SERVICE|PRIVATE)" -i

# cripto fraca
rg -n "createHash\(['\"](md5|sha1)|Math\.random\(\)|createCipher\(" --glob '*.{ts,tsx,js,jsx}'

# debug
rg -n "NODE_ENV\s*!==\s*['\"]production|introspection|stack.*error|sourceMap" -i
```

## C.4 Formato de reporte

```
DEFAULT INSEGURO — <ID>
Classe: fail-open | credencial default | segredo fallback | acesso permissivo | cripto fraca | debug
Local: arquivo:linha
Default observado: ...
Controle desligado: ...
Alcançável em produção: sim/não/incerto — evidência
Impacto: ...
Classificação: confirmed | needs_validation | hardening
Correção: ...
```

`needs_validation` quando o default está no repo, mas o valor efetivo de produção está no painel/provedor.

---

## Integração com a blindagem

| Fase | Uso |
|---|---|
| 1 — Reconhecimento | Parte A: dossiê, fronteiras, `nothing found`, perguntas abertas |
| 2 — Caça | Partes B/C: candidatos de design e default; cruzar com Ref. 02 (config/auth) e Ref. 17 (Supabase) |
| 3 — Priorização | Sharp edge/default sem caminho = hardening; com caminho = candidato normal |
| 4 — Validação | Ref. 44 em todo candidato; default não é vuln por si |
| 5/6 — Correção | Preferir design à patch local: remover a opção insegura, não só validar o caller |

## Checklist da gate 48

- [ ] Dossiê com fronteiras, superfícies, controles e invariantes
- [ ] Premissas sem garantia registradas como `nothing found`
- [ ] Perguntas abertas levadas adiante, não fechadas por otimismo
- [ ] APIs/configs de segurança avaliadas contra as 8 categorias de sharp edge
- [ ] Defaults de segurança lidos pelo valor efetivo, não pelo nome
- [ ] Seis classes de insecure default verificadas
- [ ] Cada item classificado como hardening ou candidato, com caminho quando candidato
- [ ] Ref. 44 aplicada antes de qualquer `confirmed`
- [ ] Correção de design proposta quando o problema é a opção insegura

## Limites

- Contexto não prova segurança; ele reduz o risco de caçar no escuro.
- Sharp edge é julgamento de design; sem caminho de exploit, não é vulnerabilidade.
- Default pode estar no provedor/painel e não no repo; sem acesso, vira `needs_validation`.
- As listas de padrões são ponto de partida, não catálogo exaustivo; adapte à stack real.
