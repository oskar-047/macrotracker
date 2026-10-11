# REACT BUILD
FROM node:24-slim AS build
WORKDIR /app

# deps
COPY app/frontend/package*.json ./
RUN npm ci

# build npm
COPY app/frontend/ ./
COPY legal/ /legal/
RUN npm run build


# NGINX
FROM nginx:alpine AS prod

COPY infra/nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
