# Referência 73 — Auditoria de completude das fontes 1–15 × originais

> Conferência feita em 2026-12-18, a pedido do usuário ("analisar todas as fontes e ver se não falta nada comparado ao original"), somente leitura: **nenhum código de terceiro foi executado**. Método: contagem de arquivos, comparação de hashes contra os manifestos e, onde há upstream público, comparação com o commit pinado. Esta ref é o registro repetível: ao atualizar qualquer fonte, refaça a linha dela aqui, no NOTICE/índice da pasta e no manifesto, e rode `node scripts/check-skill.cjs`.

## Tabela-resumo

| Fonte | Original | Commit pinado | Arquivos no original | Arquivos na Blindagem | Estado |
|---|---|---|---:|---:|---|
| 1 Cloudflare | `cloudflare/security-audit-skill` (MIT) | `ff8913ca900023b4b50b7d0db54fb9c321d7d29f` | 85 na skill + LICENSE/README da raiz | 87 em `cloudflare-originais/` | **Completo** (renomeações declaradas, manifesto SHA-256) |
| 2 AppSec Sênior | prompt fornecido pelo usuário (sem repo upstream) | — | — | Refs. 02 (§1–§12) + 04 | **Integral na síntese** |
| 3 Zero-Trust v3 | prompt fornecido pelo usuário (sem repo upstream) | — | — | Refs. 03 (15 leis, 12 vetores, A1–A10) + 05 | **Integral na síntese** |
| 4 Next.js security-audit | skill enviada pelo usuário (sem repo upstream público) | — | SKILL + README + 8 refs | Refs. 06–14 (9 refs) | **Integral remapeado** |
| 5 Trail of Bits | `trailofbits/skills` (CC-BY-SA-4.0) | `149d7b21f4067765b82e67029730b42d228ef4b4` | 1.660 | 1.664 em `trailofbits-originais/` (1.660 + NOTICE/índice/licença/manifesto) | **Completo** (3 renomeações declaradas) |
| 6 Revisão código/PR/arquitetura | getsentry, anthropics, raroque, secfoo | ver NOTICE | repos maiores que a seleção | 45 + 42 + 15 + 11 = 113 | **Seleção intencional** (exclusões no NOTICE/índice) |
| 7 Catálogo mukul975 | `mukul975/Anthropic-Cybersecurity-Skills` (Apache-2.0) | `87435c9b130524649ac81fbc06a886d074600ba5` | 4.532 | 10 (índice, mapas, escopo, seleção) | **Catálogo completo; corpos fora por decisão** |
| 8 Top 9 Snyk | artigo + 6 repos conferidos | ver Ref. 59 | ver Ref. 59 | 4 + 111 + 11 vendorizados + síntese Refs. 59–65 | **9/9 itens tratados**; #7/#8/#9 só síntese (licença/acesso) |
| 9 Ofensiva | `akashrpatil/awesome-offensive-security-skills` (Apache-2.0) | `529e1f36ec42d2c5f5d81f1f499a640ddbfad92b` | 578 | 578 em `seguranca-github-originais/awesome-offensive-security-skills/` | **Completo** (só `.git/` fora) |
| 10 Claude-BugHunter | `elementalsouls/Claude-BugHunter` (MIT + CC BY 4.0) | `7d9dee9660c4427ffa3c9bf9fe3f19b5b051e11b` | 483 | 483 | **Completo inerte** (só `.git/` fora), 88 skills |
| 11 Supabase oficial | `supabase/agent-skills` (MIT) | `c9be0e931b7930f7d02126d04774d904c381e7d7` | 60 + symlink | 61 | **Completo inerte**, symlink materializado, 2 renomeações |
| 12 Agentes/skills/MCP | NVIDIA/SkillSpector, Cisco skill-scanner/mcp-scanner (Apache-2.0) | pinados na Ref. 77 | 1.960 | síntese + catálogo (Refs. 77–78) | **Síntese por desenho**, sem scanner ativo |
| 13 Qualidade de código | `vulk-corp/audit-code-quality` (MIT) | `222811765d87062dc230aa36db46a55aacb87477` | 3 | 3 | **Completo inerte** |
| 14 Fontes primárias testáveis e conceitos | OWASP/CIS/MITRE/CISA/NIST + livros nomeados (© dos autores) | — | FP-01 a FP-12, LC-01 a LC-16 | síntese (Refs. 81–83) | **Síntese, sem cópia**; regra só com prova no alvo |
| 15 Web Security Review | `security-review`, Luiz Siqueira (MIT) | `719a9bb2d6e2c24412aea6e5137d472dadc4e2d8` | 2 arquivos de texto | síntese (Refs. 84–85) | **Síntese completa item a item, sem cópia** |

Hashes: `trailofbits-originais/MANIFEST.sha256` lista 1.663 arquivos (todos exceto ele mesmo); `seguranca-github-originais/MANIFEST.sha256` lista 1.371 (Fontes 6–13, todos exceto ele mesmo). `scripts/check-skill.cjs` confere os dois manifestos arquivo a arquivo a cada rodada.

## Fonte a fonte

### Fonte 1 — Cloudflare (completa, atualizada em 2026-12-28)

87 arquivos no commit `ff8913ca900023b4b50b7d0db54fb9c321d7d29f`: 85 da skill `skills/security-audit/` com subpastas, mais LICENSE e README da raiz renomeados. Manifesto SHA-256 conferido pelo `check-skill.cjs`. Registro anterior, até a v6.7.0: 22 arquivos: 14 `.md` de domínio, SKILL original, README original, `report-schema.json`, 2 validadores `.cjs`, 2 testes `.test.cjs` e LICENSE. Renomeações declaradas para não registrar skill duplicada nem auto-carregar: `SKILL.md` → `SKILL-original-cloudflare.md`, `README.md` → `README-original-cloudflare.md`, `LICENSE` → `LICENSE-cloudflare.txt`. Índice e revisão estática dos validadores na Ref. 15. Alcançada no USO TOTAL: item 1 do mapa da Ref. 88 + seção 1 do gate (originais um a um + 2 validadores rodados).

### Fontes 2 e 3 — prompts do usuário (sem upstream)

Não há repositório público: os originais são os prompts fornecidos pelo usuário em 2026-12-02. Cobertura conferida item a item nas refs próprias: Fonte 2 = Ref. 02 com as 12 seções (§1 segredos/env e histórico, §2 banco, §3 auth, §4 senhas/sessões, §5 APIs, §6 frontend, §7 autorização/mass assignment, §8 uploads, §9 dependências, §10 infra/CI-CD, §11 logs/privacidade, §12 testes) + Ref. 04 (landing/estático). Fonte 3 = Ref. 03 com as 15 leis, os 12 vetores, os anti-padrões A1–A10 e a ordem de leitura por risco + Ref. 05 (relatório em 3 fases e scorecard). Alcançadas: itens 2 e 3 do mapa da Ref. 88 + seções 2 e 3 do gate.

### Fonte 4 — Next.js/React (integral remapeado)

Original enviado pelo usuário em 2026-12-02 (`SKILL.md`, README e 8 refs internas `refs/*.md`), sem repo upstream público para comparar. Incorporada como Refs. 06–14 com nomes remapeados: stack/versões instaladas (06), padrões por linguagem (07), checklist Next (08), segredos JS/TS (09), anti-falso-positivo (10), headers com cautela (11), proxy × middleware (12), relatório Next (13) e fluxo em 8 passos (14). Alcançada: item 4 do mapa da Ref. 88 + seção 4 do gate (obrigatória em stack Next/React/TS).

### Fonte 5 — Trail of Bits (completa)

Repositório integral no commit pinado: 47 plugins, 99 `SKILL.md`, 1.660 arquivos do original + 4 documentos da Blindagem (NOTICE, índice, cópia da licença CC-BY-SA-4.0 e manifesto) = 1.664. Renomeações declaradas sem alteração de conteúdo: `AGENTS.md` → `AGENTS-original.md`, `CLAUDE.md` → `CLAUDE-original.md`, `plugins/c-review/AGENTS.md` → `plugins/c-review/AGENTS-original.md`. `.git/` não copiado. Síntese nas Refs. 42–50; alcançada: item 5 do mapa da Ref. 88 + seção 6 do gate (cada gate APLICADA/N/A).

### Fonte 6 — revisão de código/PR/arquitetura (seleção intencional)

Quatro repos, cópia seletiva declarada no NOTICE/índice de `seguranca-github-originais/`:

| Repo | Commit | Licença | Na Blindagem | Excluído (resumo) |
|---|---|---|---:|---|
| `getsentry/skills` | `a582c51ee29d0f35e6ac321340796f77d43da733` | Apache-2.0 (+ trecho OWASP CC BY-SA 4.0) | 45 | demais skills, `.agents/`, `.claude/`, manifests do repo |
| `anthropics/claude-code-security-review` | `0c6a49f1fa56a1d472575da86a94dbc1edb78eda` | MIT | 42 | só `.git/` (repo completo) |
| `raroque/vibe-security-skill` | `850938f20f6915e7c3688d85c0a838f7909c87bb` | MIT | 15 | só `.git/` (repo completo) |
| `secfoo-com/secfoo` | `e59fcca2d24870c0b1776db910454c17470d9df1` | MIT | 11 | código do produto, testes, site, docs do monorepo |

Síntese nas Refs. 51–57; alcançada: item 6 do mapa da Ref. 88 + seção 7 do gate (cada lente APLICADA/N/A). A seleção é decisão de escopo registrada, não falta escondida: o que ficou fora está listado repo a repo no NOTICE.

### Fonte 7 — catálogo mukul975 (índice completo, corpos fora por decisão)

Conferência refeita em 2026-12-18 contra o upstream no mesmo commit pinado: 4.532 arquivos no original (818 pastas de skill), 10 na Blindagem. O `index.json` local é **byte a byte idêntico** ao upstream (818 nomes, nenhum faltante ou extra; os 818 caminhos existem no original). O mapa ATT&CK está completo: 291 linhas técnica→skills idênticas em conteúdo e ordem (principal condensado + 3 detalhes), 673 menções a 133 skills únicas, nenhuma fantasma. A seleção AppSec tem 101 skills, todas existentes. **Fora por decisão expressa do usuário (2026-12-18): 4.526 arquivos, incluindo o corpo das 818 skills** — a fonte é catálogo de roteamento (Ref. 58), não importação. Inconsistências internas do upstream registradas sem correção silenciosa: documentos que dizem 817 skills (índice/pastas dizem 818); mapa ATT&CK em Enterprise v16 × README anunciando v19.1; contagens de framework do mapa (ATLAS 81, D3FEND 11, NIST AI RMF 85) anteriores ao frontmatter atual (93, 139, 97). Alcançada: item 7 do mapa da Ref. 88 + seção 8 do gate.

### Fonte 8 — Top 9 da Snyk (9/9 itens, 3 só síntese por licença/acesso)

Status item a item na Ref. 59; resumo: #1/#2/#6 Trail of Bits já estavam na Fonte 5 (não duplicados); #3 Snyk Fix, #4 SecSkills e #5 Claude Code OWASP têm método (Refs. 60–62) + originais vendorizados inertes (4, 111 e 11 arquivos; commits e licenças no NOTICE); #7 Learning Path (repo inacessível em 2026-12-13), #8 Awesome/SecLists (sem arquivo `LICENSE`) e #9 Agentic Framework (sem licença declarada) seguem **só síntese** (Refs. 63–65) — sem licença ou sem acesso não há cópia, nem com ordem do usuário. Corpus bruto de payload/wordlist/web-shell não entrou em nenhum item. Alcançada: item 8 do mapa da Ref. 88 + seção 9 do gate (cada item APLICADA/N/A).

### Fonte 9 — ofensiva (completa)

578 arquivos, cópia conferida idêntica ao original arquivo a arquivo em 2026-12-18, só `.git/` fora. Inventário, divergências menores do upstream (nome anterior do repo no `index.json`, skill de relatório contada em bug-hunting) e tabela das 191 skills na Ref. 70; método/escopo na Ref. 71; roteamento na Ref. 72. Alcançada: item 9 do mapa da Ref. 88 + seção 10 do gate (domínios F9-01 a F9-10 um a um).

### Camada de prova (Refs. 66–69) com 16 fontes

Continua coerente: cânone (66) e frescor (67) escolhem lentes e prazos, não criam achado; selo/ciclo de vida/benchmark (68) e sandbox (69) valem para qualquer fonte, inclusive técnica da Fonte 9 no modo operação. O gate renumerou a prova para a seção 20 sem mudar o conteúdo exigido; `validate-gate.cjs` e a fixture do selo foram atualizados e testados.

## O que falta, dito sem rodeio

1. **Corpo das 818 skills da Fonte 7** — fora por decisão expressa do usuário; entra só se ele autorizar vendorizar (4.526 arquivos, ~31 MB) ou por consulta pontual ao original.
2. **Originais dos itens #7/#8/#9 da Fonte 8** — fora por licença/acesso; síntese própria cobre o método (Refs. 63–65).
3. **Seleções da Fonte 6** (getsentry e secfoo parciais) — fora por escopo registrado no NOTICE; completar exigiria copiar skills/produto que a Blindagem não sintetiza.
4. **Atualização de upstream** — cada fonte está pinada no commit declarado; upstream mais novo não entra sozinho. Atualizar = novo commit pinado + nova cópia + NOTICE/índice/manifesto + ref correspondente + esta tabela + `check-skill.cjs` verde.

### Fontes 10–12 (v6.0.0, 2026-12-18)

| Fonte | Original | Commit | Arquivos no original | Na Blindagem | Estado |
|---|---|---|---:|---:|---|
| 10 Claude-BugHunter | `elementalsouls/Claude-BugHunter` (MIT + CC BY 4.0) | `7d9dee9660c4427ffa3c9bf9fe3f19b5b051e11b` | 483 | 483 | **Completo inerte**, só `.git/` fora, 88 skills; cópia idêntica conferida |
| 11 Supabase oficial | `supabase/agent-skills` (MIT) | `c9be0e931b7930f7d02126d04774d904c381e7d7` | 60 + symlink | 61 | **Completo inerte**, symlink CLAUDE.md materializado, 2 renomeações declaradas (`AGENTS/CLAUDE-original-supabase.md`) |
| 12 Agentes/skills/MCP | NVIDIA/SkillSpector (645), Cisco skill-scanner (817), Cisco mcp-scanner (498), Apache-2.0 | pinados na Ref. 77 | 1.960 | síntese + catálogo (Refs. 77–78) | **Síntese por desenho**: scanner executável não entra como ferramenta ativa; sem chave, sem dependência, sem envio a provedor |

Alcançadas: Fonte 10 item 10 da lista + seção 11 do gate (F10-01..06); Fonte 11 item 11 + seção 12 (F11-01..04); Fonte 12 item 12 + seção 13 (F12-01..30). Camada de prova Refs. 66–69 segue coerente, agora na seção 20 do gate (Fonte 13 na seção 14, Fonte 14 na seção 15, Fonte 15 na seção 16).

### Conferência × upstream atual (2026-12-18, somente leitura)

- **Fonte 1 atualizada em 2026-12-28** para o HEAD então vigente, com recópia, manifesto e linhas novas no gate. Registro anterior: **Fonte 1 desatualizada vs HEAD:** a cópia local (22 arquivos, sem commit pinado registrado) era íntegra na incorporação; o HEAD atual `ff8913ca900023b4b50b7d0db54fb9c321d7d29f` (2026-12-17) tem 637 arquivos, a skill vive em `skills/security-audit/` com 85 arquivos (65 novos sem correspondente local) e 20 dos 22 arquivos locais divergem de conteúdo (cresceram upstream); só LICENSE e `report-schema.json` conferem exatos. Atualizar a Fonte 1 é decisão pendente do mantenedor — não foi feito nesta rodada.
- **Fonte 5 íntegra no pin, HEAD andou pouco:** 0 divergências reais no commit pinado; HEAD `c8b882174a4a67ef0ff56ea9eb1f02fd62e764e5` adiciona o plugin `migrate-orjson-to-meteorjson` (3 arquivos) e modifica 3 arquivos.
- **CRLF nas Fontes 5/6:** conteúdo idêntico ao upstream após normalizar CRLF→LF (1.651 arquivos na Fonte 5; 112 na Fonte 6); hash bruto difere do upstream nesses arquivos. Fontes 8–11 estão em LF e conferem no hash bruto.
- **Fonte 6/8 conferem:** getsentry 45/45, anthropics 42/42, raroque 15/15, secfoo 11/11 (repo migrou para `secfoo-com/secfoo`), Snyk 4/4, SecSkills 111/111, OWASP 6 exatos + 1 editado pelo mantenedor + 4 refs próprias.
- **Fonte 9:** licença da raiz Apache-2.0, com 1 skill MIT (`bug-bounty-report-writer`) e 31 sem licença no frontmatter (índice as marca Apache-2.0); 191 caminhos mas 189 nomes únicos (2 duplicados); subcontagens do README divergem da árvore literal em vários pontos — registrado, sem correção silenciosa.

### Fonte 13 — auditoria de qualidade de código (completa)

`vulk-corp/audit-code-quality` (MIT © Vulk), commit `222811765d87062dc230aa36db46a55aacb87477` (2026-05-19): 3 arquivos no original (`SKILL.md`, `README.md`, `LICENSE`), 3 na Blindagem em `seguranca-github-originais/audit-code-quality/`, cópia idêntica conferida por hash, só `.git/` fora, nenhuma exclusão nem renomeação. Idêntica byte a byte à skill separada já instalada localmente pelo mantenedor (enviada em 2026-11-23): nada mudou, nada falta. As skills irmãs da coleção production-audit citadas no README (audit-secrets, audit-access, audit-costs, audit-monitoring, audit-legal) não foram incorporadas — fora do pedido, temas já cobertos pelas Fontes 1–12. Síntese nas Refs. 79–80; alcançada: item 13 do mapa da Ref. 88 + seção 14 do gate (F13-01 a F13-08).

### Fonte 14 — fontes primárias testáveis e conceitos que viram regra (síntese, sem cópia)

Na v6.5.0 a Fonte 14 trocou de natureza: saiu o cânone de 10 livros resumidos por capítulo e entrou fonte primária com procedimento repetível (OWASP WSTG/ASVS, CIS Controls e Benchmarks, MITRE ATT&CK/ATLAS, CISA KEV, NIST CSF/SSDF, pesquisa pública defensiva nomeada) mais conceito de livro só quando vira regra verificável (Anderson, Shostack, Stuttard e Pinto, Erickson em conceito defensivo, Schneier, Google SRE). Síntese própria em português nas Refs. 81–83, URLs oficiais na Ref. 82, nenhum texto copiado e nenhum endosso alegado. Completude aqui significa: cada bloco FP/LC tem regra, exemplo, contraexemplo e linha no gate (F14-01 a F14-10); bloco sem evidência no alvo não conta como aplicado.

### Fonte 15 — Web Security Review, Luiz Siqueira (síntese completa, sem cópia)

Skill `security-review` (MIT © 2026 Luiz Siqueira), pacote `@luizsiqueira/skills` 1.9.0, commit `719a9bb2d6e2c24412aea6e5137d472dadc4e2d8` (2026-08-28), página https://luizsiqueira.com.br/skills/security-review/ lida em 2026-12-18. Original com 2 arquivos de texto (`SKILL.md` 17.243 bytes + `checklist.md` 13.712 bytes), sem scripts nem dependências. O `checklist.md` estava acessível legitimamente no repositório público e foi incorporado item a item na síntese (Ref. 85 §A procedimento + §B as 17 seções do checklist). Entrou como síntese própria completa (Refs. 84–85), sem cópia vendorizada: nenhuma exceção de acesso ou de licença; nada de terceiro executa. Alcançada: item 15 do mapa da Ref. 88 + seção 16 do gate (F15-01 a F15-18).

### Fonte 16 — compliance determinístico, compliance-agent-skills (síntese completa, sem cópia)

`vaquarkhan/compliance-agent-skills` (MIT © 2026 compliance-agent-skills contributors), v1.6.3, commit `aa8935de5e1926df96cff8d511067f9a5db820fd`, lida em 2027-01-02: README, índice de skills, AGENTS.md, licença, changelog, documentos de status, cobertura, revisão SME e limites de redação, e os 30 `skills/*/SKILL.md` item a item. Entrou como síntese própria completa (Refs. 93–94), sem cópia vendorizada: presets, starter-packs, templates, templates MCP, hooks, personas, plugins e todo o código executável (`agent.py`, `redaction.py`, bootstrap, scripts, testes) ficaram fora por desenho, inventariados como inertes na Ref. 93 e nunca executados ou instalados. Completude aqui significa: as 30 skills catalogadas com framework, sinal, artefato e linha F16 correspondente, método agrupado em F16-01 a F16-18 e limites declarados (não jurídico, não certifica, LGPD manda no Brasil). Alcançada: item 16 do mapa da Ref. 88 + seção 26 do gate.

### Conferência Snyk Studio Recipes × Claude Code OWASP (2026-12-18, somente leitura)

| Repo | Pin incorporado | HEAD atual | Mudou? | Na Blindagem antes → depois |
|---|---|---|---|---|
| `snyk/studio-recipes` (Apache-2.0) | `3752dd05a462184dcce44af3c247f287b41e35de` | o mesmo `3752dd05…` (2026-10-20) | Não | 4 → 4 arquivos (LICENSE, README, skill `snyk-fix` README+SKILL; tamanhos e hashes de blob conferem com o upstream) |
| `agamm/claude-code-owasp` (MIT) | `1ae29cb22518560e3625d77f2ae64f61647d9201` | o mesmo `1ae29cb2…` (2026-11-03) | Não | 11 → 11 arquivos (LICENSE, README, SKILL + 8 referências) |

Nada faltava da skill nem das referências nos dois casos; nenhum arquivo novo entrou. Exclusões que continuam, com motivo: no Snyk, todo o resto do repositório fora da pasta da skill `snyk-fix` (`mcp/`, `installer/`, `plugins/`, `scripts/`, `guardrail_directives/`, demais skills/comandos e `AGENTS.md`/`CLAUDE.md` de auto-carregamento) — fora do item #3 da Fonte 8 e com superfície executável/MCP que a Blindagem não ativa. No OWASP, `CLAUDE.md` da raiz (auto-carregamento), `evals/` (19 arquivos), `scripts/test-graders.mjs` (executável) e `.claude-plugin/` (marketplace) — nenhum é conteúdo da skill. Divergência conhecida e mantida: o `owasp-report.md` local é a versão atualizada pelo mantenedor (11.937 bytes, com as 4 refs `owasp-*-detail.md` próprias) no lugar do original upstream de 44.577 bytes; os outros 6 arquivos conferem exatos por hash de blob. Não foi sobrescrito nesta conferência.
