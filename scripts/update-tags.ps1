$projects_api = @("accounts", "admin-accounts", "admin", "master-learning", "gateway")
$projects_internal = @("wallet", "admin-wallet", "engine", "reports", "notification", "courses", "decentralized-learning", "private-dec", "public-dec", "depin-backend", "dr-projection-service")

# Function to update project.json
function Update-ProjectJson($appName, $layerTag) {
    $path = "apps/$appName/project.json"
    if (Test-Path $path) {
        $json = Get-Content $path | ConvertFrom-Json
        $json.tags = @("type:app", $layerTag)
        $json | ConvertTo-Json -Depth 10 | Set-Content $path
        Write-Host "Updated $appName with tag $layerTag"
    }
    else {
        Write-Host "Warning: $path not found"
    }
}

foreach ($app in $projects_api) {
    Update-ProjectJson $app "layer:api"
}

foreach ($app in $projects_internal) {
    Update-ProjectJson $app "layer:internal"
}

# Update lib swagger-utils
$libPath = "libs/swagger-utils/project.json"
if (Test-Path $libPath) {
    $json = Get-Content $libPath | ConvertFrom-Json
    $json.tags = @("scope:shared", "lib:swagger")
    $json | ConvertTo-Json -Depth 10 | Set-Content $libPath
    Write-Host "Updated swagger-utils with tag lib:swagger"
}
