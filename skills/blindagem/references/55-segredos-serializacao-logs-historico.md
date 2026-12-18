# Referência 55 — Segredos: serialização, logs, telemetria e histórico (Fonte 6)

> **Fonte 6 — revisão de código, PR e arquitetura.** Síntese de `getsentry/skills` → `secret-serialization` (Apache-2.0, commit `a582c51e`) e `secfoo` → `secret-scanning` (MIT, commit `e59fcca2`). Originais em `references/seguranca-github-originais/getsentry-skills/skills/secret-serialization/` e `.../secfoo/plugins/secfoo/skills/secret-scanning/`. Aplica-se à Fase 2 e ao perfil DIFF sempre que a mudança adiciona campo de credencial ou sink de serialização.

## O que esta fonte resolve

A Ref. 09 caça segredo **hardcoded**; a Ref. 02 §1 cobre configuração e histórico. Faltava o vazamento **indireto**, que é o mais fácil de passar em review:

> um campo de credencial é adicionado a um tipo com `repr`/`asdict`/`model_dump`/`JSON.stringify` gerados; meses depois, outro autor loga o objeto inteiro, manda o objeto para um span ou serializa todos os `kwargs`. Nenhum dos dois diffs parece vulnerável sozinho.

O bug tem duas metades — **holder** (quem guarda) e **sink** (quem serializa). A review precisa reportar **qualquer uma das metades** e procurar a outra no repositório inteiro, inclusive fora do diff.

**Regra-mãe:** `repr=False` não é redação. Cada caminho gerado (`repr`, `str`, `asdict`, `model_dump`, `toJSON`, enumeração de propriedade) tem seu próprio bloqueio; `vars`/`__dict__`/`pickle`/`default=vars` não são bloqueados por nenhum flag de campo.

---

# Parte A — Vazamento por serialização (holder × sink)

## A.1 Campos que contam como credencial

Trate como credencial quando o nome, o tipo ou a origem disserem isso:

- nome contém `secret`, `token`, `password`, `passwd`, `pwd`, `api_key`, `apikey`, `access_key`, `private_key`, `signing_key`, `client_secret`, `bearer`, `credential`, `authorization`, `auth_header`, `cookie`, `session_key`, `dsn`, `connection_string`, `webhook_secret`, `hmac`, `refresh_token`;
- tipo `SecretStr`, `SecretBytes` ou wrapper equivalente;
- valor vindo de env, secret manager ou argumento de construtor com nome acima.

## A.2 Caminhos gerados × acesso bruto

| Caminho | Quem produz | Quem é responsável |
|---|---|---|
| **Gerado** | `__repr__`, `__str__`, `asdict`, `astuple`, `model_dump`, `model_dump_json`, `toJSON`, `JSON.stringify`, `util.inspect`, spread/enumeração | O tipo (holder) |
| **Acesso bruto** | `vars(obj)`, `obj.__dict__`, `pickle`, `json.dumps(obj, default=vars)` | O sink — nenhum flag de campo protege |

## A.3 O que cada mecanismo realmente bloqueia

| Mecanismo | Bloqueia | Ainda inclui |
|---|---|---|
| `dataclasses.field(repr=False)` / `attrs.field(repr=False)` | `__repr__`, `__str__` | `asdict`, `astuple`, acesso bruto |
| Pydantic `Field(repr=False)` | `__repr__`, `__str__` | `model_dump`, `model_dump_json`, serialização de resposta |
| Pydantic `Field(exclude=True)` | `model_dump`, `model_dump_json`, resposta | `__repr__`, `__str__`, acesso bruto |
| Pydantic `Field(repr=False, exclude=True)` | Todos os caminhos gerados | Acesso bruto |
| JavaScript `#private` | Todos os caminhos gerados | Nada fora do corpo da classe |
| `Object.defineProperty(..., {enumerable: false})` | Todos os gerados | Leitura explícita, `getOwnPropertyNames` |
| `__repr__`/`toJSON`/`[util.inspect.custom]` escrito à mão omitindo o campo | Só o caminho que sobrescreve | Os demais gerados e o acesso bruto |
| Wrapper `SecretStr`/`SecretBytes`/`Redacted[T]` | Todos os gerados | `pickle` e varredura recursiva de `__dict__` (`default=vars`) |
| **Não guardar no objeto** (ler no método/closures) | Tudo | Nada |

**Não contam como bloqueio:** underscore no nome, `private` do TypeScript, `__slots__`, anotação de tipo, comentário, `dataclass(init=False)` ou `__init__` customizado que ainda atribui o campo.

## A.4 Sinks que costumam fechar a segunda metade

Procure no repo inteiro, não só no diff:

- `logger.info("%s", obj)`, `logger.error(obj)`, log de `**kwargs`;
- `span.set_data(key, obj)`, `set_attribute`, `set_context`, `set_extra`;
- `JSON.stringify(obj)`, `util.inspect(obj)`, `str(value)`, `repr(obj)`;
- `asdict(obj)`, `model_dump(obj)`, `pickle.dumps(obj)`, `json.dumps(obj, default=vars)`;
- cache, fila, payload de task, resposta de API, relatório de erro (Sentry etc.).

## A.5 Processo de investigação

1. Leia o hunk alterado: campos de credencial novos/movidos e sinks novos/alterados.
2. Para cada campo, leia a classe inteira, decorators, bases e config do modelo; liste **todos** os caminhos gerados e veja o que os mecanismos bloqueiam (tabela A.3).
3. Procure onde instâncias são construídas e passadas: decorator, `**kwargs`, argumento de tool, payload de task, middleware.
4. Procure sinks no repositório inteiro que possam ver a instância: `str(`, `repr(`, `asdict(`, `model_dump(`, `set_data(`, `set_attribute(`, `set_context(`, `set_extra(`, `JSON.stringify(`, `util.inspect(`, logger com objeto, `vars(`, `__dict__`, `pickle.dumps(`, `default=vars`.
5. Para cada sink alterado, veja se há allowlist de chave, redaction por nome de credencial ou troca do objeto pelo nome do tipo. Depois procure callers que passam objeto com credencial.
6. Teste só para ver se existe asserção de que a credencial **não** aparece na forma serializada. Teste ausente é orientação de correção, não achado.
7. Confirme que o código **shipa**: ignore fixture, exemplo, código gerado e helper só de teste.

## A.6 O que reportar e com que severidade

| Categoria | Quando reportar |
|---|---|
| Campo não excluído | Credencial em tipo com serialização gerada e nenhum mecanismo bloqueia qualquer caminho |
| Exclusão parcial | Ao menos um caminho gerado ainda inclui o campo, e um sink do repo usa esse caminho |
| Sink de acesso bruto | `vars`/`__dict__`/`pickle`/`default=vars` aplicado a instância que guarda credencial, mesmo com campo excluído/wrapped |
| Credencial movida para holder | Refatoração tira a credencial de leitura lazy/closure e coloca em campo |
| Sink serializa tudo | Telemetria/log/erro/cache/resposta nova ou alterada que serializa todo `kwarg`/atributo/objeto sem allowlist |
| Sink perdeu filtro | Mudança remove/afrouxa redaction, allowlist ou troca por nome de tipo |
| Objeto em telemetria | Client/config/settings passado a span/log/erro que stringifica |

Severidade:

- **high** — a credencial alcança um sink em qualquer lugar do repo (log, span, erro, cache, linha persistida, fila, resposta). O outro lado pode ser anterior ao diff. Também sink novo que serializa tudo e tem caller com objeto de credencial.
- **medium** — campo não excluído cujas instâncias saem do módulo, mas a busca não achou sink; ou sink sem allowlist e sem caller rastreado.
- **low** — campo não excluído cujas instâncias nunca saem do escopo de construção.

Não rebaixe só porque o sink/holder está fora do diff: essa é a forma normal do bug.

## A.7 Correção e teste de regressão

- **Holder:** bloquear todos os caminhos gerados, envolver em tipo que redige ou parar de guardar no objeto.
- **Sink de acesso bruto:** serializar dict explícito com allowlist; flag de campo não resolve.
- **Sink:** allowlist de chaves escalares, redaction por nome de credencial e `type(value).__name__` em vez de `str(value)` para não-escalar.
- **Teste:** serializar uma instância com o **mesmo serializador do sink** (`sentry_sdk.serializer.serialize`, `json.dumps(asdict(obj))`, `JSON.stringify(obj)`, `util.inspect(obj)`) e afirmar que a string da credencial não aparece.

Exemplo de achado: “`_shared_secret` incluído no `repr` de `RpcClient`” — descreva o caminho gerado, onde as instâncias viajam e a correção.

---

# Parte B — Secret scanning: código, config, histórico e docs

## B.1 Onde procurar

1. **Código e config:** API keys, tokens, senhas, chaves privadas, connection strings, credenciais cloud, webhook URLs, signing keys — em fonte, config, IaC, CI, Dockerfile, notebook e fixture.
2. **Arquivos de ambiente commitados:** `.env`, `.env.*`, `credentials`, `*.pem`, `*.p12`, `*.keystore`, `secrets.*`, service-account JSON. Verifique se estão **tracked**, não só se o `.gitignore` promete cobrir.
3. **Histórico do Git:** segredo commitado e depois removido continua no histórico. Reporte separado, porque a remediação é outra (rotacionar **e** reescrever histórico).
4. **Documentação:** runbook, onboarding, wiki, README, issue — credencial colada em doc é tão perigosa quanto no código e menos detectada.
5. **Logs, artefatos e builds:** segredo em log de CI, artefato publicado, source map, imagem de container.

## B.2 Real × placeholder

Não é achado: `password = "changeme"`, `sk-xxxxxxxx`, `<YOUR_API_KEY>`, fixture óbvia.

É achado: alto entropy, prefixo reconhecível (`AKIA`, `ghp_`, `sk-`, `xoxb-`, `-----BEGIN ... PRIVATE KEY-----`), credencial pareada com hostname real, token com formato e contexto de produção.

## B.3 Redação e remediação

- No relatório, mostre no máximo **~8 caracteres** do valor + localização. Nunca reproduza o segredo inteiro, nem em evidence, nem em log, nem em chat.
- Para segredo real, a remediação **começa com rotação/revogação**. Remover a linha não invalida a chave; reescrever o histórico não a invalida também.
- Depois: limpar histórico, adicionar `.gitignore`, pre-commit/CI secret scanning, adotar secret manager.

Severidade: **High** = credencial com cara de viva para sistema real, ou qualquer chave privada; **Medium** = validade incerta, interna, ou só no histórico; **Low** = placeholder-adjacent, expirada ou de baixo valor.

## B.4 Prevenção

- `.gitignore` para `.env*`, chaves e service accounts;
- secret scanning no pre-commit e no CI (bloqueante);
- secret manager/parameter store em vez de `.env` compartilhado;
- rotação periódica e revogação testada;
- nenhum segredo em log de debug, artefato ou source map.

---

## Integração com o Protocolo USO TOTAL

- **Fase 2:** Parte B é varredura obrigatória de segredos (código, config, histórico, docs); Parte A é obrigatória quando há objeto de configuração/cliente/credencial.
- **Perfil DIFF:** mudança que adiciona campo de credencial, logger, span, telemetria, resposta de API ou script de CI **dispara** a Parte A sobre o diff e a busca do outro lado no repo. É gatilho de subida quando toca segredo.
- **Fase 4:** “a credencial aparece no log” só é `confirmed` com o caminho holder→sink (ou sink→holder) traçado; sem isso, `needs_validation`.
- **Gate:** registre na seção da Fonte 6: campos de credencial encontrados, sinks verificados, segredos por fonte (código/config/histórico/docs), quantos rotacionados e limitações.
- **Modo correção:** corrija o holder e o sink; adicione o teste de regressão com o serializador real; nunca “corrija” apagando o log sem rotacionar o segredo.

## Limites e segurança de execução

- **O que prova:** que os caminhos gerados foram enumerados, que o sink foi procurado no repo e que o segredo foi classificado com redação.
- **O que não prova:** que o segredo não vazou por outro canal (suporte, screenshot, terceiro), que a rotação foi feita, ou que o histórico foi reescrito em todos os clones/forks.
- Não rode `git log -p` em repo enorme sem necessidade; se rodar, não copie valor para o relatório.
- Não envie nada a scanner externo/serviço de telemetria sem autorização. Ferramenta local primeiro.
- Não abra arquivo de segredo em output de terminal que fique retido; prefira grep com redaction.

## Licença e atribuição

- getsentry/skills: **Apache-2.0**; o material de referência deriva do OWASP Cheat Sheet Series (CC BY-SA 4.0), conforme `LICENSE` da skill original.
- secfoo: **MIT**.
- Síntese em português; originais intactos em `references/seguranca-github-originais/`.
