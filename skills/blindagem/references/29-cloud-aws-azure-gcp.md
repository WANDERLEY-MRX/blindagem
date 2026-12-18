# Referência 29 — Cloud hardening AWS / Azure / GCP (IAM, logging, storage, rede)

**Nível: Triagem** — esta referência é a triagem da blindagem em cloud pública AWS/Azure/GCP: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando o projeto roda ou se integra com AWS, Azure ou GCP — mesmo que seja "só um bucket" ou "só uma função". A conta cloud onde deploy e dados moram é parte da superfície do projeto.

## Checklist executável
1. **Conta raiz e administradores:** root (AWS), conta proprietária (Azure) e super admin (GCP) com MFA, sem uso diário e sem chave programática na raiz. Uso diário é individual, nunca compartilhado.
2. **IAM — menor privilégio real:** listar quem tem administrador (`AdministratorAccess`, Owner, `roles/owner`) e justificar um a um. Política com `*` onde bastava escopo menor = achado. Papéis por carga de trabalho, não pessoa com chave permanente.
3. **Chaves de acesso:** chave antiga sem uso, de pessoa que saiu, ou commitada (cruzar com Ref. 09). Preferir credencial temporária (role, OIDC de CI); CI com chave permanente = achado de governança.
4. **MFA imposto a todo humano:** console e acesso sensível com MFA obrigatório por política (IAM policy, Conditional Access, Organization Policy/2SV). "Recomendado" sem imposição não é controle.
5. **Logging de auditoria ligado e retido:** AWS CloudTrail (todas as regiões, integridade validada), Azure Activity Log/Diagnostic Settings, GCP Cloud Audit Logs. Log desligado, retenção de dias ou gravável por quem é auditado = achado.
6. **Storage público:** bucket público é exceção justificada, nunca padrão — S3 Block Public Access / equivalentes Azure e GCP ligados na conta/projeto. Bucket público com dado de usuário = crítico.
7. **Rede/VPC:** banco e instância sem IP público por padrão; security group/NSG/firewall com entrada ampla (`0.0.0.0/0` em porta sensível) = achado (Ref. 28).
8. **CSPM (conceito):** postura monitorada (Security Hub, Defender for Cloud, Security Command Center ou CSPM de terceiro) com achados triados — desligado ou ignorado em massa vira item de governança.

## Mapeamento de frameworks
- **CIS Benchmarks (âncora):** CIS AWS Foundations, CIS Microsoft Azure Foundations e CIS Google Cloud Platform Foundation Benchmarks — registrar a versão usada, sem presumir numeração de seção.
- **NIST CSF 2.0:** GV, PR.AA, PR.DS, DE.CM, ID.AM.
- **MITRE ATT&CK:** abuso de credenciais válidas em cloud (tática Persistence/Privilege Escalation) — sem ID quando o exato não for conferido.

## Limites de segurança
Somente leitura por padrão: console/CLI só em consulta (`describe`, `list`, `get`) — nunca criar, alterar ou apagar recurso na auditoria. Sem acesso à conta, tudo é `needs_validation` com o passo manual; **não** presumir configuração de provedor (Ref. 01). Correção (IAM, rede, bloqueio público) só no modo correção, um item por vez: política errada tranca a produção para fora.

## No relatório da blindagem
- `confirmed`: evidência da própria conta — política `*` anexada, bucket público confirmado, trilha de auditoria desligada, raiz sem MFA.
- `needs_validation`: outra conta/projeto ou log sem acesso — com o comando/console exato de verificação.
- `rejected`: alarme de CSPM refutado no contexto (ex.: bucket público que é, comprovadamente, CDN de assets públicos por design).
Card normal + campo `Cloud:` (provedor, conta/projeto, recurso) e crosswalk da Ref. 21.

## Limites desta triagem
- **O que esta triagem prova:** a postura dos recursos efetivamente lidos na conta/projeto declarado — raiz e administradores, IAM, chaves, MFA, logging de auditoria, storage público e rede — contra os itens do checklist e a âncora CIS citada.
- **O que esta triagem NÃO prova:** a postura de outras contas, projetos ou assinaturas, controles só visíveis em painel sem acesso (que ficam `needs_validation` com o passo manual) ou conformidade integral com o benchmark CIS Foundations, que é programa próprio.
- **Quando parar e escalar:** quando a correção for estrutural (IAM, rede, bloqueio de storage público) ou houver achado crítico em produção — executar um item por vez, no modo correção, com o arquiteto/responsável pela conta cloud. CSPM e monitoramento contínuo de postura são operação, não esta triagem.
