# Referência 26 — DFIR e Forense Digital: evidência, cadeia de custódia e linha do tempo

**Nível: Triagem** — esta referência é a triagem da blindagem em DFIR e forense digital: primeira passada com profundidade operacional padrão, limitada ao checklist abaixo. Ela orienta, nomeia limites e manda escalar (bloco final); não é a profundidade completa do domínio, não substitui o especialista nem o processo formal dele, e sozinha não sustenta um `confirmed` fora de AppSec sem evidência reforçada registrada.

## Quando usar
Depois que o incidente é confirmado (a Ref. 23 fez a contenção) e é preciso **provar o que aconteceu**: extensão do comprometimento, causa raiz, suporte a decisão legal/seguro/LGPD ou resposta a autoridade. Esta ref cuida da evidência e da análise — não repete contenção nem comunicação da Ref. 23.

## Checklist executável
1. **Congelar antes de limpar:** nenhuma reinstalação ou "faxina" antes de coletar o volátil. Ordem de volatilidade: memória e processos/conexões em execução, depois disco, depois logs remotos e nuvem.
2. **Coletar com integridade:** trabalhar sobre **cópia/imagem**, nunca sobre o original; hash SHA-256 na coleta, registrado. Ferramentas consolidadas: Volatility 3 (memória), KAPE/Plaso (coleta e super-timeline), Hayabusa (eventos Windows), Autopsy/FTK Imager (disco) — versão e comando anotados.
3. **Cadeia de custódia desde o minuto zero:** por item — o quê, de onde, quem coletou, quando (com fuso), hash, onde está guardado; cada transferência entra no registro. Evidência sem custódia perde valor probatório; declarar a lacuna se existir.
4. **Guardar isolado:** repositório de acesso restrito, somente leitura quando possível, fora do ambiente comprometido; acesso à evidência também é logado.
5. **Linha do tempo única:** fundir auth/provedor, sistema, arquivos e rede numa cronologia só, com fonte citada por evento. Divergência de relógio/fuso é registrada, não "ajustada" em silêncio.
6. **Responder, nesta ordem:** vetor de entrada, primeira ação do adversário, persistência, contas/ativos tocados, dados acessados/exfiltrados (com evidência, não suposição), último rastro. Sem evidência = "não estabelecido".
7. **Separar fato, inferência e desconhecido** em cada conclusão — o padrão de evidência da Ref. 01 aplicado à forense.
8. **Relatório forense próprio:** escopo, método, ferramentas/versões, inventário com hashes, linha do tempo, conclusões e limitações. Anexo do relatório da auditoria, não substituto.

## Mapeamento de frameworks
- **NIST CSF 2.0:** **Respond (RS)** (análise do incidente); conclusões alimentam **Recover (RC)** e **Govern (GV)**.
- **MITRE ATT&CK:** sequência do adversário reconstruída por táticas/técnicas observadas (pelo nome; ID só se conferido).
- **MITRE D3FEND:** categoria **Detect** (análise de artefatos) como base das contramedidas recomendadas — sem inventar ID.

## Limites de segurança
- Só sistemas/dados do usuário ou com autorização escrita; evidência de terceiro só via processo legal/autoridade.
- Nunca executar arquivo suspeito da evidência "para confirmar" — amostra é Ref. 27, em sandbox.
- Evidência tem dado pessoal e segredo: acesso mínimo, sem copiar conteúdo sensível ao relatório além do necessário (Ref. 18).

## Como entra no relatório
- Fato estabelecido com evidência íntegra (hash + custódia) sustenta **`confirmed`** na taxonomia-mestra do SKILL.md.
- Conclusão dependente de artefato inacessível (log rotacionado, disco reinstalado) = **`needs_validation`**, nomeando o que falta.
- Hipótese de vetor/cronologia refutada pela linha do tempo = **`rejected`**, com o evento que a refuta citado.

## Limites desta triagem
- **O que esta triagem prova:** que a evidência coletada tem hash SHA-256, cadeia de custódia e linha do tempo documentadas, e que cada conclusão se limita ao que essa evidência sustenta (fato, inferência e desconhecido separados).
- **O que esta triagem NÃO prova:** causa raiz ou extensão total do comprometimento quando faltam artefatos (log rotacionado, disco reinstalado, volátil perdido). Também não garante valor probatório em juízo: isso depende de perícia formal e do processo legal.
- **Quando parar e escalar:** quando o caso for para autoridade, seguro, disputa legal ou exigir perícia certificada — parar de manipular, preservar a evidência como está e envolver perito DFIR formal e o jurídico. Análise profunda de amostra encontrada na evidência é Ref. 27, em sandbox.
