$Username = "tyxuan2\86230"
$Password = "LHTA@456"
$Servers = @("192.168.60.13", "192.168.60.23")

foreach ($ip in $Servers) {
    Write-Host "=============================" -ForegroundColor Cyan
    Write-Host "Checking Server: $ip" -ForegroundColor Cyan
    Write-Host "=============================" -ForegroundColor Cyan
    
    $ServerRoot = "\\$ip\d$\public"
    
    # Try connecting
    & net use $ServerRoot /delete 2>$null | Out-Null
    $connect = & net use $ServerRoot /user:$Username $Password 2>&1
    
    $webConfigPath = "\\$ip\d$\public\cd-frontend\web.config"
    if (Test-Path $webConfigPath) {
        Write-Host "[FOUND] web.config exists." -ForegroundColor Green
        $content = Get-Content $webConfigPath -Raw
        if ($content -like "*.mjs*") {
            Write-Host "[OK] web.config is UPDATED with .mjs mimeType." -ForegroundColor Green
        } else {
            Write-Host "[WARNING] web.config is OUTDATED (missing .mjs mimeType)." -ForegroundColor Yellow
        }
    } else {
        Write-Host "[ERROR] web.config DOES NOT EXIST on this server." -ForegroundColor Red
    }
    
    # Clean up connection
    & net use $ServerRoot /delete 2>$null | Out-Null
}
