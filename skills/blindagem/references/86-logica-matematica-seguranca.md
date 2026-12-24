# Ref. 86 - Lógica e matemática de segurança (síntese própria)

> Síntese própria, em português simples e aplicável, para a v6.2.0. Ela transforma
> intuição de auditoria em regra escrita e testável: invariante, conjunto, grafo,
> máquina de estados e conta. Não substitui as outras fontes da blindagem. Ela dá a
> forma de escrever a regra antes de caçar o achado e de provar o achado depois.
> Arquivos companheiros: `templates/invariantes.json` (modelo preenchível),
> `scripts/validate-invariants.cjs` (confere o modelo) e a Ref. 87 (receitas de
> prova executável por stack).
>
> **Limite honesto:** isto é lógica aplicada de mão leve. Método formal pesado, como
> TLA+, prova com SMT solver e model checking de protocolo inteiro, fica para um
> perfil DEEP futuro, com ferramenta e tempo próprios. Nada aqui promete prova
> matemática completa do sistema. O que esta ref entrega é regra clara, contraexemplo
> concreto e teste que reprova quando a regra quebra.

## 0. Como usar em uma auditoria

1. Antes de ler o código caçando falha, escreva a regra que o sistema promete cumprir.
   Use `templates/invariantes.json` como ponto de partida.
2. Rode `node scripts/validate-invariants.cjs invariantes.json`. Ele confere a forma
   da regra: estrutura, transição para estado inexistente, escalada para papel
   privilegiado por herança e entrada declarada sem limite.
3. Para cada regra, procure o contraexemplo no código: o ator, o objeto, o caminho ou
   a ordem de execução que quebra a regra.
4. Achou o contraexemplo, prove com teste da Ref. 87 quando houver autorização para
   executar no projeto auditado. Sem execução autorizada, o achado fica no veredito
   que a leitura sustenta, sem inventar confirmação.
5. Registre regra, contraexemplo e prova no relatório e no selo (Ref. 68). Regra sem
   contraexemplo procurado é só desejo. Contraexemplo sem regra escrita vira opinião.

Regra de bolso: se você não consegue escrever quem não pode fazer o quê, em qual
objeto, em qual estado e com qual limite, ainda não há achado maduro. Há suspeita.

## 1. Invariante formal: a regra escrita antes do achado

### O modelo

Invariante é a frase que tem de ser verdadeira em todo estado válido do sistema, e não
só no caminho feliz. Escreva com quantificadores, mesmo em português:

- **para todo** (∀): vale para cada caso da lista. Ex.: para todo cliente A.
- **existe** (∃): há pelo menos um caso. Ex.: existe um pedido que A consegue ler.
- **não** (¬): negação explícita. Ex.: A não lê pedido de outro dono.
- **implica** (⇒): se a condição vale, a conclusão tem de valer.
- **diferente** (≠): separa os atores. Sem A ≠ B, a regra de dono não diz nada.

Forma útil para autorização por objeto:

```text
para todo cliente A, todo cliente B, todo pedido P:
  se dono(P) = B e A ≠ B, então negado(ler(A, P)) e negado(cancelar(A, P))
```

Forma útil para recurso de uso único:

```text
para todo cupom C: número de aplicações de C ≤ 1
para toda conta K: saldo(K) ≥ 0 depois de qualquer saque confirmado
```

Escrever antes importa por um motivo simples: regra escrita depois do achado tende a
ser moldada para caber no achado. Regra escrita antes pode ser quebrada pelo código, e
é essa quebra que vira achado com severidade defensável.

### Como vira teste

- Transforme cada "para todo" em matriz de casos: dono, outro cliente, suporte, admin,
  visitante sem login. Cada célula tem resultado esperado: permite ou nega.
- Transforme cada limite em caso de borda: zero, um, máximo, máximo mais um, negativo.
- Em teste de propriedade (Ref. 87), o gerador sorteia atores e objetos e a propriedade
  afirma a invariante. Um único contraexemplo sorteado reprova.

```js
// Pseudocódigo de propriedade: a regra é a afirmação, o gerador procura a quebra.
propriedade("cliente nunca lê pedido de outro", (clienteA, clienteB, pedidoDeB) => {
  suponha(clienteA.id !== clienteB.id);
  afirmo(respostaDeLer(clienteA, pedidoDeB).status === 403
      || respostaDeLer(clienteA, pedidoDeB).status === 404);
});
```

### Contraexemplo

- Regra vaga: "o sistema é seguro" ou "só usuário autorizado acessa". Não dá para
  testar, não dá para quebrar, não sustenta severidade. Reescreva com ator, ação,
  objeto e condição.
- Regra ajustada depois: o auditor acha uma rota sem login e escreve a invariante só
  para aquela rota, ignorando a rota irmã com o mesmo defeito. A regra certa cobre a
  classe inteira, e a busca procura todos os pontos que a quebram.
- Regra sem negação: "cliente lê o próprio pedido" é verdade até no sistema furado,
  porque o problema é ler o pedido dos outros. Invariante boa nomeia o proibido.

## 2. Autorização como relação, conjuntos e grafo de herança

### O modelo

Autorização é uma relação entre três conjuntos: atores, ações e objetos. A pergunta
nunca é só "está logado". É "este ator pode esta ação neste objeto, neste estado".

```text
permitido(ator, ação, objeto) =
  papel(ator) alcança papel exigido pela ação
  E (ação não exige dono OU dono(objeto) = ator OU papel(ator) é exceção declarada)
```

Papéis formam um grafo dirigido pela herança: uma seta de suporte para cliente quer
dizer "suporte recebe tudo que cliente pode". O poder real de um papel é o **fecho
transitivo** desse grafo: ele mesmo, mais quem ele herda, mais quem esses herdam, até
acabar. Escalada por herança é o caminho que ninguém desenhou de propósito:

```text
suporte -> moderador -> admin
```

Ninguém escreveu "suporte é admin". Mas o fecho diz que suporte alcança admin, e toda
rota que exige admin passa a aceitar suporte. É por isso que o modelo em
`templates/invariantes.json` tem o campo `privilegedRoles`: a lista dos papéis de
poder alto. O validador reprova qualquer papel fora dessa lista que alcance um papel
dela seguindo `herdaDe`, e mostra o caminho inteiro na mensagem.

Conjuntos ajudam a enxergar o resto:

- **Diferença de conjuntos:** ações que o código permite menos ações que a regra
  permite. O que sobra é superfície não declarada. Rota nova sem regra escrita entra
  aqui.
- **Interseção perigosa:** campos que o cliente pode enviar e campos que mudam poder
  (papel, dono, preço, saldo). Interseção não vazia sem lista de campos permitidos é
  mass assignment esperando acontecer.
- **Exceção declarada:** suporte que lê pedido de cliente para ajudar pode ser regra
  legítima. Ela entra na invariante como exceção nomeada, com registro em log. Exceção
  não escrita e descoberta no código é achado ou dívida, nunca detalhe.

### Como vira teste

- Monte a matriz ator × ação × objeto (próprio, de outro, inexistente) e compare com a
  regra. Rode com dois usuários reais de teste, A e B, nunca só com admin.
- Liste o fecho de cada papel e confira contra `privilegedRoles` com o validador.
- Para cada rota de escrita, envie o campo proibido junto do campo legítimo (papel,
  donoId, preco) e confira se o servidor ignora ou rejeita.

```js
// O teste que pega a escalada indireta sem precisar da rota admin.
afirmo(papeisEfetivos("suporte").has("admin") === false);
```

### Contraexemplo

- Checar só autenticação: a rota exige login e busca o objeto pelo id da URL. Todo
  cliente logado lê o objeto de qualquer outro. É IDOR, e a matriz A × B pega.
- Herança em cadeia montada por conveniência: moderador herda admin "para resolver
  rápido", suporte herda moderador "para ajudar". Cada passo parece pequeno. O fecho é
  escalada completa.
- Esconder o botão no front e chamar isso de autorização. O conjunto de ações do
  servidor continua o mesmo para quem chama a API direto.

## 3. Fluxo de dado como grafo: fonte, caminho, destino e o corte

### O modelo

Dado perigoso anda por um grafo. **Fonte** é onde o dado controlado pelo atacante
entra: corpo, query, header, cookie, arquivo, webhook, fila, banco gravado por outro
usuário. **Destino** é onde o dado causa efeito: SQL, HTML, comando, caminho de
arquivo, URL buscada pelo servidor, log, e-mail, template. **Caminho** é tudo que o
dado atravessa entre os dois: variáveis, funções, serialização, cache, segundo serviço.

Sanitizador correto é um **corte** nesse grafo: um ponto pelo qual todo caminho da
fonte até aquele destino passa, e onde o dado é transformado para a linguagem do
destino. Se existe um caminho que desvia do corte, o corte não existe para aquele
destino. Escape de HTML não corta caminho para SQL. Placeholder de SQL não corta
caminho para HTML. Cada destino pede seu próprio corte:

| Destino | Corte esperado |
|---|---|
| SQL | parâmetro ligado (placeholder), nunca concatenação |
| HTML | escape do contexto ou texto puro, nunca HTML cru do usuário |
| Comando | lista de argumentos sem shell e comando em lista permitida |
| Caminho de arquivo | normalizar e conferir que o resultado ficou dentro da pasta base |
| URL buscada | lista de domínios permitidos e bloqueio de rede interna |
| Log | mascarar segredo e dado pessoal antes de gravar |

Dado gravado e lido depois continua sendo fonte: comentário salvo hoje e exibido
amanhã para outro usuário é caminho com uma parada no banco, não dado limpo. O mesmo
vale para dado que volta de fila, de webhook e de integração de terceiro.

### Como vira teste

- Para cada fonte, envie um marcador único e siga onde ele aparece: resposta, banco,
  log, e-mail, outro usuário. Marcador que aparece sem transformação no destino é o
  caminho aberto desenhado.
- Teste o corte com o alfabeto do destino: aspas e comentário para SQL, `<` e aspas
  para HTML, `../` para caminho, esquema e IP interno para URL.
- Repita pelo caminho indireto: grave primeiro, leia depois com outro usuário. É o
  teste que separa XSS refletido de XSS armazenado e IDOR simples de vazamento em lote.

```text
fonte: campo nome do perfil
caminho 1: perfil -> página do próprio usuário (escape presente, corte ok)
caminho 2: perfil -> relatório do admin em HTML cru (sem corte, achado)
```

### Contraexemplo

- Sanitizar na entrada uma vez e reusar em todo destino: tirar `<` do nome quebra nome
  legítimo e não protege SQL, caminho nem log. Corte é por destino, perto do destino.
- Validar no front e confiar: o grafo real começa na API, e quem ataca chama a API.
- Escapar para HTML e depois usar o mesmo valor dentro de atributo, de script ou de
  URL sem o escape daquele contexto. O corte existia para um destino e foi reusado em
  outro onde não corta nada.

## 4. Máquina de estados: sessão, pagamento e licença

### O modelo

Sistema com estado é uma máquina: conjunto de estados, conjunto de transições
permitidas e, o que mais importa para segurança, o conjunto das **transições
proibidas**. Desenhe os três antes de ler o código. No modelo de invariantes, isso é
`estados`, `transicoes` e `transicoesProibidas`. Transição para estado fora da lista
reprova no validador, porque estado inventado no código é estado sem regra.

Exemplos de proibidas que valem ouro em auditoria:

| Máquina | Permitidas | Proibidas que viram achado |
|---|---|---|
| Sessão | ativa -> expirada, ativa -> revogada | revogada -> ativa com o mesmo token; expirada -> ativa sem novo login |
| Pagamento | pendente -> pago, pendente -> cancelado, pago -> reembolsado | pago -> pendente; cancelado -> pago; reembolsado -> pago sem nova cobrança |
| Licença | ativa -> expirada, ativa -> bloqueada, expirada -> ativa com renovação paga | expirada -> ativa sem pagamento; bloqueada -> ativa pelo próprio usuário |
| Pedido | criado -> pago -> enviado | enviado -> criado; cancelado -> enviado |

Perguntas que a máquina obriga a fazer:

- Quem pode disparar cada transição: o dono, o sistema, o webhook, o admin?
- A transição confere o estado atual no servidor, ou confia no estado que o cliente
  mandou no corpo?
- Repetir a mesma transição duas vezes causa efeito dobrado? Ver seção 5.
- Existe estado sem saída legítima que o usuário alcança e fica preso, ou estado
  inicial alcançável de novo depois do fim?

### Como vira teste

- Para cada transição proibida, monte o objeto no estado de origem e tente disparar a
  passagem pela API. Esperado: recusa e estado inalterado, conferido relendo o objeto.
- Para cada transição permitida, confira o ator: dono passa, outro cliente não passa,
  visitante não passa.
- Envie o estado desejado direto no corpo (`status: "pago"`) sem passar pelo fluxo.
  Se o servidor aceita, a máquina é decorativa.

```js
// Pseudocódigo: a proibida tem de falhar e o estado tem de continuar o mesmo.
pedido = criarPedidoPago();
resposta = chamarApi("cancelar-e-reabrir", pedido.id);
afirmo(resposta.status >= 400);
afirmo(relerPedido(pedido.id).status === "pago");
```

### Contraexemplo

- Webhook de pagamento que aceita qualquer ordem de eventos: chega "reembolsado" antes
  de "pago", depois "pago" reativa o pedido reembolsado. Sem máquina, evento fora de
  ordem vira estado impossível.
- Licença expirada que volta a ativa porque o cliente mandou uma data futura no corpo
  e o servidor gravou. A transição existia, o ator e a condição estavam errados.
- Sessão revogada no logout que continua valendo porque o token não tem lista de
  revogação nem expiração curta. No papel, revogada era estado final. No código, não.

## 5. Corrida, TOCTOU e dupla submissão

### O modelo

Corrida é o defeito que só aparece quando duas execuções se intercalam. O padrão
clássico é **ler, decidir, gravar** sem trava:

```text
requisição 1: lê cupom (usado = falso)
requisição 2: lê cupom (usado = falso)
requisição 1: aplica desconto, grava usado = verdadeiro
requisição 2: aplica desconto, grava usado = verdadeiro
resultado: cupom de uso único aplicado duas vezes
```

TOCTOU é o mesmo defeito com nome de tempo: o tempo de conferir (time of check) não é
o tempo de usar (time of use), e o mundo muda entre os dois. Vale para saldo, estoque,
vaga, voto, limite de uso, arquivo conferido e depois aberto, permissão conferida e
depois usada em outro serviço.

Dupla submissão é a corrida com o mesmo cliente: clique duplo, retry de rede, webhook
entregue duas vezes, fila que reentrega. A defesa tem nome e forma:

- **Atualização atômica com condição:** uma única operação que só grava se a condição
  ainda vale. Ex.: `UPDATE cupom SET usado = 1 WHERE codigo = ? AND usado = 0` e
  conferir quantas linhas mudaram. Zero linhas, cupom já usado.
- **Restrição única no banco:** a regra "uma vez só" vira índice único. A segunda
  gravação falha no banco, mesmo com dez instâncias da aplicação.
- **Chave de idempotência:** o cliente manda uma chave por operação. O servidor guarda
  chave e resultado. Repetição com a mesma chave devolve o resultado guardado, sem
  executar de novo.
- **Trava dentro da transação:** ler com trava de linha, decidir e gravar na mesma
  transação curta. Trava só em memória da aplicação não protege quando há mais de uma
  instância rodando.

Invariante que manda nesta seção: o resultado de N execuções simultâneas tem de ser um
resultado que alguma ordem sequencial das N também produziria. Cupom aplicado duas
vezes não é resultado de ordem sequencial nenhuma. Logo, é quebra.

### Como vira teste

- Dispare N requisições iguais ao mesmo tempo contra instância de teste autorizada
  (receita na Ref. 87) e conte quantas venceram. Para uso único, vencedor tem de ser
  exatamente um, e o estado final tem de bater com um uso só.
- Repita a mesma operação com a mesma chave de idempotência e confira: mesmo
  resultado, efeito uma vez só, saldo e estoque conferidos depois.
- Teste também a ordem trocada de webhooks: entregue o evento final antes do inicial
  e confira a máquina de estados da seção 4.

```js
// Pseudocódigo: dez tentativas simultâneas, um vencedor só.
respostas = await Promise.all(
  Array.from({ length: 10 }, () => aplicarCupom("CUPOM-TESTE"))
);
afirmo(respostas.filter((r) => r.status === 200).length === 1);
```

### Contraexemplo

- Conferir no front e desabilitar o botão: o segundo clique some da tela, mas a segunda
  requisição continua possível por retry, por outra aba e por chamada direta.
- Trava em variável global do processo: passa no teste local com uma instância e falha
  em produção com duas. O teste honesto declara quantas instâncias havia.
- Chave de idempotência guardada sem o resultado: a repetição não executa de novo, mas
  devolve erro ou resposta diferente, e o cliente tenta com chave nova. Efeito dobrado
  pela porta dos fundos.

## 6. Criptografia como decisão numérica

### O modelo

Criptografia em auditoria é conta, não adjetivo. Três números decidem quase tudo:
quantos bits de incerteza o segredo tem, quanto custa testar um palpite e quanto tempo
a defesa compra.

**Entropia em bits.** Um segredo sorteado de forma uniforme entre N possibilidades tem
log2(N) bits. Cada bit a mais dobra o trabalho de quem chuta.

| Segredo | Possibilidades | Bits |
|---|---|---|
| PIN de 4 dígitos | 10^4 | cerca de 13,3 |
| Senha de 8 letras minúsculas sorteadas | 26^8 | cerca de 37,6 |
| Senha de 12 caracteres entre 62 símbolos sorteados | 62^12 | cerca de 71,5 |
| Token de 16 bytes aleatórios | 2^128 | 128 |
| Token de 32 bytes aleatórios | 2^256 | 256 |

Atenção: senha escolhida por pessoa não é sorteio uniforme. A conta acima é o teto do
espaço, não a força real de uma senha humana. Por isso senha pede hash lento e limite
de tentativas, e token de máquina pede bytes aleatórios de verdade.

**Custo de quebra.** Tempo para varrer o espaço = possibilidades divididas por
palpites por segundo. Em média, acerta na metade do caminho.

```text
espaço de 2^40, atacante a 10^10 palpites por segundo:
  varredura inteira = 1,1 x 10^12 / 10^10 = cerca de 110 segundos
  tempo médio até acertar = cerca de 55 segundos

espaço de 2^64, atacante a 10^12 palpites por segundo:
  varredura inteira = 1,8 x 10^19 / 10^12 = 1,8 x 10^7 segundos
  isso é cerca de 213 dias; tempo médio, cerca de 107 dias
```

A leitura de auditoria é direta: segredo curto com verificação rápida cai em minutos
quando o banco vaza. A defesa é aumentar o espaço, encarecer cada palpite, ou os dois.

**Hash lento para senha, hash rápido para o resto certo.** Senha humana tem espaço
pequeno, então cada palpite tem de custar caro: Argon2id, bcrypt ou scrypt, com sal
único por usuário e custo medido no servidor de verdade (a meta prática é cada
verificação levar uma fração de segundo, sem derrubar o login legítimo). Hash rápido
(SHA-256 e família) é para dado que já nasce com entropia alta, como token de 32 bytes
guardado como resumo, e para integridade. Usar hash rápido em senha é entregar o
espaço pequeno com palpite barato.

**Nonce e IV.** Cifra autenticada (AES-GCM, ChaCha20-Poly1305) pede nonce único por
chave e por mensagem. Reusar nonce com a mesma chave quebra a garantia da cifra, mesmo
com algoritmo bom. Nonce não é segredo, mas tem de ser único e, quando sorteado, vir
de gerador criptográfico.

**Tempo constante.** Comparar token, código ou resumo com igualdade comum vaza pelo
tempo: a comparação para no primeiro byte diferente, e quem mede muitas respostas
descobre o segredo byte a byte. Compare com função de tempo constante da plataforma
(ex.: `timingSafeEqual` no Node, `hash_equals` no PHP, `hmac.compare_digest` no
Python), sempre sobre valores do mesmo tamanho, em geral resumos.

**Proibidos nomeados.** Estes não são "fracos, mas talvez sirvam". Em auditoria, são
achado quando aparecem no uso indicado:

- **MD5 e SHA1 para senha:** rápidos demais e, no caso do MD5 e do SHA1, com colisões
  conhecidas. Senha pede hash lento com sal.
- **DES:** chave efetiva de 56 bits, espaço varrível com hardware comum. Não cifra dado
  novo.
- **ECB:** modo que cifra blocos iguais em blocos iguais e desenha o padrão do dado
  cifrado. Não esconde estrutura.
- **Math.random para token:** gerador feito para sorteio comum, previsível para quem
  observa saídas. Token, código e nonce pedem gerador criptográfico da plataforma
  (ex.: `crypto.randomBytes` no Node, `secrets` no Python, `random_bytes` no PHP).

### Como vira teste

- Gere dois tokens e dois códigos seguidos e confira tamanho, alfabeto e diferença.
  Token curto demais reprova pela conta de bits, sem precisar atacar.
- Procure os proibidos pelo nome no código e confirme o uso: MD5 em checksum de arquivo
  público é conversa diferente de MD5 em senha. O achado nomeia o uso.
- Meça o custo do hash de senha no ambiente de teste: tempo de uma verificação e
  parâmetros gravados junto do resumo. Custo baixo demais é número, não opinião.
- Confira a comparação de token e a origem do nonce por leitura, e registre o trecho.

```js
// Conta rápida de auditoria para token em hexadecimal:
// cada caractere hex carrega 4 bits. Token de 16 caracteres = 64 bits.
// Token de 64 caracteres = 256 bits. O tamanho escrito no código já entrega a conta.
```

### Contraexemplo

- Código de recuperação de 6 dígitos sem expiração curta e sem limite de tentativas:
  espaço de 10^6, cerca de 20 bits. Com tentativas livres, a conta fecha a favor do
  atacante mesmo com código "aleatório".
- Senha guardada com SHA-256 e sal: o sal impede tabela pronta, mas o palpite continua
  barato. Sal não substitui hash lento.
- Token forte comparado com igualdade comum em rota que responde rápido e sem limite:
  entropia alta, vazamento por tempo aberto. As duas metades da defesa importam.

## 7. Limites numéricos, complexidade e DoS algorítmico

### O modelo

Toda entrada externa tem um número máximo legítimo. Sem esse número escrito e aplicado
antes do trabalho pesado, quem escolhe o tamanho do trabalho é o atacante. No modelo
de invariantes, cada entrada declarada carrega o limite do seu tipo: `maxLength` para
texto e arquivo, `maxItems` para lista, `maxDepth` e `maxLength` para objeto,
`timeoutMs` para operação e requisição, `maximo` para número. O validador reprova
entrada declarada sem o limite do tipo.

Complexidade é a outra metade: não basta o tamanho, importa como o custo cresce com
ele. Custo quadrático com entrada de tamanho n faz n ao quadrado operações. Com n igual
a 100 mil, isso é 10 bilhões de operações a partir de uma requisição só. Os padrões
que o auditor procura:

- **Regex com backtracking catastrófico:** padrão com repetição aninhada sobre texto
  que quase casa faz o motor tentar combinações em explosão. Pior quando o padrão vem
  do cliente. Defesa: limite de tamanho, padrão fixo e simples, timeout onde a
  plataforma permite.
- **Laço sobre lista sem teto:** importar, processar ou enviar item a item sem
  `maxItems` transforma tamanho de lista em tempo de servidor.
- **Objeto aninhado sem profundidade:** JSON ou XML fundo demais estoura pilha de
  parser recursivo. Defesa: `maxDepth` conferido no parse ou logo depois dele.
- **Descompactação sem teto de saída:** arquivo pequeno que expande para gigabytes.
  O limite que importa é o tamanho depois de expandir, não só o do upload.
- **Consulta sem paginação:** listar tudo sem teto de página devolve a tabela inteira
  para quem pede. Teto aplicado no servidor, nunca só no cliente.
- **Trabalho caro por requisição sem orçamento:** gerar relatório, redimensionar
  imagem ou chamar serviço pago sem limite de taxa e sem timeout multiplica custo.

A conta de auditoria é sempre a mesma: qual é o maior trabalho que uma requisição
sozinha consegue pedir, e esse número foi escolhido pelo dono do sistema ou pelo
atacante?

### Como vira teste

- Envie a entrada no limite declarado e uma unidade acima: no limite passa, acima é
  recusada com erro claro e sem trabalho pesado feito.
- Meça tempo e memória com a maior entrada legítima em ambiente de teste. Número
  medido entra no relatório. Sensação de lentidão não entra.
- Para regex e parser, use corpus de entradas quase válidas e profundas (Ref. 87,
  fuzzing com timeout) e registre a pior entrada encontrada.

```text
entrada declarada: importar itens, maxItems = 50
teste 1: 50 itens, aceito
teste 2: 51 itens, recusado antes de processar
teste 3: 100000 itens, recusado antes de processar, resposta rápida
```

### Contraexemplo

- Limite só no front: o campo aceita 200 caracteres na tela e a API aceita 10 milhões.
  O limite que vale é o do servidor.
- Limite conferido depois do parse pesado: recusar o JSON gigante depois de já ter
  gasto memória e tempo com ele não protege nada. Tamanho se confere na borda.
- Teto de página que o cliente pode aumentar por parâmetro sem máximo no servidor.
  `limite=1000000` na query desfaz a paginação inteira.

## 8. Parser diferencial e canonicalização

### O modelo

Parser diferencial é quando dois leitores entendem a mesma entrada de jeitos
diferentes, e a segurança foi conferida em um deles enquanto o efeito acontece no
outro. O validador enxerga uma coisa, o banco, o sistema de arquivos, o navegador ou o
serviço seguinte enxerga outra.

Canonicalização é o antídoto: transformar a entrada numa forma única e normal antes de
decidir, e usar essa mesma forma na decisão e no uso. Decidir sobre uma forma e usar
outra é o defeito inteiro.

Terrenos clássicos do diferencial:

- **URL e caminho:** codificação dupla (`%252e%252e`), barra invertida, ponto e barra
  em sequência, caminho que sobe de pasta depois de decodificado. Defesa: decodificar
  uma vez, normalizar o caminho final e conferir que ele ficou dentro da pasta base.
- **Unicode:** caracteres que parecem iguais e não são, formas compostas e decompostas
  do mesmo acento, caixa alta e baixa em e-mail e nome de usuário. Defesa: normalizar
  (forma NFC, caixa baixa onde a regra manda) antes de comparar e de gravar a chave
  única.
- **JSON:** chave duplicada no mesmo objeto, número gigante que perde precisão, tipo
  que muda entre leitores (texto que vira número em um e continua texto em outro).
  Defesa: um parser só, schema com tipos conferidos, rejeitar duplicidade quando a
  plataforma permite.
- **Extensão e tipo de arquivo:** nome que termina em extensão permitida e conteúdo de
  outro tipo, nome com extensão dupla, tipo declarado pelo cliente. Defesa: conferir
  conteúdo, gravar com nome gerado pelo servidor e servir fora do domínio principal
  quando for upload de usuário.
- **E-mail e identificador:** espaços nas pontas, mais e apelido, domínio em outra
  codificação. A conta única tem de ser única na forma canônica, ou a mesma pessoa
  ganha duas contas e a regra de unicidade vira enfeite.

### Como vira teste

- Monte um corpus diferencial: a mesma entrada escrita de vários jeitos que deveriam
  significar a mesma coisa, e confira se decisão e efeito tratam todos igual.
- Para caminho, tente subir de pasta com cada codificação e confira o caminho final
  normalizado, não a entrada crua.
- Para unicidade, cadastre a forma canônica e depois cada variante. Segunda conta
  criada com variante é contraexemplo pronto.

```text
corpus para caminho de arquivo:
  ../segredo.txt
  ..%2fsegredo.txt
  %2e%2e%2fsegredo.txt
  ..%252fsegredo.txt
  ....//segredo.txt
esperado: todos recusados ou todos resolvidos dentro da pasta base, sem exceção
```

### Contraexemplo

- Conferir a extensão antes de decodificar o nome: o validador vê `.png`, o sistema de
  arquivos grava outra coisa depois da decodificação.
- Comparar e-mail sem normalizar caixa e espaços: a regra de conta única existe no
  papel e a segunda conta entra pela variante.
- Validar a URL com um parser e buscar com outro cliente que interpreta diferente:
  o bloqueio de rede interna foi conferido num endereço e a busca foi para outro.

## 9. Fechamento: da regra ao achado defensável

Para cada modelo desta ref, o registro mínimo no relatório é o mesmo:

1. A invariante escrita, com ator, ação, objeto, estado e limite quando couber.
2. O contraexemplo concreto: entrada, ordem de execução ou caminho que quebra a regra,
   com arquivo e linha.
3. A prova: teste executado com autorização (Ref. 87), ou a declaração honesta de que
   a prova foi só leitura e o veredito reflete isso.
4. O impacto em linguagem do dono: quem ganha o quê, de quem, em qual escala.
5. A correção que fecha a classe inteira, não só o ponto achado: corte no grafo,
   fecho conferido, transição proibida recusada, limite na borda, operação atômica.

E o limite continua valendo no fechamento: regra bem escrita e validador verde provam
que o desenho foi pensado sem contradição declarada. Não provam que o código cumpre o
desenho. Quem prova cumprimento é teste executável no projeto auditado, com
autorização, dado sintético e registro no selo. Formal pesado, com TLA+ e SMT, fica
para o DEEP futuro. Até lá, invariante clara mais contraexemplo provado é a barra.
