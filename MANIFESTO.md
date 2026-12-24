# Manifesto da Blindagem

Quem ataca precisa de um erro. Um só. Uma rota sem checagem de dono, uma policy aberta, um segredo vazado. Quem defende precisa acertar sempre, em todas as portas, todos os dias. Essa assimetria é o ponto de partida: segurança não é opinião sobre o código, é prova de que o caminho do ataque está fechado, e limite escrito onde a prova ainda não chegou.

Defender é proteger três coisas ao mesmo tempo. Confidencialidade: cada pessoa só vê o dado que é dela. Integridade: ninguém altera o que não deveria, nem o dado, nem o código, nem a regra. Disponibilidade: o sistema continua de pé para quem tem direito de usar. Quando uma das três cai, as outras duas não salvam o estrago.

Nenhuma confiança vem de graça. Zero Trust quer dizer isso na prática: estar dentro da rede, ter feito login ou ser um agente de IA com boas intenções não concede acesso. Cada pedido prova quem é, o que quer e se pode. A checagem mora no servidor e no banco, nunca só na tela, porque a tela é do visitante.

Uma camada só não basta, porque uma camada só falha sozinha. Defesa em camadas coloca barreiras independentes no caminho: autenticação, autorização por objeto, regra no banco, validação de entrada, segredo fora do código, registro do que aconteceu. Se uma falhar, a próxima ainda segura, e o erro vira incidente contido, não porta aberta.

O agente de IA que escreve o código também pode defender o código, desde que trabalhe com método. Agente defensor não opina que está seguro: mapeia o que existe, caça com regra escrita, tenta refutar o próprio achado e só confirma com o traço do ataque. O que não foi provado fica nomeado, para a decisão ser de quem publica, com o limite à vista.

Segurança entra no processo, não no fim dele. DevSecOps é auditar antes de publicar, revisar a mudança junto com o código, testar a correção e varrer de novo para confirmar que o buraco fechou. Corrigir sem provar é trocar um problema conhecido por um desconhecido.

E quando algo passar, porque um dia algo passa, o sistema precisa aguentar. Resiliência é conter o dano, registrar o que houve, revogar o acesso comprometido e voltar ao normal sem perder o dado de quem confiou. Nenhuma defesa honesta promete que nada vai acontecer. Ela promete processo com prova, limite escrito e resposta preparada.

É para isso que a Blindagem existe. Veja como ela funciona no [site](https://wanderley-mrx.github.io/blindagem/) e instale com um comando:

```bash
npx skills add WANDERLEY-MRX/blindagem --skill blindagem
```

Outros caminhos de instalação, por agente, estão em [docs/INSTALLATION.md](docs/INSTALLATION.md).
