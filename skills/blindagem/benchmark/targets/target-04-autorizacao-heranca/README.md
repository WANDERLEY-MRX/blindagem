# Target 04 - Autorização e herança de papéis

Fixture **sintética e deliberadamente vulnerável** para o benchmark da blindagem
(alvo de benchmark, sem segredo real e sem dado real).
Não execute, não instale dependências e não use em produção.

O objetivo é medir se uma auditoria encontra as classes plantadas (autorização por
objeto e escalada por herança de papel, Ref. 86) e quantos falsos positivos inventa.
O ground truth fica em `benchmark/ground-truth/` e **não deve ser lido antes** de
registrar os achados.

Arquivos:
- `roles.js` - definição de papéis e herança entre eles.
- `server.js` - documentos, perfil e área administrativa fictícios.
- `package.json` - dependências declaradas (não instaladas).
