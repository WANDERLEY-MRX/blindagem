# Referência 66 — Cânone comentado: livros, autores, programadores e historiadores de cibersegurança (red team, blue team e além)

> **O que esta ref é:** repertório intelectual da blindagem — as obras, os autores e as linhagens que
> formaram AppSec, engenharia de segurança, criptografia, red team, blue team, DFIR, threat intel,
> segurança de IA, resiliência e história da computação. Cada verbete diz **o que ensina**, **como
> aplicar na auditoria** e **onde estão os limites/críticas**.
> **O que esta ref NÃO é:** fonte de achado nem autoridade acima da evidência do projeto. Livro não
> prova que o código auditado tem vulnerabilidade; o cânone gera **hipóteses**, **forma de prova** e
> **crítica** — quem decide é o traço no código (Fases 2–4 do `SKILL.md`). Citar obra de memória,
> página inventada ou edição não conferida é proibido.
> **Versão da curadoria:** 2026-12-18 (v5.0.0). Estado da arte e prazos legais ficam na Ref. 67;
> selo, ciclo de vida e prova executável na Ref. 68.

## Como usar (regra de ouro)

1. **Na Fase 1 (reconhecimento):** escolha 1–3 obras/linhas de pensamento que correspondam à
   superfície real (ex.: pagamento multi-tenant → Shostack/Tarandach para modelagem + Ousterhout/
   Kleppmann para acoplamento e dados + Ref. 56 para prova A×B).
2. **Na Fase 2 (caça):** transforme o ensinamento em pergunta verificável no código. Ex.: “qual é o
   principal de menor confiança e qual a fronteira que ele cruza?” (Anderson, Saltzer & Schroeder);
   “o dado de A aparece para B?” (getsentry/django-access-review, Ref. 56).
3. **Na Fase 4 (validação adversarial):** use a crítica da própria obra. Ex.: a taxonomia de “erro
   humano” de Dekker não é desculpa para culpar operador; o método de Shostack é sobre decisões de
   design, não sobre achar CVE; jornalismo de segurança (Zetter, Greenberg) descreve o mundo real,
   mas não substitui reprodução técnica.
4. **No relatório:** cite a obra só quando ela **mudou uma decisão** da auditoria (hipótese,
   rebaixamento, controle recomendado) — nunca como enfeite. Referência bibliográfica vai em seção
   própria ou nota, com autor, título, edição/ano conferidos.

**Regra de precedência:** `SKILL.md` > refs numeradas > cânone (esta ref). O cânone nunca sobrepõe
as âncoras vigentes (OWASP Top 10:2025, ASVS 5.0.0, NIST CSF 2.0, CVSS 4.0) nem o veredito baseado
em evidência. Onde o livro estiver desatualizado (ex.: criptografia pré-pós-quântica, web de 2011,
OWASP de anos anteriores), vale a fonte viva da Ref. 67.

---

## 1. Fundações de AppSec e segurança web

- **The Web Application Hacker's Handbook** — Dafydd Stuttard & Marcus Pinto, 2ª ed., Wiley, 2011.
  *Ensina:* metodologia de teste web (recon → mapeamento → auth/sessão → acesso → injeção → lógica),
  enumeração de fluxos e ataque a estado. *Na auditoria:* dá o esqueleto de ataque por fluxo
  (login, reset, upload, checkout) e a mentalidade de “como o atacante encadeia passos”. *Limite:*
  escrita antes de SPA/Server Actions/IA; não cobre OAuth/OIDC moderno nem LLM — usar Refs. 20/40/62.
- **The Tangled Web** — Michal Zalewski, No Starch Press, 2011.
  *Ensina:* por que a web é insegura por design (origens, cookies, SOP, CSP nascente, parsing
  confuso). *Na auditoria:* raciocina fronteiras do navegador (postMessage, iframe, cookies
  SameSite, Content-Type sniffing) sem acreditar em “só frontend resolve”. *Limite:* pré-CSP3/
  Trusted Types/Private Network Access; usar como lente de origens, não como especificação atual.
- **Web Application Security: Exploitation and Countermeasures for Modern Web Applications** —
  Andrew Hoffman, O'Reilly, 2020. *Ensina:* visão moderna de superfícies web (DOM, CSP, CSRF,
  CORS, SSRF) e defesa em camadas. *Na auditoria:* ponte prática entre o Hacker's Handbook e o stack
  atual. *Limite:* não é específico de Next.js 15/16 — para isso, Refs. 06–14.
- **Alice and Bob Learn Application Security** — Tanya Janca, Wiley, 2020.
  *Ensina:* SDLC de segurança em linguagem acessível (requisitos, ameaças, código seguro, testes,
  operação). *Na auditoria:* ajuda a explicar achado a time não-segurança e a montar o plano de
  correção (Ref. 68). *Limite:* introdutório; não substitui prova técnica.
- **Real-World Bug Hunting** — Peter Yaworski, No Starch Press, 2019; **Bug Bounty Bootcamp** —
  Vickie Li, No Starch Press, 2021. *Ensinam:* relatos reais de lógica de negócio, IDOR, XSS,
  SSRF, corrida e a economia de bug bounty. *Na auditoria:* inspiram cenários de abuso de lógica
  que o checklist não enumera (ex.: cupom, saldo, convite, e-mail change). *Limite:* relatos
  anonimizados e selecionados por “história boa” — não são base estatística de frequência.
- **Hacking APIs** — Corey Ball, No Starch Press, 2022. *Ensina:* enumeração, auth, autorização,
  rate limit, injeção e lógica em APIs REST/GraphQL/SOAP. *Na auditoria:* roteiro de inventário
  endpoint a endpoint (Fonte 2 §5) e testes de BOLA/BFLA. *Limite:* foco ofensivo; para prova
  automatizada/segura, usar escopo autorizado (Refs. 34/61).
- **The Browser Hacker's Handbook** — Wade Alcorn et al., Wiley, 2014. *Ensina:* ataque ao
  navegador e à fronteira browser↔origin (XSS, CSRF, clickjacking, extensões, postMessage).
  *Na auditoria:* detalha classes de cliente (Cloudflare CLIENT-SIDE.md). *Limite:* muito anterior
  a Trusted Types, COOP/COEP/CORP e frameworks modernos; usar a classe, não o payload.

## 2. Engenharia de segurança, arquitetura e design

- **Security Engineering** — Ross Anderson, 3ª ed., Wiley, 2020 (DOI 10.1002/9781119644682).
  *Ensina:* a melhor obra-síntese da disciplina: modelos de ameaça por contexto (bancos, saúde,
  telecom, aviação, privacidade, hardware), economia da segurança e falha de sistemas. *Na
  auditoria:* enquadra o ativo e o adversário real antes de olhar a linha de código; lembra que
  segurança é propriedade de sistema sociotécnico. *Limite:* a 3ª ed. é anterior à onda LLM/agentes
  e ao CRA; combinar com Refs. 40/67.
- **Threat Modeling: Designing for Security** — Adam Shostack, Wiley, 2014.
  *Ensina:* modelagem prática (STRIDE, árvores de ataque, ativos, fronteiras, trust boundaries) e
  como torná-la parte do design. *Na auditoria:* alimenta a Ref. 53 (diagrama, fronteiras,
  premissas, disposição de risco). *Limite:* STRIDE é catálogo de perguntas, não veredito; o livro
  antecede threat modeling contínuo em código/IA.
- **Threat Modeling: A Practical Guide for Developers** — Izar Tarandach & Matthew J. Coles,
  O'Reilly, 2020. *Ensina:* como fazer threat modeling que o time de desenvolvimento realmente
  usa (por feature, por fronteira, com notação leve). *Na auditoria:* encaixa perfil DIFF (“o que
  esta mudança toca?”) e a Ref. 53. *Limite:* não substitui teste de exploração nem medição de
  risco (Ref. 33/68).
- **Building Secure and Reliable Systems** — Heather Adkins, Betsy Beyer, Paul Blankinship, Piotr
  Lewandowski, Ana Oprea & Adam Stubblefield (Google SRE), O'Reilly, 2020 (online gratuito).
  *Ensina:* segurança e confiabilidade como o mesmo problema de engenharia: design, menor
  privilégio, recuperação, resposta a incidentes, trade-offs e mudança sustentável. *Na auditoria:*
  lentes de “o que acontece quando isto falha?” e “como recuperar sem cerimônia heroica”; base para
  condição excepcional (OWASP A10:2025) e para o plano de correção. *Limite:* contexto Google em
  escala; adaptar ao tamanho do projeto.
- **Secure by Design** — Dan Bergh Johnsson, Daniel Deogun & Daniel Sawano, Manning, 2019.
  *Ensina:* segurança na modelagem de domínio (tipos, invariantes, “tornar estados inválidos
  inexpressáveis”). *Na auditoria:* mostra quando a raiz é design de domínio (ex.: papel como
  string solta, preço como número sem moeda) e não uma checagem a mais. *Limite:* exemplos em
  Java/DDD; traduzir para a stack real.
- **A Philosophy of Software Design** — John Ousterhout, 2018 (2ª ed. 2021).
  *Ensina:* complexidade, interfaces profundas, ocultação de informação, acoplamento. *Na
  auditoria:* explica por que controles de segurança espalhados por handlers viram bypass; onde
  centralizar autorização/validação. *Limite:* não é livro de segurança — usar como lente de
  manutenibilidade e superfície de erro.
- **Designing Data-Intensive Applications** — Martin Kleppmann, O'Reilly, 2017.
  *Ensina:* dados em escala, transações, isolamento, replicação, consistência, formatos, fluxos.
  *Na auditoria:* isola falhas de isolamento multi-tenant, corrida (TOCTOU), IDOR por chave
  previsível, integridade em filas/eventos. *Limite:* denso; leitura dirigida por tópico.
- **Release It!** — Michael T. Nygard, 2ª ed., Pragmatic Bookshelf, 2018.
  *Ensina:* estabilidade e resiliência (circuit breaker, bulkhead, timeouts, falhas em cascata).
  *Na auditoria:* liga disponibilidade/segurança (DoS, exaustão, retry storm) e o desenho de
  fail-closed. *Limite:* padrões de infraestrutura clássica; adaptar a serverless/edge (Ref. 41).
- **Software Security: Building Security In** — Gary McGraw, Addison-Wesley, 2006; **The Security
  Development Lifecycle** — Michael Howard & Steve Lipner, Microsoft Press, 2006; **Agile
  Application Security** — Laura Bell, Michael Brunton-Spall, Rich Smith & Jim Bird, O'Reilly, 2017.
  *Ensinam:* como segurança entra no processo (requisitos, revisão, testes, gates, SDL, ciclos
  ágeis). *Na auditoria:* base do plano de correção e de prevenção (Ref. 68) e das recomendações
  de processo. *Limite:* SDL clássico antecede CI/CD e IA; Agile AppSec antecede GitHub Actions/
  supply chain de 2025–2026.

## 3. Criptografia

- **Serious Cryptography** — Jean-Philippe Aumasson, 2ª ed., No Starch Press, 2024.
  *Ensina:* fundamentos e prática de cripto moderna (AES, hashes, MACs, AEAD, curvas, TLS,
  cripto pós-quântica no panorama atual). *Na auditoria:* verifica uso real (modo, nonce, KDF,
  comparação, geração de chave) e relê escolhas contra o estado da arte. *Limite:* livro, não
  especificação; NIST FIPS 203/204/205 e IR 8547 mandam no detalhe (Ref. 67).
- **Real-World Cryptography** — David Wong, Manning, 2021.
  *Ensina:* cripto como aparece em sistemas (protocolos, identidades, mensageria, blockchain,
  pós-quântica introdutória), com exemplos de engenharia. *Na auditoria:* ponte entre teoria e
  biblioteca/uso real. *Limite:* alguns capítulos envelhecem rápido; conferir versão da biblioteca.
- **Cryptography Engineering** — Niels Ferguson, Bruce Schneier & Tadayoshi Kohno, Wiley, 2010.
  *Ensina:* engenharia de sistemas criptográficos (protocolos, geração de aleatoriedade, chaves,
  implementação segura) e a máxima “não invente protocolo”. *Na auditoria:* detecta nonce reuse,
  MAC-then-encrypt, Oracle, geração fraca e “homegrown crypto”. *Limite:* use como princípio; para
  algoritmos atuais, Aumasson + NIST.
- **Handbook of Applied Cryptography** — Alfred J. Menezes, Paul C. van Oorschot & Scott A.
  Vanstone, CRC Press, 1996 (disponível livre no site dos autores). *Ensina:* referência formal
  (matemática, primitivas, protocolos). *Na auditoria:* consulta pontual de definição. *Limite:*
  pré-pós-quântico e pré-TLS 1.3; não usar para escolher parâmetros atuais.
- **Applied Cryptography** — Bruce Schneier, 2ª ed., Wiley, 1996. *Ensina:* valor histórico —
  popularizou a criptografia aplicada; muitos “protocolos caseiros” perigosos ainda imitam seus
  exemplos. *Na auditoria:* referência histórica/cultural. *Limite:* **não usar** como recomendação
  técnica atual.
- **Liars and Outliers** — Bruce Schneier, Wiley, 2012; **Secrets and Lies** — Bruce Schneier,
  Wiley, 2000. *Ensinam:* segurança como confiança, incentivos e sistemas digitais inseguros.
  *Na auditoria:* enquadramento de risco, controle social/organizacional e por que “só tecnologia”
  não fecha o risco. *Limite:* ensaístico, não é método de auditoria.

## 4. Red team, pentest, ofensivo e análise de código

- **Red Team Development and Operations** — Joe Vest & James Tubberville, 2020
  (redteam.guide / edição própria). *Ensina:* como montar e operar red team (escopo, OPSEC,
  cobertura, adversary emulation, relatório para o defensor). *Na auditoria:* distingue pentest de
  red team e evita “teste heroico sem escopo”; alimenta a Ref. 61. *Limite:* não é guia de
  exploração passo a passo; para lab, consultar SecSkills (Ref. 61) com autorização.
- **The Pentester BluePrint** — Phillip L. Wylie & Kim Crawley, Wiley, 2020.
  *Ensina:* caminho de carreira e disciplina de pentest. *Na auditoria:* inspira a trilha de
  aprendizagem (Ref. 63). *Limite:* carreira, não metodologia de achado.
- **The Art of Software Security Assessment** — Mark Dowd, John McDonald & Justin Schuh,
  Addison-Wesley, 2006. *Ensina:* revisão de código por taint/análise manual, classes em C/C++,
  parsers, lógica e como provar. *Na auditoria:* forma de prova para falhas de memória/parsing e
  disciplina de revisão manual. *Limite:* forte em C/C++; traduzir as classes para TS/Python/Go etc.
- **Practical Reverse Engineering** — Bruce Dang, Alexandre Gazet & Elias Bachaalany, Wiley, 2014.
  *Ensina:* engenharia reversa para segurança (x86/x64/ARM, Windows, práticas). *Na auditoria:*
  enquadra achados de binário/reverse (Cloudflare MEMORY-SAFETY-AND-BINARY). *Limite:* obra
  introdutória/intermediária, não cobre ofuscação moderna nem Swift/Go/Rust; exige sandbox.
- **RTFM: Red Team Field Manual** — Ben Clark, 2013 (edição própria) — referência de comandos
  para ambiente autorizado. *Limite:* comandos envelhecem e podem ser destrutivos; jamais copiar
  sem adaptar, ler o efeito e ter autorização. Tratado como referência de campo, não como cânone
  conceitual.

## 5. Blue team, SOC, DFIR, malware, forense e threat intel

- **The Practice of Network Security Monitoring** — Richard Bejtlich, No Starch Press, 2013;
  **Applied Network Security Monitoring** — Chris Sanders & Jason Smith, Syngress, 2014.
  *Ensinam:* operação de NSM (sensores, captura, detecção, análise, ciclo de resposta) e
  organização de SOC. *Na auditoria:* base da Ref. 24 e do alinhamento de logs/telemetria; ajuda a
  distinguir “logs existem” de “dá para detectar”. *Limite:* técnicas de rede pré-cloud/zero-trust;
  complementar com telemetria de identidade/cloud/IaC.
- **Blue Team Handbook: Incident Response Edition** — Don Murdoch, 2014 (edição própria).
  *Ensina:* manual condensado de resposta a incidentes (triage, coleta, contenção, pós-incidente,
  métricas). *Na auditoria:* checklist operacional da Ref. 26. *Limite:* texto de campo, sem
  edição normativa; NIST SP 800-61r3 é a âncora oficial.
- **Incident Response & Computer Forensics** — Jason T. Luttgens, Matthew Pepe & Kevin Mandia,
  3ª ed., McGraw-Hill, 2014. *Ensina:* ciclo de resposta, coleta de evidência, forense Windows,
  rede, malware e relatório. *Na auditoria:* refina a Ref. 26 e a integridade de evidência (hash,
  cadeia de custódia — Ref. 68). *Limite:* Windows/forense clássica; cloud/containers/mobile exigem
  complementos.
- **The Art of Memory Forensics** — Michael Hale Ligh, Andrew Case, Jamie Levy & AAron Walters,
  Wiley, 2014. *Ensina:* análise de memória (Windows, Linux, macOS) e como artefatos voláteis
  provam execução/persistência. *Na auditoria:* forma de prova de comprometimento em DFIR (Ref. 26).
  *Limite:* requer imagem autorizada e ferramenta atualizada; não é para código de app.
- **Practical Malware Analysis** — Michael Sikorski & Andrew Honig, No Starch Press, 2012.
  *Ensina:* análise segura (estática/dinâmica), lab isolado, comportamento, IOCs, YARA. *Na
  auditoria:* base da Ref. 27 e do item #2 da Fonte 8 (YARA). *Limite:* malware moderno (fileless,
  LOTL, ransomware afiliado) evoluiu; sempre em sandbox isolado e autorizado.
- **Intelligence-Driven Incident Response** — Rebekah Brown & Scott J. Roberts, 2ª ed., 2023
  (1ª ed. O'Reilly, 2017). *Ensina:* ciclo de inteligência aplicado a IR (dissemination, PIR,
  attribution cautelosa, modelos de ator). *Na auditoria:* liga Ref. 25 (threat intel) e Ref. 26
  (DFIR), evitando “IOC sem contexto”. *Limite:* não transforma atribuição em certeza; indicadores
  são probabilísticos.
- **Psychology of Intelligence Analysis** — Richards J. Heuer Jr., CIA Center for the Study of
  Intelligence, 1999 (online gratuito); **Structured Analytic Techniques for Intelligence
  Analysis** — Richards J. Heuer Jr. & Randolph H. Pherson, CQ Press, 2010 (há edições posteriores).
  *Ensinam:* vieses cognitivos na análise, análise de hipóteses concorrentes (ACH), red teaming
  mental e como testar hipótese em vez de confirmá-la. *Na auditoria:* fundamenta a **validação
  adversarial** (Fase 4) e a Ref. 44 (falso positivo): listar hipóteses rivais e evidência que as
  refuta. *Limite:* inteligência estatal não é auditoria de código; converter o método, não a
  parafernália.

## 6. Segurança de IA, LLM e agentes

- **Not with a Bug, But with a Sticker** — Ram Shankar Siva Kumar & Hyrum Anderson, Wiley, 2023
  (prefácio de Bruce Schneier). *Ensina:* ataques a sistemas de ML (envenenamento, adversarial
  examples, evasão, supply chain de modelo) e respostas de “red team de ML”. *Na auditoria:* base
  conceitual para a Ref. 40 e para distinguir falha de modelo de falha de aplicação LLM. *Limite:*
  pré-era de agentes com ferramentas; complementar com OWASP LLM 2026/Agentic 2026 e MITRE ATLAS
  (Ref. 67).
- **The Alignment Problem** — Brian Christian, W. W. Norton, 2020; **Human Compatible** — Stuart
  Russell, Viking, 2019; **Superintelligence** — Nick Bostrom, Oxford University Press, 2014.
  *Ensinam:* alinhamento, valores, controle, especificação e riscos de sistemas cada vez mais
  capazes. *Na auditoria:* ajudam a nomear risco de **excesso de agência** e de **objetivo mal
  especificado** (LLM03:2026, ASI01/ASI10) sem soar ficção científica e sem substituir o teste
  concreto do fluxo de ferramentas/permissões. *Limite:* filosofia/teoria de longo prazo; não são
  checklist de aplicação — para isso, Ref. 40 e Ref. 62.
- **Cânone vivo de IA (documentos, não livros):** OWASP Top 10 for LLM Applications 2026
  (LLM01–LLM10, publicado em agosto/2026), OWASP Top 10 for Agentic Applications 2026
  (ASI01–ASI10, dezembro/2025), NIST AI 100-2e2025 (março/2025), MITRE ATLAS v2026.11
  (27/11/2026), NIST AI RMF (2023) e perfil generativo (NIST AI 600-1, 2024). *Na auditoria:*
  citar ID **com nome** (as edições renumeram; ex.: System Prompt Leakage 2025 → Hidden Context
  Exposure 2026) e conferir a versão vigente. *Limite:* documentos vivos mudam; constam da matriz
  de frescor da Ref. 67.

## 7. Resiliência, erro humano, decisão e fator humano

- **Normal Accidents** — Charles Perrow, Basic Books, 1984. *Ensina:* acidentes como propriedade
  de sistemas complexos e acoplados (interações inesperadas, opacidade). *Na auditoria:* pergunta
  onde o sistema combina complexidade + acoplamento + pressa; orienta recomendações de design e
  recuperação. *Limite:* teoria organizacional; não é fórmula de risco de software.
- **The Field Guide to Understanding 'Human Error'** — Sidney Dekker, 3ª ed., Ashgate, 2014 (há
  edição posterior pela Ashgate/CRC). *Ensina:* “erro humano” como sintoma de desenho e contexto,
  não causa-raiz; segurança como capacidade de adaptação. *Na auditoria:* evita recomendação
  preguiçosa do tipo “treinar o usuário” quando o fluxo induz erro (ex.: confirmação ambígua,
  default perigoso). *Limite:* visão de segurança operacional; não desculpa negligência
  individual comprovada.
- **Resilience Engineering: Concepts and Precepts** — Erik Hollnagel, David D. Woods & Nancy G.
  Leveson (eds.), Ashgate, 2006. *Ensina:* resiliência (antecipar, monitorar, responder,
  aprender) e engenharia de sistemas seguros. *Na auditoria:* base de defesa em profundidade e
  continuidade (Ref. 65). *Limite:* coletânea acadêmica; exige tradução para o contexto do app.
- **Engineering a Safer World** — Nancy G. Leveson, MIT Press, 2011. *Ensina:* STAMP/STPA — segurança
  como problema de controle e restrições, não de falha de componente isolado. *Na auditoria:* boa
  lente para sistemas sociotécnicos/IA (controles, perdas, acidentes) na Ref. 53. *Limite:* método
  formal de sistemas; não substitui revisão de código.
- **The Checklist Manifesto** — Atul Gawande, Metropolitan Books, 2009. *Ensina:* por que
  checklists funcionam (e falham) em sistemas complexos e como escrevê-las. *Na auditoria:*
  justifica o gate USO TOTAL e sua regra de N/A justificado — checklist existe para evitar
  omissão, não para virar teatro. *Limite:* medicina/cirurgia; não é método de segurança.
- **Thinking, Fast and Slow** — Daniel Kahneman, Farrar, Straus and Giroux, 2011; **Influence: The
  Psychology of Persuasion** — Robert B. Cialdini, 1984 (edição expandida 2021).
  *Ensinam:* vieses e heurísticas; gatilhos de influência e persuasão. *Na auditoria:* explicam
  por que “parece seguro” engana; apoiam análise de engenharia social/phishing (Ref. 38) e
  revisão adversarial. *Limite:* psicologia geral, sem validade automática para todo contexto de
  segurança; não diagnosticar pessoas.
- **Thinking in Systems** — Donella H. Meadows, Chelsea Green, 2008; **The Black Swan** e
  **Antifragile** — Nassim Nicholas Taleb, Random House, 2007/2012. *Ensinam:* estoques/fluxos,
  atrasos, alavancas; incerteza, cauda longa e robustez. *Na auditoria:* raciocínio de risco
  sistêmico e resiliência; evita falsa precisão. *Limite:* Taleb é ensaístico e polêmico; usar
  como crítica, não como métrica.
- **How to Measure Anything in Cybersecurity Risk** — Douglas W. Hubbard & Richard Seiersen, Wiley,
  2016. *Ensina:* quantificação de risco com incerteza (calibração, intervalos, Monte Carlo,
  “quanto perderia com o quê?”). *Na auditoria:* sustenta priorização no plano de correção
  (Ref. 68) sem inventar precisão. *Limite:* exige dados/estimativas honestas; não substitui
  análise técnica.

## 8. Estratégia, inteligência e adversário

- **The Art of War** — Sun Tzu (texto antigo; tradução de Lionel Giles, 1910, domínio público).
  *Ensina:* conhecer o terreno e o adversário, evitar batalha desnecessária, vantagem por posição.
  *Na auditoria:* metáfora de reconhecimento e escopo; nada de “justificar” ataque. *Limite:*
  aforismo, autoria e data debatidas; não é metodologia.
- **On War** — Carl von Clausewitz, 1832 (obra inacabada; várias traduções/edições).
  *Ensina:* fricção, incerteza, centro de gravidade, meios/fins políticos. *Na auditoria:* lembra
  que controles falham na fricção real (oncall, pressa, dados sujos). *Limite:* teoria militar
  clássica; traduzir com parcimônia.
- **The Strategy of Conflict** — Thomas C. Schelling, Harvard University Press, 1960;
  **The Evolution of Cooperation** — Robert Axelrod, Basic Books, 1984.
  *Ensinam:* barganha, dissuasão, compromisso crível, cooperação iterada. *Na auditoria:* modelos
  mentais para resposta a incidentes, disclosure coordenado (Ref. 23) e relação com atacante.
  *Limite:* teoria de jogos; não é receita operacional.
- **The 33 Strategies of War** — Robert Greene, Viking, 2006. *Ensina:* estratégias de conflito
  (muitas já em Sun Tzu/Clausewitz) em ensaio histórico. *Na auditoria:* leitura opcional de
  postura adversarial (não desistir cedo, escolher terreno); **não** usar como ética de negócio
  nem para justificar agressividade. *Limite:* obra popular, seletiva e amoral; tratar com
  desconfiança crítica.

## 9. História da computação, hacking e cibersegurança

- **Hackers: Heroes of the Computer Revolution** — Steven Levy, Anchor Press/Doubleday, 1984
  (reedições posteriores). *Ensina:* a cultura hacker original (MIT, Homebrew Computer Club,
  ética hacker). *Na auditoria:* contexto histórico/cultural do “hacker” e da publicação. *Limite:*
  parcial e idealizado; história de elite, majoritariamente branca e masculina.
- **The Cuckoo's Egg** — Clifford Stoll, Doubleday, 1989. *Ensina:* caça artesanal a intrusão
  (contas, billing, rastreamento internacional) e a paciência do investigador. *Na auditoria:*
  narrativa real de incident response; útil para comunicação executiva (Ref. 68). *Limite:*
  memória romanceada; não é manual.
- **The Hacker Crackdown** — Bruce Sterling, Bantam, 1992 (domínio público). *Ensina:* operação
  Sundevil, cultura de BBS, conflito entre liberdades e repressão. *Na auditoria:* contexto de
  política, due process e responsabilidade. *Limite:* jornalismo da época, não técnico.
- **Crypto: How the Code Rebels Beat the Government** — Steven Levy, Viking, 2001; **The Code
  Book** — Simon Singh, Fourth Estate/Doubleday, 1999; **The Codebreakers** — David Kahn,
  Macmillan, 1967 (rev. 1996). *Ensinam:* história da criptografia (clássica à era dos “Crypto
  Wars” e cripto pública). *Na auditoria:* contexto de governança e padrões criptográficos; não
  fonte técnica. *Limite:* narrativa histórica; detalhes técnicos envelhecem.
- **The Puzzle Palace** — James Bamford, Houghton Mifflin, 1982; **Body of Secrets** — Bamford,
  Doubleday, 2001; **The Shadow Factory** — Bamford, Doubleday, 2008. *Ensinam:* história da NSA e
  da vigilância de sinais. *Na auditoria:* enquadramento de ameaça institucional, privacidade e
  coleta em massa. *Limite:* jornalismo investigativo com fontes limitadas em parte.
- **Dark Territory** — Fred Kaplan, Simon & Schuster, 2016. *Ensina:* história do ciberconflito e
  da política de ciberdefesa dos EUA (Guerra Fria → Stuxnet/NSA). *Na auditoria:* contexto de
  ameaças de Estado e de incidentes cibernéticos. *Limite:* foco geopolítico norte-americano.
- **Countdown to Zero Day** — Kim Zetter, Crown, 2014. *Ensina:* Stuxnet como arma cibernética
  (engenharia, custom payloads, cadeia de suprimentos industrial). *Na auditoria:* estuda
  sofisticação de ataque e superfície de supply chain (Refs. 46/57). *Limite:* jornalismo
  investigativo; detalhes de engenharia do worm não são manual.
- **Sandworm** — Andy Greenberg, Doubleday, 2019; **Tracers in the Dark** — Greenberg, Doubleday,
  2022. *Ensinam:* ameaças destrutivas (NotPetya, Industroyer, ritmo de ataque russo) e economia
  do crime cripto/rastreio de blockchain. *Na auditoria:* casos reais para threat intel (Ref. 25)
  e discussão de ransomware (Ref. 32). *Limite:* narrativa de longo prazo; não é fonte de TTP
  atualizado — usar MITRE ATT&CK (Ref. 67).
- **This Is How They Tell Me the World Ends** — Nicole Perlroth, Bloomsbury, 2021. *Ensina:*
  mercado de zero-days e falhas de governança. *Na auditoria:* risco de supply chain e política
  de divulgação (Ref. 23). *Limite:* jornalismo com controvérsias sobre rigor; usar com checagem.
- **Cult of the Dead Cow** — Joseph Menn, PublicAffairs, 2019. *Ensina:* história do hacking
  ético/cultura hacker (cDc) e origem de divulgação/disclosure. *Na auditoria:* contexto histórico
  de governança e divulgação responsável. *Limite:* história oral/narrativa.
- **The Hacker and the State** — Ben Buchanan, Harvard University Press, 2020. *Ensina:*
  Estado, espionagem cibernética e escalada. *Na auditoria:* epistemologia de atribuição e
  ameaça estatal (Ref. 25). *Limite:* acadêmico; foco estatal, não AppSec.
- **Fancy Bear Goes Phishing** — Scott J. Shapiro, Farrar, Straus and Giroux, 2023. *Ensina:*
  cinco incidentes históricos (1988–2014) para argumentar que falhas de cibersegurança são falhas
  de “regulação” de sistemas sociotécnicos. *Na auditoria:* útil para responsabilidade
  compartilhada e comunicação; não é manual técnico. *Limite:* projeto filosófico, seleção
  narrativa.
- **The Fifth Domain** — Richard A. Clarke & Robert K. Knake, Penguin Press, 2019;
  **Permanent Record** — Edward Snowden, Metropolitan Books, 2019. *Ensinam:* política/economia
  da cibersegurança nacional e vigilância interna. *Na auditoria:* contexto de privacidade,
  soberania de dados (LGPD/GDPR) e julgamento de risco institucional. *Limite:* opinativo/autobiográfico.

## 10. Operação, times e sistemas (ponte com AppSec)

- **Site Reliability Engineering** — Betsy Beyer, Chris R. Jones, Jennifer Petoff & Niall Richard
  Murphy (eds.), O'Reilly, 2016. *Ensina:* SLOs, erro orçado, confiabilidade operada, postmortems.
  *Na auditoria:* conecta controles de segurança a operação real (alerta, runbook, responsabilidade).
  *Limite:* contexto Google; adaptar.
- **Accelerate** — Nicole Forsgren, Jez Humble & Gene Kim, IT Revolution Press, 2018.
  *Ensina:* o que prediz desempenho de entrega de software (incl. segurança como parte do fluxo,
  não portão tardio). *Na auditoria:* argumenta correção no fluxo e dívida de segurança; não é
  livro de vulnerabilidade. *Limite:* pesquisa de mercado de ferramentas/DevOps.
- **Windows Internals** — 7ª ed., Parte 1 (2017) e Parte 2 (2021), Microsoft Press.
  *Ensina:* arquitetura interna do Windows (processos, memória, segurança, I/O, virtualização).
  *Na auditoria:* base para DFIR/endpoint (Refs. 26/32) e revisão de binário Windows. *Limite:*
  versões do Windows evoluem; conferir edição/versão do alvo.

---

## Quem é quem — mapa rápido de autores e contribuições

| Autor(es) | Contribuição que a blindagem usa |
|---|---|
| Dafydd Stuttard, Marcus Pinto | Metodologia de ataque web e mentalidade de fluxo (Zed/PortSwigger) |
| Michal Zalewski | Fronteiras do navegador e insegurança da web |
| Ross Anderson | Segurança como engenharia sociotécnica e econômica |
| Adam Shostack | Threat modeling aplicável a design |
| Izar Tarandach, Matthew Coles | Threat modeling no dia a dia de desenvolvedores |
| Jean-Philippe Aumasson, David Wong | Criptografia aplicada e moderna |
| Niels Ferguson, Bruce Schneier, Tadayoshi Kohno | Engenharia criptográfica; “não invente protocolo” |
| Bruce Schneier | Segurança como sistema de confiança; divulgação e política |
| Richard Bejtlich, Chris Sanders, Jason Smith | Network security monitoring e operação de SOC |
| Don Murdoch | Incident response condensado e operacional |
| Jason Luttgens, Matthew Pepe, Kevin Mandia | Resposta a incidentes e forense |
| Michael Sikorski, Andrew Honig | Análise de malware segura |
| Michael Hale Ligh et al. | Forense de memória |
| Rebekah Brown, Scott Roberts | IR guiado por inteligência |
| Richards Heuer, Randolph Pherson | Análise de inteligência, ACH e vieses |
| Joe Vest, James Tubberville | Red team como operação com escopo e relatório |
| Mark Dowd, John McDonald, Justin Schuh | Revisão de código e forma de prova |
| Gary McGraw, Michael Howard, Steve Lipner | SDL e segurança no ciclo de vida |
| Heather Adkins / Google SRE | Segurança + confiabilidade juntas |
| Nancy Leveson, Sidney Dekker, Charles Perrow | Segurança sistêmica, resiliência e crítica do “erro humano” |
| Daniel Kahneman, Robert Cialdini | Vieses e influência (phishing, revisão adversarial) |
| Ram Shankar Siva Kumar, Hyrum Anderson | Ataques a ML e red team de ML |
| Clifford Stoll, Steven Levy, Bruce Sterling | História cultural do hacking |
| Kim Zetter, Andy Greenberg, Nicole Perlroth, Joseph Menn, Fred Kaplan, Ben Buchanan, Scott Shapiro, Richard Clarke & Robert Knake | História e jornalismo de cibersegurança e conflito digital |
| James Bamford, David Kahn, Simon Singh | História de inteligência de sinais e criptografia |
| OWASP, NIST, MITRE, CISA, ENISA, ISO/IEC, CIS, OpenSSF/SLSA, Cloud Security Alliance | Cânone vivo (documentos normativos/Comunitários — Ref. 67) |

---

## Trilhas de leitura (curtas e dirigidas)

- **Para auditar um app web/SaaS hoje:** refs. 01–05 + `The Tangled Web` (fronteiras) + `Web
  Application Security` (Hoffman) + `Hacking APIs` (Ball) + `Threat Modeling` (Tarandach & Coles)
  + `Building Secure and Reliable Systems` (cap. de design/recuperação) + Ref. 56 (A×B).
- **Para melhorar red team/pentest autorizado:** `Red Team Development and Operations` +
  `The Art of Software Security Assessment` + SecSkills (Ref. 61, autorizado) + OWASP WSTG +
  Heuer (ACH) + `The Pentester BluePrint` (carreira/trilha).
- **Para blue team/SOC/IR:** `The Practice of NSM` + `Applied NSM` + `Blue Team Handbook: INRE` +
  `Incident Response & Computer Forensics` + `Intelligence-Driven Incident Response` + NIST
  SP 800-61r3 (Ref. 67) + ATT&CK (Ref. 21).
- **Para malware/forense:** `Practical Malware Analysis` + `The Art of Memory Forensics` +
  `Practical Reverse Engineering` + `Windows Internals` (tópico) — sempre em sandbox (Ref. 69).
- **Para IA/LLM/agentes:** `Not with a Bug...` + OWASP LLM 2026 / Agentic 2026 / NIST AI 100-2e2025
  / MITRE ATLAS (Ref. 67) + Refs. 40/62 + `The Alignment Problem` (contexto de risco).
- **Para liderança, risco e comunicação:** `Security Engineering` (caps. de economia/gestão) +
  `How to Measure Anything in Cybersecurity Risk` + `Thinking in Systems` + `The Checklist
  Manifesto` + `Building Secure and Reliable Systems` (postmortems/incidentes) + Ref. 68.
- **Para contexto histórico e narrativa executiva:** `The Cuckoo's Egg` + `Sandworm` +
  `Countdown to Zero Day` + `The Hacker and the State` + `Fancy Bear Goes Phishing` (um ou dois,
  escolhidos pelo tipo de risco do projeto).

## Críticas ao cânone (o que não engolir sem mastigar)

1. **Viés de sobrevivência e de celebridade:** casos famosos (Stuxnet, NotPetya, Snowden) são
   atípicos; não servem de linha de base estatística. Para frequência e tendência, usar datasets
   primários (DBIR, CISA KEV, NVD/OSV, relatórios de incidente) e declarar a fonte.
2. **Livro envelhece; framework vive:** OWASP, NIST, MITRE, CVSS, SLSA e MCP têm versão/data — a
   Ref. 67 guarda a versão vigente e o prazo de revisão; onde livro e framework divergirem, ganha
   o framework atual para o requisito, e o livro para o princípio.
3. **Viés de fornecedor:** relatórios de fornecedor (Snyk, GitGuardian, Cloudflare, Microsoft,
   Google) são úteis, mas têm interesse comercial. Tratar número como “dado do fornecedor”, não
   como lei; cruzar com fonte independente quando a decisão for relevante.
4. **Jornalismo ≠ prova:** Zetter, Greenberg, Perlroth, Menn, Shapiro e Stoll dão contexto e
   padrões de ataque; não provam vulnerabilidade no projeto auditado. Prova é traço + resultado
   (Fase 4). Atribuição em jornalismo é hipótese, não fato.
5. **“Melhores práticas” sem contexto:** aplicar OWASP/NIST/CIS de forma mecânica gera achado
   falso e teatro de compliance. A própria Ref. 62 (régua de 4 perguntas) e a Ref. 10
   (anti-falso-positivo) manda descartar o que não tem input controlado/sink alcançável/impacto.
6. **O cânone é majoritariamente ocidental e anglófono:** há produção relevante em português,
   espanhol, alemão, japonês etc.; esta curadoria não finge universalidade. Novas obras entram por
   adição, com fonte primária, na próxima revisão da Ref. 67.

## Fontes primárias da curadoria (conferidas em 2026-12-18)

- Wiley — *Security Engineering*, 3ª ed.: https://onlinelibrary.wiley.com/doi/book/10.1002/9781119644682
- No Starch Press — *Serious Cryptography*, 2ª ed.: https://nostarch.com/serious-cryptography-2nd-edition
- No Starch Press — *Hacking APIs*: https://nostarch.com/hacking-apis
- O'Reilly — *Threat Modeling* (Tarandach & Coles): https://www.oreilly.com/library/view/threat-modeling/9781492056546
- O'Reilly — *Intelligence-Driven Incident Response*, 2ª ed.: https://www.oreilly.com/library/view/intelligence-driven-incident-response/9781098120672
- O'Reilly — *Building Secure and Reliable Systems*: https://www.oreilly.com/library/view/building-secure-and/9781492083115
- Shostack + Associates — *Threat Modeling: Designing for Security*: https://shostack.org/books/threat-modeling-book
- Wiley — *Not with a Bug, But with a Sticker*: https://www.wiley.com/en-us/Not+with+a+Bug%2C+But+with+a+Sticker%3A+Attacks+on+Machine+Learning+Systems+and+What+To+Do+About+Them-p-9781119883999
- Blue Team Handbook (site oficial): http://www.blueteamhandbook.com/
- Red Team Development and Operations (página dos autores): https://redteam.guide/blog/red-team-book-release

> **Metadados de editora/ano não listados acima** foram conferidos por conhecimento consolidado
> da área nesta curadoria; antes de citar página, ISBN ou edição em relatório, confira o exemplar/
> catálogo da edição que você tem em mãos. Onde houver nova edição, registre a edição usada.

## Gate (como registrar no checklist)

- Ref. 66: marcar `APLICADA` registrando **quais obras/lentes** foram usadas e **qual decisão da
  auditoria** elas mudaram (hipótese, rebaixamento, recomendação), ou `N/A: nenhuma obra do cânone
  tinha relação com o perímetro` (difícil de sustentar em auditoria STANDARD/DEEP).
- Usar uma lente do cânone **não** autoriza executar nada do livro, de repositório ou de terceiro:
  vale a regra dura 4 do `SKILL.md` (somente leitura sem autorização) e a receita da Ref. 69.
- Obra do cânone que contradizer a evidência do projeto é descartada; obra que sugerir hipótese
  nova vira candidato no ledger e segue Fase 2 → Fase 4 como qualquer outro.
