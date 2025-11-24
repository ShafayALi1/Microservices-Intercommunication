FROM node:20-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY src src/

# Expose the port the app runs on
EXPOSE 3003

CMD [ "node", "src/index.js" ]