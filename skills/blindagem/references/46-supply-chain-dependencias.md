# Referência 46 — Supply chain de dependências (Fonte 5)

> **Gate 46 da Fonte 5 — Trail of Bits.** Síntese de `supply-chain-risk-auditor`, commit `149d7b2`, CC-BY-SA-4.0. Original em `references/trailofbits-originais/plugins/supply-chain-risk-auditor/`. Aplica-se às Fases 2 (inventário) e 3 (priorização), e complementa a Ref. 19 §SCA.

## O que esta gate resolve

`npm audit` responde "esta versão tem advisory conhecido?". Não responde:

- o pacote foi abandonado ou arquivado?
- quem publica de verdade (uma pessoa? quantas?)?
- ele executa script no install?
- veio de git/tarball/URL em vez do registry?
- é typosquat ou dependency confusion?
- o advisory é alcançável no runtime deste projeto?
- a versão auditada é a do lockfile ou a "latest"?

O ToB mede o que dá para medir com script e deixa o julgamento para o auditor. A blindagem faz o mesmo, adaptado a npm/pnpm/yarn + Python/Go quando existirem.

## Regras de medição (não negociáveis)

| Regra | Consequência |
|---|---|
| **Dado indisponível não é risco.** | Critério sem dado vira `não avaliável com motivo`, nunca "limpo". |
| **Medição ausente não é veredito limpo.** | Run que não mediu nada falha/inconclui; não vira "sem achados". |
| **Versão do lockfile, não latest.** | Advisory de latest não prova nada sobre a versão instalada; e vice-versa. |
| **Não estime de memória, `gh` ou web search.** | Mantenedores, downloads e staleness medidos errado viram conclusão errada. Cite a fonte e a data. |
| **Número citado é reproduzível.** | Guarde comando/saída/JSON; não arredonde nem "melhore" o número. |
| **Cobertura limita a conclusão.** | "Nenhum advisory" = "nenhum entre os avaliados". Diga quantos foram avaliados. |
| **Ausência de achado não é endosso.** | O pacote foi medido só contra estes critérios. |

## 1. Inventário

### 1.1 Manifestos e lockfiles

| Ecossistema | Manifesto | Lockfile lido | Observação |
|---|---|---|---|
| Node/npm | `package.json` | `package-lock.json`, `npm-shrinkwrap.json` | Leitura direta |
| Node/pnpm | `package.json` | `pnpm-lock.yaml` | Muitos coletores não leem; declare a limitação |
| Node/yarn | `package.json` | `yarn.lock` | Idem; versões caindo para pin/latest é afirmação diferente |
| Python | `pyproject.toml`, `requirements*.txt` | `uv.lock`, `poetry.lock`, `requirements.txt` com hash | Depende do gerenciador |
| Go | `go.mod` | `go.sum` | Go 1.17+ para módulos completos |

Sem manifesto: diga que não há o que auditar e pare. Não improvise auditoria de ecossistema não suportado.

### 1.2 Classificação

- **direta** vs **transitiva**;
- **produção** vs **desenvolvimento** (devDependency não vai ao bundle, mas executa no CI/build — ainda importa);
- **runtime** vs **build/teste**;
- **pinada** vs **range** (`^`, `~`, `*`, `latest`, git branch);
- **registry** vs **git/tarball/URL/file**.

Produza uma tabela com nome, versão resolvida, tipo, origem, script de install e link do advisory quando houver.

## 2. Critérios de risco

### 2.1 Advisories versionados

- Fonte: `npm audit --omit=dev` (runtime), `osv-scanner -r .`, `pip-audit`, `govulncheck`, `trivy fs .`.
- Confirme que o advisory cobre a **versão resolvida**, não a latest.
- Verifique se o pacote é alcançável no runtime/bundle; dependência transitiva de ferramenta de build tem risco diferente.
- CVE/GHSA sem caminho de exploração no projeto é **risco potencial**, não `confirmed` (Ref. 44).

### 2.2 Abandono e arquivamento

Sinais: último release há anos, repositório arquivado, issues sem resposta, maintainer único, pacote deprecated no registry. Não é vulnerabilidade por si; é **risco de manutenção** que aumenta a probabilidade de CVE sem correção.

### 2.3 Concentração de publicação

- Quantas pessoas têm direito de publicar? (ACL do registry, não contribuidores do GitHub — são populações diferentes.)
- Mudou de maintainer recentemente?
- Publicação nova sem release correspondente?
- Pacote novo com nome parecido com um popular (typosquat)?
- Escopo privado vs pacote público com mesmo nome (dependency confusion)?

### 2.4 Scripts de instalação

`preinstall`, `install`, `postinstall` executam código arbitrário no seu CI/máquina, muitas vezes com credenciais. Verifique no `package.json` do pacote e no lockfile.

- Script presente + pacote desconhecido = sinal alto.
- Script que baixa binário/rede = sinal alto.
- `node-gyp`/build nativo pode ser legítimo; avalie reputação e necessidade.
- Mitigação: `npm ci --ignore-scripts` quando o build do projeto permitir; sandbox sem credenciais; allowlist de pacotes.

### 2.5 Origem e integridade

- Dependência `git+ssh`, `git+https`, branch móvel, tarball `http://`, `file:` ou URL arbitrária: fora do registry, sem advisory e sem garantia de integridade.
- Lockfile com `resolved` apontando para host inesperado.
- `integrity` ausente ou divergente.
- Registry privado configurado sem escopo (`@scope:registry`), permitindo que pacote público seja resolvido no lugar do privado.
- Versão `*`/`latest` em produção.

### 2.6 Proveniência e SBOM

Quando disponível:

- atestação de proveniência npm (`npm provenance`), sigstore, SLSA;
- SBOM (`npm sbom`, CycloneDX/SPDX);
- assinatura de release e hash publicado;
- build reproduzível.

Proveniência reduz risco de adulteração, mas não prova que o código é seguro.

### 2.7 Licença

Licença incompatível é risco legal, não AppSec. Registre separado; não misture com severidade de vulnerabilidade.

## 3. Fluxo de auditoria

1. **Confirme manifestos e lockfiles.** Sem eles, pare e declare.
2. **Inventarie** diretas e transitivas; marque produção/dev/build.
3. **Rode advisories** contra a versão resolvida; registre comando/versão/data.
4. **Marque sinais** de abandono, concentração, install script, origem exótica, pin frouxo.
5. **Verifique alcançabilidade** no bundle/runtime (import, rota, job, script de build).
6. **Classifique** cada item: `confirmed` (vuln explorável no contexto), `needs_validation` (falta fato), `risco de manutenção` (não é vuln), `rejected`.
7. **Proponha mitigação** proporcional: patch, pin, override, substituição, remoção, `--ignore-scripts`, sandbox, monitoramento.
8. **Registre cobertura**: ecossistemas, lockfiles, quantos pacotes avaliados, o que não foi.

## 4. Comandos úteis

```bash
# inventário e árvore
npm ls --all
npm explain <pacote>
npm outdated
npm pkg get dependencies devDependencies optionalDependencies

# advisories
npm audit --omit=dev
osv-scanner -r .                 # multi-ecossistema; confira política de rede
pip-audit
govulncheck ./...
trivy fs --scanners vuln,secret,misconfig .

# metadados do registry (sem instalar)
npm view <pacote> version time maintainers dist.tarball scripts deprecated repository

# SBOM
npm sbom --sbom-format=cyclonedx

# install seguro, quando autorizado
npm ci --ignore-scripts
```

**Nunca instale dependência no projeto auditado sem autorização.** Se precisar reproduzir install, use sandbox sem credenciais, com `--ignore-scripts` quando possível, e registre o que foi executado.

## 5. Como ler os sinais

| Sinal | Peso | Ação |
|---|---|---|
| Advisory crítico em dependência de runtime alcançável | Alto | `confirmed` se explorável; priorizar patch |
| Advisory em devDependency de build | Médio/baixo | Avaliar exposição no CI e credenciais |
| `postinstall` em pacote obscuro | Alto | Não instalar; inspecionar tarball; substituir |
| Maintainer único + pacote crítico + sem release há anos | Médio | Risco de manutenção; plano de substituição |
| Git/tarball/branch móvel | Alto | Fixar commit/hash; preferir registry |
| Typosquat/dependency confusion | Alto | Remover; verificar escopo/registry |
| Versão `*`/`latest` | Médio | Pin + lockfile |
| Pacote archived sem CVE | Baixo/médio | Risco de manutenção, não vuln |
| Licença incompatível | Legal | Separar do relatório AppSec |
| Sem SBOM/proveniência | Informativo | Nota de hardening |

## 6. Formato do relatório de supply chain

```
SUPPLY CHAIN — <projeto> — <commit/data>
Ecossistemas: npm, ...
Lockfiles: package-lock.json (versão X)
Pacotes: N diretos, M transitivos, P runtime, Q dev
Cobertura: advisories contra versão resolvida? sim/não; fontes: ...
Não avaliável: <critério> — <motivo>

Achados:
- SC-1 [confirmed|needs_validation|risco de manutenção] <pacote>@<versão>
  Origem: direta/transitiva; runtime/build
  Evidência: <advisory/script/origem>
  Alcançável: sim/não/incerto — <caminho>
  Impacto: ...
  Mitigação: ...
  Confiança: HIGH/MEDIUM/LOW

Limitações: ...
```

## 7. Checklist da gate 46

- [ ] Manifestos e lockfiles identificados; versão resolvida usada
- [ ] Diretas, transitivas, runtime, dev e build separadas
- [ ] Advisories rodados contra a versão do lockfile, com comando/versão/data
- [ ] Abandono, concentração de publisher, install scripts e origem exótica verificados
- [ ] Typosquat/dependency confusion considerados
- [ ] Alcançabilidade no runtime/bundle avaliada
- [ ] `npm audit` não tratado como cobertura total
- [ ] Cobertura e critérios não avaliáveis declarados
- [ ] Mitigação proporcional e sem install não autorizado
- [ ] Licença separada de vulnerabilidade

## 8. Limites

- O coletor original lê npm/PyPI/Go; pnpm/yarn/poetry podem ficar sem leitura direta — declare.
- Registry metadata pode estar incompleto, atrasado ou mentir; ausência de sinal não é garantia.
- Advisory não prova exploração no seu contexto; e ausência de advisory não prova pacote seguro.
- Análise de supply chain não lê o código-fonte da dependência; ela mede registry, advisory e metadados.
- Install script pode ser legítimo; o veredito depende de reputação, necessidade e isolamento.
