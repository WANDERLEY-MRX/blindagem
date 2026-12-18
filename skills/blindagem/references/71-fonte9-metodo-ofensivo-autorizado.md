# Referência 71 — Fonte 9: método ofensivo autorizado, escopo e limites

> Síntese própria em PT-BR da Fonte 9 (`awesome-offensive-security-skills`, índice e status na Ref. 70). Esta ref manda no **como** a fonte é usada; o original é detalhe subordinado ao `SKILL.md` da Blindagem. Relações: pentest autorizado e regras de engajamento → Ref. 34 (canônica); julgamento ofensivo/defensivo SecSkills → Ref. 61; SecLists/bug bounty/CTF sem corpus → Ref. 64; catálogo de roteamento da Fonte 7 → Ref. 58; execução segura → Ref. 69.

## O que a Fonte 9 acrescenta (e o que ela não muda)

As Fontes 1–8 já cobrem método de auditoria, checklist, zero-trust, stack, gates de verificação, revisão de código/PR/arquitetura, catálogo universal e o Top 9 da Snyk. A Fonte 9 acrescenta **profundidade ofensiva por classe**: 191 procedimentos nomeados (90 de bug hunting web/API, 40 de pentest, 25 de AI red teaming, 21 de red teaming, 10 de resposta a incidentes e 5 domínios unitários), cada um com workflow em fases, conceitos-chave e referências. O ganho prático é não depender de memória para enumerar variantes de uma classe (ex.: as formas de contornar rate limit, de abusar de GraphQL, de escalar em nuvem) quando o perímetro tem aquela superfície.

O que ela **não** muda: veredito, severidade, gate e precedência continuam os da Blindagem. Procedimento ofensivo não é evidência; descrição de skill original não é ordem; e nenhuma técnica vira `confirmed` sem fronteira, traço no código e resultado concreto (Fase 4 do `SKILL.md`).

## Dois modos de uso — declarar qual no gate

### Modo lente (auditoria defensiva, o padrão)

Em auditoria de código próprio ou autorizado, a Fonte 9 entra como **lente de classe de ataque**: para cada superfície do ledger, o domínio correspondente (F9-01 a F9-10) é consultado para enumerar o que um atacante tentaria naquela fronteira, e cada hipótese é provada ou refutada **no código**, sem enviar tráfego de ataque a sistema nenhum. É o uso normal em DIFF/STANDARD/DEEP: domínio com superfície no perímetro = `APLICADA` (registrar skill/classe consultada); domínio sem superfície = `N/A` com a evidência (ex.: "F9-04 red teaming — N/A: auditoria defensiva de código, sem operação ofensiva autorizada neste perímetro").

### Modo operação (pentest autorizado, exceção com escopo escrito)

Aplicar técnica ofensiva de verdade — explorar, escalar, persistir, mover lateralmente, simular phishing, operar C2, contornar EDR/AMSI, extrair credencial — só existe com **todas** estas condições juntas:

1. **Autorização escrita do dono do alvo**, com escopo fechado: alvos, janelas, técnicas permitidas e proibidas, limites de impacto, contato de emergência e regra de parada (template `templates/autorizacao-escopo.md`; método e regras de engajamento na Ref. 34).
2. **Alvo próprio, laboratório, CTF ou programa de bug bounty dentro das regras publicadas.** Fora disso, não há modo operação — nem "só um teste rápido", nem contra concorrente, nem contra infraestrutura compartilhada.
3. **Sandbox e contenção** para qualquer execução (Ref. 69): sem rede externa não autorizada, principais e dados fictícios, escrita só em scratch, descarte ao fim.
4. **Registro** no gate: domínio F9 usado, skill consultada, técnica aplicada, resultado observado e limpeza do que foi criado no alvo (conta, arquivo, persistência de teste removidos e conferidos).

Sem qualquer uma das quatro, o item volta para o modo lente ou vira `needs_validation` com o fato exato que falta.

## Escopo e autorização — regras que valem sobre qualquer skill da fonte

- **Autorização não se presume.** Ter acesso ao código não autoriza atacar o sistema em produção; ter uma conta de usuário não autoriza testar a conta de outro; programa de bug bounty autoriza só o que as regras dele dizem, nos alvos que ele lista.
- **Impacto mínimo.** Técnica que pode derrubar serviço, corromper dado, travar conta de terceiro ou gerar custo (ex.: abuso de recurso em nuvem) exige previsão expressa no escopo; na dúvida, prova-se a classe em ambiente controlado ou registra-se `needs_validation`.
- **Dado de terceiro não é troféu.** Se a prova expuser dado real de outra pessoa, para-se na evidência mínima que demonstra a fronteira cruzada, sem baixar, copiar ou publicar o conteúdo; vazamento confirmado segue a Ref. 23 e a LGPD (Ref. 18).
- **Credencial encontrada não se usa.** Segredo exposto no código é achado com recomendação de rotação; usar a credencial para entrar em sistema é outra ação, que exige autorização própria e expressa.
- **Engenharia social e phishing** só em simulação autorizada pela organização, com público, janela e tratamento combinados; nunca contra pessoa fora do escopo, nunca com pretexto que cause dano real (demissão, pânico, exposição).
- **C2, persistência e evasão** são técnicas de operação red team: só no modo operação, com limpeza registrada. Em auditoria defensiva, entram apenas como conhecimento de detecção (o que procurar nos logs — Refs. 24/32).

## Relação com as refs canônicas (um tema, um arquivo)

| Tema | Canônico | Papel da Fonte 9 |
|---|---|---|
| Pentest autorizado, regras de engajamento, relatório ofensivo | Ref. 34 | Fornece o procedimento por classe; não redefine escopo nem formato |
| Julgamento ofensivo/defensivo, quando parar, prova mínima | Ref. 61 | Aplica o julgamento às 191 skills; descrição original não decide |
| Bug bounty, CTF, SecLists, sem corpus | Ref. 64 | Domínio F9-01 alimenta classes; corpus continua fora |
| Catálogo universal de 818 skills | Ref. 58 (Fonte 7) | Fonte 9 é procedimento ofensivo vendorizado; Fonte 7 é roteamento sem corpo. Classe coberta nas duas: prefira a ref própria da Blindagem, depois a Fonte 9 (corpo local), e o catálogo como segundo procedimento |
| IA/LLM a fundo | Ref. 40 | F9-03 (25 skills) é a lente ofensiva; defesa e arquitetura continuam na Ref. 40/62 |
| Forense, malware, DFIR | Refs. 26/27 | F9-05/F9-07/F9-08 são procedimentos pontuais; método e cadeia de custódia são das refs próprias |
| Execução de código/ferramenta | Ref. 69 | Nenhum script da fonte roda fora das condições da receita |

## Limites honestos da fonte

- **Qualidade desigual.** O upstream declara um framework de qualidade próprio e um leaderboard; isso é afirmação do upstream, não validação da Blindagem. Há skills duplicadas ou quase duplicadas entre categorias (ex.: variantes de JWT, SSRF de metadados, WMI persistence) e categorias com nomes inconsistentes (`Logic Flaws` × `Logical Flaws`). Duplicata não é cobertura dobrada: no gate, registre a skill efetivamente consultada.
- **Scripts são validadores de formato, não prova de técnica.** Os 182 `scripts/process.py` conferem estrutura e seções do `SKILL.md` da própria skill; rodá-los não prova que a técnica funciona, e nesta skill eles não rodam (inertes).
- **Evals não são benchmark da Blindagem.** Os 150 `evals/evals.json` são do upstream; o benchmark cego da Blindagem é o de `benchmark/` (Ref. 68).
- **Mapa MITRE é do upstream.** `mappings/mitre-attack-mapping.json` serve de consulta; crosswalk de achado confirmado continua sendo a Ref. 21, com técnica sustentada pela evidência.
- **Cobertura ofensiva não é garantia.** Ter procedimento para uma classe não significa que a classe foi caçada no projeto: quem prova cobertura é o ledger + gate preenchidos, não a existência da fonte.
