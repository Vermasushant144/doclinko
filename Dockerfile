# Build React frontend
FROM node:16 as frontend-build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . ./
RUN npm run start

# Build backend
FROM node:16 as backend-build
WORKDIR /app
COPY server/package*.json ./
RUN npm install
COPY server ./

# Final image
FROM node:16
WORKDIR /app
COPY --from=frontend-build /app/build ./build
COPY --from=backend-build /app ./
COPY server/.env .env
RUN npm install
EXPOSE 5000
CMD ["node", "index.js"]
