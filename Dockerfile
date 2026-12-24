# Runtime image for the VPS. It does NOT build the site: GitHub Actions runs
# `npm run ci` (migrations, migration check, next build) first, and this file
# only packages the finished .next/standalone output. The VPS just pulls and
# starts it, so a deploy never uses the server's limited memory for a build.
#
# Build it only after `npm run build` has produced .next/standalone.
FROM node:22-bookworm-slim

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NODE_OPTIONS=--no-deprecation

WORKDIR /app

# The `node` user (uid 1000) ships with the base image; the app never runs as root.
COPY --chown=node:node .next/standalone ./
COPY --chown=node:node .next/static ./.next/static
COPY --chown=node:node public ./public

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
