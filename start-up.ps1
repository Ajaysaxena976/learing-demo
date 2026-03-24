$services = @(
    "gateway",
    "accounts",
    "admin",
    "admin-accounts",
    "admin-wallet",
    "courses",
    "decentralized-learning",
    "depin-backend",
    "dr-projection-service",
    "engine",
    "master-learning",
    "notification",
    "private-dec",
    "public-dec",
    "reports",
    "wallet"
)

Write-Host "Starting Magnum Monorepo Services Sequentially..."

# 1. Kill existing processes to prevent EADDRINUSE
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force

foreach ($service in $services) {
    Write-Host "-------------------------------------------"
    Write-Host "Starting $service..."
    
    # Start the service in the background
    $process = Start-Process -FilePath "npx.cmd" -ArgumentList "nx serve $service" -NoNewWindow -PassThru
    
    # Default port
    $port = 3000
    if ($service -eq "accounts") { $port = 3001 }
    elseif ($service -eq "admin") { $port = 3002 }
    elseif ($service -eq "admin-accounts") { $port = 3003 }
    elseif ($service -eq "admin-wallet") { $port = 3004 }
    elseif ($service -eq "courses") { $port = 3005 }
    elseif ($service -eq "decentralized-learning") { $port = 3006 }
    elseif ($service -eq "depin-backend") { $port = 3007 }
    elseif ($service -eq "dr-projection-service") { $port = 3008 }
    elseif ($service -eq "engine") { $port = 3009 }
    elseif ($service -eq "master-learning") { $port = 3010 }
    elseif ($service -eq "notification") { $port = 3011 }
    elseif ($service -eq "private-dec") { $port = 3012 }
    elseif ($service -eq "public-dec") { $port = 3013 }
    elseif ($service -eq "reports") { $port = 3014 }
    elseif ($service -eq "wallet") { $port = 3015 }

    # Wait for health check
    $healthy = $false
    $attempts = 0
    while (-not $healthy -and $attempts -lt 15) {
        try {
            $resp = Invoke-RestMethod -Uri "http://localhost:$port/health" -TimeoutSec 1 -ErrorAction SilentlyContinue
            if ($resp.status -eq "UP") {
                $healthy = $true
            }
        }
        catch {}
        if (-not $healthy) {
            Start-Sleep -Seconds 2
            $attempts++
        }
    }

    if ($healthy) {
        Write-Host "READY: $service is UP on port $port"
    }
    else {
        Write-Host "STILL STARTING: $service"
    }
}

Write-Host "All services attempted startup."
