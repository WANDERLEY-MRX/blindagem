# Ref. 77 — Fonte 12: segurança de agentes, skills e MCP

> Síntese própria a partir de NVIDIA/SkillSpector (commit `94770978f4a3d2301cc5aced8063e926f143a0b7`, Apache-2.0, 645 arquivos), Cisco skill-scanner (`8ca4e5a880ac2b284870ea0470a352650c274d2c`, Apache-2.0, 817 arquivos) e Cisco mcp-scanner (`f792cb7e9d24ef3600f853c6ccc2a23323f84437`, Apache-2.0, 498 arquivos), pins atualizados em 2026-12-28. Padrão da fonte: síntese + catálogo (Ref. 78); scanner executável não entra como ferramenta ativa, nenhuma dependência é baixada, nenhuma chave é usada e nada é enviado a provedor.

## Princípios convergentes das três fontes

1. **Skill é código + instrução:** auditar os dois. Markdown também executa — via agente.
2. **Sem achado não é seguro:** os três scanners declaram cobertura incompleta; resultado limpo é ausência de padrão conhecido, não garantia.
3. **Camadas:** padrão/assinatura (YAML/YARA), AST e fluxo de dados, semântica/LLM como juiz, decisão tipada; nenhuma camada sozinha basta — regras sozinhas pegam fração pequena das skills maliciosas (medição Cisco).
4. **Menor privilégio de ferramenta:** MCP e skill declaram o mínimo; permissão ampla sem necessidade é achado.
5. **Envenenamento de ferramenta:** descrição de tool MCP pode carregar instrução oculta para o agente (tool poisoning); descrição é superfície de ataque.
6. **Memória e contexto são alvo:** envenenamento de memória, vazamento de system prompt e gatilhos de ativação entram no modelo de ameaça.
7. **Supply chain de skill:** origem, pinagem, hash, dependência e redirecionamento de fonte fazem parte da auditoria.
8. **Supressão auditável:** exceção registrada com dono e prazo; supressão silenciosa é achado.

9. **Superfície escondida por nome:** hooks e settings em variante de caixa ou normalização Unicode, plugin aninhado ou nomeado em marketplace e settings que desligam sandbox são superfície de execução, não detalhe de formatação.
10. **Achado mapeado ou declarado:** taxonomia com código válido ou declaração de não mapeado. Código inventado é pior que ausência de código.
11. **Evasão de regra:** código ANSI, espaço sósia e alternativa morta em regra de detecção são defeito da regra, tratado como cobertura incompleta.

## Aplicação na Blindagem

- Auditar skill/MCP de terceiro antes de instalar ou recomendar: inventário, leitura estática, catálogo da Ref. 78 linha a linha, veredito com limite declarado.
- Nunca rodar o scanner de terceiro como prova única; se o usuário quiser rodar, é decisão dele, fora da Blindagem, com chave dele.
- Relação: Ref. 61 (agentes/LLM), Ref. 64 (framework agêntico), Fonte 5 (Trail of Bits) e esta fonte fecham o eixo agente.
