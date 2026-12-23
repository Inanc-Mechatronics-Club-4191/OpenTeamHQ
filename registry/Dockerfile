FROM node:24-alpine
RUN apk add --no-cache git openssh-client \
 && addgroup -g 10001 writer && adduser -D -H -G writer -u 10001 writer \
 && addgroup -g 10002 receiver && adduser -D -H -G receiver -u 10002 receiver
WORKDIR /srv/registry
COPY client.mjs list.mjs publish.mjs server.mjs listener.mjs github_known_hosts ./
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 CMD ["node","-e","fetch('http://127.0.0.1:8080/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "server.mjs"]
