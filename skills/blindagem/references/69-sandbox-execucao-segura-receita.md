# Referência 69 — Sandbox de execução: receita verificável para rodar código do alvo

> **Quando esta ref se aplica:** toda vez que a auditoria quiser **executar** algo do projeto
> auditado — `npm install`, build, teste, servidor local, navegador, fuzzer, binário, script de
> migração, action/script de terceiro. Sem os controles desta receita e sem autorização escrita,
> **não execute**: registre `needs_validation` com o fato exato que falta e o plano seguro (Fase 4
> do `SKILL.md`).
> **O que esta ref NÃO é:** garantia de isolamento absoluto nem autorização. A receita reduz o
> risco de execução; a autorização (templates/autorizacao-escopo.md) e a lei continuam acima.
> **Receita executável de referência:** `templates/sandbox/Dockerfile` e
> `templates/sandbox/docker-compose.yml` (arquivos para copiar e revisar; **não foram executados
> neste ambiente** — o ambiente de origem desta skill não tem runtime de containers).
> **Data:** 2026-12-18 (v5.0.0). Autorização: Ref. 34/61 + template. Evidência/hash: Ref. 68.

## 1. Regra de ouro

**Código do alvo é hostil até prova em contrário.** Ele pode ter dependência maliciosa, script de
instalação (`postinstall`), teste que lê `~/.ssh`/variáveis de ambiente, binário com exploit de
container, workflow de CI que exfiltra token, código de navegador com `fetch` externo. Portanto:

1. **Sem autorização escrita e escopo** → não executa (só leitura estática).
2. **Sem todos os controles da seção 2** → não executa.
3. **Sem rede externa** (nem `npm install`, nem download de dependência, nem telemetria) → não
   executa; dependências têm de estar previamente disponíveis em cópia offline/read-only ou o
   teste é declarado como não executado.
4. **Sem segredo real** no ambiente — nunca copie `.env`, chaves de nuvem, tokens de CI, cookies de
   sessão. Use fixtures e segredos fictícios (ex.: `EXEMPLO_*`).
5. **Alvo é somente leitura**; escrita só no `scratch` descartável.
6. **Registro:** comando exato, horário, imagem/hash do sandbox, saída (com redação), hash dos
   artefatos e o que foi descartado depois.

## 2. Controles mínimos (todos obrigatórios)

| Controle | Como | Por quê |
|---|---|---|
| **Isolamento de host** | VM descartável (snapshot/restore) ou container com runtime de isolamento forte (gVisor/Kata/Firecracker para alvo hostil); nunca no host pessoal | Impede escape para arquivos, processos e credenciais do host |
| **Sem rede externa** | `network_mode: none` (ou rede interna `internal: true` sem gateway); DNS sem rota; proxy negado por padrão | Impede exfiltração, download de payload, telemetria, chamada a API real |
| **Usuário não-root** | `user: "10001:10001"`, `no-new-privileges:true` | Reduz impacto de RCE no processo |
| **Capacidades mínimas** | `cap_drop: [ALL]` (adicionar só o imprescindível, ex. nenhuma) | Impede mount, ptrace, raw sockets etc. |
| **Sistema somente leitura** | `read_only: true`; `tmpfs` no scratch com `noexec,nosuid,nodev`; `/tmp` limitado | Impede persistência e alteração do sistema |
| **Código do alvo read-only** | copiar o snapshot para volume read-only (`:ro`) e trabalhar sobre cópia | Impede que o alvo modifique o repo auditado |
| **Limites de recurso** | `mem_limit`, `cpus`, `pids_limit`, `ulimits.nofile`, `timeout` externo, `ulimits.fsize` | Impede fork bomb, exaustão, DoS acidental |
| **Ambiente por allowlist** | `env_file` só com fictícios ou `environment:` mínimo (`PATH`, `HOME=/scratch`, `LANG`); nunca herdar env do host | Evita vazar tokens/segredos em log/erro/exfiltração |
| **Sem privilégios extras** | sem `privileged`, sem `docker.sock`, sem `pid: host`, sem `--device`, sem bind de `/` ou `$HOME` | Fecha caminhos clássicos de escape |
| **Sem instalação online** | cache offline de dependências read-only, ou `--offline`; instalar só após revisar scripts de instalação | Impede cadeia de suprimentos e código arbitrário no install |
| **Timeout e kill** | `timeout --signal=KILL 120s ...`; container `--rm`; descartar VM após a corrida | Limita corrida e persistência |
| **Coleta segura** | copiar saídas para pasta de evidência, redigir segredos, calcular SHA-256 | Prova sem vazamento (Ref. 68) |

Para **binários/amostras hostis** (malware, executáveis desconhecidos): VM sem NIC com snapshot
restaurado, nunca container compartilhando kernel com o host; ferramenta de análise estática
primeiro; dinâmica só em ambiente dedicado (Ref. 27). Para **código de navegador**: navegador
headless em container descartável com `network_mode: none` e sem perfil persistente.

## 3. Fluxo executável (host com Docker/Podman ou VM)

Os comandos abaixo são **procedimento** — revise, copie o alvo para um snapshot e adapte os nomes.
Nada aqui roda contra o host sem os controles do compose.

```bash
# 0) Autorização assinada/anexada e snapshot somente leitura do alvo
AUDIT=/caminho/da/auditoria          # pasta da auditoria (fora do alvo)
ALVO_RO=/caminho/snapshot-readonly    # cópia do alvo, montada :ro
mkdir -p "$AUDIT/evidencias" "$AUDIT/scratch"

# 1) Construir a imagem do sandbox (template revisado; base fixa por digest)
docker build -f templates/sandbox/Dockerfile -t blindagem-sandbox:local .

# 2) Subir rede interna sem gateway (opcional; para testes que precisam de loopback)
docker network create --internal blindagem-interna 2>/dev/null || true

# 3) Executar o comando, sem rede externa, com timeout e limites
timeout --signal=KILL 180s docker compose \
  -f templates/sandbox/docker-compose.yml \
  run --rm --no-deps \
  -v "$ALVO_RO:/work/alvo:ro" \
  -v "$AUDIT/evidencias:/evidencias:rw" \
  sandbox \
  sh -lc 'cd /work/alvo && <comando-de-teste-aqui>' \
  > "$AUDIT/evidencias/saida-bruta.txt" 2>&1
echo "exit=$?" >> "$AUDIT/evidencias/saida-bruta.txt"

# 4) Redigir segredos ANTES de guardar como evidência e calcular hash
#    (revise manualmente; nunca publique a saída bruta se contiver segredo)
cp "$AUDIT/evidencias/saida-bruta.txt" "$AUDIT/evidencias/saida-redigida.txt"
# ... editar saida-redigida.txt mascarando segredos ...
node -e "const c=require('crypto'),f=require('fs');console.log(c.createHash('sha256').update(f.readFileSync(process.argv[1])).digest('hex'),process.argv[1])" "$AUDIT/evidencias/saida-redigida.txt"
rm -f "$AUDIT/evidencias/saida-bruta.txt"   # não deixe bruto com segredo

# 5) Descartar o container e (em VM) restaurar snapshot; registrar o que foi descartado
docker compose -f templates/sandbox/docker-compose.yml down --remove-orphans
```

**No Windows sem Docker/WSL/VM:** não há sandbox pronta — não execute o alvo. Declare
`needs_validation` e use a receita no ambiente do dono (ou um runner descartável aprovado). A
existência de PowerShell não é sandbox.

**Se o teste precisar de rede** (ex.: testar SSRF contra um alvo interno fictício): use **rede
interna sem gateway** + segundo container "isca" na mesma rede interna, ambos sem rota externa;
nunca aponte para a internet, para o host ou para serviço real de terceiro.

## 4. Checklist antes de executar

- [ ] Autorização escrita com escopo, alvo/snapshot, janela e ações proibidas anexada
      (`templates/autorizacao-escopo.md`).
- [ ] Snapshot do alvo em cópia somente leitura; commit/identificador registrado.
- [ ] Nenhum segredo real no ambiente, no volume ou no histórico de comandos; fixtures fictícias.
- [ ] `network_mode: none` ou rede interna sem gateway; nenhuma rota para internet/host.
- [ ] `read_only`, usuário não-root, `cap_drop: ALL`, `no-new-privileges`, `pid`/`ipc` isolados.
- [ ] `tmpfs` de scratch limitado; `mem_limit`, `cpus`, `pids_limit`, timeout externo.
- [ ] Dependências disponíveis offline e revisadas (sem `postinstall` não auditado); sem
      `npm install`/`pip install` com rede.
- [ ] Comando registrado antes de rodar; saída capturada e redigida; hash gerado; bruto apagado.
- [ ] Ambiente descartado depois (container `--rm`; VM restaurada/apagada).

## 5. Depois de executar (evidência e relatório)

- Guarde em `evidencias/`: saída redigida + hash, comando exato, timestamp, imagem usada.
- Registre o resultado como **fato observado** (ex.: "teste X passou/falhou no sandbox, comando Y,
  hash Z"), nunca como "está seguro" — executar um teste não cobre os outros.
- Se o teste **não** pôde ser feito, escreva o fato exato que faltou e o plano seguro; não simule
  saída.
- Vinculação com selo: evidência de execução entra na lista `evidencias` do `selo.json` (Ref. 68)
  com seu SHA-256.
- Dados coletados de execução que contenham dado pessoal herdam deveres de LGPD (Ref. 18/67
  redação/retenção — template `redacao-retencao.md`).

## 6. Proibições (repetidas porque são onde mais se erra)

- Rodar `npm install`/`pip install`/build do alvo no host, com rede, sem container descartável.
- Montar `~`, `$HOME`, `.ssh`, `.aws`, `.npmrc`, `docker.sock` ou o repositório real dentro do
  sandbox em modo escrita.
- Usar segredo real (mesmo "só para testar login") — jamais.
- Testar contra endpoint de produção, staging compartilhado, identidade real ou dado de outro
  usuário (regra do `SKILL.md`).
- Baixar e executar amostra/binário/script de terceiro sem sandbox de malware dedicado e
  autorização (Ref. 27).
- Copiar payload/wordlist/web-shell para o relatório ou para o sandbox (Ref. 64).

## 7. Limites da receita

- Container compartilha o kernel do host: não é defesa suficiente contra kernel exploit; para alvo
  hostil real use VM/isolamento forte (gVisor/Firecracker/Kata) com snapshot.
- O template `templates/sandbox/*` não foi executado nem testado neste ambiente (sem runtime de
  containers); é receita a revisar no ambiente do dono. O `validate-gate` não testa sandbox.
- Isolamento não substitui autorização, contrato, lei ou responsabilidade do dono do sistema.
