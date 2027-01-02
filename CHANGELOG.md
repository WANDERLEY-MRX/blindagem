# Changelog

O que cada versão passa a pegar, cobrir ou decidir melhor para quem usa a Blindagem.

## 6.9.0 (2027-01-02)

- **Fonte 16, compliance determinístico:** as 30 skills de `vaquarkhan/compliance-agent-skills` (MIT, v1.6.3) entram em síntese própria nas Refs. 93–94 e na seção 26 do gate (F16-01 a F16-18), sem código de terceiro executado ou copiado. Aplicabilidade por sinal real, evidência com hash e procedência, barreira de redação antes do modelo e nunca "conforme" sem evidência; não é aconselhamento jurídico nem certifica conformidade.
- **Fluxos otimizados para o agente:** mapa canônico de fluxos na Ref. 88, gatilhos de compliance e casos de comportamento novos, para qualquer agente executar cada fluxo sem adivinhar etapa.
- Inclui o reforço da v6.8.1 (anexo DP-1 a DP-6 da Fonte 14).
- Cobertura conferível: 16 fontes, 94 referências, gate de 26 seções, 32 âncoras de frescor.

## 6.8.2 (2027-01-02)

- **Landing contando referência do jeito certo:** o contador da página somava arquivos numerados (93) em vez de números de referência distintos (92, porque o prefixo 70 tem dois arquivos), e um trecho da landing mostrava 93 contra 92 em todo o resto. O `sync-site` passa a contar prefixos distintos e o `validate-repo` passa a ler o `site-data.js` gerado, reprovando se versão, fontes, referências, seções do gate ou alvos do benchmark divergirem do declarado na skill. Divergência plantada reprova, provado em teste.
- Números preservados: 15 fontes, Refs. 01–92, gate de 25 seções, benchmark de 7 alvos, checklist WH de 87 itens e anexo DP-1 a DP-6.

## 6.8.1 (2027-01-02)

- **Profundidade por classe na metodologia web:** a Fonte 14 ganha seis bibliotecas de conferência em síntese própria do método de *The Web Application Hacker's Handbook* (Stuttard e Pinto): doze padrões de falha de lógica, seis categorias de controle de acesso, taxonomia de token de sessão, catálogo fonte-para-sink, modelos de fuzzing autorizado e ordem de canonicalização. O checklist de metodologia web cobra o anexo DP-1 a DP-6 com veredito e evidência por item; omitir reprova no validador.
- Números preservados: 15 fontes, Refs. 01–92, gate de 25 seções, benchmark de 7 alvos, checklist WH de 87 itens.

## 6.8.0 (2027-01-01)

- **Metodologia web WH-1 a WH-13:** o procedimento do capítulo 21 de *The Web Application Hacker's Handbook* (Stuttard e Pinto, 2ª ed., 2011), já citado na Fonte 14 como LC-05 e LC-06, vira checklist operacional em `templates/checklist-metodologia-web.md`: 13 frentes, 87 itens, um veredito e evidência por item, síntese própria sem texto copiado e itens de atualização marcados [2027]. O gate cobra o template preenchido na linha F14-08 quando há superfície web/API e o validador reprova item WH omitido, sem veredito ou sem evidência.
- **Benchmark de 7 alvos:** `target-07-logica-depuracao` prova a metodologia nova com falha de lógica em etapas e parâmetro de depuração exposto, classes que scanner sozinho costuma perder.
- Números da versão: 15 fontes, Refs. 01–92, gate de 25 seções, benchmark de 7 alvos.

## 6.7.0 (2026-12-28)

- **Fontes atualizadas contra os repositórios oficiais.** Fonte 1 Cloudflare recopiada no commit atual: 87 arquivos originais inertes com subpastas e manifesto SHA-256 conferido, textos novos de delegação, revisão de diff, defaults de framework, contexto da organização, threat model e revisão por unidade com linha própria no gate. Fonte 10 Claude-BugHunter recopiada: 483 arquivos, 88 skills, incluindo `hunt-crypto`. Fonte 12 com pins novos dos três scanners e quatro checagens novas no gate (F12-27 a F12-30): hooks/settings escondidos por nome, sandbox desligado em settings, taxonomia Cisco 2.2.0 e evasão em regra YARA de MCP.
- **Gate sem omissão:** pisos das seções 1 e 13 subiram com as linhas novas. Apagar linha nova reprova como qualquer outra.
- Números da versão: 15 fontes, Refs. 01–92, gate de 25 seções, benchmark de 6 alvos.

## 6.6.0 (2026-12-28)

- **Sem segurança seletiva:** o gate reprova omissão silenciosa em qualquer projeto. Apagar seção, fonte, referência ou linha reprova; tique sem evidência reprova; N/A copiado do template reprova; evidência repetida em bloco reprova. As 15 fontes e as Refs. 01–92 passam item por item, com um veredito e evidência com âncora por linha.
- **Perfil, findings, ledger e estado amarrados:** gatilhos com SIM/NÃO escolhido, bloco único por perfil, ledger sem unidade planejada, achado sem cobertura reprova, estado com as 15 fontes passadas.
- **Selo sem vácuo e rota da Fonte 14 corrigida:** estado e invariantes como evidência com hash, relatório citando perfil e cada achado confirmado, índice e manifesto apontando para os arquivos certos.
- Números da versão: 15 fontes, Refs. 01–92, gate de 25 seções, benchmark de 6 alvos.

## 6.5.2 (2026-12-28)

- **Release publicada não é substituída:** o workflow de release não usa mais `--clobber`. Se a tag já tem release, ele falha e a correção sai em tag nova, para o ZIP e o SHA-256 conferidos por quem baixou continuarem valendo (INV-01).
- **Template de CI no mesmo padrão do repositório:** Node 22, `persist-credentials: false` nos checkouts e `timeout-minutes` em cada job, com Actions pinadas por SHA. Quem copia o template não nasce mais fraco que o exemplo.
- **Data única da versão:** rodapé, JSON-LD, guia, sitemap e CITATION alinhados à data real da versão atual, com trava no validador do repositório para a divergência não voltar em silêncio.
- Números da versão: 15 fontes, Refs. 01–92, gate de 25 seções, benchmark de 6 alvos.

## 6.5.1 (2026-12-27)

- **Coerência provada, não só prometida:** números e versão velhos saíram das superfícies atuais (landing sem JavaScript, banners, READMEs, arquitetura, templates e benchmark) e o validador do repositório passou a reprovar número velho fora de histórico rotulado. Plantar 88 referências, gate de 21 seções ou versão anterior em superfície atual agora falha no CI.
- **Canal privado de vulnerabilidade** escrito sem condicional, com link direto, e issue em branco desligada: relato de falha não cai em issue pública por acidente.
- **Limite do GitHub Pages declarado** na página de validação: header HTTP e `frame-ancestors` não são configuráveis ali; a CSP vai via meta e o site não tem login nem formulário.
- Números da versão: 15 fontes, Refs. 01–92, gate de 25 seções, benchmark de 6 alvos.

## 6.5.0 (2026-12-27)

- A Fonte 14 trocou de natureza: saiu o cânone de 10 livros resumidos por capítulo, que não dá para testar, e entrou fonte primária conferida no alvo. OWASP WSTG/ASVS como método, CIS Benchmarks com valor esperado contra valor lido, MITRE ATT&CK/ATLAS com detecção testada, CISA KEV mandando na fila de correção e pesquisa pública defensiva com fonte nomeada.
- Conceito de livro só entra virando regra com prova: Anderson, Shostack, Stuttard e Pinto, Erickson em conceito defensivo, Schneier, Google SRE e Sotiropoulos em IA adversarial, cada um com regra, exemplo e contraexemplo. Nada de resumo de capítulo.
- Benchmark com 6 alvos: o alvo novo prova a camada nova, com preço decidido pelo cliente, cripto caseira, desvio de endurecimento sem dono e upload sem validação plantados.
- Coerência corrigida nas superfícies secundárias e template de CI com Actions pinadas por SHA, do jeito que a própria skill cobra.
- Cobertura conferível: 15 fontes, 92 referências, gate de 25 seções, 31 âncoras de frescor.

## 6.4.0 (2026-12-26)

- Correção só fecha com reteste: o caso que falhava roda de novo e não falha mais, e a regressão completa do escopo afetado roda junto. Testar tudo de novo, porque correção quebra vizinho.
- Tirar de vista não é fechar de vez: esconder o sintoma, suprimir erro, log ou alerta, ou desativar teste não fecha achado. Sem causa tratada, reteste verde e evidência registrada, o achado continua aberto.
- Gate com 23 seções: a seção nova cobra reteste e fechamento item a item (RT-01 a RT-08), e o validador do ciclo de vida exige `reteste` e `regressao` registrados para um achado virar `corrigido_validado`.
- Cobertura conferível: 15 fontes, 92 referências, gate de 25 seções, 31 âncoras de frescor.

## 6.3.0 (2026-12-26)

- Padrões públicos de agências traduzidos em regra de auditoria: NIST (CSF 2.0, SP 800-53, SSDF, Zero Trust), CISA (Secure by Design e catálogo KEV de vulnerabilidades exploradas), NSA (segurança de IA e MCP), FBI/IC3 (golpe, fraude e resposta) e MITRE (ATT&CK e ATLAS), cada um com fonte oficial e limite declarado. Referência técnica pública, sem endosso, selo ou parceria alegados.
- Gate com 22 seções: a seção nova cobra esses padrões item a item, e alegar endosso de agência reprova o relatório.
- Promessas conferidas uma a uma contra a prova existente, em [docs/PROMESSAS-E-PROVAS.md](docs/PROMESSAS-E-PROVAS.md). O que estava acima da prova foi corrigido no site e no README: benchmark é instrumento de medição sem número de precisão prometido, revisão independente é obrigatória em achado crítico e selo, e número de ilustração vem rotulado como ilustração.
- Governança escrita em [GOVERNANCE.md](GOVERNANCE.md) e procedência local dos arquivos da skill com `node tools/provenance.cjs` (caminho, tamanho e SHA-256, sem rede).
- Cobertura conferível: 15 fontes, 89 referências, gate de 22 seções, 31 âncoras de frescor.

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
