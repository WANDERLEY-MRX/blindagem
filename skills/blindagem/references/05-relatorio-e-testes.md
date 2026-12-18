# Referência 05 — Relatório final, código blindado, testes e scorecard

O relatório funde: Fonte 1 (registros estruturados + verificação independente antes de escrever), Fonte 2 (§16 Fase 6) e Fonte 3 (relatório em 3 fases + scorecard). Ordem obrigatória: validar os candidatos (Fase 4 da skill) e verificar os registros **antes** de redigir — prosa e registros nunca divergem.

## Fase 1 do relatório — Visão do atacante (Red Team)
Uma entrada por vulnerabilidade `confirmed`, ordenada por severidade (crítica primeiro):
```
🔴 VULN-[N]: [nome do vetor]
├─ Severidade: CRÍTICA | ALTA | MÉDIA | BAIXA   (só confirmed tem severidade)
├─ Veredito: confirmed | needs_validation | rejected
├─ Localização: arquivo:linha ou função/endpoint
├─ Tipo: [categoria OWASP] | [CWE-ID] | [anti-padrão vibe coding A1–A10, se houver]
├─ Exploit: descrição exata — payload, sequência, curl/fetch local e seguro quando aplicável
├─ Impacto: o que o atacante obtém (dado, dinheiro, escalação, DoS, RCE)
└─ Prova: comando/código reproduzível em ambiente local/sandbox, ou o fato exato que falta (needs_validation)
```
Itens `needs_validation` entram numa seção própria, **sem severidade**, cada um com: hipótese, fato exato desconhecido e plano seguro de verificação pelo dono. Itens `rejected` entram num apêndice curto com o motivo da refutação. Notas de hardening (camada faltante sem fronteira alcançável) vão separadas dos achados — nunca infladas a vulnerabilidade.

## Fase 2 do relatório — Código blindado (Blue Team) — só no modo correção autorizado
- Reescrever **apenas** as partes vulneráveis; código seguro fica intacto.
- Comentário inline com o porquê de cada trava:
```ts
// 🔒 SEGURANÇA [VULN-3]: extrai userId do token, nunca do input — previne IDOR (CWE-639)
```
- Correção que exige mudança arquitetural (middleware novo, migration, env var nova): descrever a mudança **antes** do código.
- Manter stack e convenções do projeto. Várias vulnerabilidades no mesmo arquivo → arquivo corrigido inteiro, uma única vez (sem diff fragmentado repetido).

## Fase 3 do relatório — Testes de segurança (Security TDD)
Um teste automatizado por vulnerabilidade da Fase 1, no framework de teste do projeto (Vitest, Jest, pytest, Go test…); sem framework configurado, usar o adequado à stack e dizer que foi adicionado. Nomes descritivos:
```
test("VULN-1: deve rejeitar acesso a recurso de outro usuário (IDOR)")
test("VULN-2: deve prevenir race condition em checkout simultâneo")
test("VULN-3: deve bloquear SSRF via proxy para IP interno")
test("VULN-4: deve negar acesso sem token de autenticação")
test("VULN-5: deve rejeitar payload com campos não permitidos (mass assignment)")
test("VULN-6: deve impedir dump completo via paginação sem limite")
```
Somam-se: testes existentes, typecheck, lint, build de produção, auditoria de dependências, varredura de segredos e checagem de cabeçalhos. Resultado de cada um é relatado como executado — **teste não executado é declarado, nunca simulado**.

## Scorecard (obrigatório ao final — formato por perfil USO TOTAL)

**STANDARD e DEEP (projeto inteiro):**
```
📊 SCORECARD DE SEGURANÇA
├─ Perfil USO TOTAL: STANDARD | DEEP
├─ Vulnerabilidades CRÍTICAS: X
├─ Vulnerabilidades ALTAS:    X
├─ Vulnerabilidades MÉDIAS:   X
├─ Vulnerabilidades BAIXAS:   X
├─ Needs validation (sem severidade): X — [fatos que faltam]
├─ Anti-padrões de vibe coding detectados: [A1–A10 presentes]
├─ Cobertura: onda de caça [quick|standard|deep|scoped] — [o que ficou fora/deferred]
├─ Nota geral: [A–F] (A = pronto para produção, F = risco crítico imediato)
└─ Top 3 ações prioritárias: [lista numerada]
```

**DIFF (só a mudança):** a primeira página do relatório abre com a frase obrigatória — "Auditoria de mudança (perfil DIFF) — não é auditoria completa do projeto." — e o scorecard é rotulado **"SCORECARD DA MUDANÇA"**, com perímetro, gatilhos disparados (e onde cada um foi auditado em STANDARD) e a lista de superfícies **não auditadas**. É proibido em DIFF: nota geral do projeto, a palavra COMPLETA sobre o projeto e qualquer frase que apresente a mudança como o site/app inteiro.

## Estrutura completa do relatório final (Fonte 2, §16 Fase 6)
1. Resumo executivo
2. Tecnologias identificadas
3. Vulnerabilidades encontradas (Fase 1 acima)
4. Severidade e impacto de cada falha
5. Arquivos alterados (vazio em modo auditoria)
6. Correções implementadas (vazio em modo auditoria)
7. Testes executados e resultados
8. Variáveis de ambiente necessárias (só nomes, nunca valores)
9. Ações que dependem do desenvolvedor
10. Configurações a fazer na hospedagem
11. Limitações da auditoria
12. Riscos que permanecem abertos
13. Scorecard

## Classificação de cada item (obrigatória)
- `Corrigido e validado`
- `Corrigido, mas não validado completamente`
- `Identificado, aguardando autorização`
- `Dependente de configuração externa`
- `Não verificado`

Nunca marque como resolvido só porque o código mudou: resolvido exige o teste/validação correspondente registrado.

## Referências cruzadas (v4.0.0)
- **Ref. 51** define o contrato de review de diff/PR (confiança, escopo, exclusões) que este formato de relatório segue em perfil DIFF.
- **Ref. 55** define a forma de prova para segredo (holder → sink); **Ref. 56** para autorização (ID → query → check); **Ref. 54** para GitHub Actions (entry → payload → execução → impacto → PoC).
- **Ref. 50** rege a prova de correção (reproduzir → validar → patch → provar → regressão) no modo correção.
