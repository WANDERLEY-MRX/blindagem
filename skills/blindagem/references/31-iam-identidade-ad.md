# Referência 31 — IAM e identidade corporativa (AD, Entra ID, IdP, PAM)

**Nível: Triagem** — esta referência é a triagem da blindagem em IAM e identidade corporativa (AD/Entra/IdP): primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando há identidade corporativa por trás do projeto: Active Directory, Entra ID, Google Workspace, Okta ou outro IdP federando aplicação, painel, nuvem ou e-mail da equipe. Esta ref audita **defesa e detecção**, nunca a execução de ataques.

## Checklist executável
1. **MFA obrigatório e imposto:** para **todas** as contas humanas, com imposição técnica (Conditional Access/política do IdP), não só recomendação. Conta privilegiada sem MFA = achado alto; SMS como único fator em admin é registrado com o contexto.
2. **Privilégio just-in-time (PAM):** admin não é atributo permanente — elevação sob demanda, com aprovação, prazo e registro (Entra PIM ou equivalente). Admin permanente na conta de uso diário = achado.
3. **Contas privilegiadas separadas:** conta administrativa distinta da de e-mail/uso diário; contas de serviço inventariadas, com dono e segredo em cofre — nunca senha de pessoa compartilhada.
4. **Revisão de acessos:** existe revisão periódica de grupo privilegiado e de acesso à aplicação? Confrontar admin com a equipe atual — ex-funcionário com acesso ativo = achado crítico de processo.
5. **Ciclo de vida:** entrada por função, troca de função revisando acesso, saída com desligamento no mesmo dia (sessões e tokens revogados). Conta órfã, desligado ativo e conta genérica compartilhada são achados.
6. **Senha e bloqueio:** senhas longas/frases-senha, bloqueio e detecção contra adivinhação, senhas vazadas barradas no IdP quando o recurso existe (Ref. 02 §4).
7. **Detecção de ataques clássicos (defesa):** há alerta/log para **password spray** (muitas contas, poucas tentativas, mesma origem), **Kerberoasting** (pedidos anômalos de tickets de serviço no AD; defesa: senha longa/gerenciada nas contas de serviço, gMSA quando aplicável, detecção em log), força bruta e viagem impossível? Sem log de autenticação = lacuna de detecção.
8. **Federação/SSO do app:** `redirect_uri` exata, segredo do cliente fora do frontend, e desativar no IdP encerrando o acesso ao app (cruzar com Ref. 20 §4).

## Mapeamento de frameworks
- **MITRE ATT&CK:** T1110.003 (Password Spraying), T1558.003 (Kerberoasting), T1110 (Brute Force), tática Credential Access — o que a **detecção** deve enxergar.
- **NIST CSF 2.0:** PR.AA (função central desta ref), GV, DE.CM/DE.AE.
- **CIS:** CIS Controls v8 (contas e acesso) e benchmarks CIS de Entra ID/AD, numeração conferida na versão vigente.

## Limites de segurança
Somente leitura por padrão: exportações do IdP/AD, grupos e políticas. **Proibido** executar password spray, Kerberoasting ou coleta de credencial, mesmo "para testar" — isso é ataque, não auditoria; verifica-se **controle e detecção**, por configuração e log. Correção (política, grupo, PIM) só no modo correção, com autorização: MFA/PAM mal configurado tranca a equipe para fora.

## No relatório da blindagem
- `confirmed`: privilegiado sem MFA imposto, desligado com acesso ativo, admin permanente, log de autenticação inexistente — com a evidência (export/política).
- `needs_validation`: o que está no IdP sem leitura (Conditional Access, PIM) — com o passo manual.
- `rejected`: alerta de "admin demais" refutado por elevação JIT verificada (temporário e registrado).
Card + campo `Identidade:` (IdP, conta/grupo, política) e crosswalk da Ref. 21.

## Limites desta triagem
- **O que esta triagem prova:** a configuração de identidade efetivamente lida nas exportações e políticas acessadas: MFA imposto, privilégio just-in-time, contas privilegiadas separadas, ciclo de vida e existência de log de autenticação com detecção dos ataques clássicos.
- **O que esta triagem NÃO prova:** que não existam contas sombra, sessões/tokens ativos esquecidos ou caminhos de escalação invisíveis nas exportações lidas. Esta triagem verifica controle e detecção por configuração e log — não testa o diretório.
- **Quando parar e escalar:** quando houver suspeita de comprometimento de identidade ou necessidade de redesenho de PAM/federação — envolver o especialista de identidade/segurança de AD. Qualquer validação ofensiva (spray, Kerberoasting) é pentest autorizado (Ref. 34), nunca esta triagem.
