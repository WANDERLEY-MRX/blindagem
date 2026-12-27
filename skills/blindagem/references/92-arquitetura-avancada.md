# Referência 92 — Arquitetura de segurança avançada, por camadas

> Alvo: padrão de controles e evidência acima da linha de base pública governamental e empresarial, com cada controle rastreável a fonte pública nomeada. Referências públicas: PPSI do governo federal brasileiro (gov.br, framework de privacidade e segurança com controles de inventário, acesso, vulnerabilidade, auditoria, recuperação, rede e aplicações), NIST CSF 2.0, NIST SP 800-53, Zero Trust NIST SP 800-207, CISA Zero Trust Maturity Model, OWASP ASVS nível 3, SLSA e LGPD. Nenhuma comparação com sistema classificado ou desconhecido, nenhum endosso alegado. Camada sem prova é camada declarada como ausente, nunca presumida.

Fecha junto com o reteste (Ref. 90) e a prova Burp (Ref. 91): controle implantado só conta depois de testado, e achado só fecha com reteste e regressão.

## 1. Governança e risco
Inventário de ativos e dados vivo, classificação por sensibilidade, dono nomeado por ativo, threat model atualizado a cada mudança relevante (STRIDE e attack trees), risco aceito só assinado, com prazo e dono, e métricas de segurança acompanhadas: tempo de correção por severidade, cobertura de MFA, restauração testada, acesso revisado.

## 2. Identidade
Zero Trust: nunca confiar por estar na rede. MFA resistente a phishing (passkeys e FIDO2) para acesso sensível, SSO, menor privilégio, acesso just-in-time e just-enough, revisão periódica de acesso, conta de serviço com escopo mínimo e rotação, PAM para administrador e break-glass auditado e alarmado.

## 3. Dispositivos e rede
Segmentação e microsegmentação, mTLS entre serviços, saída de rede controlada e registrada, filtro de DNS, WAF e gestão de bot como camada extra e nunca como defesa única, proteção contra DDoS, endpoint privado para dado sensível e nada exposto sem necessidade provada e dono.

## 4. Aplicação
Secure SDLC com ASVS nível 3 como alvo em fluxo crítico, validação total no servidor, autorização por objeto, função e tenant provada em matriz, criptografia em trânsito e em repouso com gestão de chaves (KMS e HSM quando o risco pede), segredo em cofre com rotação, dado minimizado e tokenizado quando possível.

## 5. Supply chain e build
Dependência fixada e verificada por lockfile e hash, SCA com alcance real, SBOM gerado e conferido, build assinado com proveniência no padrão SLSA, CI/CD com OIDC e sem chave longa, branch protection, revisão obrigatória, CODEOWNERS, varredura de segredo com push protection.

## 6. Dados e privacidade
LGPD por desenho: finalidade, base legal, minimização, retenção e descarte provados, não só escritos. Backup imutável com restauração testada de verdade, reteste de restore com tempo medido, DLP onde couber e log sem segredo nem dado pessoal desnecessário.

## 7. Detecção e resposta
Log centralizado e íntegro, append-only ou WORM quando o risco pede, SIEM e alerta com dono e tempo de resposta, detecção de anomalia, plano de incidente exercitado em tabletop, forense preservada, comunicação de incidente e LGPD/ANPD quando aplicável.

## 8. Resiliência
RTO e RPO declarados e testados, degradação segura: autorização falha fechada, controle de acesso nunca falha aberto. Limite de taxa e de custo, fila com idempotência, teste de falha controlada onde o ambiente permite.

## 9. Prova contínua
Pentest recorrente e após mudança relevante, canal de divulgação responsável ou bug bounty quando o projeto suporta, reteste de todo achado, regressão de segurança automatizada no CI, gate da Blindagem como evidência e resíduo declarado com dono e prazo.

## 10. Lógica matemática
Invariante declarado por fluxo crítico e testado: autorização é função total sem buraco, saldo e estoque conservam, estado só transita pelo grafo permitido, tenant nunca lê tenant. Property-based testing e fuzzing dos invariantes, contagens e matrizes conferidas por script, não a olho.

## Limites
Arquitetura avançada reduz risco e encurta detecção; não elimina falha nem substitui operação disciplinada. Controle que existe no papel e nunca foi exercitado conta como ausente até o teste provar o contrário.
