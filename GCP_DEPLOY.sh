#!/bin/bash

# ==========================================
# Google Cloud VM Deployment Script
# for Magnum Master Backend
# ==========================================

set -e # Exit on error

# 1. Update System & Install Essentials
echo "[1/8] Updating system and installing dependencies..."
sudo apt-get update
sudo apt-get install -y curl git build-essential

# 2. Install Docker & Docker Compose
echo "[2/8] Installing Docker..."
if ! command -v docker &> /dev/null; then
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  sudo usermod -aG docker $USER
  echo "Docker installed. You may need to logout and login for group changes to take effect."
else
  echo "Docker already installed."
fi

# 3. Install Node.js (v20)
echo "[3/8] Installing Node.js..."
if ! command -v node &> /dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
else
  echo "Node.js already installed."
fi

# 4. Install PNPM & PM2
echo "[4/8] Installing Global Tools (pnpm, pm2, nx)..."
sudo npm install -g pnpm pm2 nx

# 5. Clone Repository (if not exists)
REPO_URL="https://github.com/MEGNUMMETA-E-LEARNING/magnum-master-backend.git"
DIR_NAME="magnum-master-backend"

if [ -d "$DIR_NAME" ]; then
  echo "[5/8] Updating existing repository..."
  cd $DIR_NAME
  git pull origin dev
else
  echo "[5/8] Cloning repository..."
  git clone -b dev $REPO_URL
  cd $DIR_NAME
fi

# 6. Install Dependencies & Setup Env
echo "[6/8] Installing project dependencies..."
pnpm install

if [ ! -f .env ]; then
  echo "Creating .env file from example..."
  cp .env.example .env || echo "WARNING: No .env.example found. Please configure .env manually."
  # You might want to automatically set DB_HOST to localhost here if needed
fi

# 7. Start Infrastructure (Docker)
echo "[7/8] Starting Infrastructure (Postgres, Kafka, etc.)..."
# Checking if containers are already running
if [ "$(docker ps -q -f name=infra-kafka-1)" ]; then
    echo "Infrastructure already running."
else
    npm run infra:up
    echo "Waiting for infrastructure to stabilize (30s)..."
    sleep 30
fi

# 8. Deploy & Start Services
echo "[8/8] Building and Deploying Services..."

# Run the deploy target for all apps (Migrate DB + Generate Client + Build)
npx nx run-many --target=deploy --all --parallel=1

# Start Applications with PM2
echo "Starting processes with PM2..."

# Define apps to start
APPS=("accounts" "depin-backend" "admin" "wallet" "engine" "admin-accounts")

for app in "${APPS[@]}"; do
  echo "Starting $app..."
  pm2 start dist/apps/$app/main.js --name "magnum-$app" -- update-env || pm2 restart "magnum-$app"
done

# Save PM2 list so it resurrects on reboot
pm2 save
pm2 startup | tail -n 1 > startup_script.sh
chmod +x startup_script.sh
./startup_script.sh # Attempt to run the startup command automatically

echo "=========================================="
echo "Deployment Complete!"
echo "Use 'pm2 list' or 'pm2 logs' to monitor your services."
echo "=========================================="
