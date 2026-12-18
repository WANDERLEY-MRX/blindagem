# Referência 18 — LGPD na auditoria (Brasil)

Aplicar quando o projeto trata dado pessoal de pessoa no Brasil: lead, cadastro, WhatsApp, endereço de entrega, pagamento, saúde, menor de idade. A LGPD (Lei nº 13.709/2018) entra como requisito de segurança e privacidade — achado de privacidade usa a mesma taxonomia/vereditos da skill, com a base legal citada.

## 1. Mapeamento mínimo (registrar no relatório)
- Quais dados pessoais são coletados, onde (formulário, WhatsApp, analytics, pixel), para qual finalidade declarada, onde ficam armazenados (Supabase, planilha, e-mail, provedor externo) e por quanto tempo.
- Papéis: controlador (o negócio) × operadores (hospedagem, gateway, CRM, ferramentas) — operador sem contrato/instrução documentada = risco registrado.

## 2. Checklist
- **Base legal e finalidade (art. 7º):** cada coleta tem base (consentimento, execução de contrato, legítimo interesse etc.) e finalidade específica; coletar "para o futuro" sem base = achado.
- **Minimização (art. 6º, III):** formulário pede só o necessário? CPF, endereço completo ou nascimento em captura de lead simples = excesso.
- **Consentimento (art. 8º):** quando a base é consentimento — livre, informado, destacado; caixa pré-marcada ou consentimento embutido em termos genéricos = inválido.
- **Direitos do titular (art. 18):** existe canal e processo para confirmação, acesso, correção, eliminação e revogação? Sem canal = achado de governança.
- **Segurança (art. 46):** medidas técnicas proporcionais — é onde esta skill se conecta: acesso, criptografia em trânsito, controle de acesso ao dado (RLS/menor privilégio), log sem dado pessoal desnecessário.
- **Incidente (art. 48):** vazamento com risco/dano relevante exige comunicação à ANPD e aos titulares em prazo razoável — o plano está na Ref. 23; ausência de qualquer plano = `needs_validation`/achado de governança conforme o caso.
- **Encarregado/DPO (art. 41):** canal do encarregado publicado quando exigido; pequeno negócio tem tratamento diferenciado (Resolução CD/ANPD nº 2/2022) — registrar a análise, não presumir isenção total.
- **Menores (art. 14):** dado de criança/adolescente exige consentimento específico de responsável e melhor interesse — site/serviço voltado a menor sem isso = HIGH de privacidade.
- **Transferência internacional (art. 33):** hospedagem/ferramenta fora do Brasil (Vercel, Supabase, analytics) é transferência — registrar os operadores e a base usada.
- **Cookies/pixels:** analytics e pixel de marketing coletam dado pessoal — aviso e, quando a base for consentimento, coleta só após aceite; pixel disparando antes do aceite em página de captura = achado frequente.
- **Retenção e eliminação (art. 15/16):** lead antigo, backup e export sem prazo nem eliminação = risco acumulado; backup também guarda dado pessoal (Ref. 02 §11).

## 3. Como reportar
Card normal da skill + campo extra: `LGPD: art. X — [requisito]`. Severidade pelo impacto demonstrado (dado sensível exposto > excesso de coleta > governança ausente). Não transformar toda ausência documental em CRITICAL: governança sem exposição de dado é, em regra, LOW/MEDIUM ou `needs_validation` quando depende de fato fora do código (contrato com operador, política publicada).

## 4. Tabela de retenção por tipo de dado (v3.2 — operacional)
Retenção se audita dado a dado, nesta tabela, que entra no relatório preenchida:

| Tipo de dado (exemplos reais) | Onde fica | Prazo/TTL encontrado | O que a auditoria exige |
|---|---|---|---|
| Pedido e endereço de entrega (nome, CEP, coordenadas) | `localStorage`, planilha, WhatsApp | | Prazo declarado na política **e** TTL/eliminação no código ou rotina registrada |
| Registro de aceite da política | Aparelho do titular e/ou servidor | | Sobrevive à eliminação dos demais dados (§5) |
| Lead não convertido | CRM, planilha, e-mail | | Prazo curto e eliminação registrada; lead eterno "para o futuro" não tem base (§2) |
| Backup e export | Provedor, arquivo do dono | | Backup também retém dado pessoal: prazo e rotação declarados |
| Log de segurança | Servidor/provedor | | Sem dado pessoal desnecessário; prazo coerente com a finalidade de segurança |

- **Caso real anonimizado (delivery, VULN-2/LGPD-1):** dados de pedido e endereço persistidos no `localStorage` **sem TTL nenhum** e sem prazo na política — o dado ficava no aparelho para sempre, muito além da entrega que o justificava. Correção proposta na época e padrão desta ref: TTL técnico (ex.: 90 dias, justificado pelo negócio) + o mesmo prazo escrito na política.
- Dado sem prazo em nenhuma das duas pontas (nem código nem política) não é "detalhe": é retenção infinita por omissão.
→ **Formato do achado:** card `confirmed` LOW (sobe se o dado for sensível ou exposto), `LGPD: art. 15/16 — retenção sem prazo para [tipo de dado]`, com a tabela acima como evidência.

## 5. Prova de consentimento (v3.2 — operacional)
Quando a base é consentimento, o controlador tem o ônus de prová-lo (art. 8º). Auditar a prova, não a intenção:
- **Onde a prova fica:** registro com **versão da política aceita + data/hora + contexto** (qual tela/fluxo). Prova que mora **só no aparelho do titular** não prova nada para o negócio.
- **Caso real anonimizado (delivery, VULN-4/LGPD-4):** o aceite (versão + timestamp) existia só no `localStorage` do cliente e a mensagem de WhatsApp que a loja recebia não registrava aceite nenhum — numa disputa, a casa não tinha prova. Correção proposta: registrar o aceite onde o controlador alcança (ex.: linha do aceite na própria mensagem/pedido ou registro no servidor).
- **Por que a prova não se apaga com os dados:** a função "apagar meus dados" elimina o dado de uso, mas a prova mínima do aceite (versão + timestamp, sem o conteúdo) é a demonstração de que a coleta foi lícita — apagá-la destrói a defesa do controlador e a memória do consentimento do titular. O desenho correto, confirmado na Louco, é: apaga tudo, **preserva só o registro mínimo do aceite**, e a política diz isso com todas as letras.
- **Base certa para o fluxo certo:** nem todo tratamento é consentimento — pedido/compra se sustenta primariamente em execução de contrato (art. 7º, V). Política que chama tudo de "consentimento" erra a base e enfraquece a prova; a auditoria registra a base de cada fluxo separadamente (coleta, busca de endereço, marketing).
→ **Formato do achado:** card `confirmed` LOW/MEDIUM (conforme o risco de disputa/exposição), `LGPD: art. 7º/8º — prova do consentimento inacessível ao controlador / base legal incorreta para [fluxo]`.

## 6. Política × coleta real (v3.2 — operacional)
A política se audita **contra o código**, campo a campo — nunca lendo a política sozinha:
1. Extrair do código tudo que é coletado/persistido/enviado (formulários, storage, APIs de terceiros, mensagem montada) — essa é a coleta real.
2. Confrontar com a política linha a linha: cada dado real está nomeado? Com a precisão real?
- **Caso real anonimizado (delivery, VULN-3/LGPD-2):** a política **omitia o CEP** que o `EnderecoEntrega` persiste e chamava de "**aproximada**" a localização que na verdade é **lat/lng precisos** (ponto confirmado/arrastado no mapa) salvos no aparelho. O titular consentia com um retrato menor que o tratamento real (art. 9º, transparência). Correção: alinhar o texto à coleta real e subir a versão da política (versão nova = novo aceite, §5).
- Os desvios típicos desta conferência: dado coletado e não declarado; precisão subdeclarada ("aproximada" × exata); operador não nomeado (hospedagem, mapas, mídia) e transferência internacional não dita (art. 33); política que diz "sem servidor" havendo SSR/backend.
- Minimização também se confere aqui: a mensagem/pedido que sai (ex.: WhatsApp) omite o que não precisa trafegar? Na Louco, a mensagem omitir CEP e coordenadas foi ponto forte confirmado — o padrão esperado.
→ **Formato do achado:** card `confirmed` LOW, `LGPD: art. 9º — política subdeclara a coleta real: [dado/precisão omitido]`, com o confronto campo a campo como evidência. Operador/transferência que depende de fato fora do código entra como `needs_validation`, sem severidade.

## 7. Canal do titular testável (v3.2 — operacional)
"Direitos do titular" (art. 18) não se audita pela promessa na política — se audita testando o canal:
- O canal existe e está publicado onde o titular acha (política, rodapé, dentro do app)? E-mail/WhatsApp/formulário nomeado, não "entre em contato" genérico.
- **Teste registrado:** a auditoria anota o caminho completo que o titular percorre para pedir acesso/eliminação (quantas telas, precisa de quê) — sem enviar pedido real com dado de cliente; com dado fictício do próprio auditor, quando o canal permitir.
- Existe processo do outro lado? Quem recebe, em que prazo responde, como elimina de verdade (inclui backup e operador, §4). Canal que cai num e-mail que ninguém lê é governança ausente com fachada.
- "Apagar meus dados" dentro do produto, quando existe, é testado no comportamento: apaga o dado de uso, preserva a prova mínima do aceite e **diz isso na tela/política** (§5).
→ **Formato do achado:** ausência de canal/processo = card `confirmed` LOW de governança, `LGPD: art. 18 — sem canal efetivo para direitos do titular`; canal que depende de fato fora do código (quem opera a caixa, prazo praticado) = `needs_validation` com o passo de verificação.

## 8. Checklist rápido LGPD (v3.2)
- [ ] Mapa de dados preenchido: dado × onde × finalidade × onde fica × por quanto tempo (§1)
- [ ] Tabela de retenção por tipo de dado, com TTL técnico e prazo na política batendo (§4)
- [ ] Prova de consentimento alcançável pelo controlador, com versão + timestamp, preservada na eliminação (§5)
- [ ] Base legal declarada por fluxo, sem chamar tudo de consentimento (§5)
- [ ] Política confrontada campo a campo com a coleta real: nomes, precisão, operadores, transferência (§6)
- [ ] Canal do titular publicado, caminho testado e processo registrado (§7)
- [ ] Menores, encarregado/pequeno porte e incidente com a análise registrada, sem presunção (§2, Ref. 23)
