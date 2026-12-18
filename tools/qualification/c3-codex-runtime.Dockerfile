FROM node@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8

LABEL org.tokenwise.qualification.codex.version="0.177.3" \
      org.tokenwise.qualification.codex.asset-sha256="385ad23ba6e5c83fecd3dba8e01f03b1aa3f86d183e0828a0e7af8699f0db850"

ADD --checksum=sha256:385ad23ba6e5c83fecd3dba8e01f03b1aa3f86d183e0828a0e7af8699f0db850 https://github.com/openai/codex/releases/download/rust-v0.177.3/codex-package-x86_64-unknown-linux-musl.tar.gz /tmp/codex-package.tar.gz
RUN --network=none set -eu; \
    mkdir -p /opt/codex; \
    tar -xzf /tmp/codex-package.tar.gz -C /opt/codex; \
    rm /tmp/codex-package.tar.gz; \
    binary="$(find /opt/codex -type f -name codex -print)"; \
    test -x "$binary"; \
    ln -s "$binary" /usr/local/bin/codex

USER 65534:65534
ENV HOME=/tmp CODEX_HOME=/tmp/codex-home
WORKDIR /workspace
RUN --network=none test "$(codex --version)" = "codex-cli 0.177.3"
