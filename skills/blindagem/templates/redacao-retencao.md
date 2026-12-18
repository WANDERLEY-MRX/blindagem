# Redação de segredos e retenção de evidências — <projeto> (auditoria <data>)

> **Regra:** relatório, resumo executivo, prints, logs e evidências **nunca** expõem segredo,
> credencial, token, cookie, chave privada ou dado pessoal real. Redigir não é esconder falha:
> registra-se o achado e mascara-se o valor sensível. Vazamento confirmado → recomendar
> rotação/revogação imediata (tirar do código não invalida o que já vazou).
> Não é parecer jurídico; retenção/notificação seguem orientação de DPO/jurídico (LGPD, Ref. 18/67).

## 1. O que redigir (substituir pelo marcador, preservando o comprimento/contexto mínimo)

| Tipo | Marcador | Exemplo |
|---|---|---|
| Senha, segredo, token, chave de API | `<REDIGIDO:segredo>` | `JWT_SECRET = "<REDIGIDO:segredo>"` |
| Chave privada / certificado | `<REDIGIDO:chave>` | bloco inteiro removido |
| E-mail ou identificador de pessoa | `<REDIGIDO:pessoal>` | `"<REDIGIDO:pessoal>@<dominio-ficticio>"` |
| Telefone, CPF, endereço, dado de saúde/financeiro | `<REDIGIDO:pessoal>` | nunca copiar linha real |
| URL interna/segredo em query string | `<REDIGIDO:segredo>` | preservar só rota e parâmetro |
| Hash de senha ou salt | `<REDIGIDO:hash>` | não colar hash real |

**O que NÃO redigir (é prova):** caminho de arquivo, linha, nome de variável, trecho de código
vulnerável sem o valor secreto, saída de teste com dado fictício, veredito e severidade.

## 2. Procedimento antes de guardar evidência

1. Capture a saída em arquivo temporário fora da pasta de entrega.
2. Revise linha a linha e substitua segredos/dados pessoais pelos marcadores acima.
3. Salve a versão redigida em `evidencias/<nome-redigido>.txt` (ex.: `saidas-teste-redigidas.txt`).
4. Calcule o SHA-256 **da versão redigida** e registre em `selo.json` / relatório (Ref. 68).
5. Apague o bruto com segredo; se o bruto precisa existir para o dono, guarde em cofre com
   controle de acesso e prazo, nunca junto do relatório.
6. Registre no relatório: "evidência redigida em <data>; hash da cópia redigida <sha256>".

> Se um segredo real foi colado em relatório/log/chat por engano: tratar como **vazamento
> confirmado** — rotação/revogação imediata, remover a cópia, registrar o incidente (Ref. 23/18).
> Em selo: `relatorio.md` com segredo real **não** pode ser selado; corrija e refaça os hashes.

## 3. Retenção e acesso

| Artefato | Conteúdo | Prazo de retenção sugerido | Quem acessa | Onde guardar |
|---|---|---|---|---|
| `relatorio.md`, `resumo-executivo.md` | achados, prova redigida | <ex.: até correção validada + 12 meses> | <dono, auditor, DPO> | <repositório privado/cofre> |
| `findings.json`, `coverage-ledger.json`, `achados-lifecycle.json` | registros estruturados | <...> | <...> | <...> |
| `checklist-uso-total.md`, `selo.json` | gate, hashes e revisão | <...> | <...> | <...> |
| `evidencias/*-redigidas.*` | saídas redigidas | <...> | <...> | <...> |
| Brutos com segredo/dado pessoal | **não guardar**; se inevitável, cofre restrito | <mínimo necessário> | <mínimo necessário> | <cofre> |

- **Prazo:** o prazo concreto depende de obrigação legal/contratual e de política de retenção do
  dono; quando o projeto envolver dado pessoal, validar com DPO/jurídico (LGPD — Ref. 18).
- **Descarte:** ao vencer o prazo, excluir de forma segura e registrar data/método/responsável.
- **Direito do titular / incidente:** se a auditoria identificar dado pessoal exposto ou
  incidente, encaminhar ao DPO/controlador conforme Ref. 23/18/67 (ANPD: comunicação em 3 dias
  úteis quando houver incidente com dados pessoais e risco/dano relevante; mera vulnerabilidade
  não é, por si, incidente).

## 4. Registro de redação (anexar ao relatório)

| Evidência (arquivo redigido) | O que foi redigido | Data | Responsável | SHA-256 da cópia redigida |
|---|---|---|---|---|
| `<evidencias/...>` | `<segredo em X; e-mail em Y>` | <YYYY-MM-DD> | <nome> | `<sha256>` |
