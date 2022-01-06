FROM node:13 as dist

WORKDIR /app

ARG NPM_REGISTRY

ADD package.json .

RUN npm install --registry=${NPM_REGISTRY}

ADD . .

RUN npm run build:prod

FROM nginx:1.13.12-alpine

RUN echo "#!/bin/sh" > /entrypoint.sh && \
    echo "export DNS=\$(grep nameserver /etc/resolv.conf | awk 'NR<2 {print \$2}')" >> /entrypoint.sh && \
    echo 'sed -i "s/172.31.0.10/$DNS/g" /etc/nginx/nginx.conf' >> /entrypoint.sh && \
    echo 'sed -i "s#proxy_pass __API_SERVICE__;#proxy_pass http://$BACKEND;#;" /etc/nginx/nginx.conf' >> /entrypoint.sh && \
    echo 'nginx -g "daemon off;"' >> /entrypoint.sh && \
    chmod +x /entrypoint.sh

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=dist /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["/entrypoint.sh"]
