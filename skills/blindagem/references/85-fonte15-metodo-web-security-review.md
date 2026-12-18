# Ref. 85 — Fonte 15: método Web Security Review item a item (síntese própria)

> Cada item abaixo é uma checagem aplicável na auditoria, reescrita em português a partir da página pública da skill `security-review` (Luiz Siqueira, MIT) e do `checklist.md` que a acompanha. Gate: seção 16, linhas F15-01 a F15-18. Nada aqui executa sozinho; scanner só quando já existir e estiver autorizado.

## A. Procedimento (página da skill)

### F15-01 — Premissa, modos e ordem
- [ ] Tratar todo código gerado por IA como não confiável até validação, testes e revisão — inclusive o código que o agente escreveu nesta sessão.
- [ ] Declarar o modo: **auditoria** (repositório inteiro), **revisão de PR** (só o diff contra a base) ou **correção** (achados já aprovados, um por vez). Na Blindagem, isso mapeia para STANDARD/DEEP, DIFF e modo correção autorizado.
- [ ] Seguir a ordem **detectar → escanear → revisar → classificar → reportar → corrigir**. Nunca corrigir antes de reportar: a pessoa decide o que entra.

### F15-02 — Detectar stack e sinais de LLM
- [ ] Inventariar manifestos e arquivos de ambiente (`composer.json`, `package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Dockerfile`, `.env`, `.env.example`) antes de caçar.
- [ ] Classificar: PHP (Laravel se o framework estiver nas dependências), Node/JS/TS (Express, Next, Nest, Fastify), Python (Django, FastAPI, Flask).
- [ ] Procurar sinais de IA/LLM nas dependências (SDKs de provedores de modelo, LangChain/LlamaIndex, bancos vetoriais). Havendo sinal, a checagem de LLM/RAG/agentes (F15-14) é obrigatória, não opcional.
- [ ] Verificar quais scanners já estão instalados; usar os que existirem e **não instalar nada sem perguntar**.

### F15-03 — Escanear com o ecossistema
- [ ] Dependências (SCA) pela ferramenta da stack: auditoria do npm/pnpm/yarn, do Composer ou do pip, guardando a saída para o relatório.
- [ ] Secrets: gitleaks quando existir; sem ele, busca básica por padrões de chave/token/senha nos arquivos de código e configuração, fora de pastas de dependência/build.
- [ ] Estático: semgrep com regras OWASP e da linguagem; bandit no Python; trivy em imagem quando houver.
- [ ] Histórico: procurar secret já commitado (busca no log completo) e conferir se `.env` está ignorado **e** nunca foi commitado.
- [ ] Registrar no relatório o que rodou e o que não estava disponível — ferramenta ausente é limite declarado, não silêncio.

### F15-04 — Injection (SQL, comando, template)
Grep é triagem: abrir cada match e confirmar entrada controlada pelo usuário e ausência de validação/escape antes de reportar.
- [ ] SQL montado por interpolação/concatenação/format em Node, Laravel (`DB::raw`, `whereRaw`, `selectRaw`, `DB::statement` com variável) e Python (f-string, `%`, `.format`) → seguro é placeholder/binding ou query builder com parâmetros.
- [ ] Comando de sistema com shell e entrada externa (`exec`, `spawn` com shell, `shell_exec`, `system`, `passthru`, `subprocess` com `shell=True`) → seguro é lista de argumentos sem shell e allowlist do comando.
- [ ] Avaliação dinâmica de dado externo (`eval`, `new Function`, `unserialize`, `pickle.loads`) → não usar; dado estruturado com schema.

### F15-05 — XSS e saída para o navegador
- [ ] HTML montado com dado externo (`innerHTML`, `outerHTML`, `document.write`, `insertAdjacentHTML`, `dangerouslySetInnerHTML`) → `textContent`; HTML inevitável só sanitizado (ex.: DOMPurify).
- [ ] Escape desligado em template: Blade sem escape, Django/Jinja com `|safe`/`mark_safe`/autoescape desligado → escape padrão do framework.
- [ ] Resposta que ecoa entrada sem escape em HTML → template com escape e `Content-Type` correto.

### F15-06 — Autorização, IDOR e acesso
- [ ] Rota que recebe `id` e busca direto sem checar o dono (policy, guard, filtro pelo usuário autenticado) → IDOR/BOLA.
- [ ] Mass assignment: entrada inteira da requisição gravada sem lista de campos permitidos (Laravel sem `$fillable`/`$guarded` é o caso clássico).
- [ ] Rota que muda estado sem middleware de autenticação, ou checagem só no front-end.
- [ ] Multi-tenant: consulta sem filtro de tenant.

### F15-07 — Upload, arquivos e rede
- [ ] Path traversal: caminho montado com entrada do usuário sem normalizar e conferir que o resultado ficou dentro da pasta base.
- [ ] Upload sem validar extensão/MIME, servido do mesmo domínio, com nome original mantido.
- [ ] SSRF: requisição para URL vinda do usuário sem allowlist de domínio e bloqueio de IP privado (vale para `fetch`/axios, cliente HTTP do Laravel, `file_get_contents` e `requests`).
- [ ] CORS permissivo (`*`) com credenciais; cookie sem `HttpOnly`/`Secure`/`SameSite`.
- [ ] Redirect com destino vindo da query sem allowlist (open redirect).

### F15-08 — Inclusão de arquivos (LFI/RFI)
- [ ] `include`/`require` com caminho vindo de entrada → LFI; com inclusão por URL habilitada no PHP, vira RFI (código remoto).
- [ ] Equivalente em Node (`require`/`import` dinâmico, render de view vinda da query) e Python (`__import__`, `importlib`, `open` com caminho externo).
- [ ] Seguro: allowlist de nomes válidos, nunca o caminho; inclusão por URL desligada.

### F15-09 — CSRF, clickjacking e headers
- [ ] Laravel: rota de estado fora do middleware web ou exceção de CSRF ampla demais → manter token nos forms e middleware ativo; exceção só para webhook com assinatura própria.
- [ ] Node: mutação com sessão por cookie e sem token CSRF → token por sessão ou `SameSite` forte **e** checagem de `Origin`.
- [ ] Django: view de estado isenta de CSRF ou middleware removido → manter; isenção só com justificativa.
- [ ] Estado mudado via GET → mutação só em método de escrita.
- [ ] Sem proteção de frame (`X-Frame-Options` ou CSP `frame-ancestors`) → clickjacking; sem HSTS, `nosniff` e `Referrer-Policy` → headers no servidor ou middleware (na Blindagem, a Ref. 11 manda na cautela: ausência em config de framework é no máximo INFO sem prova do header final).

### F15-10 — Autenticação, sessão e bypass
- [ ] Bypass: rota de estado sem auth; auth só no front; identidade vinda do cliente (header/cookie forjável); endpoint de debug/admin esquecido; ordem de middleware errada (handler antes do auth).
- [ ] JWT: sem expiração; assinatura não verificada (`alg: none`, decode em vez de verify); segredo fraco ou hardcoded; emissor/audience não conferidos; sem revogação.
- [ ] Brute force: sem rate limit em login/reset/OTP/2FA; sem bloqueio ou atraso progressivo; enumeração de usuário por mensagem diferente.
- [ ] Session fixation: id de sessão não regenerado no login; id aceito por URL ou cookie pré-existente.
- [ ] Session hijacking: cookie sem flags; sessão sem expiração ou sem invalidação no logout e na troca de senha; token em URL, log ou armazenamento exposto a XSS.
- [ ] Comparação de token/hash sem tempo constante; senha com hash fraco (MD5/SHA1) ou sem salt — esperado é bcrypt/argon2.

### F15-11 — Condições de corrida (race condition)
- [ ] Padrão ler → decidir → gravar sem lock nem transação em recurso disputado (saldo, estoque, cupom de uso único, voto, limite de uso) permite usar duas vezes com requisições simultâneas.
- [ ] Seguro: lock de linha dentro de transação, atualização atômica com condição, constraint única para "uma vez só", chave de idempotência em pagamento.
- [ ] Teste negativo: disparar requisições em paralelo e conferir que só uma passa (execução só nas condições da Ref. 69).

### F15-12 — Exposição de dados, erros e logs
- [ ] Stack trace, query ou payload devolvidos ao cliente (debug ligado em produção, handler que vaza o erro).
- [ ] Dado pessoal, token ou senha em log, em URL ou em resposta além do necessário (serializar o model inteiro, incluindo hash/documento).
- [ ] Sem TLS; `.git/`, `.env`, backup ou página de diagnóstico servidos publicamente; listagem de diretório aberta.
- [ ] Dado sensível em claro quando deveria ser hash ou cifrado; sem mascaramento em tela e log.

### F15-13 — Dependências e supply chain
- [ ] Além da auditoria: versões fixadas e lockfile versionado; nome parecido com o de lib conhecida (typosquatting); dependência para uma função trivial; cripto/auth caseiros onde existe solução consolidada; imagem Docker com tag flutuante ou sem scan.

### F15-14 — LLM, RAG e agentes
Modelo não é camada de segurança; é fronteira de confiança nova.
- [ ] **Saída do modelo** indo para query, comando, eval, HTML ou requisição sem validação → schema estruturado, validação, autorização no código e execução controlada.
- [ ] **Prompt injection:** entrada do usuário ou documento recuperado concatenado à instrução do sistema; ação disparada só pelo conteúdo recuperado → separar instrução de dado, tratar RAG como não confiável, decisão de ação fora do LLM.
- [ ] **Agência excessiva:** ferramenta de SQL livre, credencial admin, deleção sem confirmação, sem limite de chamadas → menor privilégio por ferramenta, autorização própria em cada uma, humano no circuito em ação destrutiva, limite de iterações.
- [ ] **Vazamento via RAG:** banco vetorial compartilhado sem filtro de tenant/usuário **na recuperação** → filtrar antes de recuperar, metadados de acesso por documento, remover embedding de documento excluído.
- [ ] **Logs:** prompt/resposta com dado pessoal, token ou documento privado gravados → logar id da requisição, usuário, ferramenta, decisão de autorização e resultado, não o conteúdo.
- [ ] **Secret no prompt** (inclusive no system prompt) → secret manager/variável de ambiente.
- [ ] **SSRF via ferramenta:** URL controlada pelo modelo/usuário → allowlist, bloqueio de IP privado, timeout e limite de resposta.
- [ ] **Arquitetura cobrada:** entrada → validar → autenticar → autorizar → LLM → validar saída → regras de negócio → executar → auditar. Nunca entrada → LLM → executar.

### F15-15 — Classificar
- [ ] Crítica: explorável remotamente sem autenticação, ou vaza/destrói dado de terceiros. Alta: explorável por usuário autenticado ou com pré-condição plausível. Média: reduz defesa ou exige cadeia de falhas. Baixa: higiene e boas práticas.
- [ ] Falso positivo confirmado não entra no relatório; achado não confirmado entra separado como "a verificar" (na Blindagem: `rejected` com motivo e `needs_validation` sem severidade).
- [ ] A escala acima é triagem; o veredito usa a taxonomia-mestra e só `confirmed` recebe severidade.

### F15-16 — Reportar
- [ ] Relatório sempre antes de corrigir, com stack detectada, ferramentas que rodaram (e as ausentes) e resumo por nível.
- [ ] Cada achado com **arquivo:linha, o que é, por que é explorável e a correção proposta** — sem os quatro, é palpite.
- [ ] Dependências em seção própria; recomendação de merge explícita (o que bloqueia, o que pode ir em card próprio, à escolha do time).

### F15-17 — Corrigir (só depois do OK)
- [ ] Um achado por vez, começando pelos críticos; confirmação extra antes de mexer em autenticação, autorização ou cripto.
- [ ] Corrigir a causa, não o sintoma (placeholder em vez de escapar string; policy em vez de condição solta; schema de saída em vez de regex na resposta do modelo).
- [ ] Teste negativo junto com a correção: a entrada maliciosa tem que falhar, para a falha não voltar.
- [ ] Secret no repositório: rotacionar primeiro, depois remover do código e do histórico. Remover sem rotacionar não resolve.
- [ ] Nunca "arrumar" desabilitando a proteção (CSRF desligado, verificação de certificado desligada, regra de segurança silenciada no linter): isso é achado novo, não correção.
- [ ] Correção segue o fluxo do time (branch, commit, PR); secret exposto e crítico explorável em produção são hotfix.

### F15-18 — Mapa de cobertura, checklist rápido e adaptação
- [ ] Conferir o mapa de cobertura de pentest web: injection, XSS, CSRF, acesso quebrado/IDOR, bypass/brute force/JWT, fixation/hijacking, CORS/open redirect, exposição, SSRF/path traversal, LFI/RFI, upload, clickjacking, race condition e os riscos de LLM — cada classe com a seção que a tratou, nenhuma sem destino.
- [ ] Checklist rápido de fechamento: stack detectada e sinais de LLM verificados; auditoria de dependências e busca de secrets (código e histórico) feitas; mapa inteiro revisado com matches confirmados; LLM checado quando houver; achados completos e classificados; relatório entregue antes de alterar; correções aprovadas uma a uma com teste negativo e secrets rotacionados.
- [ ] Adaptar ao time sem afrouxar o método: ferramentas que o CI já roda, esquema de severidade do programa, política de merge acordada, regras extras de domínio (idempotência em cobrança, mascaramento, LGPD) e onde registrar (PR/card ou ferramenta do time).

## B. Checklist de código seguro com IA (arquivo de referência da fonte)

As 17 seções do `checklist.md` viram checagens assim (síntese; o que já está no §A não se repete):

1. **Vulnerabilidades tradicionais em código de IA** — a IA entrega código que funciona, não código seguro: passar a lista clássica (injection, XSS, acesso quebrado, IDOR, secret hardcoded, validação fraca, traversal, SSRF, dependência vulnerável, erro mal tratado, auth) com teste de entrada maliciosa.
2. **Prompt injection** — entrada e documento recuperado são dados, não instrução; separação instrução × dado; nenhuma ação só pelo conteúdo recuperado; validação fora do modelo.
3. **Agência excessiva** — menor privilégio, autorização por ferramenta, nada administrativo, humano em ação crítica, limite de chamadas, credencial mínima; preferir API específica com autorização e regra de negócio a acesso direto ao banco.
4. **Saída do modelo** — tratar como entrada não confiável: validar, sanitizar, autorizar e só então executar de forma controlada.
5. **Vazamento** — minimizar dado sensível, filtrar privado, mascarar, controlar acesso a log e decidir o que de prompt/resposta pode ser guardado.
6. **RAG e acesso** — isolamento por tenant com filtro antes da recuperação, metadados de acesso, exclusão que realmente remove o documento do alcance.
7. **Supply chain** — versões suportadas, SCA, atualização automatizada, lockfile versionado, imagem verificada, origem confiável, dependência desnecessária fora.
8. **Dependência excessiva da IA** — compilar e passar em teste não prova segurança: quem revisa precisa entender o código, com revisão de código, revisão de segurança em função crítica, teste negativo e cenário de ataque considerado.
9. **Secrets** — fora de código, prompt e log; rotação; identidade gerenciada da nuvem quando houver.
10. **SSRF** — validar URL, bloquear IP privado, controlar redirect, allowlist, timeout e limite de resposta.
11. **Resposta estruturada** — preferir JSON com schema a texto livre; JSON válido não significa ação autorizada: validação e autorização são duas coisas, e as duas são necessárias.
12. **Log e observabilidade** — registrar usuário/tenant, ferramenta, decisão de autorização, id da requisição, erro, latência e ação crítica; não registrar conteúdo sensível.
13. **Arquitetura de agente** — o modelo orquestra; autenticação, autorização, filtro de acesso do RAG, validação de ferramenta e regra de negócio ficam no código e na infraestrutura.
14. **Checklist de PR** — entrada validada e upload conferido; autenticação com expiração, brute force e invalidação de sessão; autorização no backend com IDOR e tenant; IA com injection, saída validada e menor acesso; agentes com autorização, confirmação e auditoria; dados com RAG controlado e dado pessoal tratado; infraestrutura com secret fora do código, menor privilégio, dependência e container verificados e log limpo.
15. **Regra de ouro** — a cadeia do F15-14, sem atalho.
16. **Princípios do time** — IA não é camada de segurança; entrada e saída não confiáveis; menor privilégio; humano no circuito em operação crítica; segurança desde o desenho, não no fim.
17. **Referências** — OWASP LLM/GenAI, OWASP Top 10, NIST AI RMF e SSDF como âncoras externas (na Blindagem, frescor pela Ref. 67).

## C. Cruzamento com as Fontes 1–14

**O que é novo ou fica mais forte com a Fonte 15:**
- **PHP/Laravel e Python/Django com padrões nomeados** (raw query, mass assignment sem `$fillable`, Blade sem escape, `|safe`, CSRF por framework, LFI/RFI com `allow_url_include`) — as fontes anteriores eram fortes em JS/TS/Next e genéricas no resto.
- **Race condition como classe própria** com padrão ler→decidir→gravar, remédios (lock, update atômico, constraint, idempotência) e teste negativo em paralelo.
- **Session fixation/hijacking nomeados** com a regeneração de id por framework, e brute force com enumeração de usuário.
- **Mapa de cobertura de pentest web** ligando classe → seção, útil como conferência de buraco no ledger da Fonte 1.
- **Ordem reportar-antes-de-corrigir e correção um-por-vez com teste negativo** ditos de forma operacional, reforçando o modo correção autorizado e a correção provada da Fonte 5 (Ref. 50).
- **Checklist de PR e princípios de time** em linguagem direta, bons para o perfil DIFF e para o relatório executivo.

**O que reforça o que já existia (sem duplicar regra):**
- Premissa "código de IA não confiável" = lente de vibe coding da Fonte 6 (Ref. 52) e anti-padrões do SKILL.md.
- Scanners do ecossistema = Ref. 19 (ferramentas) e gates de SAST/SCA da Fonte 5; segredo em histórico = Refs. 02 §1, 09 e 55.
- LLM/RAG/agentes = Ref. 40, Fonte 8 (Ref. 62) e Fonte 12; a cadeia de arquitetura entra como formulação canônica curta, sem derrubar as checagens mais profundas.
- Classificação em 4 níveis = entrada da taxonomia-mestra; falso positivo fora e "a verificar" separado = vereditos `rejected`/`needs_validation` da Fonte 1.
- Supply chain = Refs. 02 §9, 46 e 57 (reachability continua mandando no que é explorável de verdade).

**Limites:** sem cobertura profunda de mobile, binário, OT, cloud ou identidade corporativa; padrões são de triagem e exigem confirmação no código; severidade e política de merge da fonte não substituem a taxonomia-mestra nem o gate.
