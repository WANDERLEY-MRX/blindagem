# Referência 15 — Arquivos originais da Cloudflare (índice)

Incorporados em 2026-12-02, após autorização explícita do mantenedor, na pasta `references/cloudflare-originais/`. Fonte: https://github.com/cloudflare/security-audit-skill (MIT — ver `LICENSE-cloudflare.txt` na mesma pasta).

## Conteúdo (87 arquivos originais)

Atualizado em 2026-12-28 para o commit `ff8913ca900023b4b50b7d0db54fb9c321d7d29f` do repo oficial: a skill vive em `skills/security-audit/` com 85 arquivos, copiados inertes com a estrutura de subpastas (`delegate/`, `diff-review/`, `unit-review/`, `deps/`, `examples/`), mais `LICENSE-cloudflare.txt` e `README-original-cloudflare.md` da raiz. `SKILL.md` renomeado para `SKILL-original-cloudflare.md`. Integridade em `MANIFEST.sha256`, conferida pelo `check-skill.cjs`. Nada de terceiro executa sozinho: validadores, delegação e scripts de revisão são referência; rodar qualquer um exige autorização e sandbox da Ref. 01.

Novos textos de domínio nesta atualização: `DELEGATION.md`, `DIFF-REVIEW.md`, `FRAMEWORK-DEFAULTS.md`, `ORG-CONTEXT-TEMPLATE.md`, `THREAT-MODEL.md`, `UNIT-REVIEW.md` e `prompt-parts.md`, todos com linha própria na seção 1 do gate.

## Conteúdo anterior (22 arquivos, até a v6.7.0)
Atualização 2026-12-02, a pedido expresso do mantenedor ("coloque tudo, sem falta"): entraram também os últimos 3 que faltavam — `validate-findings.test.cjs`, `validate-coverage-ledger.test.cjs` e o `README-original-cloudflare.md` (README da raiz do repo). A integridade das cópias anteriores foi conferida arquivo a arquivo contra o original (idênticas).
- **16 textos `.md` (14 de domínio + o SKILL original + o README original da raiz)**: `RECONNAISSANCE.md`, `HUNTING.md`, `ATTACK-CLASSES.md`, `MEMORY-SAFETY-AND-BINARY.md`, `AI-AND-LLM.md`, `WEB-PROTOCOL-AND-AUTH.md`, `CLIENT-SIDE.md`, `SUPPLY-CHAIN-AND-RELEASE.md`, `CLOUD-AND-DEPLOYMENT.md`, `PROTOCOLS-RPC-AND-MESSAGING.md`, `RESOURCE-EXHAUSTION-AND-AVAILABILITY.md`, `DATA-ISOLATION-AND-LIFECYCLE.md`, `DESKTOP-MOBILE-AND-LOCAL-IPC.md`, `VALIDATION-AND-REPORTING.md` e o SKILL original, renomeado para `SKILL-original-cloudflare.md` para não registrar uma segunda skill no ambiente.
- **`report-schema.json`** — schema dos registros `confirmed` / `needs_validation` / `rejected` em `findings.json`.
- **`validate-findings.cjs`** e **`validate-coverage-ledger.cjs`** — validadores zero-dependência (Node) usados nas Fases 1, 4 e 5 do método.

## Revisão de segurança feita antes de incorporar (2026-12-02)
- Os dois validadores foram lidos como texto e conferidos por busca de padrões: usam apenas `node:fs`, `node:path` e `node:util` (`TextDecoder`) — leitura/validação de arquivos JSON locais. **Sem** `child_process`, rede/`fetch`, `eval`, leitura de `process.env` ou escrita de arquivos.
- Eles **não foram executados** nesta incorporação — só revisão estática. Rodar um validador sobre um projeto concreto faz parte do uso normal da skill, no projeto do usuário.
- **Os `.test.cjs` entraram por último, a pedido expresso do usuário:** são a suíte de testes upstream dos validadores — usam `spawnSync` (incl. `mkfifo`) e escrita/remoção em diretórios temporários **para testar os validadores**. Não são necessários para usar a skill e não devem ser executados fora dessa finalidade de teste, num projeto concreto e com a mesma cautela de sandbox da Ref. 01.

## Como usar
Na auditoria completa (Ref. 01): montar `coverage-ledger.json` na Fase 1 e validar com `validate-coverage-ledger.cjs` ao criar e a cada atualização; escrever `findings.json` na Fase 4 e validar com `validate-findings.cjs` contra `report-schema.json`, repetindo após qualquer substituição na Fase 5. No Windows, os validadores originais exigem `O_NOFOLLOW`/`O_NONBLOCK` (indisponíveis no Node para Windows): rode-os pelo wrapper `scripts/cloudflare-validate.cjs` (`findings <arquivo>` / `ledger <arquivo>`), que carrega um shim de plataforma e mantém a checagem de arquivo regular, symlink e limite de tamanho do original — os arquivos em `cloudflare-originais/` não são modificados. Os `.md` de domínio são as classes de caça detalhadas de cada área (web/auth, cliente, cloud, supply chain, RPC, exaustão, isolamento de dados, desktop/mobile, IA/LLM, memória/binário).

## Uso obrigatório (v3.1.0 — Protocolo USO TOTAL)
Em todo scan prático: montar o ledger e o `findings.json` **no formato exato destes validadores** (array no topo — ver os exemplos válidos em `templates/findings.json` e `templates/coverage-ledger.json`, que passam nos 2 validadores) e rodar os 2 validadores, registrando a saída no relatório e no gate `templates/checklist-uso-total.md`. Template ou registro em formato divergente do schema é erro da auditoria, não do validador.
