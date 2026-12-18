# Ref. 81 — Fonte 14: cânone de livros aplicados (índice, contagem e limites)

> Pedido do usuário (2026-12-18): seguir 10 livros "do início ao fim" na Blindagem, pegando **os conceitos e regras de cada livro como fonte**, sem exceção. Livro é cânone aplicado, não cópia: nada de texto integral, capítulo reproduzido ou PDF pirata. Estrutura conferida em fonte pública legítima (editora, sumário público, biblioteca, página do autor) em 2026-12-18; conceito e checagem são síntese própria em PT-BR. Onde a fonte legítima não confirmou capítulo a capítulo, está declarado — nunca completado de memória.

## Os 10 livros, um a um (F14-01 a F14-10 no gate)

| Linha | Livro | Edição conferida | Estrutura coberta | Contagem declarada |
|---|---|---|---|---|
| F14-01 | *Manual do Hacker: Aprenda a Proteger Aplicações Web* — Adrian Pruteanu | Novatec, 1ª ed. 2019, 392 p., ISBN 9788575227534 (original Packt, *Becoming the Hacker*, 2019) | 13 capítulos do sumário oficial da Novatec | **13 de 13 capítulos** (Ref. 82) |
| F14-02 | *A Revolução da IA na Cibersegurança* — Diógenes Augusto Junior | Literare Books International, 2026, ISBN 9788594556868 | 12 temas da sinopse/metadados oficiais | **12 de 12 temas públicos; capítulos NÃO CONFIRMADOS** (Ref. 82) |
| F14-03 | *Black Hat Python*, 2ª ed. — Justin Seitz e Tim Arnold | No Starch Press, 2021, ISBN 9781718501126 | 11 capítulos do sumário público | **11 de 11 capítulos** (Ref. 82) |
| F14-04 | *Hacking: A Arte da Exploração* (*Hacking: The Art of Exploitation*, 2ª ed.) — Jon Erickson | No Starch Press, 2008, ISBN 1593271441 | 8 capítulos (0x100–0x800) do sumário público | **8 de 8 capítulos** (Ref. 82) |
| F14-05 | *A Arte da Invisibilidade* (*The Art of Invisibility*) — Kevin Mitnick com Robert Vamosi | Little, Brown, 2017, ISBN 9780316380508 | Introdução + 16 capítulos do sumário público | **17 de 17 partes** (Ref. 82) |
| F14-06 | *The Web Application Hacker's Handbook*, 2ª ed. — Dafydd Stuttard e Marcus Pinto | Wiley, 2011, 912 p., ISBN 9781118026472 | 21 capítulos do sumário público | **21 de 21 capítulos** (Ref. 82) |
| F14-07 | *Não Me Faça Pensar* (*Don't Make Me Think, Revisited*, 3ª ed.) — Steve Krug | New Riders/Pearson, 2013 (©2014); brasileira Alta Books, 2014, ISBN 9788576088509 | 13 capítulos do sumário oficial da Pearson | **13 de 13 capítulos** (Ref. 83) |
| F14-08 | *O Design do Dia a Dia* (*The Design of Everyday Things*, edição revisada e ampliada) — Don Norman | Basic Books, 2013, 368 p., ISBN 9780465050659; brasileira revisada Rocco, 2024, ISBN 9786555324471 | 7 capítulos do sumário público do autor | **7 de 7 capítulos** (Ref. 83) |
| F14-09 | *Sprint* — Jake Knapp com John Zeratsky e Braden Kowitz | Simon & Schuster, 2016; brasileira Intrínseca, 2017, ISBN 9788551001523 | Preparação + 5 dias + decolagem/checklists | **7 de 7 partes** (Ref. 83) |
| F14-10 | *Pentest em Aplicações Web* — Daniel Moreno | Novatec, 1ª ed. 2017, 480 p., ISBN 9788575226131 | 3 seções e temas confirmados pela editora | **3 de 3 seções; capítulos NÃO CONFIRMADOS** (Ref. 83) |

Total declarado: **10 de 10 livros**, 8 com estrutura capítulo a capítulo completa em fonte pública e 2 (F14-02 e F14-10) cobertos no nível de tema/seção confirmado, com a exceção declarada abaixo — sem inventar capítulo.

## Regras de uso da Fonte 14

1. **Conceito vira checagem:** cada capítulo/tema nas Refs. 82–83 traz o conceito em síntese própria e a checagem prática correspondente. No gate, cada livro é uma linha F14 marcável `APLICADA` ou `N/A` justificado; livro aplicado sem passar pelas checagens dos capítulos pertinentes ao perímetro não conta como aplicado.
2. **Livro não derruba regra-mestra:** em conflito, vale a precedência do SKILL.md. Técnica ofensiva de livro (F14-01, F14-03, F14-04, F14-06, F14-10) só é executada com autorização e escopo escritos; sem isso, vira checagem defensiva de leitura.
3. **Frescor declarado:** WAHH (2011) e Erickson (2008) são cânone de método, não mapa do presente — não cobrem SPA moderna, REST/GraphQL atuais, JWT, SameSite, CSP moderna nem SSRF de metadados de nuvem. Complemento atual obrigatório: PortSwigger Web Security Academy e OWASP vigentes (citados pelo usuário), conferidos na data da auditoria. *Black Hat Python* (2021), *Manual do Hacker* (2019), Mitnick (2017) e Moreno (2017) idem: ferramenta/versão citada no livro se confere contra a stack real antes de virar achado.
4. **UX é lente de segurança, não skill de design:** Krug, Norman e Sprint entram só onde fricção, confiança e erro humano afetam segurança (bypass, dark pattern, abandono do fluxo seguro, erro de operação). Achado de UX só vira achado de segurança com caminho de dano mostrado; o resto vai como observação de confiança/fricção, fora da severidade de segurança.
5. **Exceções declaradas (únicas):** (a) F14-02 — sumário capítulo a capítulo não localizado em fonte pública legítima em 2026-12-18; cobertura pelos 12 temas oficiais da sinopse/metadados; completar exige sumário oficial da Literare ou exemplar. (b) F14-10 — idem: página da Novatec confirma 3 seções e temas, não a lista de capítulos. (c) F14-07/F14-08/F14-09 — sumário brasileiro capítulo a capítulo não confirmado na página da editora brasileira; estrutura é a do sumário oficial do original, que a tradução segue. Nenhuma outra exceção.
