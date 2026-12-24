# Changelog

O que cada versão passa a pegar, cobrir ou decidir melhor para quem usa a Blindagem.

## 6.2.0 (2026-12-24)

- A regra vem antes do achado: cada achado nasce de uma regra escrita, e o que não quebra regra nenhuma não vira alarme no seu relatório.
- Prova executável quando dá para executar: em vez de só descrever o ataque, a auditoria mostra a prova rodando, e você confere com os próprios olhos.
- Os princípios da defesa escritos em um lugar só, no [manifesto](MANIFESTO.md): por que um erro concede o acesso e por que a defesa precisa acertar sempre.
- Benchmark maior, com 5 alvos sintéticos: a skill mede os próprios acertos e erros em mais casos, e o limite dela fica mais fácil de enxergar.
- Cobertura conferível: 15 fontes, 88 referências, gate de 21 seções. Item em branco reprova a auditoria, então "completa" quer dizer cada parte marcada.

## 6.1.0 (2026-12-18)

- Sua stack entra na mira pelo nome: a revisão web de Luiz Siqueira vira caça às falhas típicas de PHP/Laravel, Node, Python e LLM/RAG, com checklist no gate.
- Cobertura conferível: 15 fontes, 85 referências, gate de 20 seções. Item em branco reprova a auditoria, então "completa" quer dizer cada parte marcada.
- As regras de OWASP e Snyk que você já seguia continuam atuais: a conferência não achou mudança nem item faltando.

## 6.0.0 (2026-12-18)

- Supabase pela fonte oficial: erro de RLS, autenticação e policy que expõe a tabela é caçado com a orientação de quem faz a plataforma.
- Agente, skill e MCP viram superfície auditada: ferramenta poderosa demais e prompt que manda no agente entram na caça.
- Qualidade separada de vulnerabilidade (8 pontos): código feio não vira alarme, e você corrige primeiro o que um atacante usaria.
- Dez livros aplicados livro a livro trazem o olhar de quem ataca e de quem usa para a decisão de corrigir ou aceitar o risco.
- Claude-BugHunter completo na caça. São 14 fontes, 83 referências, gate de 19 seções.

## 5.1.0 (2026-12-18)

- Ataque fora do roteiro web comum entra no mapa: a coleção ofensiva (191 skills, 10 domínios) cobre classes que uma lista curta esquece.
- Catálogo de 818 skills conferido contra o original, sem copiar o corpo delas: mapa amplo, sem texto de terceiro executando na sua máquina.
- O que cada fonte cobre e não cobre fica registrado na referência 73. Lacuna conhecida aparece escrita.
- São 9 fontes e 73 referências, cada domínio ofensivo marcado no gate.

## 5.0.0 (2026-12-18)

- Achado vira decisão: prova exige traço do ataque, o não validado fica separado e a correção só fecha com nova varredura.
- Selo só após revisão independente, com evidências. Nada de selo que a própria auditoria se deu.
- A skill mede os próprios erros: benchmark cego, frescor das normas e validadores mostram acerto, erro e regra velha.
- Resumo para quem decide, plano de correção e autorização de escopo prontos: quem aprova o deploy lê consequência e risco.
- Formato aberto Agent Skills: você inspeciona tudo e roda os validadores antes de confiar.

Histórico completo da skill em [`skills/blindagem/CHANGELOG.md`](skills/blindagem/CHANGELOG.md).
