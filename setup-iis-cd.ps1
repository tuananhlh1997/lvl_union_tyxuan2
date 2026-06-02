# setup-iis-cd.ps1
# Chạy trực tiếp trên server 192.168.60.13 với quyền Administrator
# Script tạo IIS site mới cho cd-frontend

Import-Module WebAdministration

$SiteName = "cd-frontend"
$PhysicalPath = "D:\public\cd-frontend"
$Port = 8387
$AppPoolName = "cd-frontend"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup IIS Site: $SiteName" -ForegroundColor Cyan
Write-Host "  Path: $PhysicalPath" -ForegroundColor Cyan
Write-Host "  Port: $Port (HTTPS)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Bước 1: Kiểm tra thư mục tồn tại
if (-not (Test-Path $PhysicalPath)) {
    Write-Host "ERROR: Physical path does not exist: $PhysicalPath" -ForegroundColor Red
    Write-Host "Please deploy the app first!" -ForegroundColor Red
    exit 1
}
Write-Host "[1/5] Physical path OK" -ForegroundColor Green

# Bước 2: Tìm SSL Certificate
Write-Host "[2/5] Finding SSL certificate..." -ForegroundColor Yellow
$cert = Get-ChildItem Cert:\LocalMachine\My | Where-Object { $_.NotAfter -gt (Get-Date) } | Sort-Object NotAfter -Descending | Select-Object -First 1
if (-not $cert) {
    Write-Host "WARNING: No SSL certificate found! Will create HTTP binding instead." -ForegroundColor Yellow
    $useHttps = $false
} else {
    Write-Host "    Found cert: $($cert.Subject) (Expires: $($cert.NotAfter))" -ForegroundColor Gray
    $useHttps = $true
}

# Bước 3: Kiểm tra xem port có đang bị dùng không
$existingSite = Get-Website | Where-Object { 
    $_.Bindings.Collection | Where-Object { $_.bindingInformation -like "*:${Port}:*" -or $_.bindingInformation -like "*:${Port}" }
}
if ($existingSite) {
    Write-Host ""
    Write-Host "WARNING: Port $Port is already used by site: $($existingSite.Name)" -ForegroundColor Yellow
    $choice = Read-Host "Do you want to STOP the old site and continue? (Y/N)"
    if ($choice -ne "Y" -and $choice -ne "y") {
        Write-Host "Cancelled." -ForegroundColor Gray
        exit 0
    }
    Write-Host "    Stopping site: $($existingSite.Name)..." -ForegroundColor Gray
    Stop-Website -Name $existingSite.Name
    Write-Host "    Site stopped." -ForegroundColor Green
}

# Bước 4: Tạo Application Pool
Write-Host "[3/5] Creating Application Pool: $AppPoolName..." -ForegroundColor Yellow
if (Test-Path "IIS:\AppPools\$AppPoolName") {
    Write-Host "    App Pool already exists, skipping..." -ForegroundColor Gray
} else {
    New-WebAppPool -Name $AppPoolName
    Set-ItemProperty "IIS:\AppPools\$AppPoolName" -Name managedRuntimeVersion -Value ""
    Set-ItemProperty "IIS:\AppPools\$AppPoolName" -Name managedPipelineMode -Value "Integrated"
    Write-Host "    App Pool created (No Managed Code)." -ForegroundColor Green
}

# Bước 5: Tạo Website
Write-Host "[4/5] Creating Website: $SiteName..." -ForegroundColor Yellow
if (Test-Path "IIS:\Sites\$SiteName") {
    Write-Host "    Site already exists, removing..." -ForegroundColor Gray
    Remove-Website -Name $SiteName
}

if ($useHttps) {
    New-Website -Name $SiteName `
        -PhysicalPath $PhysicalPath `
        -ApplicationPool $AppPoolName `
        -Port $Port `
        -Ssl `
        -HostHeader "" `
        -Force
    
    # Gắn SSL Certificate
    $binding = Get-WebBinding -Name $SiteName -Protocol "https"
    $binding.AddSslCertificate($cert.Thumbprint, "My")
    Write-Host "    HTTPS site created with SSL cert." -ForegroundColor Green
} else {
    New-Website -Name $SiteName `
        -PhysicalPath $PhysicalPath `
        -ApplicationPool $AppPoolName `
        -Port $Port `
        -Force
    Write-Host "    HTTP site created." -ForegroundColor Green
}

# Bước 6: Start Website
Write-Host "[5/5] Starting website..." -ForegroundColor Yellow
Start-Website -Name $SiteName
Write-Host "    Website started!" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  IIS Site '$SiteName' is ready!" -ForegroundColor Cyan
if ($useHttps) {
    Write-Host "  URL: https://192.168.60.13:$Port" -ForegroundColor Cyan
} else {
    Write-Host "  URL: http://192.168.60.13:$Port" -ForegroundColor Cyan
}
Write-Host "========================================" -ForegroundColor Cyan

# Hiện danh sách sites
Write-Host ""
Write-Host "Current IIS Sites:" -ForegroundColor Yellow
Get-Website | Format-Table Name, State, PhysicalPath -AutoSize
