# Contribuir

Contribuição que entra aqui tem evidência, licença clara e limite declarado: o mesmo padrão que a skill cobra de uma auditoria.

## Antes do PR

1. Abra uma issue para mudança grande de método, fonte nova ou alteração de severidade. Decidir antes poupa um PR inteiro na direção errada.
2. Não copie código, prompt ou documentação sem licença compatível e atribuição.
3. Não adicione corpus de payload, wordlist, web shell ou instrução para testar alvo sem autorização.
4. Não inclua segredo, dado pessoal, caminho local ou achado real identificável.
5. Mantenha o relatório e a documentação principal em português claro. Termos OWASP, CWE e CVE podem ficar em inglês.
6. Atualize índice, changelog, README, landing e testes quando a mudança tocar a skill.
7. Rode `node tools/sync-site.cjs` depois de mudar versão, contagens ou capacidades.

## Validar

Rode os três antes de abrir o PR e cole a saída nele:

```bash
node tools/sync-site.cjs --check
node tools/validate-repo.cjs
node skills/blindagem/scripts/check-skill.cjs
```

## PR

Explique o problema, a fonte primária, o que mudou, o que não foi provado e a saída dos validadores. PR que promete segurança absoluta ou esconde limite será pedido para reescrever.
