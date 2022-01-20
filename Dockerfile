FROM node:13 as dist

WORKDIR /app

ADD package.json .

RUN npm install --registry=https://registry.npm.taobao.org

ADD . .

RUN npm run build:prod

FROM nginx:1.13.12-alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=dist /app/dist /usr/share/nginx/html

EXPOSE 80

COPY do.sh /
RUN chmod +x do.sh
ENV BACKEND=' '

ENTRYPOINT ["/do.sh"]