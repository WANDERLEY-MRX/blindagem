# Referência 56 — Autorização por objeto: o teste “User A × dado de B” (Fonte 6)

> **Fonte 6 — revisão de código, PR e arquitetura.** Síntese de `getsentry/skills` → `django-access-review` (Apache-2.0, commit `a582c51e`), generalizada para qualquer stack. Original em `references/seguranca-github-originais/getsentry-skills/skills/django-access-review/`. Aplica-se às Fases 2 e 4; obrigatória em todo endpoint que manipula dado de usuário.

## O que esta fonte resolve

IDOR/BOLA é a falha crítica mais comum em apps gerados por IA: a autenticação existe, o endpoint exige login, mas **qualquer usuário autenticado acessa o recurso de outro** trocando o ID. A blindagem já tinha o tema (Refs. 02 §3, 17, 20, 41), mas faltava um procedimento único, repetível, que atravessa framework e banco:

> **A pergunta central: “Se eu sou o Usuário A e sei o ID do recurso do Usuário B, consigo acessá-lo?”**

Autenticação responde “quem é você”; autorização por objeto responde “você pode tocar **este** registro”. RLS é uma camada; não substitui a checagem na API, e a API não substitui a RLS.

**Regra-mãe:** achado de autorização só é `confirmed` com o fluxo ID → fetch → checks traçado. “Parece que não tem checagem” não basta; verifique classe-base, middleware, manager, decorator e policy.

## 1. Entenda o modelo de autorização antes de caçar

Não existe um padrão universal. Responda no código:

| Pergunta | Onde olhar |
|---|---|
| Onde a permissão é aplicada? | decorators (`@login_required`, `@permission_required`), middleware, classe-base, permission classes (DRF), guards (Nest), `middleware.ts`/`proxy.ts` (Next), policy (RLS) |
| Como a query é escopada? | manager customizado, `get_queryset()`, `where tenant_id = ...`, `.eq('user_id', ...)`, repository |
| Qual o modelo de dono? | usuário (`owner_id`), organização/tenant (`organization_id`), hierarquia (org → time → usuário → recurso), papel dentro do contexto (admin da org × membro) |
| Onde o ID entra? | path (`/api/docs/{id}`), query (`?doc_id=`), corpo (`{"doc_id": 123}`), header, webhook |
| O que o framework já garante? | ORM parametriza; RLS filtra; guard global; nenhum deles garante **ownership** sozinho |

Sem esse mapa, você vai reportar falso positivo (o guard estava no pai) ou perder o real (o guard só valida login).

## 2. Mapeie a superfície de ataque

Para cada recurso com dado de usuário:

- **List** — a query filtra pelo usuário/tenant ou devolve tudo?
- **Detail/retrieve** — como o objeto é buscado? `findUnique({ id })` sem tenant? `Model.objects.get(pk=pk)` sem dono?
- **Create** — quem define o dono: servidor (`perform_create`, `data: { ownerId: session.user.id }`) ou request (`...body`)?
- **Update** — dá para alterar recurso de outro? E o campo `ownerId`/`role`/`tenantId`?
- **Delete** — mesma pergunta.
- **Custom actions** — export, share, download, invite, approve, impersonate; costumam esquecer o escopo.
- **Bulk** — operação em lote é escopada ou aceita IDs arbitrários?
- **Relacionados** — se acesso o documento, acesso os comentários/anexos? E se o documento for de outro?
- **Troca de tenant** — mudar `org_id` na URL/corpo permite cruzar organização?

## 3. Trace um fluxo concreto, de ponta a ponta

Exemplo (Django/DRF, mas o raciocínio é o mesmo em Next/Prisma/Supabase):

```
GET /api/documents/{pk}/
1. Ache a view: DocumentViewSet.retrieve()
2. Veja a base: viewsets.ModelViewSet (sem base com autorização)
3. Veja permission_classes: [IsAuthenticated]  → só login, não dono
4. Veja get_queryset(): Document.objects.all() → devolve TUDO
5. Veja has_object_permission(): não implementado
6. retrieve() usa get_object(), que usa get_queryset()
7. Conclusão: qualquer autenticado lê qualquer documento → IDOR
```

Checklist do traço:

1. onde o ID entra;
2. onde o ID vira query;
3. quais checks existem entre (1) e (2);
4. se não achou check, procure no pai, no middleware, no manager, no decorator de URL e na policy do banco;
5. se o check existe, ele compara com o **principal certo** (usuário da sessão, tenant da sessão, papel no contexto)?
6. o check acontece **antes** do efeito colateral?

## 4. Indicadores de gap × padrões provavelmente seguros

**Investigue (não auto-reporte):**

- `get_queryset()` com `.all()` ou filtro sem usuário/tenant;
- `Model.objects.get(pk=pk)` / `findUnique({ where: { id } })` sem dono na query;
- ID sensível vindo do corpo para operação sensível;
- permission class que só checa autenticação;
- `has_object_permission()` ausente e queryset não escopado;
- RLS desligada ou policy `USING (true)` em tabela com dado de usuário;
- Server Action que recebe `id` e chama `prisma.x.delete({ where: { id } })` sem `tenantId`.

**Provavelmente seguro (verifique a implementação):**

- query filtra por `request.user` / `session.user.id` / `tenant_id` da sessão;
- permission class com `has_object_permission()` comparando dono;
- classe-base/mixin que aplica escopo;
- manager que auto-filtra;
- RLS com `auth.uid() = user_id` **e** API escopada;
- `where: { id, tenantId: session.tenantId }` (o par, não só o ID).

## 5. Crosswalk de stack

| Stack | Onde a checagem costuma faltar | Como provar |
|---|---|---|
| **Django/DRF** | `get_queryset()` sem filtro; `IsAuthenticated` só; `perform_create` aceitando dono do request | Trace view → queryset → object permission; teste com dois usuários |
| **Next.js Server Actions / Route Handlers** | auth no layout/componente, não no handler; `params.id` usado direto no Prisma | Leia o handler inteiro; confirme `session.user.id` na cláusula `where` |
| **Prisma/Postgres/Neon** | `findUnique({ id })`; update com `...body`; ausência de `tenantId` | Veja a query e o schema; confirme FK/índice de tenant |
| **Supabase** | RLS off; policy só `select`; `service_role` no cliente; `.eq('id', id)` sem `.eq('user_id', user.id)` | Leia policies no SQL/migração; confirme a chave usada no client |
| **Express/Nest/Fastify** | guard global de auth, mas handler busca por ID sem dono; middleware de tenant não aplicado na rota | Trace rota → guard → service → repository |
| **Mobile/Expo** | API confia no `userId` enviado pelo app | Teste chamando a API direto, sem o app |

## 6. Correção que **impõe**, não documenta

Ruim:

```python
def get_resource(resource_id):
    # IMPORTANTE: o chamador deve validar a permissão
    return Resource.objects.get(pk=resource_id)
```

Bom:

```python
def get_resource(resource_id, user):
    resource = Resource.objects.get(pk=resource_id)
    if resource.owner_id != user.id:
        raise PermissionDenied("Acesso negado")
    return resource
```

A correção deve tornar o acesso não autorizado **impossível**, não desencorajado. Prefira escopar a query (defesa no ponto de decisão) e manter a checagem explícita como segunda camada. Em Supabase, a policy é a camada de banco; a API ainda escopa.

## 7. Como testar (sem tocar produção)

- Crie dois principais fictícios (A e B) e um recurso de cada, em banco/fixture de teste.
- Autenticado como A, tente `GET/PUT/DELETE` no recurso de B pelo ID; espere 403/404, nunca 200.
- Repita em list (A não vê o de B), bulk, relacionados, export e custom actions.
- Troque `tenant_id`/`org_id` na URL/corpo; espere negação.
- Em Supabase, teste com a chave anon real de **staging** e confirme que a policy bloqueia; sem staging, `needs_validation` com o SQL exato que falta conferir.
- Nunca use identidade ou dado real; sandbox e fixtures.

## 8. Integração com o Protocolo USO TOTAL

- **Fase 2:** para cada endpoint com dado de usuário, responda a pergunta central. Registre no ledger a unidade “recurso × operação × principal”.
- **Fase 4:** `confirmed` exige ID, query, ausência de check (ou check errado), principal de menor confiança e resultado esperado. Sem isso, `needs_validation`.
- **Perfil DIFF:** mudança em rota, handler, query, policy, schema ou auth **dispara** esta ref sobre a mudança; é gatilho de subida.
- **Gate:** registre na seção da Fonte 6 quantos recursos/endpoints foram testados, quantos IDOR/BOLA confirmados, quantos N/A e quais não puderam ser provados (ex.: policy fora do repo).
- **Crosswalk:** todo `confirmed` de autorização recebe CWE-639 (IDOR) / CWE-862 (missing authorization) / CWE-863 (incorrect authorization) conforme o caso, na Ref. 21.

## Limites

- **O que prova:** que o fluxo de um endpoint foi traçado e que o teste A×B foi especificado/executado em sandbox.
- **O que não prova:** que todos os endpoints foram cobertos, que a policy do banco está aplicada em produção, ou que o ORM não tem bypass em outro caminho (raw SQL, RPC, view).
- O original é Django/DRF; a generalização para Next/Supabase/Prisma/Express é desta skill. Onde o framework tiver comportamento específico, confirme na documentação da versão instalada (Ref. 19).
- RLS no Supabase não é verificável só pelo frontend: sem acesso ao SQL/migração, o item é `needs_validation`, não “seguro”.

## Licença e atribuição

- getsentry/skills: **Apache-2.0** (`references/seguranca-github-originais/getsentry-skills/LICENSE`).
- O original cita OWASP e padrões de Django/DRF; a generalização de stack é adaptação desta skill.
