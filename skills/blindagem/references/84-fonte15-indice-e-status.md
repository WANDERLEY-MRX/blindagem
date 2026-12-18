# Ref. 84 — Fonte 15: Web Security Review (Luiz Siqueira) — índice e status

> Síntese própria em português da Blindagem, item a item, a partir da página pública da skill e do arquivo de checklist que a acompanha. Nenhum trecho foi copiado: os conceitos foram reescritos como checagens aplicáveis e cruzados com as Fontes 1–14 na Ref. 85.

## Identificação

- **Fonte:** skill `security-review` ("Web Security Review"), de Luiz Siqueira.
- **Página pública:** https://luizsiqueira.com.br/skills/security-review/ (publicada em 2026-08-27, atualizada em 2026-08-28 segundo os metadados da página; lida em 2026-12-18).
- **Pacote público:** `@luizsiqueira/skills` no npm (instalação anunciada na página) e repositório público `luizsiqueira-eng/skills` no GitHub, de onde o site e o pacote são alimentados.
- **Versão conferida:** pacote 1.9.0; commit do repositório `719a9bb2d6e2c24412aea6e5137d472dadc4e2d8` (2026-08-28).
- **Arquivos da skill no original:** 2 arquivos de texto — o procedimento (`SKILL.md`, 17.243 bytes) e a referência de checklist (`checklist.md`, 13.712 bytes). Sem scripts, sem dependências executáveis.
- **Licença:** **MIT** (© 2026 Luiz Siqueira), declarada no arquivo de licença do repositório e no pacote npm. Conferida em 2026-12-18.
- **checklist.md:** acessível legitimamente no repositório público e incorporado nesta síntese (seções 1–17 dele estão mapeadas na Ref. 85, §B). Nenhuma exceção de acesso.

## Como entrou na Blindagem

- Entrou como **síntese própria completa item a item** (Refs. 84–85), não como cópia vendorizada: o valor da fonte é o método e as listas de padrões, que viram checagens no gate (seção 16, F15-01 a F15-18); copiar os 2 arquivos não acrescentaria prova e criaria uma segunda skill ativa dentro da Blindagem.
- **Nada de terceiro executa:** nenhum comando da fonte roda sozinho. Os scanners que ela sugere (auditoria de dependências do ecossistema, gitleaks, semgrep, bandit, trivy) só entram como checagem quando já existirem no ambiente e o uso estiver autorizado — nunca instalar sem perguntar, nunca enviar código a provedor pela Fonte 15.
- **Coerência com as regras-mestras:** a fonte concorda com a Blindagem nos pontos estruturais — auditoria somente leitura, relatório antes de qualquer correção, correção só com aprovação, falso positivo fora do relatório, não confirmado separado como "a verificar". Onde ela divergir (ex.: escala de severidade própria de 4 níveis, política de merge), valem a taxonomia-mestra e o gate da Blindagem (ver cruzamento na Ref. 85, §C).

## O que a fonte é (em uma frase por peça)

1. **Premissa:** código gerado por IA é código não confiável até passar por validação, testes e revisão de segurança — inclusive o código que o próprio agente acabou de escrever.
2. **Três modos:** auditoria (repositório inteiro), revisão de PR (só o diff) e correção (achados aprovados, um por vez).
3. **Ordem fixa:** detectar → escanear → revisar → classificar → reportar → corrigir; nunca corrigir antes de reportar, porque quem decide o que entra é a pessoa.
4. **Detecção de stack** PHP/Laravel, Node e Python pelos manifestos, com sinais de LLM que tornam a seção de IA obrigatória.
5. **Scanners do ecossistema** por stack, usando só o que já estiver instalado.
6. **Padrões perigosos por tema**, com a forma segura ao lado de cada padrão suspeito (injection, XSS, autorização/IDOR, upload/rede, LFI/RFI, CSRF/headers, autenticação/sessão, race condition, exposição/logs).
7. **Dependências e supply chain** além do `audit`: lockfile, typosquatting, dependência trivial, cripto caseira, imagem Docker.
8. **LLM/RAG/agentes** como fronteira de confiança nova, com regra de arquitetura em cadeia (validar → autenticar → autorizar → LLM → validar saída → regras de negócio → executar → auditar).
9. **Classificação em 4 níveis** com critério de explorabilidade; falso positivo confirmado não entra; não confirmado entra separado como "a verificar".
10. **Relatório** com arquivo:linha, exploração e correção proposta por achado; sem os quatro, é palpite.
11. **Correção** um achado por vez, causa e não sintoma, teste negativo junto, secret rotacionado antes de remover, nunca desabilitar a proteção para "arrumar".
12. **Mapa de cobertura** de pentest web ligando cada classe de vulnerabilidade à seção que a trata, **checklist rápido** de fechamento e **adaptação ao time** (ferramentas, severidade, política de merge, regras de domínio, onde registrar).

## Limites declarados

- É uma skill de procedimento e padrões, não um scanner: grep é triagem, e cada match precisa ser aberto e confirmado (entrada controlada pelo usuário? existe validação/escape antes?) — a própria fonte manda isso, e a Blindagem reforça com a validação adversarial da Fonte 1.
- Cobertura forte em PHP/Laravel, Node e Python; outras stacks entram só pelos padrões genéricos. Não cobre mobile nativo, binário, OT nem cloud a fundo — isso continua nas triagens e nas Fontes 5–9.
- A escala de 4 níveis dela é entrada de triagem; o veredito final usa a taxonomia-mestra (critical/high/medium/low/informational só para `confirmed`, `needs_validation` sem severidade).
- Frescor: conteúdo de 2026-08; âncoras OWASP continuam as da Ref. 67 (Top 10:2025, ASVS 5.0.0, LLM Top 10:2026), que vencem em caso de divergência de edição.
