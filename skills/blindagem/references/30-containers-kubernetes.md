# Referência 30 — Containers e Kubernetes (imagem, RBAC, rede, segredos, runtime)

**Nível: Triagem** — esta referência é a triagem da blindagem em containers e Kubernetes: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando o projeto roda em Docker/Kubernetes ou entrega imagem: Dockerfile, `docker-compose`, manifests/Helm, CI que constrói imagem. Sem container, registrar "não se aplica".

## Checklist executável
1. **Imagem — origem e conteúdo:** base oficial e mínima (distroless/alpine quando viável), versão fixada por tag/digest (nunca `latest` em produção), sem pacote que a aplicação não usa.
2. **Scan de imagem:** varredura no build e no registry (Trivy/Grype ou scanner do registry — Ref. 19). CVE crítica explorável sem plano = achado; sem correção upstream, vira risco registrado, não silêncio.
3. **Sem root:** `USER` não-root no Dockerfile e `runAsNonRoot`/`allowPrivilegeEscalation: false` no pod. Container root sem justificativa = achado.
4. **Sem segredo na imagem:** nenhum `.env`/chave em camada da imagem (scan de segredo e `docker history` provam). Segredo vai por secret manager/runtime (Ref. 02 §1) — em camada antiga, continua vazado mesmo "apagado" depois.
5. **Registry:** privado por padrão, push só via CI autenticado; assinatura/verificação de imagem (Sigstore/cosign) quando a cadeia justificar.
6. **RBAC do K8s:** service account por carga de trabalho (nunca a `default` com permissão), nada de `cluster-admin` para aplicação, `automountServiceAccountToken: false` onde o pod não fala com a API. Role ampla = IAM amplo (Ref. 29).
7. **NetworkPolicy:** padrão negar entre namespaces/pods, liberando só fluxos reais (app→banco). Cluster sem nenhuma NetworkPolicy = todos os pods se falam: lacuna de segmentação (Ref. 28).
8. **Secrets no K8s:** Secret nativo é base64, **não** criptografia — verificar criptografia em repouso (etcd), acesso por RBAC e, em produção séria, secret manager externo (External Secrets/CSI). Segredo em ConfigMap ou manifesto commitado = vazamento (Ref. 09).
9. **Admission control:** política ativa (Kyverno/OPA, Pod Security Standards) barrando pod privilegiado, `hostNetwork/hostPath`, imagem sem scan e container root. Sem admissão, os itens 3–8 dependem de disciplina manual.
10. **Runtime:** detecção em execução (Falco ou equivalente — conceito: alertar comportamento anômalo no container, ex.: shell em pod de produção). Sem ela, registrar a lacuna de detecção.

## Mapeamento de frameworks
- **CIS Benchmarks:** CIS Docker Benchmark e CIS Kubernetes Benchmark, versão vigente registrada, sem presumir numeração de seção.
- **NIST CSF 2.0:** PR.PS, PR.AA, PR.DS, DE.CM.
- **MITRE ATT&CK:** táticas Privilege Escalation e Defense Evasion (escape/persistência), sem ID não conferido.

## Limites de segurança
Somente leitura por padrão: manifests, Dockerfile, políticas e scans existentes. **Não** testar escape, não abrir shell em pod de produção, não aplicar manifesto na auditoria. Correção só no modo correção, com autorização — NetworkPolicy errada isola a aplicação de verdade.

## No relatório da blindagem
- `confirmed`: segredo na imagem, pod privilegiado/root aplicado, service account `cluster-admin`, Secret commitado.
- `needs_validation`: estado real do cluster sem acesso (admissão ativa? etcd criptografado?) — com o `kubectl`/console exato.
- `rejected`: CVE de scanner que não alcança o pacote usado em runtime (falso positivo documentado, Ref. 10).
Card normal + campo `Container:` (imagem/cluster, recurso) e crosswalk da Ref. 21.

## Limites desta triagem
- **O que esta triagem prova:** o estado do que foi lido — Dockerfile, manifestos/Helm, imagens e políticas: origem e conteúdo da imagem, execução sem root, ausência de segredo em camada, RBAC declarado e NetworkPolicy escrita.
- **O que esta triagem NÃO prova:** o estado real do cluster em runtime — admissão ativa de fato, etcd criptografado, comportamento dos pods — quando não há acesso ao cluster: isso fica `needs_validation` com o `kubectl`/console exato, nunca presumido a partir do manifesto.
- **Quando parar e escalar:** quando o caso pedir teste de escape, shell em pod, ou mudança de NetworkPolicy/RBAC em produção — parar e envolver o SRE/especialista Kubernetes responsável, com janela e reversão planejadas. Correção aqui é modo correção autorizado, um item por vez.
