# Exemplo propositalmente INCOMPLETO de gate — material de teste

Este arquivo é um gate **errado de propósito**, usado pelos testes do Lote 3 (`scripts/validate-gate.test.cjs` cobre os mesmos defeitos em fixtures) e para calibrar quem preenche o gate de verdade. **Não copie este preenchimento.** Os defeitos plantados são:

1. Checkbox em branco (linha não marcada) — o `validate-gate.cjs` reprova.
2. `N/A` sem justificativa na mesma linha — o `validate-gate.cjs` reprova.
3. Veredito "COMPLETA" declarado sem a saída dos validadores registrada — defeito que o script **não** detecta sozinho (ele prova forma, não caça); quem detecta é a conferência humana do fechamento (seções 18–19 do gate) e da regra dura 1 do SKILL.md. Este item existe para ninguém fingir que o script cobre tudo.

## Trecho defeituoso (modelo do que NÃO fazer)
- [ ] Ref. 17 Supabase a fundo + matriz de papéis (ou N/A justificado)
- [x] Ref. 37 OT/ICS — N/A
- [x] Os 2 validadores rodados — saída registrada: (nenhuma saída colada)

**Veredito do gate (projeto):** COMPLETA ← errado: com os defeitos 1–3, o veredito correto seria INCOMPLETA, declarado na primeira página do relatório.
