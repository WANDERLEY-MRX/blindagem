# Referência 32 — Endpoint, EDR e Defesa Anti-Ransomware: hardening, precursores, backup e recuperação

**Nível: Triagem** — esta referência é a triagem da blindagem em endpoint, EDR e defesa anti-ransomware: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Ao auditar estações/servidores do usuário, avaliar prontidão contra ransomware ou revisar um EDR nunca conferido. Conecta com Refs. 24, 23 e 26.

## Checklist executável
1. **Inventário de endpoints:** máquinas/servidores, sistema e versão suportada, quem usa, o que é crítico em cada um. Fora do inventário não há EDR, patch nem backup — é o primeiro achado a procurar.
2. **EDR/antivírus ativo e íntegro em todos:** agente instalado, atualizado, protegido contra desativação pelo usuário local; console revisado — agente "instalado mas sem reportar há 30 dias" conta como ausente.
3. **Hardening verificável:** atualizações automáticas (SO e apps expostos), admin fora do uso diário, macros de origem externa restritas, firewall do host ativo, compartilhamentos e acesso remoto (RDP e equivalentes) fechados ou restritos a VPN/lista de origem.
4. **Credenciais que espalham o ataque:** senha de admin local única por máquina, MFA no acesso remoto e nas contas de nuvem/backup (Ref. 20), conta de backup **separada** das do dia a dia.
5. **Precursores (antes da criptografia):** alertar para desativação de cópias de sombra/backup, parada de serviços de segurança, exclusão em massa, movimento lateral, despejo de credenciais, tarefa/serviço novo em vários hosts. Esses alertas viram regras na Ref. 24 e escalonamento na Ref. 23.
6. **Backup 3-2-1 imutável:** 3 cópias, 2 meios diferentes, 1 fora do ambiente, ao menos 1 **imutável ou offline** — backup gravável pela rede do endpoint é apagado junto no ataque.
7. **Teste de restore — backup só existe se restaurar:** restaurar amostra real (arquivo, pasta e, periodicamente, serviço inteiro) em destino de teste, com tempo medido e registrado. Configuração sem teste registrado = proteção não verificada.
8. **Plano de recuperação curto e escrito:** ordem por criticidade, RTO/RPO declarados (parada tolerável, perda aceitável), quem decide, contatos — e tabletop anual do cenário completo (Ref. 24).

## Mapeamento de frameworks
- **MITRE ATT&CK:** tática de **Impact** (criptografia para impacto, inibição de recuperação) e precursores em evasão/movimento lateral — pelo nome; ID só se conferido.
- **NIST CSF 2.0:** **Protect (PR)** (hardening/backup), **Detect (DE)** (precursores), **Recover (RC)** (restauração).
- **MITRE D3FEND:** categorias **Harden** (endpoint) e **Restore** (backup/recuperação) — sem inventar ID.

## Limites de segurança
- Só endpoints/contas do usuário ou com autorização escrita; nada de testar precursor ou simular ransomware em máquina real — simulação é tabletop ou laboratório isolado (amostras: Ref. 27).
- Restore sempre em destino de teste, nunca sobre o dado de produção.
- Não prometer proteção total: reduzir probabilidade, detectar precursor, garantir recuperação.

## Como entra no relatório
- Falha comprovada (endpoint sem EDR ativo, backup gravável pela rede, restore nunca testado havendo registro disso) = **`confirmed`**, severidade da taxonomia-mestra do SKILL.md.
- Proteção dependente de console/painel fora do alcance (status real do EDR, imutabilidade no provedor) = **`needs_validation`**, com fato exato e passo manual.
- Suspeita refutada por evidência (agente íntegro e reportando, restore testado com registro) = **`rejected`**.

## Limites desta triagem
- **O que esta triagem prova:** o inventário de endpoints, o estado reportado do EDR/antivírus, o hardening verificável e — ponto central — a existência de backup 3-2-1 com imutabilidade e restore testado e registrado.
- **O que esta triagem NÃO prova:** que um ransomware real seria barrado ou que a recuperação funcionaria: sem teste de restore registrado e sem imutabilidade comprovada, recuperação é hipótese, não controle. Também não prova ausência de infecção latente nos endpoints.
- **Quando parar e escalar:** quando aparecer precursor ou criptografia em curso — resposta a incidente imediata (Ref. 23) e acionamento do fornecedor/equipe do EDR. Desenho de backup, testes completos de restore e tabletop do cenário são projeto do responsável de infraestrutura, não desta passada.
