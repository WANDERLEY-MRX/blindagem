# Arquitetura

Cada camada pega um tipo de erro que as outras deixam passar. Separar instrução, referência, prova e apresentação também evita transformar o repositório inteiro em prompt.

```text
skills/blindagem/
├── SKILL.md                    # regras-mestras e protocolo USO TOTAL
├── references/01-88            # método, stack, gates, triagens e prova
├── references/*-originais/     # fontes de terceiro atribuídas e inertes
├── templates/                  # gate, ledger, findings, selo e sandbox
├── scripts/                    # validadores executáveis e testes
├── benchmark/                  # 5 alvos sintéticos, ground truth e harness
├── examples/                   # gates e relatórios calibrados
├── index.json                  # índice máquina-legível da skill
├── retrieval-manifest.json     # rotas de leitura por sinal
└── COBERTURA.md                # mapa honesto por domínio
```

## Camadas

1. **Método:** decide o que entra no mapa e o que vira achado: reconhecimento, ledger, caça por cobertura, validação adversarial e relatório. Sem ele, a auditoria olha só onde o agente lembrou.
2. **Especialização:** pega o erro típico de cada stack. Next.js/React, Vite, Supabase, serverless/Postgres, LGPD e superfícies modernas.
3. **Gates técnicas:** decidem se um achado se sustenta. SAST, falso positivo, revisão diferencial, supply chain, CVSS, defaults, GitHub Actions e correção provada.
4. **Revisão e arquitetura:** pega o que o código isolado não mostra. PR, vibe coding, threat model, CI/CD, segredos, autorização por objeto e SCA.
5. **Catálogo sob demanda:** roteia para classes não cobertas sem carregar 818 skills em bloco.
6. **Ofensiva por classe:** 191 skills em 10 domínios como lente defensiva: enxergar o ataque para fechar a defesa. Operação só com escopo escrito.
7. **Fontes 10–15:** bug hunting autorizado por classe, Supabase oficial, agentes/skills/MCP, qualidade de código, cânone de livros e Web Security Review, cada uma item a item no gate.
8. **Prova:** decide se o relatório pode ser entregue. Prova lógica com regra formal e contraexemplo (Refs. 86–87), frescor das âncoras, ciclo de vida dos achados, selo, benchmark com 5 alvos e sandbox. Os princípios e o mapa das 15 fontes moram na Ref. 88.

## Precedência

Em conflito, manda o `SKILL.md`. Depois vêm as referências próprias numeradas. Originais de terceiro são detalhe atribuído: nunca derrubam o protocolo, mudam severidade ou suprimem achado. Nenhum material importado esconde um problema do seu projeto.

## Execução

Auditoria é somente leitura. Scripts da própria skill validam artefatos locais. Código do alvo só roda com autorização escrita e sandbox isolada, sem rede externa, sem segredo real e com limites de recurso.
