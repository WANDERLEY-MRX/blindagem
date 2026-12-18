# Template de sandbox da blindagem (Ref. 69) — revise e fixe a imagem-base por digest antes de usar.
# NÃO foi executado no ambiente de origem da skill. Sem runtime de containers/VM, não execute o alvo.
# Objetivo: usuário não-root, sem privilégios, filesystem raiz somente leitura (via compose).
FROM debian:bookworm-slim

# Fixe a base por digest em ambiente real, ex.:
# FROM debian:bookworm-slim@sha256:<digest-conferido>

RUN groupadd --gid 10001 sandbox \
 && useradd --uid 10001 --gid 10001 --create-home --home-dir /scratch --shell /usr/sbin/nologin sandbox \
 && mkdir -p /work/alvo /scratch /evidencias /tmp \
 && chown -R 10001:10001 /scratch /evidencias

WORKDIR /work/alvo
USER 10001:10001
ENV HOME=/scratch \
    LANG=C.UTF-8 \
    TMPDIR=/scratch

# O código do alvo entra SOMENTE em tempo de execução, em /work/alvo (bind read-only no compose).
# Dependências offline, se necessárias, devem ser copiadas para volume read-only revisado —
# nunca instale com rede dentro do sandbox.
CMD ["/bin/sh"]
