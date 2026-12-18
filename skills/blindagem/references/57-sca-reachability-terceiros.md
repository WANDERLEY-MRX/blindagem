# Referência 57 — SCA com reachability e risco de terceiros (Fonte 6)

> **Fonte 6 — revisão de código, PR e arquitetura.** Síntese de `secfoo` → `sca-reachability` e `third-party-risk-assessment` (MIT, commit `e59fcca2`). Originais em `references/seguranca-github-originais/secfoo/plugins/secfoo/skills/`. Aplica-se às Fases 2 e 3; complementa a Ref. 46 (supply chain do ToB) e a Ref. 33 (gestão de vulnerabilidades).

## O que esta fonte resolve

`npm audit` despeja CVE; a pergunta que importa é **“o código vulnerável é alcançável no meu contexto?”**. A `sca-reachability` transforma o dump em plano de upgrade priorizado. E, quando o risco não é dependência de código mas **fornecedor**, a `third-party-risk-assessment` avalia documentação (SOC 2, ISO 27001, pentest, questionário) contra os 17 domínios CCM v4, sem aceitar reputação como evidência.

**Regra-mãe:** reachability manda mais que CVSS. Dependência com CVE crítico que nunca é chamada é `Low`; dependência com CVE médio chamada em path de input não confiável é `High`. Nunca invente CVE ID.

---

# Parte A — SCA: inventário, reachability e upgrade

## A.1 Inventário

Leia os manifests e lockfiles que **realmente existem**:

- Node: `package.json`, `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`;
- Python: `requirements*.txt`, `pyproject.toml`, `poetry.lock`, `uv.lock`, `Pipfile.lock`;
- Go: `go.mod`, `go.sum`;
- Java: `pom.xml`, `build.gradle`, `gradle.lockfile`;
- Ruby: `Gemfile`, `Gemfile.lock`;
- Rust: `Cargo.toml`, `Cargo.lock`;
- .NET: `*.csproj`, `packages.lock.json`.

Registre direta × transitiva e a **versão resolvida** do lockfile. Sem lockfile, a versão é incerta — isso já é achado de hygiene.

## A.2 Hygiene de versão

- range sem limite superior (`>=` sem teto), wildcard, `latest`;
- lockfile ausente ou fora de sincronia;
- versão anos atrás ou pacote sem manutenção;
- dependência de git URL, tarball direto ou fonte não-registry;
- install script (`postinstall`, `preinstall`) em pacote que não precisa;
- dependência recentemente transferida ou com nome parecido com pacote popular (typosquat);
- fetch por HTTP puro.

## A.3 Vulnerabilidade conhecida

Onde você **reconhecer** que a versão pinada tem problema significativo, diga — mas:

- não invente CVE ID; se não tiver certeza do identificador, escreva `unverified` e descreva a **classe**;
- recomende confirmação autoritativa com `pip-audit`, `npm audit`, `osv-scanner`, `cargo audit` ou equivalente, conforme o ecossistema (Ref. 19);
- não aplique CVSS de outra versão/contexto como se fosse deste projeto.

## A.4 Reachability — o núcleo

Para cada risco notável, decida a partir do **código**:

| Veredito | Critério | Evidência |
|---|---|---|
| **Reachable** | API afetada é chamada em path exposto a input não confiável | `file:line` do caller e do input |
| **Conditionally reachable** | Usada, mas atrás de flag/config/path inativo | Nomeie a condição |
| **Not reachable** | Pacote instalado, funcionalidade afetada nunca invocada | Diga o que verificou |

Como verificar:

1. identifique a função/classe vulnerável na versão pinada (doc, changelog, advisory);
2. procure import e chamada no código (`grep` pelo símbolo, não só pelo pacote);
3. siga o input até a chamada; se o caminho exige admin/flag, registre a precondição;
4. se o pacote é usado só em build/test/dev, diga isso — `Not reachable` em runtime;
5. bundler/tree-shaking não é prova de que o código vulnerável não executa no servidor.

Severidade:

- **High** — reachable e explorável a partir de input não confiável;
- **Medium** — condicionalmente reachable, ou range aberto em pacote security-relevant;
- **Low** — não reachable, ou só hygiene.

## A.5 Plano de upgrade

Para cada item que vale corrigir:

- versão-alvo;
- tipo de bump (patch/minor/major);
- breaking changes esperadas;
- restrição transitiva que bloqueia;
- upgrades que precisam subir juntos (mesma árvore/peer dependency).

Agrupe P0–P3. Um plano que só diz “atualize tudo” não é plano.

## A.6 SBOM e proveniência

Quando houver SBOM (CycloneDX/SPDX), confira se cobre o que está instalado e se a origem dos artefatos é verificável. SBOM desatualizado é pior que ausente porque dá falsa confiança. Assinatura/proveniência (cosign, in-toto, SLSA) entra como hardening, não como substituto de reachability.

---

# Parte B — Risco de terceiro: documentação contra CCM v4

## B.1 O que é evidência

São documentos típicos: relatório SOC 2, certificado ISO 27001, relatório de pentest, questionário de segurança preenchido, extratos de política.

**Evidência é** descrição específica de controle, achado de auditoria, escopo de certificação com data e versão.

**Evidência não é** marketing, reputação (“empresa grande, deve ser segura”), logo de certificação sem escopo, ou promessa genérica.

Se o PDF for escaneado sem texto extraível, diga isso em “documentos revisados”; não invente conteúdo.

## B.2 Os 17 domínios CCM v4

Avalie **todos**, nesta ordem, com `Conformant`, `Partial`, `Non-conformant` ou `Not Assessed (no evidence provided)`:

| Domínio | Código |
|---|---|
| Audit & Assurance | A&A |
| Application & Interface Security | AIS |
| Business Continuity Management and Operational Resilience | BCR |
| Change Control and Configuration Management | CCC |
| Cryptography, Encryption & Key Management | CEK |
| Datacenter Security | DCS |
| Data Security and Privacy Lifecycle Management | DSP |
| Governance, Risk and Compliance | GRC |
| Human Resources Security | HRS |
| Identity & Access Management | IAM |
| Interoperability & Portability | IPY |
| Infrastructure & Virtualization Security | IVS |
| Logging and Monitoring | LOG |
| Security Incident Management, E-Discovery, and Cloud Forensics | SEF |
| Supply Chain Management, Transparency, and Accountability | STA |
| Threat & Vulnerability Management | TVM |
| Universal Endpoint Management | UEM |

`Not Assessed` é a resposta correta para a maioria dos domínios na maioria dos casos. Não estique texto irrelevante para “cobrir” um domínio.

## B.3 Findings e recomendação

Findings são:

- ausência de evidência para domínio que um fornecedor desse tipo deveria cobrir;
- contradição entre documentos;
- achado preocupante declarado no próprio documento (pentest com crítico não remediado, SOC 2 com opinião qualificada/exceção);
- certificação vencida/desatualizada.

Feche com **Approve / Approve with conditions / Needs more documentation / Reject**, nomeando condições ou documentação faltante. A recomendação tem de decorrer das notas dos domínios, não de impressão geral.

---

## Integração com o Protocolo USO TOTAL

- **Fase 2:** Parte A sobre todo projeto com dependência; Parte B quando há fornecedor/contrato/processo de compra ou quando o projeto alega framework.
- **Fase 3:** reachability entra na priorização antes do CVSS bruto; a Ref. 47 dá o CVSS v4 quando o vetor é conhecido, mas o **alcance** decide a ordem.
- **Perfil DIFF:** mudança em manifest/lockfile, upgrade de dependência ou novo fornecedor **dispara** a Parte A/B sobre a mudança. Lockfile alterado sem mudança de manifest é sinal de resolução automática — verifique o que entrou.
- **Gate:** registre na seção da Fonte 6: dependências inventariadas, reachable/conditional/not, upgrades P0, documentos de fornecedor revisados e limitações.
- **Modo correção:** upgrade mínimo que remove o alcance; se o upgrade for major, apresente o trade-off antes; não “corrija” CVE com `overrides`/`resolutions` sem entender a árvore.

## Limites e segurança de execução

- **O que prova:** que o risco foi triado por alcance e que a avaliação de fornecedor tem evidência documental.
- **O que não prova:** que a base de CVE está completa, que o código vulnerável não é alcançado por reflexão/RPC, ou que o fornecedor é seguro fora do escopo auditado.
- Sem rede por padrão: não consulte registry/advisory online sem autorização; use o lockfile e o conhecimento local; se precisar de base atual, registre a limitação.
- Não instale dependência durante a auditoria; não rode `npm install` para “ver se resolve”.
- Não baixe documento de fornecedor de fonte não oficial; não envie documentação confidencial a serviço externo.

## Licença e atribuição

- `secfoo`: **MIT** (`references/seguranca-github-originais/secfoo/LICENSE`).
- CCM v4 é da Cloud Security Alliance, citado como framework; nenhum texto normativo foi copiado.
