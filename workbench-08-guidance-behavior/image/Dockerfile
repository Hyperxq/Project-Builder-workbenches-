# The workbench 06 runner with only the builder binary replaced, so Claude Code,
# Node, pnpm and Playwright stay as they were in workbench 06.
FROM claude-runner-runner-web:latest
ARG PBUILDER_VERSION=0.34.1
ARG TARGETARCH
USER root
RUN curl -fsSL "https://github.com/Project-Builder-Schematics/homebrew-tap/releases/download/v${PBUILDER_VERSION}/pbuilder_${PBUILDER_VERSION}_linux_${TARGETARCH}.tar.gz" \
    | tar -xz -C /usr/local/bin builder
# `builder new schematic` runs the SDK's codegen under the SDK's engines.node
# (>=25.9.0 for @pbuilder/sdk 0.27.0); the project itself keeps the runner's Node.
ARG SDK_NODE_VERSION=25.9.0
RUN arch=$([ "$TARGETARCH" = arm64 ] && echo arm64 || echo x64) \
    && mkdir -p /opt/sdk-node \
    && curl -fsSL "https://nodejs.org/dist/v${SDK_NODE_VERSION}/node-v${SDK_NODE_VERSION}-linux-${arch}.tar.gz" \
    | tar -xz -C /opt/sdk-node --strip-components=1
ENV NODE_BINARY=/opt/sdk-node/bin/node
USER agent
