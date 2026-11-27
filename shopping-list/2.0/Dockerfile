FROM node:22-alpine
ARG APP_VERSION=1.0
LABEL version=$APP_VERSION
LABEL description="Shopping List"
WORKDIR /app
COPY package.json ./
RUN npm install && chown -R node:node /app
COPY --chown=node:node . .
ENV NODE_ENV=development
EXPOSE 5173
USER node
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
