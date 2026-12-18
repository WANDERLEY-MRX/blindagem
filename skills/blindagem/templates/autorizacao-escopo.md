# Autorização e escopo de auditoria/teste — <projeto>

> Preencher e colher aceite **antes** de qualquer execução do alvo (build, teste, servidor,
> fuzzer, binário) ou teste ofensivo. Sem esta autorização assinada/registrada, a auditoria é
> **somente leitura estática** e o que depender de execução vira `needs_validation` (Ref. 69).
> Este documento organiza o consentimento; não substitui contrato, política interna ou lei.

## 1. Partes e data

- **Dono do sistema / autorizante:** <nome, cargo, e-mail, organização>
- **Auditor(es):** <nome(s)>
- **Data / validade da autorização:** <YYYY-MM-DD> até <YYYY-MM-DD>
- **Canal de contato de emergência (parar teste):** <nome / telefone / e-mail>

## 2. Alvo e snapshot

- **Sistema/repositório:** <URL ou caminho>
- **Commit / snapshot / versão exata:** <sha ou identificador>
- **Ambiente permitido:** <ex.: cópia local descartável em sandbox; NUNCA produção>
- **Dados permitidos:** <somente fictícios/fixtures; nenhum dado pessoal real>
- **Credenciais permitidas:** <nenhuma real; contas e segredos fictícios `EXEMPLO_*`>

## 3. Escopo incluído

- <componentes/rotas/serviços/arquivos dentro do perímetro>
- Perfil USO TOTAL declarado: <DIFF | STANDARD | DEEP>; se DIFF, lista exata (commit/PR/rota/lote).
- Superfícies de gatilho (auth/sessão, pagamento, dado pessoal/LGPD, banco/RLS, segredo/env,
  deploy/hospedagem): <quais estão no perímetro e sobem para STANDARD>

## 4. Fora do escopo (explícito)

- <ex.: produção, staging compartilhado, sistemas de terceiros, contas reais, dados de clientes>
- Engenharia social, DoS, força bruta destrutiva, exfiltração real, persistência: **proibidos** salvo cláusula específica abaixo.
- Cláusulas específicas (se houver): <...>

## 5. Regras de engajamento

1. **Execução do alvo** só nas condições de `references/69-sandbox-execucao-segura-receita.md`
   (sem rede externa, alvo somente leitura, não-root, limites de recurso, timeout, descarte).
2. **Nenhum segredo real** em relatório, log, saída de terminal ou evidência; redigir conforme
   `templates/redacao-retencao.md`.
3. **Parada imediata** se houver indício de dado real, impacto em serviço ou acesso a terceiro.
4. **Sem instalar dependências** com rede nem executar scripts/actions/agentes de terceiros sem
   revisão e autorização específica.
5. **Escopo fechado:** qualquer expansão exige nova autorização escrita.
6. **Correção de código** é fase separada: só no modo correção, com autorização por item/lote (Ref. 60).
7. **Incidente real descoberto:** seguir Ref. 23/18 e a avaliação de comunicação aplicável (LGPD/ANPD, CRA etc. — Ref. 67); não notificar terceiros sem o dono, salvo obrigação legal.

## 6. Entregáveis e destino

- <relatório técnico + resumo executivo + gate + findings/ledger/lifecycle (+ selo, se aplicável)>
- Pasta/local de entrega: <...>; retenção e descarte: ver `templates/redacao-retencao.md`.

## 7. Aceite

Declaro que li e concordo com o escopo, as regras de engajamento e os limites acima, e que tenho
autoridade para autorizar esta atividade sobre o alvo indicado.

- **Dono do sistema:** ____________________________  Data: <YYYY-MM-DD>
- **Auditor responsável:** _______________________  Data: <YYYY-MM-DD>
- **Testemunha (opcional):** _____________________  Data: <YYYY-MM-DD>
