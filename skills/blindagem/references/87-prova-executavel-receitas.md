# Ref. 87 - Prova executável: receitas por stack (síntese própria)

> Receitas práticas para transformar a invariante da Ref. 86 em prova executável:
> teste de propriedade, fuzzing, concorrência e teste diferencial, em Node/TS,
> Python e PHP. Cada receita traz comando exato, critério de falha e o que registrar
> no selo (Ref. 68). Síntese própria para a v6.2.0.
>
> **Limite honesto:** prova executável mostra que a regra quebrou num caso concreto,
> ou que não quebrou nos casos tentados. Não prova que a regra nunca quebra. Tempo,
> corpus, semente e ambiente fazem parte do resultado e vão registrados.

## 0. Portão de segurança antes de qualquer receita

Estas receitas executam código. Por isso o portão vem antes da técnica:

- **Só com autorização no projeto auditado.** Escopo escrito, ambiente de teste,
  dado sintético. Sem autorização, a auditoria continua estática e o veredito reflete
  isso. Nenhuma receita desta ref autoriza executar nada por conta própria.
- **Sem executar código de terceiro.** Alvo de fuzzing, teste de propriedade e script
  de concorrência importam e rodam o código sob teste. Código de terceiro sem relação
  com a auditoria não entra, nem "só para ver".
- **Sandbox conforme a Ref. 69:** sem rede de produção, sem credencial real, banco de
  teste descartável, limite de tempo e de CPU por rodada, pasta de trabalho separada.
- **Sem instalar ferramenta sem autorização.** Os comandos abaixo supõem a ferramenta
  já presente nas dependências de desenvolvimento do projeto ou no sandbox aprovado.
  Se não estiver, registre a ausência como limite. Instalar pacote novo no projeto
  auditado é mudança no projeto, e mudança pede ordem do dono.
- **Corpus sem segredo real.** Entrada de fuzzing e de teste diferencial usa dado
  sintético. Achado com dado real dentro do corpus vira vazamento novo.
- **Condição de parada escrita antes:** tempo máximo, número de execuções, sinal de
  efeito fora do ambiente de teste. Bateu na condição, para e registra.

Antes das receitas, confira a regra escrita:

```bash
node scripts/validate-invariants.cjs invariantes.json
```

Saída esperada: `PASS:` com exit 0. `FAIL:` lista os motivos, um por linha. Regra que
não passa no validador não vira teste: primeiro arruma a regra.

## 1. Qual receita para qual modelo da Ref. 86

| Modelo (Ref. 86) | Receita principal | Critério de falha em uma frase |
|---|---|---|
| Invariante e quantificadores (seção 1) | Propriedade | Um caso sorteado quebra a afirmação |
| Autorização e herança (seção 2) | Propriedade com matriz de atores | Ator sem direito recebe permissão |
| Fluxo de dado e corte (seção 3) | Fuzzing e diferencial | Marcador chega ao destino sem corte |
| Máquina de estados (seção 4) | Propriedade sobre sequências | Transição proibida é aceita |
| Corrida e dupla submissão (seção 5) | Concorrência | Mais de um vencedor em uso único |
| Limites e complexidade (seção 7) | Fuzzing com timeout e medição | Entrada dentro do limite trava ou estoura |
| Parser diferencial (seção 8) | Diferencial | Dois leitores decidem diferente |

## 2. Teste de propriedade

A ideia: em vez de escrever casos um a um, você escreve a regra como afirmação e a
ferramenta sorteia centenas de casos procurando a quebra. Quando quebra, ela reduz o
caso ao menor contraexemplo que ainda quebra. Esse contraexemplo mínimo vira teste de
regressão fixo no projeto, com a semente registrada.

### Node/TS com fast-check

Pré-condição: `fast-check` já nas dependências de desenvolvimento e um runner de teste
do projeto (vitest, jest ou node:test). Arquivo de teste dentro do projeto auditado,
importando só código do próprio projeto.

```ts
import fc from "fast-check";
import { test, expect } from "vitest";
import { podeLerPedido } from "../src/autorizacao";

test("cliente nunca lê pedido de outro dono", () => {
  fc.assert(
    fc.property(
      fc.record({ id: fc.uuid(), papel: fc.constant("cliente") }),
      fc.record({ id: fc.uuid(), donoId: fc.uuid() }),
      (cliente, pedido) => {
        fc.pre(cliente.id !== pedido.donoId);
        expect(podeLerPedido(cliente, pedido)).toBe(false);
      }
    ),
    { numRuns: 500, seed: 20261224 }
  );
});
```

Comando exato:

```bash
npx vitest run test/propriedades.test.ts
```

Critério de falha: exit diferente de zero, ou a ferramenta imprime contraexemplo
reduzido. O contraexemplo é o achado provado. Guarde semente, número de execuções e o
caso mínimo.

### Python com Hypothesis

Pré-condição: `hypothesis` e `pytest` já no ambiente de teste do projeto.

```python
from hypothesis import given, settings, strategies as st
from app.autorizacao import pode_ler_pedido

cliente = st.fixed_dictionaries({"id": st.uuids(), "papel": st.just("cliente")})
pedido = st.fixed_dictionaries({"id": st.uuids(), "dono_id": st.uuids()})

@settings(max_examples=500, derandomize=True)
@given(cliente, pedido)
def test_cliente_nunca_le_pedido_de_outro(cliente, pedido):
    if str(cliente["id"]) == str(pedido["dono_id"]):
        return
    assert pode_ler_pedido(cliente, pedido) is False
```

Comando exato:

```bash
python -m pytest tests/test_propriedades.py -q
```

Critério de falha: teste vermelho com o exemplo falsificante impresso pelo Hypothesis.
`derandomize=True` fixa a sequência para repetir o mesmo sorteio. Sem ele, registre a
semente que a ferramenta imprimir.

### PHP com Eris e PHPUnit

Pré-condição: `giorgiosironi/eris` já nas dependências de desenvolvimento e PHPUnit
configurado no projeto.

```php
<?php
use Eris\Generator;
use Eris\TestTrait;
use PHPUnit\Framework\TestCase;

final class PropriedadeTest extends TestCase
{
    use TestTrait;

    public function testClienteNuncaLePedidoDeOutro(): void
    {
        $this->forAll(
            Generator\choose(1, 100000),
            Generator\choose(1, 100000)
        )->then(function (int $clienteId, int $donoId): void {
            if ($clienteId === $donoId) {
                $this->assertTrue(true);
                return;
            }
            $cliente = ['id' => $clienteId, 'papel' => 'cliente'];
            $pedido = ['id' => 1, 'dono_id' => $donoId];
            $this->assertFalse(podeLerPedido($cliente, $pedido));
        });
    }
}
```

Comando exato:

```bash
vendor/bin/phpunit --filter PropriedadeTest tests/PropriedadeTest.php
```

Critério de falha: PHPUnit vermelho com os valores sorteados que quebraram a afirmação.
Registre a semente impressa pela ferramenta para repetir o caso.

### Registro no selo (propriedade)

Regra testada (id da invariante), arquivo de teste, comando exato, semente, número de
casos, resultado e, se falhou, o contraexemplo mínimo em arquivo de evidência com
hash. Contraexemplo que virou teste de regressão: registre também o arquivo do teste
fixo.

## 3. Fuzzing

A ideia: alimentar o ponto de entrada (parser, validador, importador, busca) com
entrada gerada e mutada em volume, vigiando quebra: exceção não tratada, travamento,
tempo estourado, memória estourada ou invariante violada no resultado. Fuzzing sem
afirmação de segurança só acha crash. Com afirmação, acha quebra de regra: por exemplo,
"nenhuma entrada faz o caminho final sair da pasta base".

Regras da receita: alvo pequeno e direto na função sob teste, corpus inicial sintético
e pequeno, limite de execuções e de tempo por rodada, ambiente de teste isolado. O
alvo importa código do projeto auditado, então o portão da seção 0 vale inteiro.

### Node/TS com Jazzer.js

Pré-condição: `@jazzer.js/core` já nas dependências de desenvolvimento.

```js
// fuzz/alvo-caminho.js - alvo sintético sobre função do próprio projeto.
const { resolverCaminhoSeguro } = require("../src/arquivos");

module.exports.fuzz = function (dados) {
  const entrada = dados.toString("utf8");
  const caminho = resolverCaminhoSeguro("/srv/uploads", entrada);
  if (caminho !== null && !caminho.startsWith("/srv/uploads/")) {
    throw new Error("caminho escapou da pasta base: " + entrada);
  }
};
```

Comando exato:

```bash
npx jazzer fuzz/alvo-caminho.js --sync -runs=100000
```

Critério de falha: a ferramenta para com erro, grava a entrada que quebrou ou acusa
timeout. A entrada gravada é a evidência. Rode de novo só com ela para confirmar antes
de reportar.

### Python com Atheris

Pré-condição: `atheris` já no ambiente de teste (ambiente Linux de sandbox).

```python
import atheris
import sys

with atheris.instrument_imports():
    from app.arquivos import resolver_caminho_seguro

def alvo(dados: bytes) -> None:
    entrada = dados.decode("utf-8", errors="ignore")
    caminho = resolver_caminho_seguro("/srv/uploads", entrada)
    assert caminho is None or caminho.startswith("/srv/uploads/")

atheris.Setup(sys.argv, alvo)
atheris.Fuzz()
```

Comando exato:

```bash
python fuzz/alvo_caminho.py -runs=100000
```

Critério de falha: exceção, assert quebrado, timeout ou crash com a entrada gravada em
arquivo pela ferramenta. Confirme a entrada sozinha antes de virar achado.

### PHP com php-fuzzer

Pré-condição: `nikic/php-fuzzer` já nas dependências de desenvolvimento. O alvo
devolve uma função que recebe a entrada como texto.

```php
<?php
// fuzz/alvo-caminho.php - alvo sintético sobre função do próprio projeto.
require __DIR__ . '/../vendor/autoload.php';

return function (string $entrada): void {
    $caminho = resolverCaminhoSeguro('/srv/uploads', $entrada);
    if ($caminho !== null && !str_starts_with($caminho, '/srv/uploads/')) {
        throw new RuntimeException('caminho escapou da pasta base');
    }
};
```

Comando exato:

```bash
vendor/bin/php-fuzzer fuzz fuzz/alvo-caminho.php fuzz/corpus
```

Critério de falha: a ferramenta reporta erro ou timeout e guarda a entrada no corpus
de quebras. Confira a ajuda da versão instalada no sandbox antes da rodada longa e
registre a versão usada. Entrada que quebra vira teste de regressão determinístico.

### Registro no selo (fuzzing)

Alvo, corpus inicial (quantidade e hash), comando exato, limite de execuções e de
tempo, duração real, resultado e arquivo da entrada que quebrou, quando houver, com
hash. Rodada sem quebra registra o tamanho do esforço: execuções feitas e tempo. Sem
esse número, "fuzzing passou" não quer dizer nada.

## 4. Concorrência: corrida e dupla submissão

A ideia: disparar a mesma operação muitas vezes ao mesmo tempo, contra instância de
teste do projeto auditado, e contar vencedores. Para recurso de uso único, vencedor
tem de ser exatamente um. Para saldo e estoque, o estado final tem de ser um estado
que alguma ordem sequencial produziria (Ref. 86, seção 5).

Desenho da receita, igual nas três stacks:

1. Prepare o dado sintético do zero a cada rodada: um cupom novo, uma conta com saldo
   conhecido, um item de estoque. Rodada que reusa dado da anterior não prova nada.
2. Solte N tentativas juntas, com largada sincronizada quando a stack permitir. N
   entre 10 e 50 costuma bastar para expor ler-decidir-gravar sem trava.
3. Conte respostas de sucesso e releia o estado final no banco de teste.
4. Repita algumas rodadas. Corrida é probabilística: uma rodada limpa não fecha a
   questão, e o registro diz quantas rodadas rodaram.
5. Para dupla submissão, repita com a mesma chave de idempotência e confira efeito
   uma vez só e mesma resposta.

### Node/TS

Script de teste do próprio projeto, apontando para a instância de teste local. A URL
vem de variável de ambiente do ambiente de teste, nunca de produção.

```js
// test/concorrencia.cjs - uso único sob tentativas simultâneas.
"use strict";
const base = process.env.BASE_TESTE; // ex.: http://127.0.0.1:3001
if (!base) throw new Error("defina BASE_TESTE para a instância de teste");

async function aplicarCupom(codigo) {
  const r = await fetch(`${base}/api/cupons/aplicar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ codigo, pedidoId: "pedido-teste" }),
  });
  return r.status;
}

(async () => {
  const codigo = `CUPOM-TESTE-${Date.now()}`;
  await fetch(`${base}/api/teste/cupons`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ codigo, percentual: 10 }),
  });
  const status = await Promise.all(
    Array.from({ length: 20 }, () => aplicarCupom(codigo))
  );
  const vencedores = status.filter((s) => s === 200).length;
  console.log(`vencedores=${vencedores} de ${status.length}`);
  if (vencedores !== 1) process.exit(1);
})();
```

Comando exato:

```bash
BASE_TESTE=http://127.0.0.1:3001 node test/concorrencia.cjs
```

Critério de falha: `vencedores` diferente de 1, ou estado final com mais de uma
aplicação registrada. Zero vencedores também reprova: a operação legítima tem de
passar uma vez.

### Python

Com `pytest` e cliente HTTP já presentes no ambiente de teste. Threads bastam para
soltar as tentativas juntas contra a instância local.

```python
import os
from concurrent.futures import ThreadPoolExecutor
import httpx

BASE = os.environ["BASE_TESTE"]  # ex.: http://127.0.0.1:8001

def aplicar(codigo: str) -> int:
    r = httpx.post(f"{BASE}/api/cupons/aplicar",
                   json={"codigo": codigo, "pedido_id": "pedido-teste"},
                   timeout=10)
    return r.status_code

def test_cupom_uso_unico_sob_concorrencia(cupom_novo):
    with ThreadPoolExecutor(max_workers=20) as pool:
        status = list(pool.map(aplicar, [cupom_novo] * 20))
    assert status.count(200) == 1, f"vencedores: {status.count(200)}"
```

Comando exato:

```bash
BASE_TESTE=http://127.0.0.1:8001 python -m pytest tests/test_concorrencia.py -q
```

Critério de falha: assert de vencedores quebrado, ou estado final relido com efeito
dobrado. A fixture `cupom_novo` cria o cupom sintético e limpa depois, no banco de
teste.

### PHP

Script com `curl_multi` soltando as tentativas juntas, ou o mesmo desenho dentro de um
teste PHPUnit do projeto. Sem dependência nova: `curl_multi` é da extensão curl comum.

```php
<?php
// tests/concorrencia.php - uso único sob tentativas simultâneas.
$base = getenv('BASE_TESTE'); // ex.: http://127.0.0.1:8081
if (!$base) { fwrite(STDERR, "defina BASE_TESTE\n"); exit(2); }
$codigo = 'CUPOM-TESTE-' . time();

$mh = curl_multi_init();
$handles = [];
for ($i = 0; $i < 20; $i++) {
    $ch = curl_init($base . '/api/cupons/aplicar');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode(['codigo' => $codigo, 'pedidoId' => 'pedido-teste']),
    ]);
    curl_multi_add_handle($mh, $ch);
    $handles[] = $ch;
}
do { curl_multi_exec($mh, $rodando); curl_multi_select($mh); } while ($rodando > 0);

$vencedores = 0;
foreach ($handles as $ch) {
    if (curl_getinfo($ch, CURLINFO_RESPONSE_CODE) === 200) $vencedores++;
}
echo "vencedores={$vencedores} de 20\n";
exit($vencedores === 1 ? 0 : 1);
```

Comando exato:

```bash
BASE_TESTE=http://127.0.0.1:8081 php tests/concorrencia.php
```

Critério de falha: exit 1 com vencedores diferente de 1, confirmado relendo o estado
final. Registre quantas instâncias da aplicação estavam rodando: trava em memória
passa com uma instância e falha com duas, e o registro precisa dizer qual era o caso.

### Registro no selo (concorrência)

Operação testada, N tentativas, número de rodadas, número de instâncias, comando
exato, vencedores por rodada e estado final relido. Falha vira achado com a rodada
que quebrou reproduzida e registrada. Sucesso registra o esforço: rodadas limpas e N.

## 5. Teste diferencial

A ideia: passar a mesma entrada por dois leitores e comparar a decisão. Os pares que
importam em segurança: validador contra uso real, implementação antiga contra nova,
parser da aplicação contra parser do serviço seguinte, forma crua contra forma
canônica (Ref. 86, seção 8). Divergência cosmética, como ordem de campos, não é
achado. Divergência em decisão de segurança é: aceita contra recusa, dono A contra
dono B, caminho dentro contra fora da pasta, estado final diferente.

Corpus: lista de entradas sintéticas, uma por linha ou em arquivo JSON, cobrindo as
variantes do terreno: codificação simples e dupla, caixa alta e baixa, espaços,
Unicode composto e decomposto, chave duplicada, número no limite e acima dele.

### Node/TS

```js
// test/diferencial.cjs - validador e uso têm de decidir igual.
"use strict";
const fs = require("fs");
const { validarCaminho } = require("../src/validacao");
const { resolverCaminhoSeguro } = require("../src/arquivos");

const corpus = fs.readFileSync("test/corpus-caminhos.txt", "utf8")
  .split("\n").filter(Boolean);
let divergencias = 0;
for (const entrada of corpus) {
  const aceito = validarCaminho(entrada);
  const resolvido = resolverCaminhoSeguro("/srv/uploads", entrada);
  const dentro = resolvido !== null && resolvido.startsWith("/srv/uploads/");
  if (aceito !== dentro) {
    divergencias++;
    console.log(`DIVERGE entrada=${JSON.stringify(entrada)} aceito=${aceito} dentro=${dentro}`);
  }
}
console.log(`divergencias=${divergencias} de ${corpus.length}`);
process.exit(divergencias === 0 ? 0 : 1);
```

Comando exato:

```bash
node test/diferencial.cjs
```

Critério de falha: qualquer linha `DIVERGE`, ou seja, entrada que o validador aceita e
o uso resolve fora do permitido, ou o contrário com impacto de segurança. Reduza a
entrada ao menor caso que ainda diverge e guarde no corpus de regressão.

### Python

```python
import json
from app.validacao import validar_caminho
from app.arquivos import resolver_caminho_seguro

def test_validador_e_uso_decidem_igual():
    corpus = json.load(open("tests/corpus_caminhos.json", encoding="utf-8"))
    divergencias = []
    for entrada in corpus:
        aceito = validar_caminho(entrada)
        resolvido = resolver_caminho_seguro("/srv/uploads", entrada)
        dentro = resolvido is not None and resolvido.startswith("/srv/uploads/")
        if aceito != dentro:
            divergencias.append(entrada)
    assert divergencias == [], f"divergências: {divergencias}"
```

Comando exato:

```bash
python -m pytest tests/test_diferencial.py -q
```

Critério de falha: assert com a lista de entradas divergentes. Cada uma é candidata a
achado de parser diferencial, depois de confirmar o efeito no destino real.

### PHP

```php
<?php
// tests/diferencial.php - validador e uso têm de decidir igual.
require __DIR__ . '/../vendor/autoload.php';

$corpus = json_decode(file_get_contents(__DIR__ . '/corpus-caminhos.json'), true);
$divergencias = 0;
foreach ($corpus as $entrada) {
    $aceito = validarCaminho($entrada);
    $resolvido = resolverCaminhoSeguro('/srv/uploads', $entrada);
    $dentro = $resolvido !== null && str_starts_with($resolvido, '/srv/uploads/');
    if ($aceito !== $dentro) {
        $divergencias++;
        echo 'DIVERGE entrada=' . json_encode($entrada) . "\n";
    }
}
echo "divergencias={$divergencias} de " . count($corpus) . "\n";
exit($divergencias === 0 ? 0 : 1);
```

Comando exato:

```bash
php tests/diferencial.php
```

Critério de falha: exit 1 com pelo menos uma divergência em decisão de segurança.
Divergência só de formatação, sem mudança de decisão, registra como observação e não
como achado.

### Registro no selo (diferencial)

Par comparado, corpus (quantidade de entradas e hash do arquivo), comando exato,
divergências encontradas com a menor entrada de cada classe e o efeito confirmado no
destino. Corpus que cresce com cada achado vira patrimônio da auditoria: registre a
versão do corpus usada.

## 6. Registro no selo: o bloco mínimo de qualquer receita

Toda rodada, passe ou falhe, deixa o mesmo bloco de registro na pasta da auditoria.
Sem esse bloco, a prova não entra no selo (Ref. 68), porque ninguém consegue repetir
o que foi feito.

| Campo | O que escrever |
|---|---|
| Receita | propriedade, fuzzing, concorrência ou diferencial |
| Invariante | id da regra em `invariantes.json` que a receita testa |
| Alvo | arquivo e função ou rota do projeto auditado |
| Comando exato | a linha inteira, com variáveis de ambiente de teste |
| Ambiente | stack e versões, número de instâncias, banco de teste |
| Esforço | casos, execuções, N tentativas, rodadas, tempo limite e tempo real |
| Semente | quando a ferramenta sorteia, a semente da rodada |
| Resultado | PASS ou FAIL, com o critério de falha da receita |
| Evidência | arquivo do contraexemplo ou da entrada que quebrou, com SHA-256 |
| Limite | o que a rodada não cobre: tempo curto, uma instância só, corpus pequeno |

Hash da evidência, com ferramenta comum do sistema:

```bash
sha256sum evidencias/contraexemplo-cupom.json
```

E o manifesto do selo aponta para o arquivo, no formato que a Ref. 68 já define:

```json
{ "arquivo": "evidencias/contraexemplo-cupom.json", "sha256": "<hash calculado>" }
```

Fechamento honesto de cada receita, para copiar no relatório: o que foi tentado, com
qual esforço, o que quebrou ou não quebrou, e o que continua sem prova. Contraexemplo
encontrado e reduzido vale mais que mil casos verdes sem registro. E nenhuma rodada
destas receitas, por maior que seja, transforma "não quebrou no teste" em "é seguro".
