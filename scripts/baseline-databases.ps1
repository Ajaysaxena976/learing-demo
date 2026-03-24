
# This script ensures all services have a baseline migration and that the database is aware of it.
# It fixes the "database is not empty" error for new environments connecting to existing databases.

$services = Get-ChildItem -Path "apps" -Recurse -Filter "schema.prisma" | Where-Object { $_.FullName -notmatch "generated" }

foreach ($service in $services) {
    $schemaPath = $service.FullName
    Write-Host "Checking baseline for: $schemaPath"
    
    $migrationDir = Join-Path (Split-Path $schemaPath) "migrations\20260219000000_init"
    $migrationFile = Join-Path $migrationDir "migration.sql"
    
    # 1. Ensure the migration file exists (The "Truth" in Code)
    if (-not (Test-Path $migrationFile)) {
        Write-Host "  -> Creating migration file..."
        New-Item -ItemType Directory -Force -Path $migrationDir | Out-Null
        try {
            # Use cmd /c specifically for redirection reliability on Windows
            cmd /c "npx prisma migrate diff --from-empty --to-schema-datamodel `"$schemaPath`" --script > `"$migrationFile`""
        } catch {
            Write-Error "Failed to generate migration for $schemaPath"
        }
    }

    # 2. Ensure the Database knows about it (The "Truth" in DB)
    #    "resolve --applied" tells Prisma: "This migration is already done, don't try to run it again."
    Write-Host "  -> Syncing with Database..."
    cmd /c "npx prisma migrate resolve --applied 20260219000000_init --schema=`"$schemaPath`""
}

Write-Host "`nAll databases baselined successfully."
