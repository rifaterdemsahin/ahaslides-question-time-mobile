FROM node:22-alpine
WORKDIR /app
COPY package.json server.mjs index.html quiz.html presenter.html mechanics.html test.html ./
COPY lib ./lib
COPY data ./data
COPY styles ./styles
COPY assets ./assets
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
