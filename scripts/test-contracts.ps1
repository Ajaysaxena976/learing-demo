$projects = @("accounts", "admin-accounts", "admin", "master-learning", "gateway")
$failed = 0

foreach ($project in $projects) {
    Write-Host "Testing $project..."
    $cmd = "npx jest apps/$project/tests/contract/api.spec.ts --config apps/$project/jest.config.ts"
    Invoke-Expression $cmd
    if ($LASTEXITCODE -ne 0) {
        $failed = 1
        Write-Error "$project contract tests failed!"
    }
}

if ($failed -eq 0) {
    Write-Host "All contract tests passed!" -ForegroundColor Green
} else {
    Write-Host "Some tests failed." -ForegroundColor Red
    exit 1
}
