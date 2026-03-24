#!/bin/bash
set -e

# ANSI Colors
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${CYAN}==========================================${NC}"
echo -e "${CYAN}   MAGNUM ENV RECOVERY & SETUP (Linux/Mac)${NC}"
echo -e "${CYAN}==========================================${NC}"

# 1. Start Infrastructure
# echo -e "\n${YELLOW}[1/3] Starting Docker Infrastructure...${NC}"
# On server environments, we assume Infrastructure (Postgres, Kafka, NATS) is already running.
# If you are running locally and need infra, run: docker-compose -f infra/docker-compose.yml up -d
echo -e "${GREEN}Assuming Infrastructure is running...${NC}"

# 2. Install & Generate
echo -e "\n${YELLOW}[2/3] Installing Dependencies & Generating Prisma Clients...${NC}"
# Note: package.json is configured to run prisma:generate sequentially (--parallel=1)
# which is robust for both Windows (file locking) and CI environments (memory usage).
if pnpm install; then
    echo -e "${GREEN}Dependencies installed and Clients generated.${NC}"
else
    echo -e "${RED}Error during install. Attempting manual generation...${NC}"
    npx nx run-many --target=prisma:generate --all --parallel=1
fi

# 3. Initialize Databases
echo -e "\n${YELLOW}[3/3] Initializing Databases...${NC}"
# The init-dbs.js script handles waiting for the DB port
if npm run db:init; then
    echo -e "${GREEN}Databases initialized successfully.${NC}"
else
    echo -e "${RED}Error initializing databases.${NC}"
    exit 1
fi

echo -e "\n${CYAN}==========================================${NC}"
echo -e "${GREEN}   READY TO CODE! ${NC}"
echo -e "${CYAN}==========================================${NC}"
