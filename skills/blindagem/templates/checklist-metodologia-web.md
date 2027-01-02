# Checklist de metodologia web — blindagem v6.9.0 (WH-1 a WH-13, 87 itens, mais anexo DP-1 a DP-6)

Origem: capítulo 21, "A Web Application Hacker's Methodology", de *The Web
Application Hacker's Handbook*, 2ª edição, Stuttard e Pinto, Wiley, 2011.
Transformação em síntese própria, sem texto copiado do livro. Itens marcados
**[2027]** são atualização nossa, não estão no livro.

## Como preencher

Copie este arquivo para a pasta da auditoria como
`checklist-metodologia-web.md` sempre que houver superfície web ou API.
Sem superfície web/API, a linha F14-08 do gate leva N/A justificado e este
arquivo não é exigido. Havendo superfície, `scripts/validate-gate.cjs`
cobra este arquivo preenchido: item WH ou DP omitido, sem veredito ou sem
evidência reprova o gate.

Em cada item: marque `[x]`, troque o `veredito: ____` por um só veredito
(`APLICADA`, `N/A` com a justificativa escrita logo depois, ou
`needs_validation` com o fato exato que falta) e preencha `evidência:` com
âncora conferível. Placeholder `____` restante reprova.

- Projeto / perímetro / perfil: ____

## Regras de uso, iguais às da Blindagem

- Perfil declarado antes: DIFF, STANDARD ou DEEP. STANDARD é o padrão.
- Somente leitura sem autorização explícita. Teste ativo, execução do alvo e
  exploração só com escopo escrito: alvo, janela, contas de teste, limite de
  taxa, o que nunca tocar e canal de parada.
- Uma variável por vez, impacto mínimo provado, conta própria de teste,
  nenhum dado real de terceiro (LC-06).
- Um veredito por item: `APLICADA`, `N/A` com justificativa própria ou
  `needs_validation` com o fato exato que falta, escrito no campo
  `veredito:` do item. Tique sem evidência reprova.
- Evidência conferível por item: rota, arquivo e linha, pedido e resposta
  resumidos sem segredo, comando e saída, ou busca negativa registrada
  (o que foi procurado, onde, resultado).
- Achado de autorização, estado, corrida, limite ou cripto só vira
  `confirmed` com regra formal escrita antes (gate seção 21, PL-01 a PL-10).
- Correção só fecha com reteste do caso que falhava e regressão do escopo
  (gate seção 23, RT-01 a RT-08).
- Sem promessa absoluta: o fecho declara perímetro, snapshot, resíduo e o
  que ficou fora.

## Mapa rápido: frente do capítulo 21 → gate atual

| Frente | Nome | Evidência mora em |
|---|---|---|
| 1 | Mapear conteúdo | F14-08 (LC-05), BP-01 |
| 2 | Analisar a aplicação | F14-08, BP-01, BP-11, PL-01 a PL-03 |
| 3 | Controles no cliente | F15-06, BP-03, BP-05, BP-10 |
| 4 | Autenticação | F15-10, BP-06, BP-07 |
| 5 | Sessão | F15-10, BP-07 |
| 6 | Controle de acesso | F15-06, BP-03, BP-11, PL-01 a PL-05 |
| 7 | Vulnerabilidade por entrada | F15-04, F15-05, F15-07, BP-04, BP-08 |
| 8 | Entrada específica da função | BP-04, BP-09; SMTP/SOAP/nativo sem linha nomeada hoje |
| 9 | Falha de lógica | BP-05, BP-11, PL-01 a PL-10 |
| 10 | Hospedagem compartilhada | BP-03, BP-10, AR-03; segregação sem linha nomeada hoje |
| 11 | Servidor de aplicação | BP-02, AR-03; padrão/virtual host sem linha nomeada hoje |
| 12 | Checagens diversas | BP-02, BP-07, BP-08; privacidade local sem linha nomeada hoje |
| 13 | Vazamento de informação | F15-12, BP-10, e volta para a frente 1 |

## 1. Mapear o conteúdo da aplicação

- [ ] WH-1.1 Conteúdo visível explorado por papel: rotas, métodos, parâmetros, uploads, WebSocket, API e área logada de cada conta de teste — veredito: ____ — evidência: ____
- [ ] WH-1.2 Fontes públicas consultadas dentro do escopo: documentação, JS e source maps servidos, robots, sitemap, cabeçalhos e versões expostas — veredito: ____ — evidência: ____
- [ ] WH-1.3 Conteúdo escondido procurado com busca registrada: rota não linkada, parâmetro não exibido, função antiga e ambiente esquecido dentro do escopo — veredito: ____ — evidência: ____
- [ ] WH-1.4 Conteúdo padrão conferido: página de exemplo, painel padrão, arquivo de instalação e credencial padrão, ou ausência provada — veredito: ____ — evidência: ____
- [ ] WH-1.5 Funções por identificador enumeradas no mapa: todo objeto acessado por ID, slug ou código, com dono e papel esperado — veredito: ____ — evidência: ____
- [ ] WH-1.6 Parâmetro de depuração testado ou ausência registrada: debug, teste, admin, verbosidade e chave de desenvolvimento fora de produção — veredito: ____ — evidência: ____
- [ ] WH-1.7 **[2027]** Superfície nova no mapa: GraphQL, webhook, fila, função serverless, integração de IA/agente e subdomínio dentro do escopo — veredito: ____ — evidência: ____

## 2. Analisar a aplicação

- [ ] WH-2.1 Funcionalidade entendida por fluxo crítico: o que move dinheiro, dado pessoal, licença ou permissão, com estado inicial e final — veredito: ____ — evidência: ____
- [ ] WH-2.2 Pontos de entrada de dado listados: corpo, query, cabeçalho, cookie, arquivo, mensagem e dado que volta do banco — veredito: ____ — evidência: ____
- [ ] WH-2.3 Tecnologias identificadas pela versão instalada, não pela última: framework, biblioteca, servidor, banco e provedor — veredito: ____ — evidência: ____
- [ ] WH-2.4 Superfície de ataque desenhada: ator × ação × objeto, fronteira de confiança nomeada e invariante por fluxo crítico — veredito: ____ — evidência: ____

## 3. Testar controles no cliente

- [ ] WH-3.1 Dado transmitido pelo cliente não decide nada: preço, desconto, total, papel, dono e limite recalculados no servidor — veredito: ____ — evidência: ____
- [ ] WH-3.2 Controle de entrada no cliente é só experiência: limite de tamanho, campo desativado e validação em script refeitos no servidor — veredito: ____ — evidência: ____
- [ ] WH-3.3 Componente no navegador conferido: extensão, applet ou binário antigo ausente ou tratado como não confiável, sem segredo embutido — veredito: ____ — evidência: ____
- [ ] WH-3.4 **[2027]** Nada sensível no front: chave com escopo mínimo, token de serviço fora do bundle, RLS/tenant provado com teste cruzado — veredito: ____ — evidência: ____

## 4. Testar autenticação

- [ ] WH-4.1 Mecanismo entendido por escrito: cadastro, login, recuperação, troca de senha, lembrar de mim, impersonação e provedor externo — veredito: ____ — evidência: ____
- [ ] WH-4.2 Qualidade de senha exigida e senha vazada/conhecida recusada onde o provedor permite — veredito: ____ — evidência: ____
- [ ] WH-4.3 Enumeração de usuário fechada: resposta, tempo e recuperação não revelam se a conta existe — veredito: ____ — evidência: ____
- [ ] WH-4.4 Tentativa repetida freada: limite de taxa, trava progressiva e MFA onde o risco pede, sem travar o dono legítimo sem saída — veredito: ____ — evidência: ____
- [ ] WH-4.5 Recuperação de conta tão forte quanto o login: token único, curto, de uso único, sem vazar em log ou referer — veredito: ____ — evidência: ____
- [ ] WH-4.6 Lembrar de mim seguro ou ausente: token rotacionado, revogável e sem virar senha eterna — veredito: ____ — evidência: ____
- [ ] WH-4.7 Impersonação, se existir, restrita, registrada e visível para quem é impersonado conforme a regra do produto — veredito: ____ — evidência: ____
- [ ] WH-4.8 Nome de usuário único de verdade, sem duplicidade por caixa, espaço ou normalização — veredito: ____ — evidência: ____
- [ ] WH-4.9 Credencial gerada imprevisível: senha inicial, convite e código sem padrão adivinhável — veredito: ____ — evidência: ____
- [ ] WH-4.10 Credencial só trafega protegida: TLS sem rebaixamento, sem dado sensível em URL, log ou mensagem de erro — veredito: ____ — evidência: ____
- [ ] WH-4.11 Distribuição de credencial segura: convite e recuperação não passam por canal que vaza nem ficam reutilizáveis — veredito: ____ — evidência: ____
- [ ] WH-4.12 Armazenamento seguro: hash de senha forte e atual, segredo fora do código e do histórico, rotação possível — veredito: ____ — evidência: ____
- [ ] WH-4.13 Falha de lógica no login procurada: etapa pulada, validação parcial e resposta que libera sem conferir tudo — veredito: ____ — evidência: ____
- [ ] WH-4.14 **[2027]** OAuth/OIDC e passkey, se existirem: redirect fechado, state/PKCE, sem replay, conta vinculada sem sequestro — veredito: ____ — evidência: ____
- [ ] WH-4.15 Acesso indevido só é declarado com reprodução mínima em conta de teste e regra formal registrada — veredito: ____ — evidência: ____

## 5. Testar sessão

- [ ] WH-5.1 Mecanismo entendido: onde o token nasce, vive, expira, rotaciona e morre — veredito: ____ — evidência: ____
- [ ] WH-5.2 Token sem significado embutido que vaze papel, dono ou dado pessoal — veredito: ____ — evidência: ____
- [ ] WH-5.3 Token imprevisível: entropia suficiente, sem sequência nem relógio adivinhável — veredito: ____ — evidência: ____
- [ ] WH-5.4 Token só trafega protegido e nunca em URL, log, erro ou página de terceiro — veredito: ____ — evidência: ____
- [ ] WH-5.5 Token fora de log de servidor, proxy, telemetria e ferramenta de erro — veredito: ____ — evidência: ____
- [ ] WH-5.6 Token ligado à sessão certa: trocar conta, papel ou tenant invalida o anterior — veredito: ____ — evidência: ____
- [ ] WH-5.7 Término de verdade: logout, expiração e troca de senha revogam no servidor, não só apagam cookie — veredito: ____ — evidência: ____
- [ ] WH-5.8 Sem fixação: token muda depois do login e depois de elevar privilégio — veredito: ____ — evidência: ____
- [ ] WH-5.9 CSRF fechado nas ações que mudam estado, com defesa coerente com o desenho de cookie — veredito: ____ — evidência: ____
- [ ] WH-5.10 Escopo de cookie mínimo: domínio, caminho, Secure, HttpOnly e SameSite conferidos um a um — veredito: ____ — evidência: ____
- [ ] WH-5.11 **[2027]** JWT, se existir: algoritmo fixado, assinatura conferida, claims validadas, revogação ou vida curta declarada — veredito: ____ — evidência: ____

## 6. Testar controle de acesso

- [ ] WH-6.1 Regra de acesso escrita antes do teste: quem pode o quê, em qual objeto, em qual estado — veredito: ____ — evidência: ____
- [ ] WH-6.2 Contas diferentes comparadas: leitura e escrita cruzadas entre donos, papéis e tenants recusadas — veredito: ____ — evidência: ____
- [ ] WH-6.3 Acesso limitado testado de verdade: conta sem privilégio, deslogado e papel rebaixado na hora — veredito: ____ — evidência: ____
- [ ] WH-6.4 Método inseguro de controle ausente: esconder botão, confiar em cabeçalho ou em campo do cliente não autoriza — veredito: ____ — evidência: ____
- [ ] WH-6.5 **[2027]** Mass assignment recusado: campo que o cliente não deveria mandar não muda papel, dono, saldo nem estado — veredito: ____ — evidência: ____

## 7. Testar vulnerabilidade por entrada

- [ ] WH-7.1 Parâmetro variado um por vez, com resposta normal comparada e limite de tamanho, tipo e custo — veredito: ____ — evidência: ____
- [ ] WH-7.2 Injeção em banco fechada: consulta parametrizada conferida no código e teste negativo registrado — veredito: ____ — evidência: ____
- [ ] WH-7.3 XSS e injeção de resposta fechados por contexto de saída: HTML, atributo, script, URL e DOM — veredito: ____ — evidência: ____
- [ ] WH-7.4 Comando do sistema e template fora do alcance da entrada, ou execução isolada sem privilégio — veredito: ____ — evidência: ____
- [ ] WH-7.5 Caminho de arquivo fechado: travessia, caminho absoluto e link simbólico recusados fora da pasta permitida — veredito: ____ — evidência: ____
- [ ] WH-7.6 Inclusão de script ou arquivo só de origem fixa e permitida, nunca da entrada — veredito: ____ — evidência: ____
- [ ] WH-7.7 Upload tratado como hostil: tipo pelo conteúdo, tamanho, nome novo, pasta sem execução e processamento isolado — veredito: ____ — evidência: ____
- [ ] WH-7.8 **[2027]** SSRF, redirecionamento aberto, host header, desserialização e poluição de protótipo conferidos onde a superfície existe — veredito: ____ — evidência: ____

## 8. Testar entrada específica da função

- [ ] WH-8.1 E-mail e SMTP: cabeçalho injetado não muda destinatário, assunto nem corpo além do permitido — veredito: ____ — evidência: ____
- [ ] WH-8.2 Componente nativo e parser: entrada malformada não quebra nem executa, processo com privilégio mínimo — veredito: ____ — evidência: ____
- [ ] WH-8.3 SOAP e serviço legado, se existir: ação, tipo e entidade externa fechados; ausência registrada se não existir — veredito: ____ — evidência: ____
- [ ] WH-8.4 LDAP, se existir: filtro montado sem injeção e conta de serviço com escopo mínimo — veredito: ____ — evidência: ____
- [ ] WH-8.5 XPath e NoSQL, se existirem: consulta parametrizada ou equivalente, sem operador vindo do cliente — veredito: ____ — evidência: ____
- [ ] WH-8.6 Pedido interno forjado fechado: URL, cabeçalho e método de chamada de trás não vêm do cliente — veredito: ____ — evidência: ____
- [ ] WH-8.7 XXE fechado: entidade externa desligada em todo parser XML alcançável — veredito: ____ — evidência: ____
- [ ] WH-8.8 **[2027]** Cego só com callback autorizado: SSRF, XXE e injeção cegos sem autorização viram `needs_validation`, nunca chute — veredito: ____ — evidência: ____

## 9. Testar falha de lógica

- [ ] WH-9.1 Superfície-chave nomeada: fluxo de dinheiro, licença, limite, desconto, estado e permissão primeiro — veredito: ____ — evidência: ____
- [ ] WH-9.2 Processo em etapas conferido no servidor a cada etapa: pular, voltar, repetir e trocar a ordem recusados — veredito: ____ — evidência: ____
- [ ] WH-9.3 Entrada incompleta, duplicada, negativa, zero, enorme e fora de ordem tratadas sem liberar benefício — veredito: ____ — evidência: ____
- [ ] WH-9.4 Fronteira de confiança testada: tudo que o cliente afirma é recalculado ou conferido no servidor — veredito: ____ — evidência: ____
- [ ] WH-9.5 Lógica de transação fechada: preço, cupom, saldo, replay e idempotência com regra formal e contraexemplo procurado — veredito: ____ — evidência: ____
- [ ] WH-9.6 **[2027]** Corrida testada onde há recurso disputado: pedidos simultâneos não duplicam benefício nem furam limite — veredito: ____ — evidência: ____

## 10. Testar hospedagem compartilhada

- [ ] WH-10.1 Segregação entre inquilinos provada: dado, arquivo, cache, fila e log de um não aparecem para outro — veredito: ____ — evidência: ____
- [ ] WH-10.2 Serviço compartilhado conferido: banco, armazenamento, busca e função com credencial e escopo por inquilino — veredito: ____ — evidência: ____
- [ ] WH-10.3 **[2027]** Limite de custo e taxa por inquilino, para um cliente não derrubar nem encarecer o outro — veredito: ____ — evidência: ____

## 11. Testar servidor de aplicação

- [ ] WH-11.1 Credencial padrão ausente em painel, banco, fila, cache e ferramenta interna alcançável — veredito: ____ — evidência: ____
- [ ] WH-11.2 Conteúdo padrão e arquivo esquecido fora do ar: exemplo, backup, `.env`, `.git` e dump não servidos — veredito: ____ — evidência: ____
- [ ] WH-11.3 Método HTTP perigoso fechado: só o método necessário por rota, o resto recusado — veredito: ____ — evidência: ____
- [ ] WH-11.4 Servidor não vira proxy aberto nem busca endereço interno a pedido do cliente — veredito: ____ — evidência: ____
- [ ] WH-11.5 Hospedagem virtual e domínio conferidos: host estranho não cai na aplicação errada nem vaza certificado ou dado — veredito: ____ — evidência: ____
- [ ] WH-11.6 Software do servidor atualizado e falha conhecida cruzada com a fila de correção — veredito: ____ — evidência: ____
- [ ] WH-11.7 WAF, se existir, é camada extra registrada, nunca desculpa para não corrigir a causa — veredito: ____ — evidência: ____
- [ ] WH-11.8 **[2027]** Cabeçalho de segurança, cache sem dado privado, CORS sem origem refletida com credencial e clickjacking barrado — veredito: ____ — evidência: ____

## 12. Checagens diversas

- [ ] WH-12.1 DOM conferido: dado da URL, mensagem entre janelas e armazenamento local não viram código nem decisão — veredito: ____ — evidência: ____
- [ ] WH-12.2 Privacidade local: cache, histórico, autocompletar e armazenamento do navegador sem dado sensível parado — veredito: ____ — evidência: ____
- [ ] WH-12.3 TLS atual e forte, sem cifra fraca, sem conteúdo misto e sem rebaixamento — veredito: ____ — evidência: ____
- [ ] WH-12.4 Mesma origem configurada certo: CORS, cookie e incorporação de página só para quem deve — veredito: ____ — evidência: ____
- [ ] WH-12.5 **[2027]** Scanner passivo e ativo, ou equivalente autorizado, rodado com limite e resultado triado, sem tratar saída crua como achado — veredito: ____ — evidência: ____

## 13. Seguir o vazamento de informação

- [ ] WH-13.1 Todo vazamento vira pista nova no mapa: erro, versão, caminho, nome interno e comportamento diferente voltam para a frente 1 — veredito: ____ — evidência: ____
- [ ] WH-13.2 Erro para fora é genérico, detalhe só no log interno limpo, sem segredo nem dado pessoal — veredito: ____ — evidência: ____
- [ ] WH-13.3 Resíduo declarado: o que não foi testado, por quê, com dono e prazo, sem chamar de seguro o que não foi provado — veredito: ____ — evidência: ____

## Anexo de profundidade DP-1 a DP-6 (desde a v6.8.1, Ref. 83)

Profundidade por classe do mesmo método, em síntese própria. Cada item
aponta para a frente WH que aprofunda e exige o mesmo veredito e evidência.

- [ ] DP-1 Doze padrões de falha de lógica procurados um a um, do etapa pulada à corrida entre contas, aprofundando WH-9 — veredito: ____ — evidência: ____
- [ ] DP-2 Seis categorias de falha de controle de acesso conferidas como taxonomia fechada, aprofundando WH-6 — veredito: ____ — evidência: ____
- [ ] DP-3 Taxonomia de token de sessão separando geração de tratamento, com aleatoriedade provada em amostra da própria conta de teste, aprofundando WH-5 — veredito: ____ — evidência: ____
- [ ] DP-4 Catálogo fonte-para-sink por plataforma aplicado onde há código para revisar, ou N/A justificado sem acesso ao código — veredito: ____ — evidência: ____
- [ ] DP-5 Modelo de fuzzing autorizado declarado antes de disparar, com sessão, taxa e parada, ou N/A justificado sem autorização de fuzzing, aprofundando WH-7 e WH-8 — veredito: ____ — evidência: ____
- [ ] DP-6 Ordem de canonicalização conferida: forma canônica antes de validar, sem transformação depois da conferência, aprofundando WH-3 e WH-12 — veredito: ____ — evidência: ____
