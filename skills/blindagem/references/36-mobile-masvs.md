# Referência 36 — Segurança Mobile (MASVS)

**Nível: Triagem** — esta referência é a triagem da blindagem em segurança mobile (MASVS): primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Quando o projeto tem app Android/iOS (nativo, React Native, Flutter ou WebView), próprio ou de cliente autorizado. O aparelho está na mão do usuário (e do atacante): **nada embutido no app é segredo** e checagem só no aparelho não é fronteira real.

## Checklist executável
1. **Mapeie o app**: pacote (APK/IPA), backend consumido, SDKs de terceiros, dados tratados (pessoais, pagamento, saúde) e onde cada dado mora — aparelho, backend ou ambos.
2. **Armazenamento local**: token/sessão e dado sensível só em armazenamento protegido do sistema (Keychain no iOS, Keystore no Android); nada de token em `SharedPreferences`/arquivo puro, `localStorage` de WebView ou log.
3. **Segredo embutido não é segredo**: API key, senha ou `service_role` dentro do APK/IPA é pública (extraível por descompilação) — classifique como exposta; no app só entra chave pública por design, e a autorização real mora no servidor/RLS.
4. **Comunicação**: tudo por HTTPS válido, sem bypass para certificado inválido; pinning como camada extra em app de alto risco (com plano de rotação, senão vira indisponibilidade).
5. **Auth no app**: sessão validada no servidor a cada chamada sensível; biometria é desbloqueio local da credencial, não autenticação no servidor; logout invalida o token no backend.
6. **Deeplinks e intercomunicação**: esquema/URL validado por allowlist (deeplink aberto = outra app chama suas telas/ações); tela exportada (Android) e WebView com JavaScript/interface exposta só quando necessário e com origem restrita.
7. **Jailbreak/root é sinal, não fronteira**: detecção serve para elevar fricção e registrar risco — nunca como única proteção de dado ou regra de negócio; a regra continua valendo no servidor.
8. **Plataforma e código**: ofuscação/anti-tamper como fricção (não segurança), dependências auditadas como as demais (Ref. 19), permissões do aparelho mínimas.
9. **Privacidade**: coleta conforme a loja e a LGPD (Ref. 18); analytics e identificadores inventariados.

## Mapeamento de frameworks
- **OWASP MASVS** — requisitos por categoria: armazenamento (MASVS-STORAGE), criptografia (MASVS-CRYPTO), autenticação (MASVS-AUTH), rede (MASVS-NETWORK), plataforma (MASVS-PLATFORM), código (MASVS-CODE) e resiliência (MASVS-RESILIENCE).
- **OWASP MSTG / MASTG** — guia de testes que executa o MASVS.
- **OWASP Mobile Top 10** — classes de risco mais comuns em mobile.
- **NIST CSF 2.0** — Protect e Detect aplicados ao parque mobile.

## Limites de segurança
- Análise de APK/IPA **só do app do usuário ou com autorização escrita do dono** — descompilar app de terceiro para auditar sem autorização está fora de escopo.
- Teste em aparelho/emulador de laboratório, com contas de teste; nada contra produção com dado real além do mínimo autorizado.
- Credencial extraída do binário durante a análise é segredo vazado: não reproduza o valor no relatório (só localização e tipo) e recomende rotação.

## Como entra no relatório da blindagem
- Achados mobile entram como cards normais: `confirmed` (evidência no binário/código/comportamento testado), `needs_validation` (depende de backend, build de release ou painel da loja — com o fato que falta) ou `rejected` (proteção verificada, ex.: token confirmado no Keychain/Keystore).
- Cada card cita a categoria MASVS, além do crosswalk da Ref. 21 quando couber.

## Limites desta triagem
- **O que esta triagem prova:** o que o binário, o código e a configuração do app lido mostram — armazenamento local, segredos embutidos, comunicação, deeplinks e intercomunicação — confrontado com as categorias MASVS citadas em cada card.
- **O que esta triagem NÃO prova:** o comportamento completo do backend consumido (que se audita nas refs dele), de builds de release não analisadas ou de aparelhos reais fora do laboratório. Token confirmado no aparelho não prova autorização certa no servidor.
- **Quando parar e escalar:** quando o caso pedir teste dinâmico profundo (MASTG completo), validação de publicação em loja ou houver credencial embutida vazada — envolver especialista mobile e rotacionar a credencial de imediato. Análise de app de terceiro sem autorização escrita do dono está fora de escopo.

## Referências cruzadas (v4.0.0)
- Erros de app gerado por IA no cliente móvel: **Ref. 52** (área mobile e “nunca confie no cliente”).
- Autorização no backend chamado pelo app: **Ref. 56** (teste A×B); a API pode confiar no `userId` enviado pelo app? Nunca.
- Segredo embutido/telemetria: **Ref. 55**; correção provada: **Ref. 50**.
