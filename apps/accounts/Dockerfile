FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json pnpm-lock.yaml ./

# Install pnpm
RUN npm install -g pnpm

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Reset NX cache and generate Prisma Client
RUN npx nx reset && npx nx run accounts:prisma:generate

# Expose port
EXPOSE 4001

# Start the application with ts-node (no build needed)
CMD ["npx", "nx", "serve", "accounts"]