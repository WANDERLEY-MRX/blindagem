# Exemplo calibrado — Vite/React SPA + Vercel (perfil STANDARD)

Exemplo de calibragem derivado de uma auditoria real (site comercial de pedidos, Vite + React SPA, preview em plataforma de prototipação, produção na Vercel), anonimizado no que é comercial. Serve para calibrar veredito, severidade e honestidade — não é um relatório completo. Âncoras atuais: OWASP Top 10:2025, API Security 2023, ASVS 5.0.0 (a auditoria original é anterior à v3.2.0; categorias remapeadas onde indicado).

## Resumo executivo (forma)
- Gate USO TOTAL: **COMPLETA** (perfil STANDARD) — 2 validadores Cloudflare PASS registrados, ledger e findings anexados.
- Scorecard: **0 critical · 0 high · 0 medium · 4 low · 4 informational** confirmed, mais needs_validation e rejected registrados. Nota **B**.

## Achados que calibram

### Trava de senha client-side com frase curta — `confirmed`, LOW (CVSS 3.7 no caso real)
- Fronteira: nenhuma — a verificação (PBKDF2, 600 mil iterações) roda no navegador e o conteúdo inteiro viaja no bundle público. Parâmetro forte **não** salva frase fraca: o ataque é offline, no computador do atacante, sem limite de tentativas.
- Por que LOW e não HIGH: o conteúdo atrás da trava era preview comercial, não dado sensível. A mesma construção com dado pessoal real seria HIGH/CRITICAL (matriz da Ref. 16 §7).
- Correção proposta (decisão do dono): frase-senha longa antes de publicar. Classificação do item: `Identificado, aguardando autorização`.

### Retenção de dado pessoal sem prazo (LGPD) — `confirmed`, LOW
- Dado de pedido guardado no aparelho do cliente sem TTL nem eliminação. Sem exposição demonstrada → LOW de governança/privacidade (Ref. 18 §4), não inflar.

### Política de privacidade × coleta real — `confirmed`, LOW
- A política omitia um campo coletado (CEP) e chamava de "aproximada" uma geolocalização precisa. Achado de texto × prática (Ref. 18 §6), corrigível com texto + nova versão da política.

### Prova de consentimento só no aparelho do titular — `confirmed`, LOW
- O aceite existia e era exigido antes de finalizar, mas a prova morava só no dispositivo de quem aceitou (Ref. 18 §5).

## O que este exemplo ensina
1. Nem todo achado real é grave: 4 LOW bem provados valem mais que 1 CRITICAL imaginado.
2. Risco aceito se declara: a trava-vitrine foi registrada como decisão e risco, não como "site protegido".
3. `needs_validation` ficou com o que era fato fora do código (painéis, headers de URL viva, audit de dependências sem rede) — cada um com o passo manual de verificação.
