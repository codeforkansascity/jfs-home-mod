FROM node:20-alpine

ARG GITLAB_TOKEN

# Set environment variable
ENV NODE_OPTIONS="--max_old_space_size=750"
ENV NODE_ENV=production

RUN npm config set @dimensional-innovations:registry https://gitlab.com/api/v4/packages/npm/
RUN npm config set //gitlab.com/api/v4/packages/npm/:_authToken $GITLAB_TOKEN
RUN npm config set //gitlab.com/api/v4/projects/:_authToken $GITLAB_TOKEN

WORKDIR /app

COPY /apps/server/package.json .
RUN yarn install

COPY /apps/server/public ./public
COPY /apps/server/dist ./dist

# Run the server
CMD ["node", "dist/main"]
