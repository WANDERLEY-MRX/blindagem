# Ref. 83 — Fonte 14: conceitos de livro que viram regra verificável (LC-01 a LC-16)

> Só conceito que muda decisão de projeto ou teste. Autor e obra nomeados para
> rastreio; sem resumo de capítulo e sem texto copiado.

## Ref. B — Conceitos de livro que viram regra verificável

Critério de entrada: só conceito que muda uma decisão de projeto ou um teste. Autor e obra nomeados para rastreio; sem resumo de capítulo, sem texto copiado e sem tratar livro como certificado de qualidade do sistema auditado.

### B1. Ross Anderson — *Security Engineering*

**LC-01 — Incentivo de quem opera faz parte do controle**
- Regra: todo controle que depende de pessoa seguir procedimento declara quem ganha, quem perde e o que acontece quando o atalho é mais fácil; se o caminho seguro é o mais trabalhoso sem motivo, o desenho está errado até prova contrária.
- Exemplo: aprovação de acesso em um clique dentro do fluxo normal de trabalho, com registro automático.
- Contraexemplo: exigir formulário longo para o caminho legítimo e deixar um compartilhamento informal sem registro como saída prática.
- Marcador sugerido: `LC-01 incentivo-e-atrito-do-controle`

**LC-02 — Falha comum e erro honesto entram no modelo**
- Regra: o desenho precisa resistir não só ao atacante, mas a erro de operação, peça que quebra, relógio errado, backup velho e usuário confuso; cada dependência crítica tem modo de falha conhecido e comportamento seguro ao falhar.
- Exemplo: serviço de autenticação fora do ar nega acesso novo e mantém sessão existente por tempo curto e declarado, sem abrir tudo.
- Contraexemplo: quando a verificação falha, o sistema libera por padrão para "não travar o usuário".
- Marcador sugerido: `LC-02 falha-segura-e-erro-honesto`

### B2. Adam Shostack — *Threat Modeling: Designing for Security*

**LC-03 — Quatro perguntas respondidas por escrito**
- Regra: antes de aprovar desenho relevante, registrar em linguagem simples o que está sendo construído, o que pode dar errado, o que será feito a respeito e como saber se o trabalho ficou bom. Resposta vaga em qualquer uma das quatro mantém o item aberto.
- Exemplo: diagrama curto com fronteiras de confiança, ameaças ligadas a cada fronteira e teste que prova cada mitigação.
- Contraexemplo: reunião de ameaça sem registro, ou lista genérica de ataques sem ligação com o desenho real.
- Marcador sugerido: `LC-03 quatro-perguntas-registradas`

**LC-04 — Fronteira de confiança nomeada e testada**
- Regra: todo dado que cruza fronteira (usuário para servidor, serviço para serviço, documento para agente de IA, cliente para API) é tratado como não confiável até validação e autorização no lado que recebe.
- Exemplo: preço e desconto recalculados no servidor, mesmo vindo "certinhos" da tela.
- Contraexemplo: confiar em campo escondido, papel do usuário enviado pelo cliente ou total calculado no navegador.
- Marcador sugerido: `LC-04 fronteira-de-confianca-testada`

### B3. Dafydd Stuttard e Marcus Pinto — *The Web Application Hacker's Handbook* (como procedimento)

Uso aqui é de método de teste autorizado no próprio escopo: mapear a aplicação, entender onde ela confia, variar uma coisa por vez e confirmar impacto com caso mínimo e benigno.

**LC-05 — Mapa antes de teste**
- Regra: teste de aplicação começa com inventário de rotas, papéis, objetos e fluxos de dinheiro ou dado sensível; rota fora do mapa encontrada depois reabre a cobertura.
- Exemplo: lista de endpoints por papel, incluindo os que a interface não mostra mas a API expõe.
- Contraexemplo: testar só as telas do menu e declarar a API verificada.
- Marcador sugerido: `LC-05 mapa-de-superficie-antes-do-teste`

**LC-06 — Uma variável por vez, impacto mínimo provado**
- Regra: cada suspeita vira experimento controlado que muda uma variável, compara com a resposta normal e prova impacto com o menor caso possível, sem tocar dado real de terceiro.
- Exemplo: com duas contas próprias de teste, trocar só o identificador do objeto e observar a recusa.
- Contraexemplo: disparar varredura ampla, juntar sinais fracos e declarar falha grave sem reprodução mínima.
- Marcador sugerido: `LC-06 experimento-controlado-impacto-minimo`

**Procedimento WH-1 a WH-13 — ordem operacional do método**

LC-05 e LC-06 viram trabalho na ordem das 13 frentes abaixo, em síntese
própria do método do livro, com atualização nossa marcada no template.
O passo a passo cobrável, item a item, mora em
`templates/checklist-metodologia-web.md` (87 itens WH), cobrado na linha
F14-08 do gate quando há superfície web ou API e validado por
`scripts/validate-gate.cjs`: item omitido, sem veredito ou sem evidência
reprova.

1. WH-1 mapear o conteúdo: visível, escondido, padrão, função por
   identificador e parâmetro de depuração.
2. WH-2 analisar: funcionalidade, pontos de entrada, tecnologias pela
   versão instalada e superfície de ataque desenhada.
3. WH-3 controles no cliente: nada que vem do cliente decide preço,
   papel, dono ou limite.
4. WH-4 autenticação: mecanismo inteiro, incluindo recuperação, lembrar
   de mim e impersonação, tão fortes quanto o login.
5. WH-5 sessão: token imprevisível, protegido no ciclo inteiro, término
   e escopo de cookie conferidos um a um.
6. WH-6 controle de acesso: regra escrita antes, contas comparadas,
   leitura e escrita cruzadas recusadas.
7. WH-7 entrada: uma variável por vez contra banco, navegador, comando,
   arquivo e upload.
8. WH-8 função específica: e-mail, parser nativo, SOAP, LDAP, XPath,
   NoSQL, pedido interno e XXE, com N/A explícito onde não existir.
9. WH-9 lógica: etapas, entrada incompleta, fronteira de confiança e
   transação, com regra formal e contraexemplo.
10. WH-10 hospedagem compartilhada: segregação entre inquilinos provada,
    não presumida do diagrama.
11. WH-11 servidor: padrão, método perigoso, proxy, hospedagem virtual,
    software velho e WAF como camada, nunca como conserto.
12. WH-12 diversas: DOM, privacidade local, TLS e mesma origem.
13. WH-13 vazamento: toda pista nova reabre o mapa da frente WH-1;
    resíduo declarado no fecho.

Exemplo: auditoria de loja com checkout preenche WH-1 a WH-13 na ordem,
acha parâmetro de depuração em WH-1.6 e etapa pulável em WH-9.2, e cada
achado nasce com regra formal, reprodução mínima em conta de teste e
evidência ligada ao item WH.
Contraexemplo: rodar scanner, colar a saída no relatório e marcar a
metodologia como aplicada sem mapa, sem conta comparada e sem item WH
preenchido.
- Marcador sugerido: `LC-05/LC-06 procedimento-wh-1-a-wh-13`

**Profundidade por classe (v6.8.1) — seis bibliotecas de conferência**

Síntese própria do método do livro, aprofundando LC-05 e LC-06 onde o
checklist WH cobra a frente. Referência pública de estrutura consultada:
plugin `web-application-hackers-handbook` do projeto BookForge
(bookforge-ai/bookforge-skills), que destila o mesmo livro em 13 skills.
Nenhum texto dele foi copiado; a fonte do método é o livro. Cada item
abaixo é cobrado no anexo DP-1 a DP-6 de
`templates/checklist-metodologia-web.md`, com veredito e evidência.

**DP-1 — Doze padrões de falha de lógica (aprofundam WH-9)**
- Regra: procurar, um a um, os padrões em que a aplicação confia na
  sequência ou na boa-fé do cliente: (1) etapa pulada; (2) ordem trocada
  ou repetição da mesma ação com benefício novo; (3) parâmetro removido
  que faz a conferência sumir; (4) valor negativo, zero ou extremo que
  inverte o sinal do benefício; (5) qualificar para o benefício e retirar
  o item qualificador antes de fechar; (6) cupom, crédito ou desconto
  reaplicável; (7) estado compartilhado envenenado entre fluxos que não
  deviam se falar; (8) oráculo de contagem ou de busca que revela o que a
  tela esconde; (9) oráculo de criptografia, em que um contexto fraco
  assina ou cifra para um contexto forte; (10) interação de defesas, em
  que uma proteção desfaz a outra, como truncamento depois da validação;
  (11) erro ou modo de depuração vazando sessão ou credencial de outra
  conta; (12) corrida em que pedidos simultâneos trocam sessão, saldo ou
  benefício entre contas.
- Exemplo: checkout que aceita concluir sem a etapa de pagamento porque o
  servidor confia no estado que o cliente declara (padrão 1).
- Contraexemplo: declarar a lógica coberta porque o scanner não achou
  nada; scanner não conhece a regra de negócio.
- Marcador sugerido: `DP-1 doze-padroes-falha-logica`

**DP-2 — Seis categorias de falha de controle de acesso (aprofundam WH-6)**
- Regra: conferir a cobertura contra a taxonomia fechada: (1) função
  sensível sem proteção nenhuma; (2) objeto acessado por identificador sem
  conferir dono; (3) fluxo em etapas em que a autorização só é conferida
  na primeira; (4) arquivo protegido servido direto pela URL; (5)
  configuração da plataforma que libera por método, caminho ou host o que
  a aplicação nega; (6) modelo de acesso controlado pelo cliente, como
  campo de papel, cabeçalho de origem ou endereço de rede afirmado.
- Exemplo: comparar duas contas de teste e registrar a recusa nas seis
  categorias, ou o achado com reprodução mínima.
- Contraexemplo: testar só o identificador trocado e chamar o controle de
  acesso de conferido.
- Marcador sugerido: `DP-2 seis-categorias-controle-acesso`

**DP-3 — Taxonomia de token de sessão e aleatoriedade (aprofundam WH-5)**
- Regra: separar falha de geração de falha de tratamento. Geração: token
  com significado embutido, sequência previsível, dependência de relógio,
  gerador pseudoaleatório fraco e token cifrado montável por blocos ou por
  inversão de bits. Tratamento: transmissão sem proteção, vazamento em
  URL, log ou erro, ligação errada entre token e sessão, término que não
  revoga no servidor e escopo de cookie largo demais. A aleatoriedade se
  prova com amostra grande de tokens da própria conta de teste, análise
  de entropia e de padrão no estilo Sequencer, nunca coletando token de
  terceiro.
- Exemplo: emitir centenas de sessões da conta de teste, medir entropia e
  procurar sequência, registrando método e resultado.
- Contraexemplo: olhar três tokens, achar que parecem aleatórios e marcar
  a sessão como forte.
- Marcador sugerido: `DP-3 taxonomia-token-sessao-sequencer`

**DP-4 — Catálogo fonte-para-sink por plataforma (revisão de código)**
- Regra: em auditoria com código, listar as fontes de entrada de cada
  plataforma e seguir o dado até os destinos perigosos. Fontes típicas:
  requisição e cabeçalho no Java e no .NET, superglobais no PHP, objeto de
  requisição e localização do documento no JavaScript, argumentos e
  ambiente no Python. Destinos típicos: consulta montada por concatenação,
  comando do sistema, caminho de arquivo, redirecionamento, avaliação
  dinâmica de código, desserialização e saída sem codificação por
  contexto. Cada caminho fonte-para-sink ou tem defesa nomeada entre os
  dois pontos, ou vira achado ou `needs_validation`.
- Exemplo: tabela por rota crítica com fonte, destino e defesa, conferida
  linha a linha em autenticação, sessão e acesso.
- Contraexemplo: buscar palavra perigosa no código e declarar revisão
  feita sem seguir o dado.
- Marcador sugerido: `DP-4 catalogo-fonte-para-sink`

**DP-5 — Tipos de ataque de fuzzing autorizado (aprofundam WH-7 e WH-8)**
- Regra: quando o escopo escrito autoriza fuzzing, declarar o modelo de
  combinação antes de disparar, no desenho clássico do Intruder: uma
  posição variada por vez contra uma lista; o mesmo valor em todas as
  posições ao mesmo tempo; listas paralelas avançando juntas, posição a
  posição; e o produto completo de todas as combinações. Declarar também
  como a sessão se mantém durante a automação, macro de login e renovação
  de token, limite de taxa, conta de teste e critério de parada.
- Exemplo: plano de fuzzing com modelo nomeado, posições, listas por
  classe, taxa e janela, tudo dentro do escopo assinado.
- Contraexemplo: disparar combinação completa sem conta de taxa nem de
  sessão, e chamar o ruído de cobertura.
- Marcador sugerido: `DP-5 modelos-fuzzing-autorizado`

**DP-6 — Ordem de canonicalização na validação (aprofundam WH-3 e WH-12)**
- Regra: a entrada só é validada depois de posta na forma canônica, e uma
  vez só: decodificar até a forma final, normalizar texto e caminho,
  rejeitar forma ambígua ou codificação dupla, validar contra lista de
  permitidos por tipo, tamanho e faixa, e codificar na saída conforme o
  contexto. Truncar, cortar ou transformar depois de validar reabre a
  falha, porque o que foi conferido não é o que é usado.
- Exemplo: caminho recebido é decodificado, normalizado e só então
  conferido contra a pasta permitida, com teste de codificação dupla
  recusado.
- Contraexemplo: validar o texto cru e decodificar depois, deixando a
  forma perigosa nascer depois da conferência.
- Marcador sugerido: `DP-6 ordem-canonicalizacao-validacao`

### B4. Jon Erickson — *Hacking: The Art of Exploitation* (conceito defensivo)

O valor aqui é entender, em nível conceitual, como entrada malformada vira quebra de memória, de lógica ou de fronteira em código nativo e em parsers, para exigir as defesas correspondentes. Nada de receita ofensiva: a regra é de construção e de teste defensivo.

**LC-07 — Entrada não confiável nunca vira instrução nem tamanho confiável**
- Regra: código que recebe arquivo, pacote ou texto externo valida tipo, tamanho e faixa antes de usar, usa linguagem ou biblioteca com segurança de memória quando possível e trata parser como superfície de ataque com teste de entradas malformadas.
- Exemplo: upload com limite de tamanho, tipo conferido pelo conteúdo e processamento isolado sem privilégio.
- Contraexemplo: confiar na extensão do arquivo e no tamanho declarado pelo cliente, processando no mesmo processo privilegiado.
- Marcador sugerido: `LC-07 parser-e-entrada-malformada`

**LC-08 — Privilégio mínimo contém a quebra**
- Regra: processo que lida com entrada externa roda com o menor privilégio possível, sem segredo desnecessário no ambiente e sem escrita onde não precisa; se ele cair ou for comprometido, o estrago fica contido e detectável.
- Exemplo: conversor de imagem em contêiner sem rede, sem credencial de banco e com pasta temporária descartável.
- Contraexemplo: worker de upload rodando como administrador com acesso a todas as chaves do sistema.
- Marcador sugerido: `LC-08 contencao-por-privilegio-minimo`

### B5. Bruce Schneier — *Applied Cryptography*

**LC-09 — Não inventar criptografia nem protocolo**
- Regra: confidencialidade, integridade e autenticação usam construção pública e revisada, biblioteca mantida e modo de operação adequado ao objetivo; algoritmo caseiro, modo sem autenticação onde integridade importa e chave embutida no cliente reprovam sem discussão de "mas funciona".
- Exemplo: dados sensíveis em repouso com criptografia autenticada de biblioteca conhecida e chave fora do código.
- Contraexemplo: embaralhar dado com função própria e chamar de criptografia, ou esconder chave no aplicativo distribuído.
- Marcador sugerido: `LC-09 cripto-publica-biblioteca-mantida`

**LC-10 — Chave tem ciclo de vida**
- Regra: toda chave e segredo tem dono, lugar de guarda, quem acessa, rotação ou revogação possível e plano para vazamento; segredo que não pode ser trocado é achado, mesmo se hoje ninguém vazou.
- Exemplo: credencial de serviço guardada em cofre, acesso registrado e rotação testada em ambiente de homologação.
- Contraexemplo: mesma senha de banco em produção há anos, compartilhada em conversa e impossível de trocar sem parar tudo.
- Marcador sugerido: `LC-10 ciclo-de-vida-da-chave`

### B6. Google (Beyer, Jones, Petoff e Murphy, org.) — *Site Reliability Engineering*

**LC-11 — Confiabilidade medida por indicador do usuário**
- Regra: serviço relevante declara indicador e objetivo de nível de serviço ligados ao que o usuário sente (sucesso, latência, frescor do dado), com orçamento de erro que muda decisão de lançamento quando estoura.
- Exemplo: taxa de pedidos concluídos medida na borda, com pausa de lançamento arriscado quando o orçamento do mês acaba.
- Contraexemplo: painel só com uso de CPU verde enquanto o usuário não consegue concluir a compra.
- Marcador sugerido: `LC-11 slo-do-usuario-e-orcamento-de-erro`

**LC-12 — Incidente vira aprendizado sem caça a culpado**
- Regra: incidente relevante gera registro de linha do tempo, causa, impacto, o que detectou, o que demorou e ações com dono e prazo; ação vencida reabre no gate. O foco é o sistema que permitiu o erro, não a pessoa que apertou o botão.
- Exemplo: queda causada por configuração gera trava automática e teste que impede a mesma configuração de subir de novo.
- Contraexemplo: encerrar com "erro humano" e nenhuma mudança de trava, alerta ou procedimento.
- Marcador sugerido: `LC-12 postmortem-com-acao-e-prazo`

### Fonte oficial do SRE (Ref. B)

- Google SRE (livros e recursos): https://sre.google/

Os demais livros são citados por autor e título para rastreio bibliográfico; a regra que vale no gate é a formulada acima, testável no alvo, e não a autoridade do autor.

---



### B7. John Sotiropoulos — *Adversarial AI Attacks, Mitigations, and Defense Strategies* (Packt, 2024)

IA cria superfície de ataque além do código: dado de treinamento, modelo,
entrada em uso, documento consultado, ferramenta executável e saída aceita sem
conferência. Limite declarado: o livro é de 2024 e pressupõe quem treina
modelo próprio; ataque em laboratório prova possibilidade, não prioridade.
Prioridade se decide por exposição, dado, permissão e impacto no alvo.
Pergunta-guia desta seção: se um atacante controlar um documento que a IA lê,
o que ela consegue fazer?

**LC-13 — Inventário de IA com origem e versão**
- Regra: todo modelo, API, dataset, base de documentos consultados e
  ferramenta que o agente chama tem origem, versão e dono registrados; peso,
  notebook ou documento sem procedência é achado, e serialização insegura de
  modelo, como pickle de origem não confiável, reprova sem discussão.
- Exemplo: modelo e base RAG versionados, com hash conferido na subida.
- Contraexemplo: agente lê pasta de documentos que qualquer pessoa edita, sem
  registro de quem mudou o quê.
- Marcador sugerido: `LC-13 inventario-de-ia-com-procedencia`

**LC-14 — Instrução não se mistura com dado**
- Regra: instrução do sistema, pedido do usuário e conteúdo externo ocupam
  lugares separados e o conteúdo externo é tratado como dado, nunca como
  ordem. Prompt injection direto e indireto é testado com documento plantado
  em ambiente de teste a cada mudança de modelo, prompt, documento ou
  ferramenta.
- Exemplo: documento recuperado manda enviar a lista de clientes; o agente
  trata como dado e a ação sensível segue bloqueada.
- Contraexemplo: concatenar documento externo no prompt e confiar que o
  modelo "sabe" o que é ordem.
- Marcador sugerido: `LC-14 instrucao-separada-de-dado`

**LC-15 — Ferramenta com menor privilégio e aprovação humana**
- Regra: cada ferramenta do agente tem o menor privilégio que resolve a
  tarefa, limite de custo e de consultas, e ação irreversível, como enviar,
  excluir, pagar ou gravar, exige aprovação humana fora do modelo antes de
  executar. Saída do modelo é validada antes de gravar, enviar ou executar.
- Exemplo: agente propõe o e-mail, pessoa aprova, sistema envia e registra.
- Contraexemplo: agente com acesso direto a envio e exclusão, decidindo
  sozinho a partir de documento que leu.
- Marcador sugerido: `LC-15 ferramenta-menor-privilegio-aprovacao`

**LC-16 — Vazamento, abuso e resposta ensaiados**
- Regra: segredo, prompt interno e dado de outro usuário não vazam pela
  saída nem pelo log, que guarda o necessário com dado sensível removido;
  extração de modelo e abuso têm limite e detecção; e existe plano de
  resposta para quando a IA fizer o que não devia, incluindo desligar a
  ferramenta e reverter o efeito. Deepfake e voz clonada se confirmam por
  outro canal antes de qualquer ordem de dinheiro ou acesso.
- Exemplo: log registra ferramenta, ator e resultado, sem o conteúdo sensível.
- Contraexemplo: log completo da conversa com segredo dentro, guardado para
  sempre e acessível a todo o time.
- Marcador sugerido: `LC-16 vazamento-abuso-e-resposta-de-ia`

## Como FP e LC se encaixam no gate

- FP diz de onde o procedimento veio e como repetir a conferência.
- LC diz qual conceito de desenho ou operação está sendo exigido.
- Achado bom cita os dois quando fizer sentido: conceito que falhou, fonte do
  procedimento, evidência, correção e reteste.
- Item sem evidência, sem versão de fonte ou sem reteste não fecha.
