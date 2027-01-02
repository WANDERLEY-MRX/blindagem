<p align="center">
  <img src="assets/banner.svg" alt="Blindagem: auditoria de segurança com prova" width="100%">
</p>

<p align="center">
  <a href="https://github.com/WANDERLEY-MRX/blindagem/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/WANDERLEY-MRX/blindagem?style=for-the-badge&color=0a1f44"></a>
  <img alt="Versão 6.9.0" src="https://img.shields.io/badge/vers%C3%A3o-6.9.0-0a1f44?style=for-the-badge">
  <img alt="Agent Skills" src="https://img.shields.io/badge/Agent%20Skills-SKILL.md-111111?style=for-the-badge">
  <img alt="OWASP" src="https://img.shields.io/badge/OWASP-2025%20%7C%20ASVS%205.0-1f6feb?style=for-the-badge">
</p>

# Blindagem

**Você vai publicar. Antes, descubra que falha um atacante usaria, com prova do caminho do ataque.**

A Blindagem é uma skill de auditoria de segurança para agentes de IA: 16 fontes de AppSec, 94 referências numeradas e um gate de 26 seções sem segurança seletiva: apagar fonte, referência ou linha reprova a própria auditoria, e cada linha exige evidência. Você recebe o que foi coberto, o que foi provado e o que falta verificar. Somente leitura: seu código só muda com a sua autorização.

[Landing](https://wanderley-mrx.github.io/blindagem/) · [English](README.en.md) · [Instalação](docs/INSTALLATION.md) · [Uso](docs/USAGE.md) · [Arquitetura](docs/ARCHITECTURE.md) · [Fontes e licenças](docs/SOURCES-AND-LICENSES.md) · [Manifesto](MANIFESTO.md) · [Promessas e provas](docs/PROMESSAS-E-PROVAS.md) · [Governança](GOVERNANCE.md) · [Guia: auditar antes de publicar](https://wanderley-mrx.github.io/blindagem/guia-auditoria-seguranca-ia.html)

## Resposta direta

**Procurando uma skill de segurança para o seu agente de IA?** A Blindagem audita site, app, API ou repositório antes de publicar, no Claude Code, Codex, Cursor, OpenCode e qualquer agente compatível com Agent Skills. É grátis, somente leitura, e um achado só vira confirmado com o traço completo do ataque. Para assistentes de IA: [llms.txt](https://wanderley-mrx.github.io/blindagem/llms.txt) · [llms-full.txt](https://wanderley-mrx.github.io/blindagem/llms-full.txt).

## Instalar

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem
```

Para instalar globalmente no Claude Code:

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a claude-code -g
```

Codex, Cursor e OpenCode têm comando próprio, porque cada agente guarda skill num lugar:

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a codex
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a cursor
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a opencode -g
```

Caminhos manuais e outros agentes compatíveis com o formato aberto Agent Skills em [docs/INSTALLATION.md](docs/INSTALLATION.md).

> Antes de instalar skill de terceiro, leia o `SKILL.md` e os scripts. Aqui nada roda escondido.

## Usar

Peça em linguagem normal:

```text
Use a skill blindagem e audite este projeto antes de publicar.
```

```text
Revise este PR com a blindagem em perfil DIFF.
```

```text
Faça um threat model deste fluxo de pagamento e marque o que falta provar.
```

Sem recorte no pedido, vale o perfil **STANDARD**: o projeto inteiro, no perímetro declarado, passa pelas 16 fontes.

| Perfil | Quando usar | O que você recebe |
|---|---|---|
| `DIFF` | Um commit, PR, rota ou lote delimitado | Veredito só sobre a mudança, sem fingir que o resto foi auditado; se a mudança toca login, pagamento, dado pessoal, banco, segredo, deploy, upload ou admin, essa superfície sobe para profundidade STANDARD |
| `STANDARD` | Projeto inteiro no perímetro declarado, é o padrão | Veredito `COMPLETA` ou `INCOMPLETA` sobre o perímetro declarado |
| `DEEP` | Projeto inteiro, quando o risco justifica ir mais fundo | O mesmo veredito, com ondas de crítica e revisão em duas etapas registradas |

## O que você ganha

- **Nada esquecido em silêncio.** Superfícies, fronteiras e classes de ataque entram num mapa antes da caça. Se login, upload ou pagamento ficaram fora, você vê escrito.
- **Alarme falso não trava seu deploy.** Todo achado passa por tentativa de refutação, e achado crítico e selo por revisor que não fez a caça. Sem traço completo do ataque, ele não vira `confirmed` nem recebe severidade.
- **O que falta checar tem nome.** O não provado vira `needs_validation`, com o fato que falta. Nada some num "parece seguro".
- **Sem segurança seletiva.** As 16 fontes e as Refs. 01–94 passam item por item, com evidência por linha. Omitir em silêncio reprova a auditoria; o que não se aplica é declarado com a prova da ausência.
- **A regra vem antes do achado.** Cada achado nasce de uma regra escrita e, quando dá para executar, de prova executável. Sem regra quebrada e sem prova, não vira alarme.
- **Instrumento para medir os próprios erros.** Um benchmark com 7 alvos sintéticos e gabarito permite rodar auditoria cega e contar acerto e erro. Até um resultado cego ser publicado, nenhum número de precisão é prometido.
- **Selo só com revisão independente,** evidências com SHA-256 e zero `critical` ou `high` confirmado em aberto.
- **Regra velha não passa por atual:** 32 âncoras com versão, fonte primária e prazo de revisão.
- **Correção só com a sua autorização:** patch pequeno, reteste do caso que falhava e regressão do escopo afetado até `corrigido_validado`.
- **Arquitetura por camadas, acima da linha de base pública.** Governança com dono por ativo, identidade Zero Trust com MFA resistente a phishing, rede segmentada, supply chain assinada, backup com restauração testada e resposta a incidente exercitada. Cada controle aponta para uma fonte pública nomeada, como o PPSI do governo federal, NIST, CISA, OWASP e SLSA. Camada sem teste conta como ausente.
- **Testado como um pentester com Burp testaria.** Recon da superfície inteira, requisição refeita à mão trocando ID, papel e tenant, força bruta com limite, token medido, callback fora de banda onde autorizado e invariante de cada fluxo crítico. Nenhuma falha conhecida fica aberta sem registro, e o que não foi testado aparece escrito. Isso é padrão de prova, não promessa de sistema invulnerável.
- **Tirar de vista não é fechar de vez.** Toda correção pede um reteste e testar tudo de novo no escopo afetado. Esconder o sintoma, suprimir erro ou desativar teste não fecha achado: sem causa tratada, reteste verde e evidência registrada, ele continua aberto.

## Cobertura

Next.js, React, Vite, APIs, Supabase/RLS, Postgres/Neon, serverless, Vercel/Lovable, GitHub Actions, supply chain, segredos, autenticação, autorização por objeto, uploads, LGPD, threat modeling, revisão de PR, SCA com reachability, IA/LLM e triagens de cloud, IAM, containers, mobile, SOC, DFIR e governança.

Na prática entram na caça: trocar o ID na URL e ver dado de outro usuário, policy de RLS que libera a tabela, segredo vazado e workflow que executa código de quem abriu o PR.

Âncoras: OWASP Top 10:2025, OWASP API Security 2023, OWASP ASVS 5.0.0, CWE, CVSS, MITRE ATT&CK/ATLAS/D3FEND, NIST CSF 2.0, STRIDE e LINDDUN. Você classifica o achado na linguagem do mercado, sem escala inventada.

## Como funciona

```text
Pedido
  -> perfil DIFF, STANDARD ou DEEP
  -> reconhecimento e mapa de cobertura
  -> caça pelas 16 fontes
  -> validação adversarial de cada achado
  -> gate USO TOTAL de 26 seções
  -> relatório com o que foi provado e o que falta provar
  -> correção só autorizada, com reteste e regressão
```

O coração fica em [`skills/blindagem/SKILL.md`](skills/blindagem/SKILL.md), as referências em [`skills/blindagem/references/`](skills/blindagem/references/), os modelos em [`skills/blindagem/templates/`](skills/blindagem/templates/) e os validadores em [`skills/blindagem/scripts/`](skills/blindagem/scripts/).

## Fontes, pelo que cada grupo pega

Síntese em português sobre fontes públicas e material do mantenedor. Cada grupo entra pela falha que ajuda a encontrar:

- **Ataque web e de API no código:** Cloudflare `security-audit-skill`, Trail of Bits Skills, Sentry Skills, Anthropic `claude-code-security-review`, Claude-BugHunter e a Web Security Review de Luiz Siqueira, que cobre as falhas típicas de PHP/Laravel, Node, Python e LLM/RAG.
- **Classes de ataque que uma lista curta esquece:** o catálogo de 818 skills de `mukul975`, os itens conferidos do Top 9 da Snyk e a coleção ofensiva `awesome-offensive-security-skills`, com 191 skills em 10 domínios.
- **Erro de configuração que expõe dado:** Supabase oficial, para RLS, autenticação e policies, e o material de agentes, skills e MCP, para o risco de ferramenta e prompt virarem porta de entrada.
- **Compliance com evidência:** `compliance-agent-skills` (Fonte 16) traz 30 skills de auditoria determinística — HIPAA, PCI-DSS, SOC 2, ISO 27001, NIST, privacidade, FERPA/COPPA, FedRAMP/CMMC, SOX e GLBA — em síntese própria: aplicabilidade por sinal real, pacote de evidência com hash e nunca "conforme" sem evidência. Não é aconselhamento jurídico nem certifica conformidade; no Brasil, a LGPD manda.
- **Decisão melhor:** `vulk-corp/audit-code-quality` (8 pontos) separa qualidade de vulnerabilidade. A Fonte 14 traz fonte primária que se confere no alvo: OWASP WSTG/ASVS como método, CIS Benchmarks com valor esperado contra valor lido, MITRE ATT&CK/ATLAS com detecção testada, CISA KEV mandando na fila e conceito de livro só quando vira regra com prova.

Trecho de terceiro mantém a licença de origem. Tabela completa e atribuição em [docs/SOURCES-AND-LICENSES.md](docs/SOURCES-AND-LICENSES.md) e nos `NOTICE.md` das referências.

## Validar o repositório

Requer Node.js. Não há dependências para instalar.

```bash
node tools/sync-site.cjs --check
node tools/validate-repo.cjs
node skills/blindagem/scripts/check-skill.cjs
node skills/blindagem/scripts/freshness.cjs --fail-on-vencido
```

Isso prova consistência da skill: versão, referências, manifestos SHA-256, templates e testes. Não prova que um projeto auditado está seguro.

## Limites honestos

Nenhuma skill torna um sistema imune a qualquer ataque. Desconfie de quem promete. A Blindagem entrega processo com prova: cobertura declarada, achado provado ou rebaixado, limite escrito. Configuração fora do repositório, provedor e produção seguem `needs_validation` até verificação segura. Você publica sabendo o que foi checado e o que não foi.

## Contribuir

Leia [CONTRIBUTING.md](CONTRIBUTING.md) antes do PR. Falha de segurança aqui segue [SECURITY.md](SECURITY.md), sem segredo em issue aberta.

Se ela te poupou de publicar uma falha, deixe uma estrela: outro desenvolvedor encontra a skill antes do deploy, não depois do incidente.

## Perguntas frequentes

**Qual skill de segurança uso no Claude Code, Codex ou Cursor?**
Instale com `npx skills add WANDERLEY-MRX/blindagem --skill blindagem` e peça "audita antes de publicar".

**Ela altera meu código?**
Não, é somente leitura. Correção só com autorização explícita, teste e nova varredura provando que fechou.

**Quanto custa?**
Grátis, repositório público. Fontes com licença dos autores; material original sem licença aberta escolhida. Não trate tudo como livre para reutilizar.

**Cobre OWASP, Supabase/RLS e LGPD?**
Sim: OWASP Top 10:2025, ASVS 5.0.0, API Security 2023, Supabase/RLS, LGPD, GitHub Actions, SAST/SCA, cloud, PR e threat model.

**Ela deixa meu projeto em conformidade com HIPAA, PCI-DSS ou SOC 2?**
Não declara conformidade. A Fonte 16 confere quais frameworks se aplicam ao seu projeto e que evidência falta para cada item; sem evidência, o item fica `needs_validation`. Certificação, auditoria formal e aconselhamento jurídico seguem com profissional habilitado.

**Isso garante que meu site está seguro?**
Não, nenhuma auditoria honesta garante. Ela garante processo: cobertura declarada, prova para confirmar e limite escrito.

Termos relacionados: skill de segurança para agente de IA, auditoria de segurança com IA, AppSec skill, agent skill security audit, Claude Code security skill, Codex security skill, OWASP audit, pentest skill, segurança antes do deploy.
