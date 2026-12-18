# Referência 45 — Revisão diferencial e análise de variantes (Fonte 5)

> **Gate 45 da Fonte 5 — Trail of Bits.** Síntese de `differential-review` e `variant-analysis`, commit `149d7b2`, CC-BY-SA-4.0. Originais em `references/trailofbits-originais/plugins/differential-review/` e `.../variant-analysis/`. Obrigatória no perfil **DIFF**; recomendada após toda correção e após todo `confirmed` (caça de variantes).

## O que esta gate resolve

Auditoria de mudança não é "ler o diff e ver se parece perigoso". É responder, com evidência:

1. O que a mudança altera de comportamento (não só de texto)?
2. Qual é o **blast radius** — quem chama, o que compartilha estado, o que depende daquele contrato?
3. A mudança removeu uma proteção, reintroduziu um bug corrigido ou quebrou um invariante?
4. O código alterado tem teste que cobre o caminho de segurança?
5. Existem **variantes** do mesmo erro em outros pontos do repositório?

O ToB chama isso de revisão diferencial com análise de variantes. A blindagem usa no perfil DIFF e como Fase 5/6 depois de patch.

## 1. Princípios

| Princípio | Aplicação |
|---|---|
| **Risco primeiro** | Auth, cripto, dinheiro, dado pessoal, chamadas externas e remoção de validação vêm antes de UI/log. |
| **Baseado em evidência** | Cada achado cita arquivo:linha, commit, cenário e resultado. |
| **Adaptativo** | Profundidade proporcional ao tamanho e ao risco, nunca ao tamanho sozinho. |
| **Honesto** | Cobertura e confiança declaradas; "não analisei" é uma resposta válida. |
| **Com artefato** | Relatório em arquivo, não só explicação no chat. |

**Heartbleed foram duas linhas.** Tamanho do diff não é indicador de risco. Um rename pode ser LOW; uma linha removida de `if (!session) return` é HIGH.

## 2. Classificação do alvo (não do diff)

| Tamanho | Estratégia | Abordagem |
|---|---|---|
| Pequeno (< 20 arquivos) | DEEP | Ler todas as dependências, git blame completo dos trechos sensíveis |
| Médio (20–200) | FOCUSED | Dependências de 1 hop, arquivos prioritários, surface scan no resto |
| Grande (200+) | SURGICAL | Só caminhos críticos, com declaração explícita do que ficou fora |

Em todos os tamanhos, o **perímetro do perfil DIFF** é a mudança + superfícies de gatilho (auth, pagamento, PII/LGPD, banco/RLS, segredo/env, deploy). Gatilho disparado sobe para STANDARD naquela superfície.

## 3. Fases da revisão diferencial

### Fase 0 — Pré-análise e baseline

- Identifique o commit base e o head: `git merge-base`, `git rev-parse`, `git log --oneline`.
- Confirme worktree limpo ou registre o que é local.
- Leia o contexto do projeto (Ref. 48) o suficiente para saber o que é fronteira de confiança.
- Liste arquivos alterados, renomeados, removidos e gerados.

```bash
git status --short
git diff --stat <base>...<head>
git diff --name-status <base>...<head>
git log --oneline --decorate <base>..<head>
```

### Fase 1 — Triagem por risco

Classifique **por arquivo/hunk**, não por PR:

| Risco | Gatilhos |
|---|---|
| **HIGH** | Auth/sessão, cripto, pagamento/valor, chamada externa, upload, remoção de validação, mudança de query/RLS, webhook, segredo/env, deploy |
| **MEDIUM** | Lógica de negócio, mudança de estado, nova API pública, migration, cache, fila, rate limit |
| **LOW** | Comentário, teste, UI cosmética, log, documentação |

**Refactor não é automaticamente LOW.** Refactor que move fronteira, renomeia permissão ou troca default é HIGH até prova em contrário.

### Fase 2 — Análise do código alterado

Para cada hunk relevante:

- Qual era o comportamento antes? Qual é agora?
- A mudança adiciona, remove ou move um controle?
- O dado continua vindo da mesma fonte? O sink mudou?
- A condição de auth/tenant/role continua no caminho?
- O erro continua fail-closed?
- A mudança afeta contrato público, schema, migration ou dados existentes?

**Perguntas de invariante:** "o que sempre foi verdade e esta mudança pode quebrar?" Ex.: todo `invoice` tem `tenantId`; toda mutation valida sessão; todo upload fica dentro do bucket; todo webhook verifica assinatura; toda query de lista filtra por dono.

### Fase 3 — Cobertura de teste do código alterado

- O diff tem teste que falha sem a correção?
- O teste cobre o caminho de segurança ou só o happy path?
- O teste mocka justamente a camada que deveria proteger?
- Há teste de autorização cruzada (user A tenta recurso de B)?
- Há teste de erro/limite/entrada vazia?

Sem teste, o risco sobe: registre "sem cobertura" e eleve a confiança/severidade quando o impacto for alto. Não invente teste retroativo sem autorização.

### Fase 4 — Blast radius

Calcule **quantitativamente**, não por intuição:

```bash
# quem chama a função/componente alterado
rg -n "nomeDaFuncao|nomeDoComponente" --glob '!node_modules' --glob '!.next'

# quem importa o módulo
rg -n "from ['\"].*modulo|require\(['\"].*modulo" --glob '!node_modules'

# rotas e handlers que usam o helper
rg -n "helper|service" app src pages api --glob '*.{ts,tsx,js,jsx}'

# schema/migration e campos afetados
rg -n "nomeDaColuna|nomeDaTabela" prisma supabase migrations db
```

Registre:

- nº de callers diretos e indiretos;
- rotas/actions que herdam a mudança;
- exports públicos e contratos;
- tabelas/colunas/policies afetadas;
- env vars, cron, webhooks, filas;
- código gerado e lockfile (normalmente fora da análise semântica).

**50+ callers + HIGH** = análise adversarial obrigatória.

### Fase 5 — Contexto profundo e adversarial

Para HIGH:

- Modele o atacante: principal, capacidade, entrada, fronteira, impacto.
- Tente refutar (Ref. 44).
- Procure a versão "antes" do código: o controle removido existia por quê? `git log -S`, `git blame`, commit que introduziu.
- Verifique se a mudança **reintroduz** bug já corrigido: procure CVEs, advisories, commits de fix e testes de regressão.
- Considere config de produção: a mudança depende de env/flag/painel que não está no repo?

```bash
git log -S "<trecho>" --oneline -- <arquivo>
git blame -L <início>,<fim> <arquivo>
git show <commit>
git log --all --grep="security\|CVE\|fix" --oneline
```

### Fase 6 — Relatório

O relatório do perfil DIFF precisa conter:

1. Frase obrigatória: **"Auditoria de mudança (perfil DIFF) — não é auditoria completa do projeto."**
2. Base/head, arquivos e perímetro.
3. Classificação de risco por arquivo/hunk.
4. Achados com arquivo:linha, commit, cenário, impacto, veredito e correção.
5. Cobertura de teste do código alterado.
6. Blast radius e superfícies não auditadas.
7. Gatilhos de subida e onde foram auditados em STANDARD.
8. Limitações e o que ficou fora.

## 4. Invariantes de segurança para revisar diff

Use como checklist mental, adaptando à stack:

| Área | Invariante |
|---|---|
| Auth | Toda rota/ação sensível verifica sessão no servidor; logout invalida; callback valida `state`/PKCE |
| Autorização | Todo acesso a recurso compara o principal com o dono/tenant; role não vem do cliente |
| Banco | Query parametrizada; RLS/policy cobre a operação; migration não abre grant |
| Entrada | Validação no servidor; tipo, limite, encoding e canonicalização |
| Saída | Escape por contexto; HTML cru só com sanitização; headers corretos |
| Segredo | Nenhum valor em bundle/log/erro/histórico; env não pública para segredo |
| Cripto | Algoritmo e modo corretos; nonce/IV único; comparação constante; chave gerenciada |
| Upload | Tipo/tamanho/conteúdo, nome seguro, storage isolado, download autorizado |
| Webhook | Assinatura, timestamp, replay, idempotência, segredo forte |
| Erro | Fail-closed; sem stack/detalhe interno para o cliente; log sem PII/segredo |
| Rate limit | Por principal/IP/recurso, com custo e burst; não só no cliente |
| Deploy | Header/CDN/flag coerentes com o código; segredo no provedor certo |

## 5. Análise de variantes — cinco passos

Depois de um `confirmed`, a pergunta não é "acabou?", é **"onde mais?"**.

### Passo 1 — Entender a causa raiz

Não descreva o que a função faz; descreva **por que está errada**. Ex.: "a query filtra por `id`, mas não por `tenantId`" — não "falta WHERE".

Enumere direções de variante:

- outros identificadores (slug, uuid, id composto);
- outras manifestações do mesmo erro (update, delete, download, export);
- outros tipos/edge cases (null, array, objeto, string vazia, Unicode);
- outros wrappers (Server Action, Route Handler, RPC, job, webhook);
- outras camadas (cliente, API, banco, storage).

### Passo 2 — Criar o match exato

Escreva uma regra/padrão que casa **só** a instância conhecida e confirme que ela dispara. Se não disparar, você entendeu errado o bug; toda generalização seguinte estará calibrada no alvo errado.

### Passo 3 — Generalizar um elemento por vez

Mude **um** elemento (nome da função, forma do argumento, tipo do sink) e rode. Leia **todos** os matches. Pare quando mais da metade for ruído. Nunca generalize dois elementos no mesmo passo: você não saberá qual gerou o ruído.

### Passo 4 — Triar candidatos

Para cada match:

- é o mesmo root cause?
- o caminho é alcançável?
- há validação/proteção que o original não tinha?
- o impacto é o mesmo?
- é código de produção?

Classifique: `variante confirmada`, `variante provável (needs_validation)`, `falso positivo`, `fora de escopo`.

### Passo 5 — Reportar e prevenir

- Liste variantes confirmadas com severidade individual.
- Liste padrões que falharam (para não repetir).
- Proponha regra de CI (Semgrep/CodeQL) que impede a reintrodução, com teste de fixture.
- Registre a cobertura: onde procurou, onde não procurou, por quê.

**O que faz a caça falhar:** escopo estreito (só o módulo do bug), padrão específico demais, uma classe só, testar só happy path, generalizar rápido demais.

## 6. Exemplo de regra de variante (Semgrep)

```yaml
rules:
  - id: blindagem-idor-por-id-sem-tenant
    languages: [typescript, javascript]
    severity: ERROR
    message: Query por id sem filtro de tenant/sessão — possível IDOR
    metadata:
      category: security
      confidence: MEDIUM
      cwe: ["CWE-639"]
    patterns:
      - pattern-either:
          - pattern: prisma.$M.findUnique({ where: { id: $ID } })
          - pattern: prisma.$M.findFirst({ where: { id: $ID } })
      - pattern-not: prisma.$M.findUnique({ where: { id: $ID, tenantId: $T } })
      - pattern-not: prisma.$M.findFirst({ where: { id: $ID, tenantId: $T } })
```

Isso é um começo, não um achado: o `tenantId` pode vir por extensão, policy ou wrapper. A regra serve para **encontrar candidatos**; a Ref. 44 decide.

## 7. Integração com a blindagem

| Momento | Uso |
|---|---|
| Perfil DIFF | Obrigatório: fases 0–6 sobre o perímetro + gatilhos |
| Após `confirmed` | Variantes: passos 1–5 no repo inteiro |
| Após correção (Fase 5/6) | Revisão do diff de correção + variantes do mesmo root cause |
| Antes de release | Revisão diferencial do lote de mudanças desde a última auditoria |
| Regressão | Comparar comportamento base × patch (Ref. 50) |

## 8. Checklist da gate 45

- [ ] Base/head e perímetro declarados
- [ ] Arquivos alterados classificados por risco (não por tamanho)
- [ ] Hunks HIGH analisados com contexto, não isolados
- [ ] Controles removidos/movidos identificados e justificados
- [ ] Cobertura de teste do código alterado verificada
- [ ] Blast radius calculado (callers, rotas, schema, env, jobs)
- [ ] Bug corrigido anteriormente verificado (regressão/reintrodução)
- [ ] Análise adversarial feita nos HIGH (Ref. 44)
- [ ] Variantes caçadas após cada `confirmed`
- [ ] Relatório DIFF com a frase obrigatória e superfícies não auditadas
- [ ] Limitações e cobertura declaradas

## 9. Limites

- Revisão diferencial não é auditoria completa; ela vê a mudança e o que ela toca, não o resto do projeto.
- `git blame` e histórico podem estar incompletos (squash, force-push, repo importado).
- Blast radius por grep subestima chamadas dinâmicas, reflection, DI, strings montadas e código gerado.
- Variante encontrada por regra ainda precisa de validação individual; match não é bug.
- Cobertura de teste mede o que o teste executa, não a qualidade da assertiva (Ref. 50).
