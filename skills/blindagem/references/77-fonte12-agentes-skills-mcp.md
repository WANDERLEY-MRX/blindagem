# Ref. 77 — Fonte 12: segurança de agentes, skills e MCP

> Síntese própria a partir de NVIDIA/SkillSpector (commit `c41a67a6e4a1832d0af964e4880f3f930863f602`, 2026-12-18, Apache-2.0, 645 arquivos), Cisco skill-scanner (`86d13d3c8d77e8fbf7f1d9890dbc31528ecdb5b7`, 2026-12-07, Apache-2.0, 815 arquivos) e Cisco mcp-scanner (`2c9f29a2265ae99c6e6d56f761adca0eba9b64bc`, 2026-12-15, Apache-2.0, 495 arquivos). Padrão da fonte: síntese + catálogo (Ref. 78); scanner executável não entra como ferramenta ativa, nenhuma dependência é baixada, nenhuma chave é usada e nada é enviado a provedor.

## Princípios convergentes das três fontes

1. **Skill é código + instrução:** auditar os dois. Markdown também executa — via agente.
2. **Sem achado não é seguro:** os três scanners declaram cobertura incompleta; resultado limpo é ausência de padrão conhecido, não garantia.
3. **Camadas:** padrão/assinatura (YAML/YARA), AST e fluxo de dados, semântica/LLM como juiz, decisão tipada; nenhuma camada sozinha basta — regras sozinhas pegam fração pequena das skills maliciosas (medição Cisco).
4. **Menor privilégio de ferramenta:** MCP e skill declaram o mínimo; permissão ampla sem necessidade é achado.
5. **Envenenamento de ferramenta:** descrição de tool MCP pode carregar instrução oculta para o agente (tool poisoning); descrição é superfície de ataque.
6. **Memória e contexto são alvo:** envenenamento de memória, vazamento de system prompt e gatilhos de ativação entram no modelo de ameaça.
7. **Supply chain de skill:** origem, pinagem, hash, dependência e redirecionamento de fonte fazem parte da auditoria.
8. **Supressão auditável:** exceção registrada com dono e prazo; supressão silenciosa é achado.

## Aplicação na Blindagem

- Auditar skill/MCP de terceiro antes de instalar ou recomendar: inventário, leitura estática, catálogo da Ref. 78 linha a linha, veredito com limite declarado.
- Nunca rodar o scanner de terceiro como prova única; se o usuário quiser rodar, é decisão dele, fora da Blindagem, com chave dele.
- Relação: Ref. 61 (agentes/LLM), Ref. 64 (framework agêntico), Fonte 5 (Trail of Bits) e esta fonte fecham o eixo agente.
