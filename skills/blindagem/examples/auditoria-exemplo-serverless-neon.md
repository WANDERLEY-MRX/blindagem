# Exemplo calibrado — Backend serverless + Postgres/Neon (perfil STANDARD)

Exemplo de calibragem derivado de uma auditoria real (SPA + funções serverless na Vercel + Postgres gerenciado/Neon, diário pessoal de um único dono), anonimizado. Serve para calibrar veredito, severidade e o uso da Ref. 41. Âncoras atuais: OWASP Top 10:2025, API Security 2023, ASVS 5.0.0 (auditoria original anterior à v3.2.0).

## O `confirmed` completo (modelo de card)

```
🔴 VULN-1: Anti força-bruta de login em memória, chaveado por header forjável
├─ Severidade: ALTA (CVSS 7.5 no caso real) — só confirmed tem severidade
├─ Veredito: confirmed
├─ Localização: função serverless de login (contador de tentativas)
├─ Tipo: A07:2025 Authentication Failures | CWE-307 | Ref. 41 §3–§4
├─ Exploit: o contador vive na memória de cada instância (instância nova = contador zerado)
│  e a chave é o header x-forwarded-for bruto, que o cliente forja — logo, tentativas
│  ilimitadas contra a senha da trava, trocando instância ou header.
├─ Impacto: força bruta online sem freio real contra o único controle de acesso do app.
└─ Prova: traço completo no código (contador em variável de módulo + chave = header bruto)
   + comportamento de instâncias efêmeras da plataforma.
Correção aplicada depois, com autorização (lote separado): contador persistente no banco,
chave por IP garantido pela borda + contador global (com o risco do global registrado),
provado em produção.
```

## Outros confirmados do mesmo caso (forma curta)
- **TLS do banco com verificação desligada** (`rejectUnauthorized: false`) — `confirmed` MEDIUM, Ref. 41 §2: a connection string é segredo e o canal até o banco precisa verificar certificado.
- **Atualização parcial que apaga campo** (PUT sem merge: editar um item selado apagava o corpo dele) — `confirmed` MEDIUM, Ref. 41 §5: perda de dados embutida no recurso mais sensível.
- **Redação incompleta de item selado** (a listagem escondia o texto, mas não a foto) — `confirmed` LOW, Ref. 41 §5: selo se aplica campo a campo, inclusive anexo.

## O `rejected` que calibra (validação adversarial)
- **Candidato:** "bypass da trava — endpoints de dados acessíveis sem sessão".
- **Refutação ao vivo:** os endpoints responderam **401 sem sessão** em teste real autorizado sobre o próprio sistema. Candidato rejeitado e registrado com o motivo — não virou achado, não inflamou a nota.

## Nota e honestidade do caso
Nota **C** no estado auditado, com a subida projetada (B+/A−) condicionada a lote de correção + decisão do dono — projeção declarada como projeção, nunca como nota atual. Limites de plano do banco (janela de restauração, snapshots) ficaram `needs_validation` com passo de conferência no painel (Ref. 41 §7).
