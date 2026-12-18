# Auditoria-exemplo calibrada (projeto fictício)

Modelo de **forma** — como um relatório da blindagem deve sair. Projeto, arquivos e achados são fictícios; os vereditos, a taxonomia e o crosswalk são os reais da skill.

**Projeto:** Loja Exemplo (Vite + React SPA, Supabase, Vercel) · **Perfil:** standard · **Âncoras:** OWASP Top 10:2025, API Security 2023, ASVS 5.0.0

## Achados

```
🔴 VULN-1: service_role do Supabase no bundle do cliente
├─ Severidade: CRÍTICA (confirmed) · Confiança: HIGH
├─ Localização: src/lib/supabase.ts:4 — chave em VITE_SUPABASE_SERVICE_ROLE
├─ Exploit: qualquer visitante extrai a chave do JS público e lê/escreve todas as tabelas, ignorando RLS
├─ Impacto: acesso total ao banco (dados de clientes e pedidos)
├─ Frameworks: CWE-798 · A07:2025 · CSF PR.AA · ATT&CK T1552.001
└─ Correção: remover a chave do cliente (anon + RLS, Ref. 17), mover a operação privilegiada para Edge Function e ROTACIONAR a chave exposta (Ref. 23)
```

```
🟠 VULN-2: Policy de UPDATE sem WITH CHECK na tabela pedidos
├─ Severidade: ALTA (confirmed) · Confiança: HIGH
├─ Localização: supabase/migrations/2026_pedidos.sql — policy "dono atualiza"
├─ Exploit: usuário autenticado atualiza o próprio pedido trocando user_id para o de outro cliente (matriz Ref. 17 §3, linha 3)
├─ Impacto: adulteração de pedidos de terceiros
├─ Frameworks: CWE-862 · API1:2023 (BOLA) · CSF PR.AA
└─ Correção: WITH CHECK (auth.uid() = user_id) + teste da matriz por papel
```

## Needs validation
```
NV-1: HSTS na borda — o repo não define headers de HSTS e a verificação é na Vercel (painel/CDN), fora do código.
Fato que falta: resposta real de produção. Plano seguro: curl -sI no domínio oficial e registrar os headers (Refs. 04/19). Sem severidade.
```

## Rejected (validação adversarial)
```
RJ-1: "XSS em src/components/Preco.tsx" — refutado: o valor é interpolado como texto JSX ({preco}), que o React escapa por padrão; nenhum sink de HTML no caminho (Ref. 10).
```

## Scorecard
```
📊 SCORECARD DE SEGURANÇA
├─ CRÍTICAS: 1 · ALTAS: 1 · MÉDIAS: 0 · BAIXAS: 0
├─ Needs validation: 1 (HSTS na borda)
├─ Anti-padrões de vibe coding: A3 (secret hardcoded), A7 (permissão excessiva)
├─ Cobertura: standard — SPA, Supabase (Auth/RLS/Storage), Vercel; fora: painel dos provedores
├─ Nota geral: F (chave privilegiada pública = risco crítico imediato)
└─ Top 3: 1) Rotacionar service_role e tirá-la do cliente · 2) WITH CHECK em pedidos + matriz de papéis · 3) Confirmar headers na Vercel
```
