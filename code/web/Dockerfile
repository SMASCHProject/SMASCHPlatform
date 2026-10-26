FROM node:24-alpine

RUN apk add --no-cache chromium
RUN mkdir -p /usr/src/app
ENV PORT=3001
WORKDIR /usr/src/app
COPY package.json /usr/src/app
COPY package-lock.json /usr/src/app/

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# devDependencies are required for the build (typescript, eslint); they are pruned afterwards.
RUN npm install

COPY . /usr/src/app
COPY .env .env

RUN npm run build

# Remove dev dependencies after build
RUN npm prune --omit=dev

EXPOSE 3001

CMD ["npm", "start"]
