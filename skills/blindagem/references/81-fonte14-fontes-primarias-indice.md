# Ref. 81 — Fonte 14: fontes primárias testáveis e conceitos que viram regra (índice e limites)

> A Fonte 14 trocou de natureza na v6.5.0. Saiu o cânone de 10 livros resumidos
> por capítulo, conhecimento de segunda mão que não dá para testar. Entrou o que
> se confere no alvo: fonte primária com procedimento repetível e conceito de
> livro só quando vira regra verificável, com autor e obra nomeados. Nada de
> resumo de capítulo, nada de texto copiado, nada de endosso de agência, empresa
> ou autor. Citar a fonte significa só isto: o controle pode ser rastreado até
> ela e testado de novo.

## O que a Fonte 14 cobre (F14-01 a F14-10 no gate)

| Linha | Bloco | Referência |
|---|---|---|
| F14-01 | OWASP WSTG/ASVS como método: requisito com ID, nível e prova (FP-01 a FP-03) | Ref. 82 |
| F14-02 | CIS Controls v8 e Benchmarks: inventário, valor esperado contra valor lido, desvio com dono (FP-04 a FP-06) | Ref. 82 |
| F14-03 | MITRE ATT&CK/ATLAS: detecção testada e superfície de IA (FP-07 e FP-08) | Ref. 82 |
| F14-04 | CISA KEV e NIST CSF/SSDF: prioridade por exploração real, processo com evidência (FP-09 e FP-10) | Ref. 82 |
| F14-05 | Pesquisa pública defensiva nomeada: classe nova vira busca local, causa raiz e variantes (FP-11 e FP-12) | Ref. 82 |
| F14-06 | Anderson, *Security Engineering*: incentivo, atrito e falha segura (LC-01 e LC-02) | Ref. 83 |
| F14-07 | Shostack, *Threat Modeling*: quatro perguntas e fronteira de confiança (LC-03 e LC-04) | Ref. 83 |
| F14-08 | Stuttard e Pinto, WAHH como procedimento WH-1 a WH-13 em `templates/checklist-metodologia-web.md` (87 itens WH mais anexo DP-1 a DP-6 de profundidade por classe); Erickson, conceito defensivo (LC-05 a LC-08) | Ref. 83 |
| F14-09 | Schneier, *Applied Cryptography*: cripto pública e ciclo de vida da chave (LC-09 e LC-10) | Ref. 83 |
| F14-10 | Google SRE (LC-11 e LC-12) e Sotiropoulos, IA adversarial: inventário com procedência, instrução separada de dado, ferramenta com menor privilégio e aprovação humana, vazamento e resposta (LC-13 a LC-16) | Ref. 83 |

## Regras de uso

1. **Sem prova, sem regra.** Bloco aplicado exige evidência no alvo: leitura de
   configuração, teste negativo registrado, alerta de detecção confirmado ou
   desvio com dono e vencimento. Citar a fonte sem testar não conta.
2. **Versão e data sempre.** WSTG, ASVS, CIS, ATT&CK, ATLAS, KEV e SSDF mudam.
   Relatório que cita ID sem versão envelhece mal e reprova no FP-01.
3. **Conceito não é certificado.** Livro nomeado rastreia a origem da regra.
   Quem prova é o teste no sistema auditado, nunca a autoridade do autor.
4. **Pesquisa pública é defensiva.** Classe de falha vira busca no próprio
   escopo autorizado, correção e reteste. Nunca receita contra terceiro.
5. **Limite honesto.** O máximo que esta fonte sustenta é nenhuma falha
   conhecida aberta nos itens testados, com cobertura e buracos declarados.
