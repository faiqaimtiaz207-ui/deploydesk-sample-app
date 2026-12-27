FROM node:22-alpine

ENV NODE_ENV=production \
    PORT=8080
ARG APP_VERSION=local
ARG DEPLOYMENT_ID=local
ENV APP_VERSION=${APP_VERSION} \
    DEPLOYMENT_ID=${DEPLOYMENT_ID}

WORKDIR /app
COPY --chown=node:node server.js package.json ./
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD ["node", "-e", "fetch('http://127.0.0.1:8080/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "server.js"]
