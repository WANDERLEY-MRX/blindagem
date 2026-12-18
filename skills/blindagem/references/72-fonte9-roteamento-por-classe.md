# Referência 72 — Fonte 9: roteamento por classe, superfície e domínio

> Como chegar da superfície auditada à skill certa da Fonte 9 sem carregar 191 procedimentos no contexto. Índice completo e status: Ref. 70. Método, escopo e limites: Ref. 71. A tabela abaixo roteia por **classe/superfície do perímetro**; a descrição no `index.json` da cópia (`references/seguranca-github-originais/awesome-offensive-security-skills/index.json`) decide o desempate, e o gate registra a skill consultada.

## Roteamento por superfície do projeto

| Superfície / classe no perímetro | Domínio F9 | Categorias que olhar primeiro | Ref. própria que continua mandando |
|---|---|---|---|
| Login, sessão, MFA, recuperação de senha | F9-01 bug-hunting | Logic Flaws, Logical Flaws, Methodology | Refs. 02 §3–§4, 56 |
| API REST/GraphQL, objeto de outro usuário, mass assignment | F9-01 | API Security, APIs, Business Logic | Refs. 02 §5/§7, 56 |
| JWT, OAuth/OIDC | F9-01 | API Security, APIs | Refs. 20, 02 §3 |
| Injeção (SQL/NoSQL/comando/SSTI/XXE), SSRF, path traversal, upload | F9-01 | Web Vulnerabilities, Deep-dive labs | Refs. 02, 07–09 |
| XSS, DOM, CORS, CSRF, clickjacking, cache deception/poisoning, smuggling | F9-01 | Web Vulnerabilities, Deep-dive labs | Refs. 02 §6, 11, 16 |
| Lógica de negócio, race condition, rate limit, 2FA | F9-01 | Logic Flaws, Web Vulnerabilities | Refs. 02, 52 |
| Relatório de bug bounty | F9-01 | Reporting | Refs. 05, 64 |
| Nuvem AWS/Azure/GCP, IAM, metadados, Kubernetes, Docker | F9-02 penetration-testing | Cloud Security, Infrastructure | Refs. 29, 30, 31 |
| Active Directory, Kerberos, AD CS | F9-02 (+ F9-04 se operação) | Active Directory, Network | Refs. 31, 28 |
| Rede, NTLM relay, BGP, IPv6, SMTP, VLAN, wireless | F9-02 | Network, Network Security, Wireless | Ref. 28 |
| Escalação de privilégio Linux/Windows, DLL hijacking | F9-02 | Privilege Escalation | Refs. 28, 32 |
| Mobile Android/iOS | F9-02 | Mobile Security | Ref. 36 |
| LLM, prompt injection, jailbreak, RAG, MCP, agente com ferramentas | F9-03 ai-red-teaming | LLM Attacks, Prompt Injection, Agent Security, Model Exploitation | Refs. 40, 62 |
| ML adversarial, envenenamento de dado/modelo, extração de modelo | F9-03 | Adversarial ML, ML Security, Model Extraction, Supply Chain Analysis | Ref. 40 |
| Operação red team completa (acesso inicial → persistência → C2 → exfiltração) | F9-04 red-teaming | todas, na ordem da cadeia | Refs. 34, 71 (só modo operação) |
| Incidente, logs Windows/macOS, Sysmon, Zeek, registro, prefetch | F9-05 incident-response | Forensics | Refs. 23, 24, 26 |
| YARA, threat hunting, inteligência | F9-05 | Threat Hunting, Threat Intelligence, Malware Analysis | Refs. 25, 27 |
| Binário nativo, buffer overflow | F9-06 exploit-development | Exploit Development | Refs. 34, 69 |
| Memória volátil, Volatility | F9-07 forensics-ir | Memory Analysis | Ref. 26 |
| PE/malware, análise estática | F9-08 malware-analysis | Static Analysis | Ref. 27 |
| Superfície pública da organização, ASN/domínio | F9-09 osint | Corporate Infrastructure | Refs. 28, 34 |
| Reconhecimento web autorizado, Shodan | F9-10 reconnaissance (+ F9-01 Recon & Enumeration) | Hunting | Refs. 34, 64 |

## Como consultar sem ruído

1. **Do ledger para o domínio.** Cada unidade do ledger (superfície × fronteira × classe) aponta para no máximo um domínio F9 primário. Domínio sem unidade no ledger é candidato a `N/A` justificado — não a leitura por curiosidade.
2. **Da categoria para a skill.** Dentro do domínio, filtre pela categoria da tabela acima e leia só as descrições no `index.json` da cópia. Abra o corpo de **uma** skill por classe (duas se houver duplicata relevante e a diferença importar — registre as duas).
3. **Do procedimento para a hipótese.** O workflow da skill vira lista de hipóteses testáveis no código ou, no modo operação, no alvo autorizado. Hipótese sem traço vira `rejected` ou `needs_validation`, nunca achado por analogia.
4. **Registro no gate.** Seção 10 do gate: código F9 do domínio, `APLICADA` com skill/classe e o que foi aplicado, ou `N/A` com a evidência da ausência da superfície. "Fonte 9 consultada" sem domínio/skill não conta.
5. **Duplicatas.** Quando duas skills cobrem a mesma classe (acontece em JWT, SSRF de metadados, Kerberoasting, WMI persistence, cache poisoning e outras), escolha a de categoria mais próxima da superfície e registre a escolha; a outra não precisa ser aberta nem marcada separadamente, porque a unidade do gate é o domínio.

## O que não roteia para a Fonte 9

- **Correção de código** — Refs. 50/60. A Fonte 9 diz como o ataque funciona; quem manda no patch é a correção provada.
- **Severidade e priorização** — taxonomia-mestra do `SKILL.md` + Ref. 47 (CVSS v4). Dificuldade declarada no índice upstream (beginner→expert) não é severidade.
- **Compliance, LGPD, governança** — Refs. 18/39/65.
- **Autoria de skill nova** — `skill-creator/` da cópia é referência de formato do upstream; criar ou alterar skill da Blindagem segue o padrão desta casa (índice, gate, validadores), não o do upstream.
- **Instalação/ativação** — `install.sh`/`install.ps1` não rodam. A fonte já está dentro da Blindagem como referência inerte; não existe passo de instalação.
