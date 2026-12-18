# Referência 64 — SecLists, bug bounty e CTF: roteamento sem corpus (Awesome Claude Skills Security, Fonte 8 item #8)

> Origem: `Eyadkelleh/awesome-claude-skills-security`, commit
> `ae26985eb60c2b9e1f1b95f7af0e5c438ff85e6d`. **Divergências do artigo declaradas:** a Snyk falava em
> "7 `SKILL.md` + 3 agentes"; o repo em 2026-12-13 tem **7 skills** (`security-fuzzing`,
> `security-passwords`, `security-patterns`, `security-payloads`, `security-usernames`,
> `security-webshells`, `llm-testing`) e o README atual não lista os 3 agentes. Licença: **sem
> arquivo `LICENSE`** no repo; README declara MIT e atribui o conteúdo ao SecLists
> (`danielmiessler/SecLists`, MIT). Sem texto de licença no repo, **nada é copiado verbatim**.

## O que fica fora, declarado

**Corpus bruto não entra na blindagem:** wordlists de senha/usuário, payloads de injeção, amostras
de web-shell e listas de fuzzing ficam no upstream
(`skills/<categoria>/references/` do repo acima; coleção completa no SecLists). Motivos: corpus não
é método, envelhece, infla a skill, dispara antivírus e só tem uso legítimo dentro de escopo
autorizado. O que entra é o **roteamento**: qual categoria serve para qual teste autorizado e sob
que regra.

## Roteamento por categoria (só com autorização/escopo — Ref. 34)

| Categoria upstream | Uso legítimo | Regra na blindagem |
|---|---|---|
| Fuzzing (SQL/NoSQL/comando/LDAP) | Validar sanitização/encoding em alvo autorizado ou lab | Preferir caso de teste mínimo e dirigido ao sink (Refs. 02/62); fuzzing indiscriminado contra produção/terceiro é proibido |
| Payloads (XSS, XXE, template, upload, traversal) | Confirmar classe já suspeita no código | Prova é o traço entrada→sink (Ref. 44); payload é confirmação controlada, não caça |
| Senhas/usuários (wordlists) | Auditar política de senha do próprio sistema, com rate limit | Nunca credential stuffing; teste de política prefere lista curta de senhas comuns e bloqueio (ASVS, Ref. 62) a lista gigante |
| Patterns (chaves, cartão, e-mail, segredo) | Detecção defensiva em código/log | Canônico é Ref. 09 + Ref. 55; padrão achado exige holder→sink e rotação se vazado |
| Web-shells | Validar detecção (EDR/WAF/regra) em lab isolado | Nunca implantar em produção; caça a backdoor plantado é a lente defensiva (Ref. 61) |
| LLM testing (viés, vazamento, adversarial) | Avaliar feature de IA do próprio produto | Canônico é Ref. 40 + mapa LLM/Agentic da Ref. 62; prompt de teste não vira corpus |

## Bug bounty e CTF (fluxo)

1. **Escopo primeiro:** programa/regras do CTF lidos e registrados (alvos, técnicas proibidas,
   rate limit, janela). Fora do escopo = não testa, mesmo que "pareça" do mesmo dono.
2. **Recon dentro do escopo**, hipótese por classe (Refs. 02/62), teste mínimo que prova impacto
   sem dano nem exfiltração de dado real de terceiro.
3. **Relato responsável:** impacto demonstrado, passos reproduzíveis, correção sugerida; sem
   publicar detalhe explorável antes do prazo do programa. Severidade pela taxonomia da casa.
4. **Limpeza:** remover conta/arquivo de teste criado, registrar o que foi tocado (Ref. 61).

## Gate

Item #8 da Fonte 8: `APLICADA` só com bug bounty/CTF/pentest autorizado no escopo (registrar
escopo e categoria usada, sem colar corpus no relatório); senão `N/A` justificado (ex.: "sem
escopo ofensivo autorizado; corpus não incorporado por regra da Ref. 64").
