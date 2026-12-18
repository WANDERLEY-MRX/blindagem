# Referência 35 — Criptografia, PKI e TLS

**Nível: Triagem** — esta referência é a triagem da blindagem em criptografia, PKI e TLS: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando a auditoria toca criptografia: TLS do site/API, certificado, chave de JWT/API, dado em repouso, hash de senha, token, backup. Complementa a Ref. 02 §4 (senhas) e §1 (segredos) sem redefini-las — aqui é o detalhe criptográfico.

## Checklist executável
1. **TLS — versão e configuração:** só TLS 1.2 e 1.3; SSLv3/TLS 1.0/1.1 ativos = achado. Cifras fracas (RC4, 3DES, export, NULL) fora. A configuração real se prova na resposta do servidor/provedor (Refs. 04/19), não no repo.
2. **HSTS e downgrade:** HTTPS forçado com HSTS em produção (severidade/cautela: Ref. 11); conteúdo misto (HTTPS carregando HTTP) = achado; cookie sem `Secure` vaza em downgrade (Ref. 02 §4).
3. **Certificados:** cadeia válida, domínio certo, renovação automática ou processo documentado antes de expirar. Chave privada **só** no servidor/provedor — chave em repo é vazamento (Ref. 09).
4. **PKI interna (quando existir):** CA com raiz protegida (offline/HSM se o porte justificar), emissão registrada e revogação (CRL/OCSP) funcionando. Autoassinado sem inventário = governança.
5. **Gestão de chaves/KMS:** chave em KMS/cofre (AWS KMS, Key Vault, GCP KMS, Vault) ou, no mínimo, variável server-side — nunca no código, nem no banco junto do dado, nem derivada de senha fraca. Para dado em volume, o padrão é envelope encryption (chave de dados × chave-mestra).
6. **Rotação:** existe processo, prazo — e evidência de execução. Chave de JWT sem rotação obriga a invalidar todas as sessões: registrar o custo.
7. **Erros clássicos — procurar no código:** AES em modo **ECB**; **IV/nonce fixo ou zerado**; **hash sem salt** ou rápido (MD5/SHA-1/SHA puro) em senha — senha é Ref. 02 §4 (Argon2id/bcrypt/scrypt); `Math.random`/timestamp gerando token sensível (exigir CSPRNG); criptografia "caseira" inventada no projeto.
8. **Repouso e backup:** banco/volume/backup com criptografia do provedor ativa; export/dump tratados como o dado original (Ref. 02 §11).
9. **Pós-quântica (horizonte, sem promessa):** inventariar o sigilo de longa duração (dado válido por 10+ anos, TLS clássico) como item de **planejamento**, acompanhando a padronização NIST de PQC. Não prometer nem executar migração aqui; "harvest now, decrypt later" é risco a registrar.

## Mapeamento de frameworks
- **NIST CSF 2.0:** PR.DS (central), PR.AA.
- **MITRE ATT&CK:** citar sem ID o que a cripto forte impede (interceptação em trânsito), sem ID não conferido.
- **CIS:** benchmarks CIS do sistema/serviço concreto para TLS e cripto, numeração conferida no documento vigente.

## Limites de segurança
Somente leitura por padrão: configuração, cadeia pública do certificado e código. **Nunca** extrair ou copiar chave privada "para provar" — a prova é a localização, nunca o valor. Trocar cifra/certificado/chave é modo correção, com autorização e janela: sem plano, derruba cliente e sessão ativa.

## No relatório da blindagem
- `confirmed`: TLS antigo/cifra fraca na resposta real, ECB/IV fixo/hash sem salt no código (arquivo:linha), chave privada no repo, certificado expirado.
- `needs_validation`: o que vive no provedor/CDN (cifras, KMS, rotação) — com o passo manual exato.
- `rejected`: alerta de scanner sobre cifra suportada mas não negociada, refutado no handshake.
Card + campo `Cripto:` (ativo, algoritmo/versão, onde a chave mora) e crosswalk da Ref. 21.

## Limites desta triagem
- **O que esta triagem prova:** a configuração criptográfica observável: versões e cifras de TLS efetivamente negociadas, cadeia e validade do certificado, e os algoritmos e práticas encontrados no código lido (ECB, IV fixo, hash de senha, gerador de token).
- **O que esta triagem NÃO prova:** a força real de chaves que moram em provedor/KMS sem acesso (que ficam `needs_validation`), nem segurança futura contra computação quântica — pós-quântica aqui é item de planejamento registrado, não veredito nem migração executada.
- **Quando parar e escalar:** quando o caso pedir troca de cifra/certificado/chave, desenho de PKI ou migração criptográfica — envolver o responsável de infraestrutura/criptografia, no modo correção, com janela e plano de reversão. Nunca extrair ou copiar chave privada para "provar" um achado: a prova é a localização, nunca o valor.
