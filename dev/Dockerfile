# The development image: the Rust dev container base plus watchexec, for rebuild-on-save.
FROM mcr.microsoft.com/devcontainers/rust:1-bookworm

ARG WATCHEXEC_VERSION=2.8.0
RUN name="watchexec-${WATCHEXEC_VERSION}-$(uname -m)-unknown-linux-musl" \
 && curl -fsSL "https://github.com/watchexec/watchexec/releases/download/v${WATCHEXEC_VERSION}/${name}.tar.xz" \
    | tar -xJ -C /usr/local/bin --strip-components=1 "${name}/watchexec" \
 && watchexec --version

# Owned by the dev user, so the volumes mounted here start out writable.
RUN mkdir -p /cargo-target /usr/local/cargo/registry \
 && chown -R vscode /cargo-target /usr/local/cargo/registry
USER vscode
