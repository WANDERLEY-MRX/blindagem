# Arquitetura

A Blindagem separa instrução, referência, prova e apresentação. Isso permite ao agente carregar o método sem transformar o repositório inteiro em prompt.

```text
skills/blindagem/
├── SKILL.md                    # regras-mestras e protocolo USO TOTAL
├── references/01-78            # método, stack, gates, triagens e prova
├── references/*-originais/     # fontes de terceiro atribuídas e inertes
├── templates/                  # gate, ledger, findings, selo e sandbox
├── scripts/                    # validadores executáveis e testes
├── benchmark/                  # alvos sintéticos, ground truth e harness
└── examples/                   # gates e relatórios calibrados
```

## Camadas

1. **Método:** reconhecimento, ledger, caça por cobertura, validação adversarial e relatório.
2. **Especialização:** Next.js/React, Vite, Supabase, serverless/Postgres, LGPD e superfícies modernas.
3. **Gates técnicas:** SAST, falso positivo, revisão diferencial, supply chain, CVSS, defaults, GitHub Actions e correção provada.
4. **Revisão e arquitetura:** PR, vibe coding, threat model, CI/CD, segredos, autorização por objeto e SCA.
5. **Catálogo sob demanda:** roteamento para classes não cobertas, sem carregar 818 skills em bloco.
6. **Ofensiva por classe:** 191 skills em 10 domínios como lente defensiva; operação só com escopo escrito.
7. **Prova:** frescor, ciclo de vida, selo, benchmark e sandbox.

## Precedência

Em conflito, manda o `SKILL.md`. Depois vêm as referências próprias numeradas. Os originais de terceiro são detalhe atribuído, nunca regra capaz de derrubar o protocolo, mudar severidade ou suprimir achado.

## Execução

Auditoria é somente leitura. Scripts da própria skill validam artefatos locais. Código do alvo só roda com autorização escrita e sandbox isolada, sem rede externa, sem segredo real e com limites de recurso.
