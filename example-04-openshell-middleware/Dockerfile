ARG TARGETARCH
FROM node:24.24.0-bookworm-slim AS app
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
ADD --chmod=644 --checksum=sha256:60f28ee9dc846d41152f4db7e82a439c78d024786efaceb464900d1d1ad129ad https://raw.githubusercontent.com/ai-openshell/openshell/152c59d3178039e3fbb4a5595f9fff7216a6be92/proto/extension.proto .
ADD --chmod=644 --checksum=sha256:62716896a688dafce2b221624d6e603379226e09dfc78dfc3417f614d46cd559 https://raw.githubusercontent.com/ai-openshell/openshell/152c59d3178039e3fbb4a5595f9fff7216a6be92/proto/supervisor_middleware.proto .
COPY echo.js filter.js ./

FROM app AS gateway-arm64
ADD --checksum=sha256:d8ec5fd2646e482856d64fdac36940c7345314ada1ffd752b67aed3e440b2c5d https://github.com/ai-openshell/openshell/releases/download/v0.1.10/openshell-gateway-aarch64-unknown-linux-gnu.tar.gz /tmp/gateway.tar.gz

FROM app AS gateway-amd64
ADD --checksum=sha256:2d609a3fa586aacdd29834f66379bb6ec565549a6dc572285115d2c129d078ac https://github.com/ai-openshell/openshell/releases/download/v0.1.10/openshell-gateway-x86_64-unknown-linux-gnu.tar.gz /tmp/gateway.tar.gz

FROM gateway-${TARGETARCH}
RUN tar -xzf /tmp/gateway.tar.gz -C /usr/local/bin && rm /tmp/gateway.tar.gz
COPY openshell/gateway.toml ./
