$ErrorActionPreference = "Stop"

function Test-PortOpen {
    param(
        [string]$ComputerName,
        [int]$Port
    )
    try {
        $tcp = New-Object System.Net.Sockets.TcpClient
        $tcp.Connect($ComputerName, $Port)
        $tcp.Close()
        return $true
    } catch {
        return $false
    }
}

Write-Host "Waiting for Database (localhost:5432) to be ready..."
$retries = 30
while ($retries -gt 0) {
    if (Test-PortOpen -ComputerName "localhost" -Port 5432) {
        Write-Host "Database is ready!"
        break
    }
    Start-Sleep -Seconds 2
    $retries--
    Write-Host "." -NoNewline
}

if ($retries -eq 0) {
    Write-Error "Database did not become ready in time."
}

$apps = Get-ChildItem -Path "apps" -Directory

foreach ($app in $apps) {
    $schemaPath = Join-Path $app.FullName "src\infrastructure\db\prisma\schema.prisma"
    
    if (Test-Path $schemaPath) {
        Write-Host "--------------------------------------------------"
        Write-Host "Initializing Schema for: $($app.Name)"
        
        # Default DB URL
        $dbUrl = "postgresql://admin:password@127.0.0.1:5432/magnum?schema=public"
        
        # Try to read .env for override
        $envPath = Join-Path $app.FullName ".env"
        if (Test-Path $envPath) {
            $lines = Get-Content $envPath
            foreach ($line in $lines) {
                if ($line -match "^\s*DATABASE_URL\s*=\s*(.*)") {
                     # Remove quotes if present
                    $val = $matches[1].Trim()
                    if ($val.StartsWith('"') -and $val.EndsWith('"')) { $val = $val.Substring(1, $val.Length - 2) }
                    if ($val.StartsWith("'") -and $val.EndsWith("'")) { $val = $val.Substring(1, $val.Length - 2) }
                    $dbUrl = $val
                    break
                }
            }
        }
        
        Write-Host "Using DB URL: $dbUrl"
        
        # Execute Prisma Push
        try {
            # Pass environment variable explicitly to the process block
             $env:DATABASE_URL = $dbUrl
            
             # using cmd /c AND setting env var in current scope might not propagate to npx if not done carefully.
             # The most reliable way in PowerShell to pass one-off env var to a command is setting it in $env: scope 
             # just before the command (which we did above line 59), OR using Start-Process -Environment (PS Core 7+ only).
             # Since we assume standard Windows PowerShell 5.1, global $env: is the way.
             
            $p = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npx prisma db push --schema=`"$schemaPath`" --skip-generate --accept-data-loss" -NoNewWindow -PassThru -Wait
            if ($p.ExitCode -ne 0) {
                Write-Warning "Failed to push schema for $($app.Name)"
            }
        } catch {
            Write-Warning "Error running prisma for $($app.Name): $_"
        }
    }
}

Write-Host "--------------------------------------------------"
Write-Host "✅ Database Initialization Complete"
