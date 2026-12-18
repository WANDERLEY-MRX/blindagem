# Referência 23 — Resposta a incidentes e disclosure (quando a auditoria acha vazamento real)

Usar quando há evidência de comprometimento ou vazamento em curso/passado (segredo vivo no Git, dado exposto, acesso indevido). A auditoria para de "caçar" e muda para contenção — sem apagar evidência e sem executar nada destrutivo sem autorização.

## 1. Primeiras horas (ordem)
1. **Preservar evidência:** registrar o que foi achado, onde, quando, com hash/cópia somente leitura quando aplicável. Não editar o histórico Git nem deletar log antes de registrar.
2. **Conter o acesso:** rotacionar/revogar a credencial exposta **no provedor** (isto vem antes de limpar o código — Ref. 02 §1); revogar sessões/tokens se houver conta comprometida; fechar a exposição (RLS, bucket, endpoint) pela menor mudança eficaz.
3. **Medir o alcance:** a credencial/dado foi acessado? Logs do provedor (GitHub, Supabase, Vercel, gateway) — o que não der para verificar vira `needs_validation` com o passo manual, nunca "provavelmente ninguém acessou" sem evidência.
4. **Erradicar e recuperar:** remover o segredo do código e do histórico (BFG/git-filter-repo) **depois** da rotação; restaurar de backup íntegro se houver adulteração; reauditar o ponto corrigido (Fase 6 da skill).
5. **Comunicar:** ver §2.

## 2. Comunicação e obrigações
- **LGPD (art. 48):** incidente com risco/dano relevante a titulares → comunicar ANPD e titulares em prazo razoável, com natureza dos dados, titulares afetados, medidas tomadas. Registrar a decisão (comunicar ou não, e por quê) — decisão sem registro é o erro clássico.
- **Provedores/gateways:** seguir o canal de segurança do provedor (Stripe, Supabase etc.) quando a credencial deles vazou.
- **Usuários afetados:** mensagem factual, sem minimizar e sem prometer o que não foi verificado: o que aconteceu, quais dados, o que foi feito, o que a pessoa deve fazer (trocar senha etc.).
- **Disclosure de vulnerabilidade achada em sistema de terceiro:** nunca explorar além do mínimo já observado; comunicar ao dono pelo canal oficial e parar. A blindagem é para sistemas do usuário ou com autorização dele.

## 3. Pós-incidente (na mesma semana)
- Linha do tempo factual (descoberta → contenção → alcance → correção → comunicação).
- Causa raiz ligada a um anti-padrão (A1–A10) ou lei violada (Ref. 03) e a mudança de processo que impede repetição (ex.: CI com secret scanning — `templates/github-actions-security.yml`).
- Itens que viram `confirmed` retroativos no relatório, com o crosswalk da Ref. 21 e a função NIST CSF Respond/Recover correspondente.
