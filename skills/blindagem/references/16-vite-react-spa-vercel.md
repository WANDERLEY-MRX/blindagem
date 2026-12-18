# Referência 16 — Vite / React SPA / site estático + Vercel e Lovable (stack real dos projetos deste usuário)

Aplicar quando o projeto **não** é Next.js: SPA Vite+React (ex.: os sites feitos via Lovable, commitados no GitHub `main`, preview no Lovable, produção na Vercel), TanStack/Vite, ou site estático puro. Junto da Ref. 04.

## 1. Inventário primeiro
- `package.json` + lockfile (`pnpm-lock.yaml` é comum nesses projetos; `npm install` pode falhar onde `pnpm` funciona — registrar o gerenciador real), `vite.config.*`, `vercel.json`, `index.html`, `src/main.*`, rotas, `public/`.
- Listar o que vai **pro bundle**: tudo em `src/` e `public/` é público por definição. Nada em SPA é secreto — a fronteira real é sempre um servidor/RLS/API com chave server-side.

## 2. Segredos e env no Vite
- Só `VITE_*` é embutido no cliente (`import.meta.env`). Auditar cada `VITE_*`: é chave **pública por design** (ex.: anon key do Supabase, publishable do Stripe/Mapbox)? Se for privada → CRITICAL, mover pra função serverless/Edge Function.
- Buscar segredo fora de env também: string literal em `src/`, `public/`, comentários, source map de produção (`build.sourcemap` ligado expõe o fonte — INFO/MEDIUM conforme conteúdo; nunca segredo, que já é CRITICAL pelo vazamento em si).
- `.env*` no `.gitignore` **e** fora do `git ls-files` (Ref. 09).

## 3. "Proteções" que não são fronteira (padrão destes projetos)
- **Trava de senha client-side** (gate por hash no bundle, ex.: PBKDF2 no código): é **vitrine**, não controle de acesso — qualquer pessoa com o bundle extrai o conteúdo protegido. Classificar como `needs_validation`/nota de risco aceito se o conteúdo é só preview comercial; **CRITICAL/HIGH se o conteúdo atrás da trava for dado sensível de verdade**. Nunca descrever a trava como "o site está protegido".
- Esconder rota/botão, checar papel no cliente, `localStorage` como sessão: A1 (Ref. 03). Sessão real = cookie httpOnly de um backend ou Supabase Auth com RLS (Ref. 17).
- Ofuscação/minificação do bundle não é segurança (Ref. 04 §9.6).

## 4. XSS e dados no SPA
- `dangerouslySetInnerHTML` com dado externo/CMS sem sanitização (DOMPurify) → vale Ref. 10. React escapa texto interpolado por padrão — não reportar `{valor}` como XSS.
- Conteúdo vindo de API/WhatsApp/planilha renderizado como HTML ou link: validar protocolo (`https:`/`mailto:`/`tel:`), bloquear `javascript:`/`data:`.
- Parâmetro de URL/query virando conteúdo, redirect ou `href` sem allowlist → open redirect/XSS (Ref. 04 §9.3).

## 5. Vercel (produção)
- Headers em `vercel.json` (`headers` por `source`): CSP compatível com as origens reais do projeto, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `frame-ancestors`/X-Frame-Options, `Permissions-Policy`. Sem snippet genérico: inventariar antes scripts/fontes/imagens/APIs (Google Fonts, Instagram, Maps, analytics) — CSP errada quebra o site em produção sem quebrar em dev.
- Variáveis de ambiente na Vercel separadas por ambiente (Production/Preview/Development); segredo **nunca** com prefixo `VITE_`; Preview não usa credencial de produção.
- Deploy Protection/preview com senha da Vercel ≠ proteção do site público; domínio customizado com HTTPS forçado; nada de `.env`, backup ou arquivo de config servido de `public/`.

## 6. Lovable / GitHub (cadeia de construção)
- O código que vale é o do repositório (`main`); Lovable é preview e sincroniza do GitHub — divergência preview×repo é problema de sincronização, não de código.
- Badge/telemetria injetados pela plataforma de preview não são achado do site em produção na Vercel; registrar como INFO de plataforma.
- Segredo já commitado alguma vez → rotação + histórico (Ref. 09), mesmo que o arquivo tenha sido apagado depois.
- GitHub: branch `main` protegida quando houver colaborador, Actions sem segredo literal (Ref. 19 + `templates/github-actions-security.yml`).

## 7. Matriz de classificação da trava client-side (v3.2)
Toda trava no cliente cai em **uma** linha desta matriz antes de receber veredito. A pergunta que decide não é "a trava é forte?", é "**o que está atrás dela?**":

| O que está atrás da trava | Natureza | Veredito típico | Severidade |
|---|---|---|---|
| Conteúdo comercial destinado a ser público (preview de cardápio, identidade, portfólio) | Vitrine | `confirmed` como risco aceito de preview, com a mitigação real nomeada | LOW (caso Louco, VULN-1) |
| Idem, mas com frase-senha curta e verificador público no bundle | Vitrine furável offline | `confirmed` — brute-force offline sem nenhum freio do servidor | LOW enquanto o conteúdo for só comercial; sobe com o conteúdo |
| Dado pessoal, documento, conteúdo privado de verdade | Fronteira falsa | `confirmed` — a trava **não é** controle de acesso; o conteúdo já viaja no bundle | HIGH/CRITICAL conforme o dado |
| Nada (trava sobre rota vazia/institucional pública) | Incoerência | `informational` — registrar a decisão: pública por decisão ou gate igual às outras rotas (caso Louco, VULN-5: /processo e /sobre sem a trava) | INFO |

Regras da matriz:
- O verificador e **todo** o conteúdo protegido viajam no bundle público (caso Louco, VULN-6): o gate controla o que o React monta, não o que o servidor entrega. Ler os chunks revela 100% do site com a trava intacta — esse é o fato arquitetural, não um segundo achado somável ao da frase fraca.
- Parâmetros fortes não salvam frase fraca: PBKDF2 com 600 mil iterações, sal de 16 bytes e comparação em tempo constante (padrão OWASP, presente na Louco) continuam derrotáveis offline contra frase curta, porque a curva de espera da página não existe fora dela.
- A mitigação real de vitrine é decisão do dono, registrada como tal: **frase-senha longa** (caso Louco, pendência desde 2026-12-03) ou tirar a trava e assumir o conteúdo como público. Nunca apresentar delay crescente no cliente como mitigação.
- Trava boa no cliente tem higiene própria, que se audita: hash/sal/algoritmo fora de literal óbvio não muda o veredito, mas senha em texto puro no código, oráculo de erro ("senha errada" × "usuário inexistente") ou falha que abre (fail-open) agravam o card.

## 8. Sessão e estado no cliente (v3.2)
SPA guarda estado em três lugares — auditar cada um pelo que ele pode conter:

| Lugar | Dura até | Quem lê | Pode conter | Nunca pode conter |
|---|---|---|---|---|
| Memória da aba / estado React | Fechar a aba ou F5 (conforme o desenho) | Só a própria página | Liberação de vitrine (caso Louco: F5 tranca de novo), rascunho de formulário | Token de sessão real reutilizável, segredo, dado de outro usuário |
| `sessionStorage` | Fechar a aba | Só a própria origem/aba | Token de sessão de curta duração quando o backend valida a cada chamada (caso Diário: token `id.segredo` validado no servidor a cada request) | Segredo de longa duração, credencial, chave privada |
| `localStorage` | Até apagar (sem expiração própria) | Qualquer script da origem, inclusive XSS futuro | Preferência, rascunho, endereço do próprio usuário **com TTL** (Ref. 18) | Sessão como única prova de auth, token sem expiração, dado sensível sem prazo |

- `localStorage` **não é sessão**: checar papel/flag ali e confiar é A1 (Ref. 03). Sessão real é validada no servidor a cada request (cookie httpOnly ou token conferido contra o backend/RLS).
- Contador, delay ou bloqueio guardado no cliente (memória, state, storage) **zera com F5** (caso Louco, VULN-7: curva de espera 1s→30s em `useRef`/`useState`) — é freio de UX, nunca citar como controle anti força-bruta. Controle de tentativa mora no servidor: Ref. 41.
- Dado que sai do `localStorage` é input não confiável: auditar a leitura com saneamento campo a campo e tetos de tamanho/quantidade (na Louco, a leitura saneada campo a campo foi ponto forte confirmado; a falta de tetos virou nota de correção no Lote A dela).
- XSS em SPA com token acessível a script = roubo de sessão: quanto mais sessão mora em storage legível por JS, maior o peso de qualquer sink de HTML (cruzar com §4).

## 9. CSP em site real com script inline (v3.2)
CSP genérica copiada da internet quebra site real ou não protege nada. O procedimento é:

1. **Inventário de origens antes da política:** listar, do código e do `index.html`, toda origem de script, estilo, fonte, imagem, mídia, frame e conexão (fontes externas, Maps/Places, Instagram, analytics, vídeos). Política escrita sem inventário é chute.
2. **Script inline legítimo** (ex.: script anti-flash de tema no `index.html`): autorizar por **hash** (`'sha256-…'`) calculado sobre o conteúdo exato, nunca por `'unsafe-inline'` em `script-src` para "resolver". Hash muda quando o script muda — registrar no relatório que a troca do script exige recalcular o hash.
3. **Anti-clickjacking sempre junto:** `frame-ancestors 'none'` na CSP **e** `X-Frame-Options: DENY` (cliente antigo), mais HSTS, `nosniff`, `Referrer-Policy` e `Permissions-Policy` mínima (caso Diário, VULN-6: produção sem CSP e sem anti-clickjacking, provado ao vivo por `curl -I`).
4. **Report-Only não é política aplicada:** CSP em modo só-relatório é etapa de implantação, registrada como `needs_validation`/hardening — não contar como controle existente (caso Louco: CSP bloqueante ficou para pós-publicação, Lote B).
5. **Teste em produção, não só no código:** conferir a resposta real do domínio (`curl -sI`) — header definido no repo pode não chegar (build, plataforma, rota fora do `vercel.json`) e header da plataforma pode existir sem estar no repo. CSP errada quebra em produção sem quebrar em dev: após publicar, testar o app inteiro (login, pedido, mapa, mídia), não só a home.
6. Ausência de CSP com inventário feito e nenhum sink explorável = no máximo o peso que a Ref. 11 manda (defesa em profundidade que falta), nunca inflar a CRITICAL.

## 10. PWA e service worker (v3.2)
- **Service worker nunca cacheia resposta de API autenticada nem conteúdo atrás de sessão** (caso Diário, ponto forte confirmado: o SW não cacheia `/api/`). Cache de resposta com dado pessoal = dado que sobrevive ao logout e à revogação — auditar a lista de rotas cacheadas uma a uma.
- Cache de shell/assets é público por definição: nada que só usuário autenticado deveria ver pode entrar no precache.
- **Atualização:** estratégia de versão do cache registrada (nome versionado, limpeza de cache antigo na ativação). SW velho servindo bundle velho — inclusive com correção de segurança já publicada — é achado de operação: o usuário "atualizou" e continua vulnerável.
- `manifest`/ícones não são superfície de segurança, mas origem e escopo do SW são: SW registrado por rota de terceiro ou com escopo maior que o app = fronteira cruzada, tratar como achado.
- Offline não muda veredito de trava: conteúdo de vitrine cacheado pelo SW continua público (§7).

## 11. Quando o SPA tem backend serverless (ponte para a Ref. 41)
SPA "sem backend" que ganha funções serverless (Vercel Functions, `/api/*`) muda de classe: a fronteira passa a ser a função + o banco, e vale a **Ref. 41** inteira. Sinais de que a ponte se aplica:
- Existe pasta `api/`, função serverless ou Edge Function chamada pelo SPA.
- Existe banco acessado direto pela função (Postgres/Neon ou outro), sessão própria ou contador de tentativas.
- **Rate limit, contador de login, bloqueio ou revogação guardados em memória da função não são controle:** instância serverless é efêmera e paralela — cada instância nasce com o contador zerado (caso Diário, VULN-1). Estado de segurança tem que ser persistente e compartilhado: Ref. 41 §3.

## 12. Inspeção do bundle e dos artefatos públicos (v3.2 — procedimento)
A afirmação "nada secreto no bundle" se prova, não se declara. Procedimento:
1. Inventariar `public/` arquivo a arquivo no commit auditado (caso Louco: o inventário de `public/` — favicon, fontes, mídia, robots — foi etapa nomeada da auditoria e fechou sem arquivo sensível). Arquivo esquecido em `public/` é servido sem nenhuma trava: `.env`, backup, export, dump e `.git` são os alvos da busca.
2. Com build disponível em ambiente autorizado: grep dirigido no `dist/` pelos padrões da Ref. 09 (chaves, tokens, connection strings, e-mails internos) + busca pelas strings que **não** deveriam ser públicas (texto atrás de trava, preço interno, endpoint de admin).
3. Source map de produção: ligado, ele entrega o fonte legível a qualquer visitante — registrar como INFO/MEDIUM conforme o conteúdo (e CRITICAL se houver segredo, pelo vazamento em si, §2). Desligado foi ponto forte confirmado na Louco.
4. Rotas do SPA × rotas servidas: listar o que o servidor entrega sem o app montar (arquivos estáticos, rotas SSR/pré-renderizadas) — a trava do React não cobre nada disso (§7).
5. Resultado da inspeção entra no relatório como evidência (comando, escopo, data), separado de "a ferramenta apontou" (Ref. 19).

## 13. Rotas fora do gate — decisão registrada (v3.2)
Quando parte do site monta a trava e parte não (caso Louco, VULN-5: /processo e /sobre abriam por URL direta enquanto a home se apresentava fechada), o achado não é "falta trava em tudo" — é **incoerência sem decisão**:
- Registrar rota a rota: monta o gate? deveria? O conteúdo dela é público por natureza?
- O veredito fecha de um de dois jeitos, e o relatório diz qual: **pública por decisão registrada do dono** (vira risco aceito, `informational` arquivado) ou **mesmo gate das demais rotas** (correção). O que não pode é o estado intermediário sem dono: ninguém decidiu, e a home promete um fechamento que as outras rotas desmentem.
- A mesma regra vale para rota nova criada depois da auditoria: ela nasce fora do gate por padrão de framework — a decisão sobre ela precisa ser explícita no commit/PR, e o perfil DIFF (SKILL.md) pergunta isso ao revisar a mudança.

## 14. Erro, espera e oráculo no cliente (v3.2)
- Mensagem de erro da trava é genérica ("acesso negado"), sem distinguir o que falhou — erro que confirma existência de conta, validade parcial da senha ou proximidade da frase é oráculo que encurta brute-force. Na Louco, erro genérico sem oráculo e falha fechando fechado foram pontos fortes confirmados.
- Espera/delay exibido ao usuário é comunicação, não controle (§8): a auditoria registra onde a espera vive (memória, state, servidor) e proíbe o relatório de somá-la como "proteção anti força-bruta" quando ela vive no cliente.
- Comparação de hash/segredo no cliente, quando existir, usa comparação em tempo constante — registrar a presença; a ausência é nota, porque o canal principal continua sendo o offline (§7), não timing remoto.

## 15. Conferência ao vivo do site publicado (v3.2 — procedimento)
Código aprovado não é site aprovado: a última passada é sobre o que está no ar, em domínio autorizado do dono:
1. **Headers reais** de cada tipo de rota (home, rota interna, asset): CSP, HSTS, `nosniff`, `Referrer-Policy`, `frame-ancestors`/X-Frame-Options — comparados com o inventário do §9 (caso Diário, VULN-6: foi o `curl -I` no domínio real que provou CSP e anti-clickjacking ausentes, com HSTS presente pela plataforma).
2. **Trava como o visitante a encontra:** a rota protegida pede a trava? As rotas do §13 se comportam como a decisão registrada? F5 tranca o que deveria trancar (§8)?
3. **Bundle servido × bundle do repo:** os chunks no ar correspondem ao commit auditado? Divergência é problema de publicação/sincronização (§6), registrada antes de qualquer veredito sobre "o site".
4. **Formulário/pedido de ponta a ponta com dado fictício:** o fluxo principal (ex.: montar pedido e sair para o WhatsApp) funciona com a CSP nova ligada — CSP que quebra o fluxo em produção é regressão, não vitória (§9, item 5).
5. Cada item acima entra no relatório como executado ou **não executado** — nunca como presumido a partir do código.

## 16. Evidência mínima que esta ref exige no relatório
- Inventário (§1) + inventário de `public/` e do bundle (§12), com comandos e escopo.
- Classificação de cada trava pela matriz (§7) e de cada lugar de estado (§8).
- Inventário de origens da CSP e o resultado da conferência ao vivo (§§9, 15).
- Lista de rotas cacheadas pelo service worker, quando houver (§10).
- Quando houver backend serverless: a declaração de que a Ref. 41 foi aplicada, com o relatório dela (§11).

## 17. Checklist rápido SPA
- [ ] Nenhum segredo no bundle (grep no build/`dist` quando disponível)
- [ ] Toda `VITE_*` é pública por design, listada uma a uma
- [ ] Trava/gate client-side classificada **pela matriz do §7**, com o risco escrito
- [ ] Curva de espera/contador no cliente registrado como UX, nunca como controle (§8)
- [ ] Estado no cliente auditado por lugar: memória × `sessionStorage` × `localStorage`, com TTL onde há dado pessoal (§8, Ref. 18)
- [ ] Leitura de storage com saneamento campo a campo e tetos (§8)
- [ ] HTML externo sanitizado; URL dinâmica com allowlist de protocolo
- [ ] CSP construída do inventário de origens, script inline por hash, `frame-ancestors` + X-Frame-Options, conferida **na resposta real** do domínio (§9)
- [ ] Service worker: rotas cacheadas listadas, `/api`/conteúdo autenticado fora do cache, versão/limpeza de cache antigo (§10)
- [ ] Havendo função serverless/banco: Ref. 41 aplicada (ponte do §11)
- [ ] Headers da Vercel conferidos contra as integrações reais
- [ ] Env da Vercel separada por ambiente; Preview sem segredo de produção
- [ ] `public/` sem arquivo sensível; source map avaliado
- [ ] Bundle inspecionado com grep dirigido e resultado registrado como evidência (§12)
- [ ] Rotas fora do gate com decisão registrada: públicas por decisão ou com gate (§13)
- [ ] Erro da trava genérico, sem oráculo; espera no cliente nunca somada como controle (§14)
- [ ] Conferência ao vivo executada ou declarada como não executada, item a item (§15)
- [ ] Evidência mínima da §16 presente no relatório
