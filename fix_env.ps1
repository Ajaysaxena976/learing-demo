$ErrorActionPreference = "Stop"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "   MAGNUM ENV RECOVERY & SETUP " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# 1. Start Infrastructure
# Write-Host "`n[1/3] Starting Docker Infrastructure..." -ForegroundColor Yellow
# On existing environments, we assume Infrastructure is already running.
# If you are fresh, run: docker-compose -f infra/docker-compose.yml up -d
Write-Host "`n[1/3] Assuming Infrastructure is running..." -ForegroundColor Green

# 2. Install & Generate (Sequential)
# Since we modified package.json to run postinstall sequentially, a simple pnpm i will trigger it safely.
Write-Host "`n[2/3] Installing Dependencies & Generating Prisma Clients..." -ForegroundColor Yellow
try {
    # Force re-generation if needed, but usually just install is enough
    pnpm install
    Write-Host "Dependencies installed and Clients generated." -ForegroundColor Green
} catch {
    Write-Host "Error during install/generate. Retrying generation specifically..." -ForegroundColor Red
    npx nx run-many --target=prisma:generate --all --parallel=1
}

# 3. Initialize Databases
Write-Host "`n[3/3] Initializing Databases..." -ForegroundColor Yellow
try {
    npm run db:init
    Write-Host "Databases initialized successfully." -ForegroundColor Green
} catch {
    Write-Host "Error initializing databases: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "   READY TO CODE! " -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
