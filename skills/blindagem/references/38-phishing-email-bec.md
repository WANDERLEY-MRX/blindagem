# Referência 38 — Phishing, BEC e Segurança de E-mail

**Nível: Triagem** — esta referência é a triagem da blindagem em phishing, BEC e segurança de e-mail: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando a empresa usa domínio próprio de e-mail (contato, vendas, financeiro) ou há risco de fraude por e-mail: alguém se passar pela empresa para clientes, ou pelo "chefe"/fornecedor para desviar pagamento. Vale para proteger o domínio do usuário e responder a incidente.

## Checklist executável
1. **Inventarie o e-mail**: domínio(s), provedor (Google Workspace, Microsoft 365, hospedagem) e quem envia em nome do domínio (marketing, CRM, cobrança) — todo remetente legítimo autorizado nos registros.
2. **SPF**: publique **um** registro SPF com todos os remetentes legítimos, terminando em `-all` (hard fail) com o inventário completo; SPF duplicado ou com `+all` é achado.
3. **DKIM**: assinatura ativa em cada remetente, chave de 2048 bits quando o provedor permitir, domínio da assinatura alinhado ao `From`.
4. **DMARC**: comece em `p=none` com relatórios (rua), analise e avance para `p=quarantine` e `p=reject` — a meta é `p=reject` com SPF **e** DKIM alinhados passando; DMARC parado em `none` é proteção incompleta.
5. **Teste na prática**: envie e-mail real dos sistemas do usuário e confira `Authentication-Results` (spf/dkim/dmarc = pass) no destino; registro que não passa no teste não é controle.
6. **Anti-BEC (fraude do CEO/pagamento)**: mudança de dados bancários e pagamento urgente exigem processo fora do e-mail — confirmação por canal independente (ligação para número conhecido), dupla aprovação acima de valor definido e a regra: **e-mail sozinho nunca muda conta de destino**.
7. **Defesa de quem recebe**: alerta de e-mail externo, bloqueio de redirecionamento automático para fora, MFA em todas as caixas (Ref. 20).
8. **Simulação e treinamento**: simulação de phishing **só com programa autorizado pela direção, escopo e público por escrito**, sem expor nem punir ninguém — o produto é treinar, não punir.
9. **Resposta a e-mail malicioso**: preserve o original com headers, bloqueie remetente/domínio, busque a mensagem nas demais caixas e remova, verifique cliques/credenciais informadas (troca + revogar sessões) e registre o incidente (Ref. 23).

## Mapeamento de frameworks
- **SPF/DKIM/DMARC** — RFCs e boas práticas dos provedores (Google/Microsoft) de autenticação de remetente.
- **MITRE F3 (Fight Fraud)** — BEC e fraude de pagamento são o pós-comprometimento que o F3 cataloga (posicionamento e monetização; cite sem ID sem conferir o catálogo).
- **MITRE ATT&CK** — phishing como vetor de acesso inicial (cite pelo nome; ID só conferido).
- **NIST CSF 2.0** — Protect (treinamento/controles) e Respond (incidente).

## Limites de segurança
- Configurar e testar **só domínios e caixas do próprio usuário** ou com autorização escrita do dono.
- Simulação sem programa autorizado, ou fora do público definido, é proibida — assim como qualquer envio se passando por terceiro real.
- Nunca reproduza credencial capturada em simulação; registre só contagem e comportamento.

## Como entra no relatório da blindagem
- Configuração entra como card: `confirmed` (registro ausente/quebrado verificado via DNS e header real), `needs_validation` (depende de relatório DMARC ou de acesso ao painel — com o fato que falta) ou `rejected` (alegação refutada, ex.: DMARC em reject confirmado).
- Incidente de BEC entra também pela Ref. 23, com Respond (CSF 2.0) e a conexão F3 no crosswalk da Ref. 21.

## Limites desta triagem
- **O que esta triagem prova:** a autenticação do domínio verificada em duas fontes — registros SPF/DKIM/DMARC no DNS e `Authentication-Results` de e-mail real — e a existência do processo anti-BEC fora do e-mail (confirmação por canal independente e dupla aprovação).
- **O que esta triagem NÃO prova:** que nenhum funcionário cairá em phishing, que todo remetente futuro está coberto pelo SPF atual ou que não há caixa já comprometida. DMARC em `p=reject` reduz falsificação do domínio; não elimina fraude por domínio parecido nem conta invadida.
- **Quando parar e escalar:** quando houver suspeita de BEC, pagamento desviado ou caixa comprometida — resposta a incidente na hora (Ref. 23), com provedor de e-mail, financeiro e jurídico acionados. Simulação de phishing só existe dentro de programa autorizado pela direção, com escopo e público por escrito.
