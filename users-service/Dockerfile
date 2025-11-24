FROM node:20-alpine
WORKDIR /usr/src/app
COPY package*.json ./
# Install dependencies
RUN npm install
COPY src src/
# Expose the internal port defined in index.js
EXPOSE 3002
CMD [ "node", "src/index.js" ]