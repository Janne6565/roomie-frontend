FROM oven/bun:1 AS build
WORKDIR /build
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .

# The Grafana Faro collector that /faro/collect is proxied to. Supplied by a CI variable
# rather than the repo; not a secret, but configuration.
#
# One argument drives both halves, so they cannot disagree: when it is set, the app is built
# to post diagnostics to its own origin at /faro/collect and nginx gets the route; when it is
# empty, the route is cut out of the config and the build tree-shakes Faro away entirely.
# Rendered here rather than in the nginx stage, which runs as UID 101 and cannot write conf.d.
ARG FARO_UPSTREAM=""
# Where the source maps are uploaded. All three plus the faro_api_key secret, or no upload.
ARG FARO_SOURCEMAP_ENDPOINT=""
ARG FARO_APP_ID=""
ARG FARO_STACK_ID=""
# The commit the bundle is stamped with, so Grafana can name the commit behind an error.
ARG GIT_SHA=""
# The API key is a secret mount, not a build arg, so it never lands in a layer of the image.
RUN --mount=type=secret,id=faro_api_key,required=false \
    if [ -f /run/secrets/faro_api_key ]; then export FARO_API_KEY="$(cat /run/secrets/faro_api_key)"; fi; \
    if [ -n "$FARO_UPSTREAM" ]; then \
      export VITE_FARO_COLLECTOR_URL=/faro/collect; \
      sed "s#__FARO_UPSTREAM__#${FARO_UPSTREAM}#" nginx.conf > nginx.rendered.conf; \
    else \
      sed '/# faro:begin/,/# faro:end/d' nginx.conf > nginx.rendered.conf; \
    fi \
    && bun run build \
    # Source maps are for Grafana only; none may ship in the image.
    && find dist -name '*.map' -delete

# Unprivileged variant: UID 101, temp paths under /tmp, no capabilities needed.
FROM nginxinc/nginx-unprivileged:1.29-alpine
COPY --from=build /build/nginx.rendered.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/dist /usr/share/nginx/html
EXPOSE 8080
