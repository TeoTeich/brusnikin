# Build 
FROM node:alpine AS build
WORKDIR /app

COPY Clients/reactclient/package.json Clients/reactclient/package-lock.json ./
RUN npm ci

COPY Clients/reactclient/ ./
RUN npm run build -- --mode development

# Run 
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build /app/dist /usr/share/nginx/html

COPY Clients/reactclient/nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80 443
CMD ["nginx", "-g", "daemon off;"]