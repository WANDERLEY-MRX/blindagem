# Referência 41 — Backend serverless + Postgres/Neon (Vercel Functions e equivalentes)

Aplicar quando o projeto tem funções serverless (Vercel Functions, pasta `api/`, Edge Functions próprias) acessando Postgres direto — Neon ou outro provedor — com sessão, login ou estado de segurança próprios. Os casos citados vêm de uma aplicação real anonimizada com Vercel Functions + Neon. Complementa as Refs. 02 (§2/§3/§5), 16 (§11, a ponte) e 17 (o equivalente Supabase). Sem Supabase não significa sem fronteira: aqui a fronteira é **função + banco**, e ela se audita endpoint a endpoint.

Fontes dos casos: auditoria real anonimizada de 2026-12-05. Procedimentos gerais seguem a documentação oficial do provedor (Neon: conexão e TLS; Vercel: headers de requisição e ambiente serverless) — conferir a edição vigente a cada auditoria, como manda o SKILL.md.

## 1. Inventário primeiro
- Funções: cada arquivo/rota em `api/`, método, se exige sessão, o que lê/escreve no banco.
- Banco: provedor, banco/branch, como a função conecta (driver, pooler × conexão direta), quais env vars existem (**só nomes**).
- Sessão própria: como emite, onde guarda, TTL, como revoga.
- Estado de segurança: onde moram contador de tentativas, bloqueio, revogação e purga — memória da função ou banco (essa resposta decide o §3).

## 2. Conexão com o banco: TLS e connection string
- **TLS com verificação de certificado é obrigatório:** `ssl: { rejectUnauthorized: true }` ou equivalente do driver. `rejectUnauthorized: false` desliga a prova de que o servidor é o banco de verdade e expõe a conexão a interceptação — `confirmed` quando está no código de produção (caso Diário, VULN-2: `api/_lib/db.ts` com `rejectUnauthorized: false`; correção provada em produção depois, com a API respondendo normalmente com a verificação ligada, porque o Neon emite cadeia pública válida).
- Não aceitar "o provedor exige desligar" sem prova: provedor com cadeia pública válida (Neon) funciona com verificação ligada; se algum provedor exigir exceção, ela é `needs_validation` com o fato exato e a compensação registrada — nunca default silencioso.
- **Connection string é segredo completo** (usuário, senha e host do banco): vive só em env var server-side do ambiente certo; nunca em código, log, relatório, chat ou frontend; vazou (commit, chat, print) = **rotação imediata** no console do provedor — tirar do lugar não invalida a string já exposta (caso Diário: a senha do Neon colada em chat foi redefinida no console no mesmo dia; a connection string antiga morreu).
- Queries sempre parametrizadas (na auditoria do Diário, 100% parametrizadas foi ponto forte confirmado) — concatenação de input em SQL é injeção, sem exceção por "uso interno".
- Privilégio da conexão: a role usada pela função é a mínima do app; role dona do banco em função pública amplia qualquer falha para o banco inteiro — registrar qual role é e, sem acesso ao painel, `needs_validation` com o passo manual.

## 3. Identidade do cliente atrás da borda e anti força-bruta
Função serverless atrás de Vercel/CDN nunca vê o IP real direto: ela vê headers. Tratar cada header pela sua garantia:
- **Header que o cliente controla** (ex.: `x-forwarded-for` bruto vindo da requisição): qualquer valor é forjável. Usar esse valor como chave de contador, log de auditoria ou regra de acesso = controle derrotável por construção (caso Diário, VULN-1: contador chaveado pelo `x-forwarded-for` bruto — rodar o prefixo do header zerava o contador a cada tentativa).
- **Header que a plataforma garante** (o header de IP que a própria borda da Vercel define/sobrescreve na requisição à função, conforme a documentação vigente da plataforma): é a fonte aceitável para chavear contador — registrar no relatório **qual** header foi usado e por que ele é garantido pela borda, não pelo cliente.
- **Contador anti força-bruta correto tem duas chaves:** por IP de borda (limita um atacante) **e** global (limita ataque distribuído que roda IPs). Registrar o risco conhecido da chave global: ela pode ser abusada para travar o login do dono por minutos — é o limite documentado do desenho (caso Diário, Lote A), não um defeito escondido; janela curta e desbloqueio por tempo mitigam, não eliminam.
- Espera crescente/bloqueio temporário só valem se o contador for **persistente e compartilhado** (§4). Contador em memória, mesmo com a chave certa, não limita nada entre instâncias.
- Senha/frase de acesso continua sendo metade do controle: contador perfeito contra senha curta de palavras comuns só retarda o inevitável — os dois lados entram no mesmo card quando os dois falham (caso Diário, VULN-1: contador derrotável + senha curta = HIGH).

## 4. Estado de segurança: persistente × em memória
Instância serverless é efêmera, paralela e reciclável sem aviso. Regra única: **nenhum estado de segurança mora só em memória da função.**

| Estado | Em memória (errado) | Persistente (certo) |
|---|---|---|
| Contador de tentativas/bloqueio | Zera a cada instância nova e não é visto pelas outras (Diário, VULN-1) | Tabela no banco, chave por IP de borda + global, com expiração |
| Sessão válida | Função "lembra" quem logou — some no recycle e diverge entre instâncias | Registro no banco (só o HMAC/hash do token, §6), conferido a cada request |
| Revogação (logout/travar) | Marca local que outra instância ignora | Apaga/invalida o registro no banco; toda função passa a negar |
| Purga de expirados | Não acontece; tabela cresce para sempre (Diário, VULN-9) | Limpeza ao emitir/verificar sessão ou rotina equivalente registrada |

- Teste que prova o desenho: autenticar, revogar, e chamar endpoint de dados por **outra** requisição — tem que negar. Revogação que depende da mesma instância não é revogação.
- Revogar exige provar posse do segredo da sessão, não só conhecer um identificador público/previsível (caso Diário, VULN-9: revogação só pelo `id` da sessão; correção = conferir o HMAC antes de apagar).

## 5. Escrita e leitura seguras (endpoint a endpoint)
- **Atualização parcial faz merge, nunca substituição cega:** PUT/PATCH que grava o payload recebido por cima do registro apaga todo campo que o cliente não mandou — inclusive campo que o servidor mesmo redigiu na leitura (caso Diário, VULN-3: a listagem redigia o corpo da carta selada; o formulário editava o item redigido; o PUT substituía o payload inteiro e **apagava o corpo da carta** — perda de dados causada pela proteção). Correção: no servidor, mesclar o registro atual quando o campo vier ausente/redigido, ou criar leitura-para-edição atrás da sessão.
- **Redação é por campo e completa:** quem redige item selado/protegido na listagem redige **todos** os campos sensíveis — texto, foto, anexo, metadado (caso Diário, VULN-4: o `sealGuard` escondia o corpo e esquecia a foto). Listar o que a redação cobre, campo a campo, no relatório.
- **Validação por endpoint, no servidor:** tipo, tamanho, formato e campos permitidos (whitelist) conferidos na função; validação só no cliente não existe para a API. Falha de validação responde **400**, não 500 (caso Diário, VULN-5: validação incompleta + handlers sem tratamento de erro gerando 500).
- **Wrapper de erro sem vazamento:** toda função responde erro genérico ao cliente e **nunca** devolve stack, mensagem de exceção do driver ou detalhe de SQL; o detalhe vai para o log do servidor (§7), sem segredo nem dado pessoal desnecessário.
- **Upload/arquivo valida conteúdo, não declaração:** tipo conferido por magic bytes no servidor, com teto de tamanho — `Content-Type` e extensão são declaração do cliente (caso Diário, VULN-5, parte de upload de foto).
- **Listagem tem teto e paginação:** endpoint que devolve "tudo" cresce sem limite com o uso e vira DoS do próprio dono em aparelho fraco (caso Diário, VULN-11: entries/items sem `LIMIT`; correção = teto + paginação por data/id). Registrar o teto de cada listagem; sem teto = achado ou nota, conforme o volume possível.
- Concorrência: escrita simultânea no mesmo registro usa a garantia do banco (upsert atômico, `ON CONFLICT`, transação) — ler-modificar-gravar sem garantia é race registrado (no Diário, o upsert atômico foi ponto forte confirmado onde se aplicava).

## 6. Segredo e token de sessão
- Token de sessão aleatório, com TTL declarado (caso Diário: token `id.segredo`, TTL 12h — desenho aprovado na auditoria).
- **O banco guarda só o HMAC/hash do token, nunca o token:** vazamento de leitura do banco não entrega sessão válida. Conferir no código o que é gravado na tabela de sessões — token em claro no banco é achado.
- **Segredo de sessão ausente = fail-closed:** sem a env var do segredo, a função responde erro de configuração (503) e **não** emite nem aceita sessão com fallback vazio ou derivado de outro segredo (caso Diário, VULN-10: `SESSION_SECRET || ACCESS_PASSWORD_HASH || ''` — fallback silencioso é fail-open de configuração; em produção o segredo estava presente, então foi fragilidade registrada, não exposição).
- Troca de senha/frase de acesso invalida as sessões existentes ou o relatório registra por que não.
- Cookie, quando usado: `HttpOnly`, `Secure`, `SameSite` coerente; token em header Bearer dispensa CSRF clássico, mas exige o token fora de URL/log (registrar onde o cliente guarda: Ref. 16 §8).

## 7. Logs, limites de plano e o que não se prova pelo código
- **Log mínimo de segurança existe:** login ok/falha, bloqueio por tentativas, 401 em endpoint de dados, 500 de handler — sem senha, token ou conteúdo do usuário (caso Diário, VULN-8: nenhum log; a força bruta do VULN-1 não deixaria rastro). Sem log, detecção é impossível — registrar como achado de observabilidade, não como detalhe.
- **Limites de plano são fato de painel, não de código:** PITR/backup, retenção de logs, snapshots, limites de conexão/banda do plano (ex.: Neon Free) não se provam pelo repo. Cada um vira `needs_validation` com o passo manual exato (onde clicar, o que fotografar/registrar) — nunca presumir que o plano pago protege, nem que o gratuito não tem nada (caso Diário, Lote C: Neon Free conferido no painel — PITR de 6h, sem snapshots).
- Headers e comportamento de produção se provam na resposta real (Ref. 16 §9), não na intenção do `vercel.json`.

## 8. Matriz de testes (obrigatória antes de `confirmed`/`rejected` em auth/sessão)
Executar em ambiente autorizado do dono (nunca contra produção de terceiro), com fixtures fictícias, e registrar o resultado real — teste não executado é declarado, nunca simulado:

| Teste | Esperado |
|---|---|
| Endpoint de dados **sem sessão** | 401 (provado ao vivo no Diário: os endpoints responderam 401 sem sessão) |
| Endpoint de dados com **token falso/alterado** | 401 |
| Endpoint de dados com sessão válida do dono | permite só o escopo do dono |
| Revogar/travar e repetir a chamada com o mesmo token | 401 (revogação vale entre instâncias, §4) |
| N tentativas de login erradas pelo mesmo IP de borda | bloqueio/espera crescente dispara e **persiste** em requisição nova |
| Tentativas com header de IP forjado rodando valores | contador **não** zera (a chave não é o header forjável, §3) |
| Listagem de item selado/protegido | corpo, foto e anexos redigidos — nenhum campo sensível presente (§5) |
| Editar item selado e reler pelo caminho completo | corpo e foto **preservados** (merge, §5) |
| Payload inválido (tipo/campo/tamanho) em cada endpoint | 400, sem stack na resposta |
| Listagem sem filtro | respeita o teto e pagina (§5) |
| Remover o segredo de sessão no ambiente de teste | funções de sessão respondem 503 (fail-closed, §6) |
| Conferir a tabela de sessões | só HMAC/hash do token, nenhum token em claro (§6) |

## 9. Checklist rápido serverless + Postgres/Neon
- [ ] Inventário de funções × banco × sessão × estado de segurança (§1)
- [ ] TLS com `rejectUnauthorized: true` ou equivalente; connection string só em env server-side, rotação se já vazou (§2)
- [ ] Queries parametrizadas; role da conexão registrada (§2)
- [ ] Chave do anti força-bruta = header garantido pela borda, nunca header forjável; contador por IP + global, com o risco do global registrado (§3)
- [ ] Nenhum estado de segurança só em memória: tentativas, sessão, revogação e purga persistentes (§4)
- [ ] PUT/PATCH com merge; redação completa campo a campo; validação por endpoint com 400; erro sem stack; upload por magic bytes; listagem com teto/paginação (§5)
- [ ] Banco guarda só HMAC do token; sem segredo de sessão = 503 fail-closed (§6)
- [ ] Log mínimo de segurança sem segredo/dado pessoal (§7)
- [ ] Limites de plano como `needs_validation` com passo manual (§7)
- [ ] Matriz do §8 executada ou declarada como não executada, item a item
