# Referência 28 — Segurança de rede (segmentação, firewall, IDS/IPS, DNS, exposição)

**Nível: Triagem** — esta referência é a triagem da blindagem em segurança de rede: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando a auditoria alcança a rede onde a aplicação vive: VPS/servidor próprio, rede corporativa, VPN, serviços expostos além do site (banco, painel, SSH). Em site 100% hospedado (Vercel/Supabase), resume-se ao inventário de exposição externa e ao que é `needs_validation` no provedor.

## Checklist executável
1. **Inventário de exposição:** listar portas/serviços acessíveis de fora (painel da hospedagem, `ss -tlnp` com acesso autorizado, registros DNS). Serviço exposto sem dono e sem justificativa = achado.
2. **Segmentação:** banco, admin e serviços internos **não** ficam na mesma faixa pública que o frontend. Verificar VLANs/faixas separadas e quem pode falar com quem entre elas (com o banco, só a aplicação).
3. **Firewall — menor privilégio:** padrão é negar; liberar por origem, porta e destino específicos. SSH/RDP/painel/banco nunca `0.0.0.0/0` — só via VPN, bastion ou allowlist de IP.
4. **Revisão de regras:** caçar regra "temporária" esquecida, regra ampla demais (`any→any`), regra sem dono e regra de serviço já desligado. Regra órfã = achado de governança.
5. **IDS/IPS e detecção:** existe detecção ativa (IDS/IPS, WAF, alertas do provedor) ou só firewall? Sem detecção, invasão é invisível — lacuna de monitoramento (Ref. 02 §11).
6. **DNS seguro:** DNSSEC quando o registrador suporta; subdomínio órfão apontando para serviço morto (subdomain takeover); registro CAA restringindo quem emite certificado; SPF/DKIM/DMARC no e-mail.
7. **TLS no transporte:** todo serviço exposto com TLS válido (Ref. 35); tráfego interno crítico sem criptografia é registrado com o contexto da rede.
8. **Gestão administrativa:** console de roteador/switch/firewall fora da rede de usuários, nunca exposto à internet, sem credencial padrão.

## Mapeamento de frameworks
- **MITRE ATT&CK:** T1190 (Exploit Public-Facing Application), T1133 (External Remote Services) — a superfície que esta ref reduz.
- **NIST CSF 2.0:** PR.AA, PR.PS, DE.CM, ID.AM.
- **CIS:** CIS Controls v8 e benchmark CIS do sistema/serviço concreto, conferindo a numeração na versão vigente.

## Limites de segurança
Somente leitura por padrão: ler regras, inventário e configuração. **Nunca** escanear portas/vulnerabilidades em rede de terceiro ou em faixa não declarada como do usuário e autorizada por escrito. Alterar firewall é mudança de produção: só no modo correção, com autorização, uma regra por vez e plano de reversão — regra errada derruba o acesso legítimo.

## No relatório da blindagem
- `confirmed`: serviço/banco/painel acessível de rede externa, regra `any→any` ativa, DNS órfão reclamável.
- `needs_validation`: o que depende de painel/provedor sem acesso (regras reais da borda, DNSSEC) — com o passo manual exato.
- `rejected`: serviço aparentemente exposto, mas atrás de VPN/allowlist verificada.
Card normal + campo `Rede:` (ativo, exposição, regra/serviço) e crosswalk da Ref. 21.

## Limites desta triagem
- **O que esta triagem prova:** o inventário de exposição e as regras lidas no perímetro declarado — portas/serviços acessíveis, segmentação entre frontend, banco e admin, e regras de firewall — no momento da leitura.
- **O que esta triagem NÃO prova:** a segurança de segmentos não acessados, de regras aplicadas só na borda do provedor (que ficam `needs_validation`) ou a inexistência de caminho interno de ataque entre faixas — isso exigiria validação própria, fora desta passada de leitura.
- **Quando parar e escalar:** quando o achado pedir desenho ou mudança de arquitetura de rede, varredura ativa ou validação de segmentação — envolver o engenheiro de redes/segurança responsável, com escopo autorizado por escrito e, para mudança de firewall, modo correção com uma regra por vez e plano de reversão.
