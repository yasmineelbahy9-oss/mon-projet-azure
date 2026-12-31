# Image Debian : Azure Functions Core Tools ne fonctionne pas sur Alpine
FROM node:20-bookworm

RUN npm install -g azure-functions-core-tools@4 --unsafe-perm true

WORKDIR /app/api

# Dépendances d'abord, pour profiter du cache Docker
COPY api/package*.json ./
RUN npm install --omit=dev

COPY api/ ./
COPY frontend/ /app/frontend/

ENV FUNCTIONS_WORKER_RUNTIME=node
ENV BLOB_CONTAINER_NAME=uploads

EXPOSE 7071
CMD ["func", "start", "--port", "7071"]
