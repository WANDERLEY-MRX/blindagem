# Instalação

Um comando e o seu agente ganha a Blindagem inteira: método, 15 fontes, 89 referências, gate de 22 seções e validadores. Instale a pasta completa. Copiar só o `SKILL.md` deixa a auditoria sem as referências que ela precisa conferir, e o protocolo quebra.

## Um comando

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem
```

Escolha o agente e o escopo. Global vale para todos os seus projetos. No projeto atual, a skill fica só naquele repositório:

```bash
# Claude Code, global
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a claude-code -g

# Codex, projeto atual
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a codex

# Cursor, projeto atual
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a cursor

# OpenCode, global
npx skills add WANDERLEY-MRX/blindagem --skill blindagem -a opencode -g
```

## Manual

Prefere ver o que está instalando antes? Clone e copie você mesmo:

```bash
git clone https://github.com/WANDERLEY-MRX/blindagem.git
```

Copie `blindagem/skills/blindagem/` para a pasta de skills do seu agente:

| Agente | Projeto | Global |
|---|---|---|
| Claude Code | `.claude/skills/blindagem/` | `~/.claude/skills/blindagem/` |
| Codex | `.agents/skills/blindagem/` | `~/.agents/skills/blindagem/` |
| Cursor | `.agents/skills/blindagem/` | `~/.cursor/skills/blindagem/` |
| OpenCode | `.agents/skills/blindagem/` | `~/.config/opencode/skills/blindagem/` |

No Windows, troque `~/` pela sua pasta de usuário. Se o agente não detectar a skill nova, reinicie o agente.

## Conferir a instalação

Confira antes da primeira auditoria se a cópia chegou íntegra:

```bash
node skills/blindagem/scripts/check-skill.cjs
```

Depois peça: `Use a skill blindagem e explique os perfis DIFF, STANDARD e DEEP sem auditar código ainda.` Se o agente explicar os três perfis, a skill carregou.
