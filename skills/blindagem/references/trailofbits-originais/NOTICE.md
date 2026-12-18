# Atribuição — Trail of Bits Skills

Este diretório contém uma cópia de referência do repositório **Trail of Bits Skills**:

- **Obra original:** Trail of Bits Skills (`trailofbits/skills`)
- **URL:** https://github.com/trailofbits/skills
- **Commit copiado:** `149d7b21f4067765b82e67029730b42d228ef4b4` (2026-12-10)
- **Licença original:** Creative Commons Attribution-ShareAlike 4.0 International (CC-BY-SA-4.0)
- **Texto da licença:** `LICENSE-CC-BY-SA-4.0.txt` (cópia do `LICENSE` do repositório original)
- **Autor da obra original:** Trail of Bits
- **Alterações feitas nesta cópia:** nenhuma no conteúdo dos arquivos originais. Foram adicionados apenas este `NOTICE.md`, o `INDICE-ORIGINAIS.md`, a cópia da licença (`LICENSE-CC-BY-SA-4.0.txt`) e o `MANIFEST.sha256` com os hashes SHA-256 dos arquivos. Três arquivos de instrução foram **renomeados** para evitar auto-carregamento pelo harness, sem alteração de conteúdo: `AGENTS.md` → `AGENTS-original.md`, `CLAUDE.md` → `CLAUDE-original.md` e `plugins/c-review/AGENTS.md` → `plugins/c-review/AGENTS-original.md`. A pasta `.git` não foi copiada.

## Como a blindagem usa este material

1. Os arquivos são **referência de detalhe** (Fonte 5), não regra que derrube o `SKILL.md` da blindagem. Onde houver conflito, vale a precedência da blindagem.
2. As skills originais são escritas para o formato de plugin do Claude Code (agents, workflows, commands, `allowed-tools`). A blindagem **não importa** essa orquestração: o método foi sintetizado nas Refs. 42–50 e adaptado ao fluxo de 6 fases, ao gate USO TOTAL e ao OpenCode.
3. Nenhum script, workflow, agente ou comando desta pasta é executado automaticamente. Execução de código de terceiro segue a regra da blindagem: só com autorização, sandbox e os controles da seção "Segurança de execução" do `SKILL.md`.
4. Os arquivos `SKILL.md` dentro de `plugins/**/skills/**/SKILL.md` são texto de referência. Eles não estão na raiz de uma pasta de skill da blindagem e não são carregados como skills ativas pelo OpenCode; a descoberta de skills varre `<raiz-de-skills>/<nome>/SKILL.md`, não recursivamente dentro de `references/`.

## Licença e compartilhamento

A blindagem aceita os termos da CC-BY-SA-4.0 para o material derivado do Trail of Bits. Em resumo:

- **Atribuição:** é obrigatório dar crédito ao Trail of Bits, indicar a licença e apontar as alterações (feito aqui e no `README.md` da blindagem).
- **CompartilhaIgual (ShareAlike):** se a blindagem for distribuída com conteúdo adaptado do Trail of Bits, a obra derivada deve ser compartilhada sob a CC-BY-SA-4.0 (ou licença compatível). Uso pessoal, sem distribuição, não aciona essa obrigação.
- **Sem garantias:** a licença original não oferece garantias; o material é usado como referência metodológica.

Isto não é parecer jurídico. Para publicação comercial ou redistribuição, confirme os termos na fonte oficial: https://creativecommons.org/licenses/by-sa/4.0/

## Proveniência de terceiros dentro do repositório original

Alguns skills do Trail of Bits citam ou adaptam material de terceiros. Exemplos:

- `vulnerability-triage-brocards` — brocards adaptados de William Woodruff (`vulnbrocards.com`, 2026), citados no próprio `SKILL.md` original.
- `testing-handbook-skills` — material derivado do Testing Handbook (`appsec.guide`), citado no README do plugin original.

Os avisos e links originais foram preservados nos arquivos copiados. Antes de reutilizar esses trechos fora da blindagem, confira os termos da fonte citada. Na síntese das Refs. 42–50, a blindagem referencia esses métodos e dá o crédito; não copia blocos extensos de terceiros.
