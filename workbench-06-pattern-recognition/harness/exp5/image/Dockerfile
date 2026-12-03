# The experiment 3 runner with only the builder binary replaced, so Claude Code,
# Node, pnpm and Playwright stay exactly as they were in experiment 3.
FROM claude-runner-runner-web:latest
ARG PBUILDER_VERSION=0.30.0
ARG TARGETARCH
USER root
RUN curl -fsSL "https://github.com/Project-Builder-Schematics/homebrew-tap/releases/download/v${PBUILDER_VERSION}/pbuilder_${PBUILDER_VERSION}_linux_${TARGETARCH}.tar.gz" \
    | tar -xz -C /usr/local/bin builder
USER agent
