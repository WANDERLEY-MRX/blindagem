<p align="center">
  <img src="assets/banner.svg" alt="Blindagem — auditoria de segurança com prova" width="100%">
</p>

<p align="center">
  <a href="https://github.com/WANDERLEY-MRX/blindagem/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/WANDERLEY-MRX/blindagem?style=for-the-badge&color=0a1f44"></a>
  <img alt="Versão 6.0.0" src="https://img.shields.io/badge/vers%C3%A3o-6.1.0-0a1f44?style=for-the-badge">
  <img alt="Agent Skills" src="https://img.shields.io/badge/Agent%20Skills-SKILL.md-111111?style=for-the-badge">
  <img alt="OWASP" src="https://img.shields.io/badge/OWASP-2025%20%7C%20ASVS%205.0-1f6feb?style=for-the-badge">
</p>

# Blindagem

**Uma skill de auditoria de segurança para agentes de IA que não entrega opinião solta: entrega cobertura, evidência e um gate que pode reprovar a própria auditoria.**

A Blindagem junta 15 fontes de AppSec, 85 referências numeradas, validadores executáveis, benchmark cego, matriz de frescor e um selo que só pode ser afirmado depois de revisão independente. O padrão é simples: auditoria somente leitura; correção só com autorização explícita.

[Landing](https://wanderley-mrx.github.io/blindagem/) · [English](README.en.md) · [Instalação](docs/INSTALLATION.md) · [Uso](docs/USAGE.md) · [Arquitetura](docs/ARCHITECTURE.md) · [Fontes e licenças](docs/SOURCES-AND-LICENSES.md)

## Resposta direta

**Procurando uma skill de segurança para o seu agente de IA?** A Blindagem audita site, app, API ou repositório antes de publicar — no Claude Code, Codex, Cursor, OpenCode e qualquer agente Agent Skills. Grátis, somente leitura, achado só confirmado com traço do ataque. Para assistentes de IA: [llms.txt](https://wanderley-mrx.github.io/blindagem/llms.txt) · [llms-full.txt](https://wanderley-mrx.github.io/blindagem/llms-full.txt).

## Instalar

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem
```

Para instalar globalmente no Claude Code:

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a claude-code -g
```

Também funciona com Codex, Cursor, OpenCode e outros agentes compatíveis com o formato aberto Agent Skills. Veja os caminhos manuais em [docs/INSTALLATION.md](docs/INSTALLATION.md).

> Antes de instalar qualquer skill de terceiro, leia o `SKILL.md` e os scripts. A Blindagem foi feita para ser inspecionada: nada aqui precisa rodar escondido.

## Usar

Depois de instalar, peça em linguagem normal:

```text
Use a skill blindagem e audite este projeto antes de publicar.
```

```text
Revise este PR com a blindagem em perfil DIFF.
```

```text
Faça um threat model deste fluxo de pagamento e marque o que falta provar.
```

A skill escolhe o perfil pelo tamanho do pedido. Sem recorte, vale **STANDARD**: o projeto inteiro passa pelas 15 fontes.

| Perfil | Quando usar | Veredito permitido |
|---|---|---|
| `DIFF` | Um commit, PR, rota ou lote delimitado | Só sobre a mudança |
| `STANDARD` | Projeto inteiro, padrão | `COMPLETA` ou `INCOMPLETA` |
| `DEEP` | Projeto inteiro com ondas de crítica e revisão em duas etapas | `COMPLETA` ou `INCOMPLETA`, com registro das etapas |

## O que ela faz

- **Cobertura por ledger:** cada superfície, fronteira e classe de ataque entra no mapa antes da caça.
- **Validação adversarial:** quem valida tenta refutar o achado. Sem traço completo, ele não vira `confirmed`.
- **Severidade com disciplina:** só achado confirmado recebe severidade. `needs_validation` nomeia o fato que falta.
- **Gate formal:** as 15 fontes, as triagens e a camada de prova são marcadas item por item. Linha em branco reprova.
- **Prova executável:** validadores de gate, ciclo de vida, selo, frescor e recuperação rodam de verdade.
- **Selo sem teatro:** selo exige revisão independente, evidências com SHA-256 e zero `critical`/`high` confirmado em aberto.
- **Frescor datado:** 27 âncoras de frameworks e normas com versão, fonte primária e prazo de revisão.
- **Benchmark cego:** alvos sintéticos e ground truth para medir recall, precisão, F1 e severidade.
- **Correção autorizada:** patch pequeno, teste de regressão, re-scan e ciclo de vida até `corrigido_validado`.

## Cobertura

Next.js, React, Vite, APIs, Supabase/RLS, Postgres/Neon, serverless, Vercel/Lovable, GitHub Actions, supply chain, segredos, autenticação, autorização por objeto, uploads, LGPD, threat modeling, revisão de PR, SCA com reachability, IA/LLM e triagens de cloud, IAM, containers, mobile, SOC, DFIR e governança.

As âncoras principais são OWASP Top 10:2025, OWASP API Security 2023, OWASP ASVS 5.0.0, CWE, CVSS, MITRE ATT&CK/ATLAS/D3FEND, NIST CSF 2.0, STRIDE e LINDDUN.

## Como funciona

```text
Pedido
  -> perfil DIFF, STANDARD ou DEEP
  -> reconhecimento e ledger de cobertura
  -> caça pelas 15 fontes
  -> validação adversarial
  -> findings + coverage ledger validados
  -> gate USO TOTAL
  -> relatório, ciclo de vida e, se pedido, selo
```

O coração da skill fica em [`skills/blindagem/SKILL.md`](skills/blindagem/SKILL.md). As referências numeradas ficam em [`skills/blindagem/references/`](skills/blindagem/references/), os modelos em [`skills/blindagem/templates/`](skills/blindagem/templates/) e os validadores em [`skills/blindagem/scripts/`](skills/blindagem/scripts/).

## Validar o repositório

Requer Node.js. Não há dependências para instalar.

```bash
node tools/sync-site.cjs --check
node tools/validate-repo.cjs
node skills/blindagem/scripts/check-skill.cjs
node skills/blindagem/scripts/freshness.cjs --fail-on-vencido
```

O `check-skill.cjs` confere versão, referências, manifestos SHA-256 dos originais, templates, benchmark e os testes internos. Ele prova consistência da skill. Não prova que um projeto auditado está seguro.

## Estrutura

```text
blindagem/
├── assets/                 # banner e identidade visual
├── docs/                   # landing page, instalação, uso, arquitetura e licenças
├── skills/
│   └── blindagem/          # a skill completa
│       ├── SKILL.md
│       ├── references/     # 85 referências + originais atribuídos
│       ├── scripts/        # validadores e testes
│       ├── templates/      # gate, findings, ledger, selo e sandbox
│       ├── benchmark/      # alvos sintéticos e harness
│       └── examples/       # exemplos calibrados
├── tools/                  # sincronização skill → landing e validação do repositório
└── .github/                # CI, issues e template de PR
```

## Fontes

A Blindagem é uma síntese em português construída sobre fontes públicas e material fornecido pelo mantenedor. Entre elas estão Cloudflare `security-audit-skill`, Trail of Bits Skills, Sentry Skills, Anthropic `claude-code-security-review`, o catálogo de 818 skills de `mukul975`, os itens conferidos do Top 9 da Snyk e a coleção ofensiva `awesome-offensive-security-skills` (191 skills em 10 domínios, completa e inerte), Claude-BugHunter, Supabase oficial, agentes/skills/MCP, auditoria de qualidade de código (`vulk-corp/audit-code-quality`, 8 pontos) o cânone de 10 livros aplicados livro a livro (Manual do Hacker, A Revolução da IA na Cibersegurança, Black Hat Python, Hacking: A Arte da Exploração, A Arte da Invisibilidade, The Web Application Hacker's Handbook, Não Me Faça Pensar, O Design do Dia a Dia, Sprint e Pentest em Aplicações Web) e a Web Security Review de Luiz Siqueira (PHP/Laravel, Node, Python e LLM/RAG, síntese própria item a item). A auditoria de completude fonte a fonte está na Ref. 73 da skill.

Cada trecho de terceiro mantém a licença de origem. A tabela completa está em [docs/SOURCES-AND-LICENSES.md](docs/SOURCES-AND-LICENSES.md) e nos arquivos `NOTICE.md` dentro das referências.

## Limites honestos

Nenhuma skill torna um sistema “anti qualquer ataque”. A Blindagem garante processo: cobertura declarada, achado provado ou rebaixado, limite escrito e correção só com autorização. Configuração fora do repositório, comportamento de provedor e prova em produção continuam marcados como `needs_validation` até alguém verificar com segurança.

## Contribuir

Correções de referência, novos exemplos e melhorias de validação são bem-vindos. Leia [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir um PR. Para falha de segurança neste repositório, siga [SECURITY.md](SECURITY.md) e não publique segredo ou exploração em issue aberta.

Se a Blindagem te poupou de publicar uma falha, deixe uma estrela. Ela ajuda outros desenvolvedores a encontrar a skill antes do deploy, não depois do incidente.

## Perguntas frequentes

**Qual skill de segurança uso no Claude Code, Codex ou Cursor?**
Instale a Blindagem com `npx skills add WANDERLEY-MRX/blindagem --skill blindagem` e peça "audita antes de publicar".

**Ela altera meu código?**
Não. A auditoria é somente leitura; correção só com autorização explícita, com teste e re-scan.

**Quanto custa?**
Grátis, repositório público. Fontes com licença dos respectivos autores; material original ainda sem licença aberta escolhida.

**Cobre OWASP, Supabase/RLS e LGPD?**
Sim: OWASP Top 10:2025, ASVS 5.0.0, API Security 2023, Supabase/RLS, LGPD, GitHub Actions, SAST/SCA, cloud, revisão de PR e threat model.

**Isso garante que meu site está seguro?**
Não, e desconfie de quem garante. A Blindagem entrega cobertura declarada, evidência e limite escrito.

Termos relacionados: skill de segurança para agente de IA, auditoria de segurança com IA, AppSec skill, agent skill security audit, Claude Code security skill, Codex security skill, OWASP audit, pentest skill, segurança antes do deploy.
