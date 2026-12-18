# Ref. 82 — Fonte 14 (segurança): conceitos e regras por capítulo — F14-01 a F14-06

> Síntese própria a partir de sumários públicos legítimos (Ref. 81). Cada linha: capítulo/tema → conceito/regra → checagem na auditoria. Técnica ofensiva só com autorização e escopo escritos; sem isso, leitura defensiva.

## F14-01 — *Manual do Hacker* (Pruteanu, Novatec 2019) — 13 de 13 capítulos

| # | Capítulo | Conceito/regra | Checagem |
|---|---|---|---|
| 1 | Introdução ao ataque de aplicações web | Pentest começa por regras da campanha: escopo, comunicação, privacidade e limpeza combinados antes do primeiro teste. | Existe autorização/escopo escritos, canal de comunicação, regra de privacidade e plano de limpeza? Sem isso, não testar. |
| 2 | Descoberta eficaz | Mapear o alvo antes de atacar; payload muda de efeito conforme o contexto (poliglota, ofuscação). | Superfície mapeada (hosts, conteúdo, CMS) e entrada testada em cada contexto de saída, não só um. |
| 3 | Frutos ao alcance das mãos | Rede e credencial fraca/adivinhável abrem a porta antes da falha exótica. | Serviços expostos, credencial padrão/fraca e rota de entrada óbvia conferidos primeiro. |
| 4 | Força bruta avançada | Password spraying e dados públicos (metadados, redes) alimentam ataque distribuído que escapa de bloqueio simples. | Rate limit por conta e por origem, MFA, política de senha e metadado público vazando estrutura. |
| 5 | Ataques de inclusão de arquivos | LFI/RFI e upload mal controlado viram execução remota. | Inclusão só de caminho fixo/allowlist; upload com tipo, destino e execução bloqueados no servidor. |
| 6 | Exploração de falhas out-of-band | Falha cega se confirma por canal lateral (DNS/HTTP externo, inferência), não pela resposta direta. | SSRF/XXE/injeção cega testados com canal de confirmação autorizado; egress do servidor controlado. |
| 7 | Testes automatizados | Automação (proxy estendido, Autorize, sqlmap) amplia cobertura, mas quem decide é o método. | Autorização testada objeto a objeto (IDOR/BOLA) com duas contas; scanner nunca é a prova sozinho. |
| 8 | Serialização mal-intencionada | Desserializar dado não confiável é executar intenção do atacante. | Nenhum objeto serializado de origem externa sem assinatura/validação; protocolo próprio auditado. |
| 9 | Ataques do lado do cliente na prática | SOP/CORS, XSS (refletido/persistente/DOM), CSRF e engenharia social atacam o navegador e a pessoa. | CORS por allowlist, saída codificada por contexto, token anti-CSRF, cookie com flags, CSP. |
| 10 | Ataques do lado do servidor na prática | XXE, SSRF e vazamento interno escalam para RCE e shell. | Parser XML sem entidade externa; requisição do servidor só para destino permitido; erro sem vazamento. |
| 11 | Atacando APIs | API concentra autenticação (básica, chave, bearer, JWT) e cada idiossincrasia vira bypass. | JWT com algoritmo fixo e assinatura conferida, chave com escopo/rotação, objeto autorizado por dono. |
| 12 | Atacando um CMS | CMS (WordPress etc.) cai por plugin/tema desatualizado e persistência plantada. | Inventário de CMS/plugins/temas com versão e atualização; arquivo estranho e conta órfã procurados. |
| 13 | Invadindo containers | Container mal isolado vira escada para o host e para a rede interna. | Container sem privilégio, sem socket do host, rede segmentada, imagem mínima e atualizada. |

## F14-02 — *A Revolução da IA na Cibersegurança* (Diógenes Augusto Junior, Literare 2026) — 12 de 12 temas públicos; capítulos não confirmados

| # | Tema confirmado | Conceito/regra | Checagem |
|---|---|---|---|
| 1 | LLMs e agentes na defesa | IA amplia capacidade humana e automatiza defesa; não substitui julgamento. | Onde agente decide/age, há humano responsável, limite de ação e registro auditável? |
| 2 | Multimodalidade | Texto, áudio, vídeo e imagem entram no mesmo fluxo de análise — e de ataque. | Cada modalidade de entrada é tratada como dado não confiável, com validação própria. |
| 3 | CyberGuardian (robô conceitual) | Agente defensivo conceitual: monitorar, analisar e responder com escopo definido. | Agente de segurança tem escopo, permissão mínima e kill switch; sem autonomia aberta. |
| 4 | Deepfakes | Mídia sintética quebra confiança visual/áudio como prova de identidade. | Aprovação sensível não depende só de voz/vídeo; canal de confirmação independente. |
| 5 | Injeção de prompt | Instrução escondida em dado tenta comandar o modelo/agente. | Conteúdo externo é dado, nunca instrução; ferramenta do agente exige confirmação para ação sensível. |
| 6 | Vieses | Modelo enviesado produz decisão injusta e ponto cego de defesa. | Saída que afeta pessoa é revisável e contestável; viés conhecido registrado. |
| 7 | Alucinações | Modelo inventa com confiança; afirmação de IA não é evidência. | Achado gerado por IA só vira `confirmed` com prova reproduzível fora do modelo. |
| 8 | Shadow AI | IA usada sem inventário vaza dado e escapa da governança. | Inventário de ferramentas/modelos de IA em uso, com dono e dado permitido por ferramenta. |
| 9 | Hardening | Endurecer configuração de modelo, agente e integração reduz superfície. | Chave com escopo mínimo, ambiente isolado, log de prompts/ações sensíveis sem vazar segredo. |
| 10 | Governança de IA | Uso de IA precisa de regra, dono, risco aceito e revisão periódica. | Política de IA vigente, responsável nomeado e revisão datada. |
| 11 | Privacidade e Private AI | Dado sensível pede processamento privado/minimizado. | Dado pessoal enviado a modelo é minimizado, com base legal e retenção declaradas (LGPD). |
| 12 | Agent Harness e ética | Agente precisa de arreio: limites, testes e ética operacional. | Agente testado contra abuso (prompt injection, exfiltração, ação fora do escopo) antes de produção. |

## F14-03 — *Black Hat Python*, 2ª ed. (Seitz e Arnold, No Starch 2021) — 11 de 11 capítulos

| # | Capítulo | Conceito/regra | Checagem |
|---|---|---|---|
| 1 | Preparando o ambiente Python | Ambiente de teste isolado e higiene de código vêm antes da ferramenta. | Teste só em ambiente autorizado/isolado; script de auditoria versionado e revisável. |
| 2 | Ferramentas básicas de rede | Cliente/servidor TCP/UDP e proxy mostram o que a aplicação realmente troca. | Tráfego sensível cifrado e autenticado; serviço exposto sem necessidade é achado. |
| 3 | Escrevendo um sniffer | Quem vê o tráfego em claro lê credencial e sessão. | Nada sensível em claro na rede; segmentação e criptografia em trânsito conferidas. |
| 4 | Dominando a rede com Scapy | Pacote forjado (ARP etc.) redireciona tráfego de quem confia na rede local. | Defesa não depende de rede local confiável; TLS com validação de certificado em tudo. |
| 5 | Hackery web | Automação web (scraping, força bruta de diretório, fuzzing) encontra o que clique manual não vê. | Rate limit, enumeração e mensagem de erro não entregam mapa do sistema. |
| 6 | Estendendo o Burp Proxy | Proxy estendido automatiza teste repetitivo com critério do auditor. | Teste automatizado registrado e reproduzível; resultado validado à mão antes de `confirmed`. |
| 7 | Comando e controle via GitHub | Canal legítimo pode carregar comando e exfiltração. | Egress controlado; conta/repo comprometido não vira canal silencioso (alerta e rotação). |
| 8 | Tarefas comuns de trojan no Windows | Persistência e coleta moram em mecanismo legítimo do sistema. | Autostart, tarefa agendada e serviço auditados; EDR/registro de execução presentes. |
| 9 | Diversão com exfiltração/Internet Explorer | Dado sai por canal improvável quando o óbvio está fechado. | DLP/egress por destino e volume; navegador legado fora do ambiente. |
| 10 | Escalação de privilégio no Windows | Serviço/token mal configurado entrega privilégio maior. | Serviço com conta mínima, token protegido, patch e permissão de arquivo conferidos. |
| 11 | Forense ofensiva automatizada | Memória guarda segredo e prova; automatizar análise acelera resposta. | Segredo não fica em memória além do uso; plano de resposta com coleta de evidência definida. |

## F14-04 — *Hacking: A Arte da Exploração*, 2ª ed. (Erickson, No Starch 2008) — 8 de 8 capítulos

Nota de frescor: 2008, x86/32 bits e WEP são história; o valor é o fundamento. Complemento atual obrigatório (Ref. 81, regra 3).

| # | Capítulo | Conceito/regra | Checagem |
|---|---|---|---|
| 0x100 | Introdução | Hacking é entender como o sistema funciona por dentro, não decorar ferramenta. | Auditoria explica causa raiz de cada achado, não só o sintoma. |
| 0x200 | Programação | Memória, ponteiro, string e segmento explicam onde o programa quebra. | Código nativo sem função insegura de string; fronteira de buffer conferida. |
| 0x300 | Exploração | Overflow e format string transformam dado em controle de execução. | Entrada com tamanho/formato validados; compilação com proteções (canário, PIE, RELRO). |
| 0x400 | Redes | Socket, sniffing, DoS, hijacking e port scan mostram a rede como superfície. | Porta/serviço mínimo exposto; sessão não sequestrável por previsibilidade. |
| 0x500 | Shellcode | Código injetado executa com o privilégio do processo vítima. | Processo com privilégio mínimo e sandbox; memória de dado não executável (NX/DEP). |
| 0x600 | Contramedidas | Defesa em camadas: detectar, endurecer, pilha não executável — e cada uma tem contorno conhecido. | Nenhuma defesa única é tratada como suficiente; camada testada, não só declarada. |
| 0x700 | Criptologia | Cripto fraca/quebrada (senha, WEP) cai por matemática e por implementação. | Algoritmo e modo atuais, chave gerada e guardada direito, senha com hash lento e salt. |
| 0x800 | Conclusão | Curiosidade com ética: entender para defender. | Escopo/autorização escritos em todo teste ofensivo; achado reportado com correção. |

## F14-05 — *A Arte da Invisibilidade* (Mitnick com Vamosi, Little, Brown 2017) — introdução + 16 de 16 capítulos

| # | Parte | Conceito/regra | Checagem |
|---|---|---|---|
| Intro | Hora de desaparecer | Privacidade é grau escolhido e mantido, não estado binário. | Produto declara o que coleta e o usuário controla o grau de exposição. |
| 1 | Sua senha pode ser quebrada | Senha fraca/reusada cai; gerenciador e MFA mudam o jogo. | Política de senha, MFA, bloqueio progressivo e vazamento de credencial monitorado. |
| 2 | Quem mais lê seu e-mail | E-mail em claro e conta de e-mail fraca comprometem tudo que reseta por ele. | Conta de e-mail com MFA; reset de senha não depende de um único canal fraco. |
| 3 | Escuta telefônica 101 | Comunicação pode ser interceptada em vários pontos do caminho. | Canal sensível cifrado de ponta a ponta quando o risco pede; metadado considerado. |
| 4 | Sem criptografia, sem equipamento | Criptografia é pré-requisito, não extra. | Dado sensível cifrado em trânsito e em repouso, com chave fora do dado. |
| 5 | Agora você me vê, agora não | Anonimato de rede (Tor/VPN) tem limite e custo de usabilidade. | Promessa de anonimato do produto é honesta sobre limite e registro. |
| 6 | Cada clique seu, eu estarei observando | Rastreamento web monta perfil sem o usuário perceber. | Tracker de terceiro inventariado, consentimento real e minimização (LGPD). |
| 7 | Pague ou então | Ransomware/extorsão prospera sem backup testado. | Backup isolado, versionado e restauração testada com data registrada. |
| 8 | Acredite em tudo, não confie em nada | Engenharia social explora confiança; verificar é o antídoto. | Pedido sensível exige verificação por canal independente; equipe treinada e testada. |
| 9 | Você não tem privacidade? Supere | Dado entregue a serviço vira ativo de terceiro. | Compartilhamento com terceiro declarado, mínimo e revogável. |
| 10 | Você pode correr, mas não se esconder | Identidade se vaza por correlação de rastros pequenos. | Identificador desnecessário não é coletado nem exposto em URL/log. |
| 11 | Não compartilhe minha localização | Localização é dado sensível contínuo. | Permissão de localização mínima, por finalidade, com desligamento fácil. |
| 12 | A internet da vigilância | IoT insegura vigia e vira porta de entrada. | Dispositivo conectado com senha trocada, firmware atualizado e rede segmentada. |
| 13 | O que seu chefe não quer que você saiba | Ambiente de trabalho monitora; política clara protege os dois lados. | Monitoramento declarado em política; dado pessoal do funcionário minimizado. |
| 14 | Anonimato é trabalho duro | Um deslize desfaz o anonimato inteiro. | Fluxo que promete privacidade é testado ponta a ponta contra vazamento por deslize. |
| 15 | O FBI sempre pega seu homem | Rastro persistente vence anonimato improvisado. | Retenção de log/dado com prazo e apagamento real (LGPD). |
| 16 | Dominando a arte da invisibilidade | Privacidade se mantém por hábito e revisão, não por ferramenta única. | Revisão periódica de exposição com dono e data. |

## F14-06 — *The Web Application Hacker's Handbook*, 2ª ed. (Stuttard e Pinto, Wiley 2011) — 21 de 21 capítulos

Nota de frescor: 2011, sem terceira edição; a PortSwigger declara a Web Security Academy como sucessora. Método continua cânone; técnica se confere na Academy/OWASP atuais antes de virar achado.

| # | Capítulo | Conceito/regra | Checagem |
|---|---|---|---|
| 1 | (In)segurança de aplicações web | O problema central: usuário pode enviar entrada arbitrária. | Toda entrada é não confiável até prova contrária no servidor. |
| 2 | Mecanismos centrais de defesa | Acesso, entrada, atacante e gestão da aplicação são as quatro frentes de defesa. | Autenticação/sessão/autorização, validação, log/alerta e patch têm dono e teste. |
| 3 | Tecnologias de aplicações web | HTTP, codificação e funcionalidade escondem onde o dado muda de significado. | Codificação/canonicalização conferidas em cada fronteira. |
| 4 | Mapeando a aplicação | Sem mapa de conteúdo, entrada e superfície, teste é chute. | Ledger de rotas/entradas/tecnologias antes da caça. |
| 5 | Contornando controles do cliente | Controle só no cliente é sugestão, não defesa. | Preço, permissão e validação repetidos no servidor. |
| 6 | Atacando autenticação | Falha de desenho e de implementação derrubam login. | Recuperação, enumeração, força bruta e MFA testados como fluxo inteiro. |
| 7 | Atacando gestão de sessão | Token previsível/mal tratado é identidade emprestada. | Token aleatório, rotacionado, expirado e invalidado no logout/troca de senha. |
| 8 | Atacando controles de acesso | Autorização ausente em objeto/função é a falha mais comum e grave. | Cada objeto/função autorizado por dono e papel, testado com duas contas. |
| 9 | Atacando armazenamentos de dados | Injeção nasce de misturar dado com comando/consulta. | Consulta parametrizada em tudo; erro de banco não vaza estrutura. |
| 10 | Atacando componentes de back-end | OS, arquivo, e-mail e serviço interno recebem entrada do usuário. | Comando/arquivo só com allowlist; SSRF e path traversal testados. |
| 11 | Atacando lógica da aplicação | Regra de negócio quebrada não aparece em scanner. | Fluxo crítico testado fora de ordem, repetido e com valor limite/negativo. |
| 12 | Atacando usuários: XSS | Saída sem codificação executa script na vítima. | Codificação por contexto e CSP como segunda camada. |
| 13 | Atacando usuários: outras técnicas | CSRF, redirecionamento, clickjacking e injeção de cabeçalho atacam pelo navegador. | Token anti-CSRF, destino de redirect em allowlist, frame protegido. |
| 14 | Automatizando ataques customizados | Automação sob medida encontra o que genérico perde. | Fuzzing/enumeração com critério e validação manual do resultado. |
| 15 | Explorando vazamento de informação | Erro, comentário e metadado entregam o mapa ao atacante. | Erro genérico ao usuário, detalhe só em log protegido. |
| 16 | Atacando aplicações nativas compiladas | Cliente compilado também é superfície (buffer, engenharia reversa). | Segredo não mora no cliente; entrada nativa validada. |
| 17 | Atacando arquitetura da aplicação | Confiança mal colocada entre camadas vira caminho de ataque. | Fronteira de confiança desenhada e cada travessia autenticada/autorizada. |
| 18 | Atacando o servidor de aplicação | Servidor/framework desatualizado ou mal configurado entrega a aplicação. | Versão suportada, configuração endurecida e superfície administrativa fechada. |
| 19 | Achando vulnerabilidades no código-fonte | Ler código confirma causa e acha o que teste externo não alcança. | Revisão de código nas fronteiras (entrada, autorização, segredo, cripto). |
| 20 | Kit de ferramentas do hacker web | Ferramenta amplia método; scanner tem limite conhecido e declarado. | Limite de cada ferramenta registrado; achado de scanner validado. |
| 21 | Metodologia do hacker web | Mapear → analisar → testar, nesta ordem, sem pular etapa. | Gate USO TOTAL seguido; etapa pulada = auditoria incompleta declarada. |
