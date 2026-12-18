# Referência 21 — Crosswalk de frameworks em cada achado (o diferencial de nível)

A biblioteca de referência do mercado (818 skills, 34 domínios) mapeia cada skill para 6 frameworks. A blindagem faz o equivalente **por achado**, numa skill só e profunda: todo card `confirmed` sai com os campos abaixo preenchidos — quando um framework não se aplica, escrever "—" (nunca inventar ID: conferir o ID no catálogo oficial do framework; ID que não foi conferido não entra).

## Campos obrigatórios do card (somam-se aos da Ref. 05/13)
```
Frameworks:
  CWE: CWE-<id> — <nome>
  OWASP: Top 10:2025 <Axx> | API Security 2023 <APIx> | ASVS 5.0.0 no formato oficial v5.0.0-<capítulo>.<seção>.<requisito> (o que se aplicar)
  CVSS: <vetor> = <score> (quando o achado é vulnerabilidade com impacto mensurável)
  MITRE ATT&CK: <Txxxx> — <técnica que o exploit realiza/viabiliza> (quando houver comportamento de adversário)
  NIST CSF 2.0: <GV/ID/PR/DE/RS/RC>.<categoria> — <função de defesa que falhou ou que responde>
  D3FEND: <D3-xxx> — <contramedida que corrige/previne> (quando houver contramedida catalogada)
  MITRE ATLAS: <AML.Txxxx> (só achado em IA/LLM/agente/MCP)
  MITRE F3: <Fxxxx> (só achado em fraude/pagamento: Pix, cartão, chargeback, conta)
```

## Guia rápido de correspondência (exemplos — conferir sempre)
| Achado típico | CWE | OWASP | ATT&CK | CSF 2.0 | D3FEND (conceito) |
|---|---|---|---|---|---|
| IDOR/BOLA | CWE-639 | A01:2025 / API1:2023 | T1213 (exploração p/ coleta) quando aplicável | PR.AA | autorização por objeto |
| SQL injection | CWE-89 | A05:2025 (Injection) | T1190 | PR.DS | query parametrizada |
| XSS armazenado | CWE-79 | A05:2025 (Injection) | T1059.007 quando vira execução | PR.DS | encoding/sanitização de saída |
| Segredo no repo | CWE-798 | A07:2025 (Authentication Failures) — conferir o enquadramento no caso concreto | T1552.001 | PR.AA / GV.SC | gestão de segredos |
| RLS ausente (Supabase) | CWE-862/863 | A01:2025 / API3? (conferir) | T1213 | PR.AC/PR.DS | isolamento por linha |
| Webhook sem assinatura | CWE-345 | A08:2025 | — | PR.DS | verificação de origem |
| SSRF | CWE-918 | A01:2025 (absorvido por Broken Access Control na edição 2025) | T1190 quando aplicável | PR.AC | allowlist de destino no servidor |
| Dependência/build comprometido | CWE-829 (conferir) | A03:2025 (Software Supply Chain Failures) | T1195 | GV.SC | pinagem, lockfile e verificação de integridade |
| Erro que falha aberto (fail-open) | CWE-636 (conferir) | A10:2025 (Mishandling of Exceptional Conditions) | — | PR.DS | fail-secure: negar em erro/ambiguidade |
| Fraude em pagamento/chargeback | CWE-837 (conferir) | API6:2023 (fluxo de negócio) | — | PR.AT/GV | F3: tática Monetization |
| Prompt injection | CWE-1427 (conferir) | LLM01 (OWASP LLM Top 10) | ATLAS AML.T0051 | AI RMF MAP/MEASURE | guardrail/isolamento de ferramenta |

## Âncoras OWASP — edição vigente (verificação do Lote 5, 2026-12-06)
Edições verificadas em fonte oficial OWASP em 2026-12-06 e adotadas desde a v3.2.0: **Top 10:2025** (8ª edição — A01 Broken Access Control absorve SSRF; A02 Security Misconfiguration; A03 Software Supply Chain Failures; A05 Injection; A07 renomeada Authentication Failures; A09 Security Logging & Alerting Failures; A10 novo, Mishandling of Exceptional Conditions), **ASVS 5.0.0** (publicado em 30/05/2025, stable — citar requisito como `v5.0.0-<capítulo>.<seção>.<requisito>`; IDs de requisito da 4.0.3 **não** se presumem iguais) e **API Security Top 10:2023** (mantido — nenhuma edição posterior nas páginas oficiais na data da verificação). Achado de auditoria anterior à v3.2.0 citado com categoria `:2021` é histórico: ao revalidar, remapear para `:2025` pela tabela acima, nunca só trocar o ano no texto.

## CVSS — uso honesto
- CVSS (FIRST, v3.1 ou v4.0 — declarar a versão) mede a vulnerabilidade técnica; a severidade da taxonomia-mestra (Ref. 01/SKILL) mede o risco **neste projeto**. Os dois convivem; divergência se explica em uma linha (ex.: "CVSS 9.8 genérico, mas aqui o endpoint é interno e autenticado → high, não critical").
- Nunca apresentar score CVSS calculado "de cabeça" sem mostrar o vetor.

## Por que isto eleva a skill
Framework mapeado transforma achado em linguagem que qualquer auditor, cliente ou ferramenta entende e rastreia: o mesmo IDOR vira CWE-639 + API1:2023 + PR.AA + contramedida — comparável entre projetos e entre auditorias, que é exatamente o que a biblioteca de 818 skills faz por skill e a blindagem passa a fazer por achado.

## Referências cruzadas (v4.0.0)
- **Ref. 47** é a fonte canônica do CVSS v4.0 (vetor, métricas e uso honesto); esta ref só aponta para ela.
- **Ref. 56** define o crosswalk de autorização: IDOR → CWE-639; missing authorization → CWE-862; incorrect authorization → CWE-863.
- **Ref. 58** é o catálogo de 818 skills; use-o para achar o segundo procedimento de uma classe, nunca para substituir o crosswalk por achado.
