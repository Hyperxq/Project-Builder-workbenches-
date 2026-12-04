# Build from the workbench directory:
#   docker build -f harness/image/Dockerfile -t pb-wb07:0.36.0 .
# The runner of workbench 06 experiment 4 (Claude Code 2.1.308) with pbuilder CLI 0.36.0, which has `builder mcp`, plus a
# PostgreSQL server and the checker's tools, so a run needs no network for either.
FROM claude-runner-runner-web:latest
ARG PBUILDER_VERSION=0.36.0
ARG TARGETARCH
USER root
RUN curl -fsSL "https://github.com/Project-Builder-Schematics/homebrew-tap/releases/download/v${PBUILDER_VERSION}/pbuilder_${PBUILDER_VERSION}_linux_${TARGETARCH}.tar.gz" \
    | tar -xz -C /usr/local/bin builder
RUN apt-get update \
    && apt-get install -y --no-install-recommends postgresql postgresql-client \
    && rm -rf /var/lib/apt/lists/*
USER agent
ENV PATH="/usr/lib/postgresql/15/bin:${PATH}" \
    PGDATA=/home/agent/pgdata \
    DATABASE_URL=postgres://postgres:pg@localhost:5432/postgres
# The data directory belongs to the agent user, so the harness starts the server without root.
RUN initdb -D "$PGDATA" -U postgres --auth=trust > /dev/null
# The checker's tools, where check-task.sh looks for them.
COPY --chown=agent:agent harness/checker/package.json harness/checker/package-lock.json /home/agent/harness/checker/
RUN cd /home/agent/harness/checker && npm ci --no-audit --no-fund --silent
# The base's dependencies in the pnpm store, so pnpm install runs offline.
COPY --chown=agent:agent base/pnpm-lock.yaml base/pnpm-workspace.yaml /tmp/base/
RUN cd /tmp/base && pnpm fetch > /dev/null && rm -rf /tmp/base
