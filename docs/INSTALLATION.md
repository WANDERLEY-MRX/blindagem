# Instalação

A Blindagem usa o formato aberto Agent Skills: uma pasta com `SKILL.md`, referências, scripts, templates e exemplos. Mantenha a pasta inteira. Copiar só o `SKILL.md` quebra o protocolo.

## Um comando

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem
```

Escolha o agente e o escopo:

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

No Windows, troque `~/` pela sua pasta de usuário. Reinicie o agente se ele não detectar a skill nova.

## Conferir a instalação

```bash
node skills/blindagem/scripts/check-skill.cjs
```

Depois peça: `Use a skill blindagem e explique os perfis DIFF, STANDARD e DEEP sem auditar código ainda.`
