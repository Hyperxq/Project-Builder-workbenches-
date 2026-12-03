# The workbench 06 runner with only the builder binary replaced, so Claude Code,
# Node, pnpm and Playwright stay as they were in workbench 06.
FROM claude-runner-runner-web:latest
ARG PBUILDER_VERSION=0.34.1
ARG TARGETARCH
USER root
RUN curl -fsSL "https://github.com/Project-Builder-Schematics/homebrew-tap/releases/download/v${PBUILDER_VERSION}/pbuilder_${PBUILDER_VERSION}_linux_${TARGETARCH}.tar.gz" \
    | tar -xz -C /usr/local/bin builder
USER agent
