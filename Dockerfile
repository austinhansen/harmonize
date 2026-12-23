# --- build: a fully static binary ---
FROM rust:1-trixie AS build
ARG TARGETARCH
RUN apt-get update && apt-get install -y --no-install-recommends musl-tools && rm -rf /var/lib/apt/lists/* \
 && case "$TARGETARCH" in arm64) t=aarch64-unknown-linux-musl ;; *) t=x86_64-unknown-linux-musl ;; esac \
 && echo "$t" > /rust-target && rustup target add "$t"
WORKDIR /src

# Dependencies first, in their own layer, so an ordinary change only recompiles Harmonize.
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo 'fn main() {}' > src/main.rs \
 && cargo build --release --locked --target "$(cat /rust-target)" \
 && rm -rf src

COPY src src
COPY static static
# touch: COPY keeps the files' own dates, which can be older than the placeholder build.
RUN touch src/main.rs \
 && cargo build --release --locked --target "$(cat /rust-target)" \
 && cp "target/$(cat /rust-target)/release/harmonize" /harmonize \
 && rm -rf target

# --- runtime: just the binary, with the page built in ---
FROM scratch
COPY --from=build /harmonize /harmonize
USER 65534:65534
ENV PORT=4280
EXPOSE 4280
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 CMD ["/harmonize", "healthcheck"]
ENTRYPOINT ["/harmonize"]
