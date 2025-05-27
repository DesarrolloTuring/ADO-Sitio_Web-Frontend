# Etapa 1: build
FROM node:18-alpine AS build

WORKDIR /app

WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup
RUN chown -R appuser:appgroup /app

# Agregar el argumento de compilación
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

USER appuser

RUN npm run build

RUN echo "VITE_API_URL=$VITE_API_URL"

# Etapa 2: producción
FROM nginx:1.27-alpine-slim

COPY --from=build /app/dist /usr/share/nginx/html

# Copia configuración personalizada de nginx si la tienes
# COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --retries=3 CMD curl --fail http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]