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

# .env stays out of the image (.dockerignore): secrets are passed at runtime, e.g. with
# `podman run --env-file .env`. Every route renders on demand, so the build needs none of them.
COPY . /usr/src/app

RUN npm run build

# Remove dev dependencies after build
RUN npm prune --omit=dev

EXPOSE 3001

CMD ["npm", "start"]
