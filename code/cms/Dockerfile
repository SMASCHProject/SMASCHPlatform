FROM node:24.20-alpine

ARG NODE_ENV=development
ENV NODE_ENV=${NODE_ENV}
ENV NODE_OPTIONS="--max-old-space-size=4096"

WORKDIR /opt/
COPY package.json package-lock.json ./
# No apk toolchain needed: sharp carries its own libvips (soname libvips-cpp.so.8, while the
# vips-dev of Alpine installs 42, which sharp cannot load), and every other dependency ships a
# prebuild as well. --ignore-scripts follows from that: the install check of sharp
# false-negatives on musl and falls back to a source build that fails here. The node -e line
# replaces that check and verifies sharp actually loads.
RUN npm config set fetch-retry-maxtimeout 600000 -g \
    && npm ci --ignore-scripts \
    && node -e "require('sharp')"

WORKDIR /opt/app
COPY . .
ENV PATH=/opt/node_modules/.bin:$PATH
RUN chown -R node:node /opt/app
USER node
RUN ["npm", "run", "build"]
EXPOSE 1337
CMD ["npm", "run", "develop"]
