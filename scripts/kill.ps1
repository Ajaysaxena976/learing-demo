param(
    [int]$Port
)

if (-not $Port) {
    Write-Error "Please provide a port number. Usage: ./kill.ps1 <Port>"
    exit 1
}

$process = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue

if ($process) {
    $pid = $process.OwningProcess
    Stop-Process -Id $pid -Force
    Write-Host "✅ Killed process $pid on port $Port"
}
else {
    Write-Warning "No process found running on port $Port"
}
