# Referência 47 — CVSS v4.0 e priorização (Fonte 5)

> **Gate 47 da Fonte 5 — Trail of Bits.** Síntese de `cvss-scoring`, commit `149d7b2`, CC-BY-SA-4.0. Original em `references/trailofbits-originais/plugins/cvss-scoring/`. Aplica-se à Fase 3 e ao relatório, em todo `confirmed` com impacto mensurável.

## O que esta gate resolve

CVSS mede a **severidade intrínseca** de uma vulnerabilidade, não o risco local. A blindagem já tinha a taxonomia-mestra (`critical/high/medium/low/informational`) e o crosswalk (Ref. 21). O ToB acrescenta o que faltava:

- vetor **v4.0** completo, com as métricas novas (`AT`, `UI:P/A`, `SC/SI/SA`);
- recusa de calcular score "de cabeça" (v4.0 usa lookup table, não fórmula);
- calibração contra exemplos e registro de premissas `[ASSUMED]`;
- separação entre severidade técnica e risco no projeto.

**Regra-mãe:** CVSS é fórmula, não veredito. Um 9.8 em endpoint interno autenticado pode ser `high`, não `critical`. A taxonomia da blindagem decide o card; o CVSS é um campo do card.

## 1. Quando usar (e quando não)

**Use** para:

- vulnerabilidade explorável com impacto de segurança mensurável;
- comparação relativa entre achados;
- comunicação com cliente/ferramenta que espera vetor.

**Não use** para:

- code smell, falta de header, dependência desatualizada sem advisory;
- risco de negócio, probabilidade, controle compensatório (isso é risco, não CVSS);
- descrição vaga demais para preencher as métricas;
- achar que o score substitui a validação (Ref. 44).

Se a entrada não descreve fraqueza explorável, **recuse** e diga por quê. Não fabrique métricas para satisfazer o pedido.

## 2. Antes de pontuar: extraia os fatos

Liste, antes de olhar para o score:

1. Qual é o componente vulnerável?
2. Como é acessado? (rede, adjacente, local, físico)
3. Qual privilégio o atacante precisa? (nenhum, usuário, admin)
4. O que ele obtém? (ler, alterar, executar, negar, escalar)
5. Qual é a fronteira do sistema vulnerável? Há impacto fora dela?
6. Há pré-condições? (config, corrida, on-path, versão)
7. Há interação do usuário? De que tipo?
8. Há informação de maturidade de exploit? (PoC, exploração ativa)

Se uma métrica de exploitabilidade (`AV`, `AC`, `AT`, `PR`, `UI`) não puder ser determinada, **pergunte** — não chute e marque `[ASSUMED]` silenciosamente. Métricas de impacto ambíguas podem ser assumidas com `[ASSUMED]`, explicando.

## 3. As 11 métricas base (v4.0)

### 3.1 Exploitabilidade

| Métrica | Valores | O que mede | Armadilha |
|---|---|---|---|
| **AV** Attack Vector | N / A / L / P | Distância máxima de onde o **ataque** parte | Serviço de rede com privesc local ainda é `L`, não `N` |
| **AC** Attack Complexity | L / H | Evasão de mecanismos de segurança (ASLR, DEP, mitigação) | Corrida/config vai em `AT`, não em `AC` |
| **AT** Attack Requirements | N / P | Condição de deploy: config específica, corrida, on-path | Métrica nova; não é "complexidade" genérica |
| **PR** Privileges Required | N / L / H | Privilégio necessário antes do ataque | Admin que já pode tudo não ganha escalada |
| **UI** User Interaction | N / P / A | `P` = passivo/involuntário (visitar página); `A` = ativo/consciente (instalar, clicar em aviso) | v3.1 `R` não mapeia automaticamente para `A` |

### 3.2 Impacto no sistema vulnerável

| Métrica | Valores | O que mede |
|---|---|---|
| **VC** Confidentiality | H / L / N | Perda de confidencialidade **dentro** da fronteira |
| **VI** Integrity | H / L / N | Alteração **dentro** da fronteira |
| **VA** Availability | H / L / N | Perda de disponibilidade **dentro** da fronteira |

Cada uma é independente. RCE dá `VI:H`; não dá `VC:H` automaticamente se o atacante não consegue ler dados; nem `VA:H` se não derruba o serviço.

### 3.3 Impacto em sistemas subsequentes

| Métrica | Valores | O que mede |
|---|---|---|
| **SC** Subsequent Confidentiality | H / L / N | Impacto **fora** da fronteira do sistema vulnerável |
| **SI** Subsequent Integrity | H / L / N | Idem, integridade |
| **SA** Subsequent Availability | H / L / N | Idem, disponibilidade |

Dependência ou fluxo de dados **não** torna um componente "subsequent system" por si. XSS: o navegador do usuário costuma ser subsequent (`SC:L`, `SI:L`); o app é o sistema vulnerável. VM escape: host/outras VMs são subsequent. Se não há evidência, `N` com `[ASSUMED]`.

## 4. Métricas opcionais

### 4.1 Threat — Exploit Maturity (E)

Inclua **só** com evidência:

- `A` — exploração ativa conhecida/kit;
- `P` — PoC público, sem ataques conhecidos;
- `U` — sem PoC/ataque conhecido;
- `X` — sem informação (default; omitir do vetor).

### 4.2 Environmental

Inclua só quando o ambiente fornece contexto:

- requisitos de CIA: `CR`, `IR`, `AR`;
- métricas base modificadas: `MAV`, `MAC`, `MAT`, `MPR`, `MUI`, `MVC`, `MVI`, `MVA`, `MSC`, `MSI`, `MSA`.

Se não houver, omita e escreva: "Métricas ambientais omitidas — adicionar se os requisitos de CIA do ambiente diferirem do default."

### 4.3 Supplemental

Informativas, não mudam o score: `S` (safety), `AU` (automatable), `R` (recovery), `V` (value density), `RE` (response effort), `U` (urgency). Inclua só com contexto.

## 5. Ordem canônica do vetor

```
CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N
```

Base primeiro (AV/AC/AT/PR/UI/VC/VI/VA/SC/SI/SA), depois `E`, depois ambiental (CR/IR/AR/MAV/MAC/MAT/MPR/MUI/MVC/MVI/MVA/MSC/MSI/MSA), depois supplemental (S/AU/R/V/RE/U). O calculator do FIRST rejeita fora de ordem e deixa botões sem seleção.

**Nunca calcule o número à mão.** O score v4.0 vem de lookup table (`cvss_lookup.js`). Use o calculator oficial e cole o link com o vetor:

```
https://www.first.org/cvss/calculator/4.0#CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:N/SC:N/SI:N/SA:N
```

## 6. Exemplos calibrados (web)

| Achado | Vetor provável | Racional |
|---|---|---|
| IDOR em API autenticada, lê dados de outro tenant | `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N` | Usuário comum, rede, sem interação; confidencialidade alta |
| SQLi em login sem auth | `AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N` | Não autenticado; leitura/escrita/queda |
| XSS armazenado no painel | `AV:N/AC:L/AT:N/PR:L/UI:P/VC:L/VI:L/VA:N/SC:L/SI:L/SA:N` | Vítima visita página; impacto no browser (subsequent) |
| Open redirect pós-login | `AV:N/AC:L/AT:N/PR:N/UI:A/VC:N/VI:N/VA:N/SC:N/SI:N/SA:N` | Exige clique; impacto depende do fluxo (phishing) |
| SSRF com metadata cloud | `AV:N/AC:L/AT:P/PR:L/UI:N/VC:H/VI:N/VA:N/SC:H/SI:H/SA:N` | Condição de deploy (metadata acessível); impacto no provedor |
| Dependência com RCE no build | `AV:N/AC:H/AT:P/PR:N/UI:N/VC:H/VI:H/VA:H/SC:H/SI:H/SA:H` | Corrida/condição de supply chain; impacto amplo |
| Prompt injection em agente com ferramentas | `AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:N/SC:H/SI:H/SA:N` | Entrada indireta; impacto depende das ferramentas |

São âncoras, não respostas prontas: cada caso exige os fatos do projeto e calibração contra os exemplos do FIRST.

## 7. Integração com a taxonomia da blindagem

| CVSS v4.0 | Taxonomia-mestra (Ref. 01) | Observação |
|---|---|---|
| 9.0–10.0 | `critical` | Só se o impacto local justificar |
| 7.0–8.9 | `high` | Pode cair para `medium` se o contexto reduzir |
| 4.0–6.9 | `medium` | Pode subir se PII/dinheiro/auth estiverem expostos |
| 0.1–3.9 | `low` | Hardening não entra como vuln |
| 0.0 | `informational` | Sem impacto de segurança |

**A tabela não é automática.** O card usa a taxonomia da blindagem; o CVSS entra como campo com o vetor. Se divergirem, explique em uma linha:

> "CVSS 9.8 genérico, mas o endpoint é interno e autenticado → `high`, não `critical`."

## 8. Priorização além do CVSS

Para ordenar a fila, combine:

- **severidade da taxonomia** (impacto local);
- **exposição** (internet? auth? admin?);
- **sensibilidade do dado** (PII, financeiro, segredo, saúde);
- **maturidade do exploit** (`E`; PoC/KEK/EPSS quando disponíveis);
- **alcance** (quantos usuários/tenants);
- **detecção/resposta** (log, alerta, rotação);
- **custo da correção** (brocard 6, Ref. 44).

CVSS responde "quão grave é a falha"; a fila responde "o que corrigir primeiro neste projeto".

## 9. Anti-padrões de pontuação

| Anti-padrão | Correção |
|---|---|
| "É grave, então tudo H" | Justifique cada métrica de impacto separadamente |
| "AV:N porque o componente está na rede" | AV mede de onde o **ataque** parte |
| "AC:H porque tem pré-requisito" | Pré-requisito/config vai em `AT` |
| "UI:R = UI:A" | v4.0 separou passivo (`P`) e ativo (`A`) |
| "Dependência é subsequent system" | Fronteira do sistema não é grafo de dependência |
| "Sem menção a subsequent = tudo N" | Considere impacto fora da fronteira; se incerto, `[ASSUMED]` |
| "Default é o pior caso" | v4.0 pede pior caso **razoável**, não absoluto |
| "Calculei de cabeça" | Use o calculator oficial; v4.0 é lookup table |
| "CVSS alto = prioridade máxima" | Combine com exposição, dado, exploit e negócio |
| "CVSS para missing header" | Não é vulnerabilidade mensurável; no máximo INFO/hardening |

## 10. Formato de saída

```
CVSS v4.0 — <ID do achado>
Fatos: <componente, acesso, privilégio, impacto, fronteira, condições, interação>

| Métrica | Valor | Justificativa |
|---|---|---|
| AV | N | ... |
| AC | L | ... |
| AT | N | ... |
| PR | L | ... |
| UI | N | ... |
| VC | H | ... |
| VI | N | ... |
| VA | N | ... |
| SC | N | ... [ASSUMED] |
| SI | N | ... [ASSUMED] |
| SA | N | ... [ASSUMED] |

Vetor: CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N
Calculator: https://www.first.org/cvss/calculator/4.0#CVSS:4.0/...
Calibração: comparado com <exemplo>; consistente / divergência justificada por ...
Taxonomia blindagem: high — <motivo local>
Prioridade: P1/P2/P3 — <exposição, dado, alcance, exploit>
```

## 11. Checklist da gate 47

- [ ] A entrada descreve vulnerabilidade explorável (não code quality)
- [ ] Fatos extraídos antes de pontuar; exploitabilidade incerta perguntada
- [ ] 11 métricas base presentes, na ordem canônica
- [ ] `AT` não confundido com `AC`; `UI:P/A` escolhido com critério
- [ ] `VC/VI/VA` separados de `SC/SI/SA`; fronteira do sistema definida
- [ ] Premissas marcadas `[ASSUMED]`
- [ ] `E`/ambiental/supplemental só com evidência
- [ ] Vetor validado no calculator oficial; score não calculado à mão
- [ ] Calibração contra exemplos semelhantes registrada
- [ ] Taxonomia da blindagem aplicada e divergência explicada
- [ ] Prioridade combina risco local, não só score

## 12. Limites

- CVSS não mede probabilidade, controle compensatório, valor do ativo nem custo de correção.
- O score é tão bom quanto os fatos inseridos; métrica assumida sem dizer é erro.
- v4.0 não é comparável numericamente com v3.1; não misture versões na mesma tabela sem declarar.
- CVSS de fornecedor/advisory é sobre o produto deles, não sobre o seu deployment.
- Um vetor correto não substitui a prova de exploração (Ref. 44) nem a correção provada (Ref. 50).
