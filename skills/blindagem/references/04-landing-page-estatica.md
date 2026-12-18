# Referência 04 — Modo especial: landing page estática, página de vendas ou site institucional (Fonte 2, §9)

Primeiro determine o que o projeto **é**: landing pública pura, ou landing + backend/auth/banco/área de membros/pagamento. Se for simples, aplique **só** o pertinente — não adicione auth, banco, servidor ou dependência nova só para "parecer seguro". Se houver endpoint, formulário com backend, webhook, pagamento ou banco atrás da página visualmente estática, aplique também a Ref. 02 inteira: analise toda a cadeia.

## 9.1 Chaves e código público
- Nenhuma API key privada, token ou credencial no código frontend.
- Revisar `NEXT_PUBLIC_*`, `VITE_*` e equivalentes: só configuração explicitamente destinada ao navegador.
- Repositório sem `.env` com segredo; build sem credencial privada incorporada.
- Nada de credencial de IA, gateway de pagamento, e-mail ou banco no JS do navegador.
- Precisa chamar API que exige segredo → backend ou função serverless protegida. Nunca a chave privada no navegador.

## 9.2 Formulários e captura de leads
- Validar no cliente para UX **e** de novo no servidor (frontend é contornável).
- Limitar tamanho de campo; validar e-mail/formato; rejeitar campo arbitrário.
- Endpoint protegido contra spam/abuso: rate limiting e antiautomação proporcionais ao risco.
- Não enviar dado a serviço externo sem necessidade; nada de dado pessoal em URL; confirmação não exibe informação privada; falha tratada com segurança.
- Serviço externo de formulário já confiável atende? Confira as configurações/controles **dele** — não invente um backend.

## 9.3 Links, botões e redirecionamentos
- Revisar todo link externo; botão de compra aponta para o destino esperado.
- Nada de redirect controlado livremente por parâmetro de URL (open redirect).
- Link em nova aba com proteção apropriada; parâmetro de URL não pode injetar conteúdo.
- Aparência visual de botão não é medida de segurança.

## 9.4 Scripts, pixels e bibliotecas de terceiros
- Listar script externo, pixel, analytics, widget e biblioteca, com a origem de cada um.
- Remover desconhecido/duplicado/desnecessário **após** verificar o impacto.
- Revisar permissão e dado transmitido por integração de marketing.
- CSP compatível com os recursos legítimos; avaliar SRI para recurso externo estático quando compatível.
- Nunca script de qualquer origem indiscriminadamente; não quebrar analytics/checkout/conversão essencial sem avaliar a dependência.

## 9.5 Cabeçalhos, HTTPS e hospedagem
Conforme a plataforma real (neste usuário, em geral Vercel; considerar também Cloudflare, HostGator, Railway, AWS quando for o caso — implementar no local certo de cada uma):
- HTTPS ativo, certificado válido, redirect HTTP→HTTPS.
- HSTS quando a configuração e os subdomínios permitirem.
- CSP compatível com scripts/fontes/imagens/APIs reais do site.
- Anti-iframe indevido, MIME types corretos, `Referrer-Policy` adequada.
- Cache certo para arquivo público × página dinâmica/sensível.
- Sem listagem de diretório; sem arquivo de config, backup, log ou `.env` acessível publicamente.
- Configuração de domínio/hospedagem protegida.

## 9.6 O que preservar (não é negociável)
Layout e identidade visual, responsividade, conteúdo e copy, SEO e metadados, analytics e eventos de conversão legítimos, integrações necessárias, acessibilidade e desempenho. Medida de segurança que prejudica carregamento, indexação ou conversão sem necessidade está errada. SEO, minificação e ofuscação **não** são controles de segurança.

> Aplicação direta: vitrines e cardápios estáticos com pedido por WhatsApp — o escopo típico é 9.1 (nenhum segredo no bundle; atenção à trava client-side, que é vitrine e não fronteira real), 9.3 (links de WhatsApp/Instagram e destinos de botão conferidos), 9.4 (scripts de terceiros inventariados) e 9.5 (headers na Vercel: CSP, HSTS, `nosniff`, `frame-ancestors`, `Referrer-Policy`). Nunca inventar preço, produto, taxa ou telefone para "completar" a auditoria.
