# deploy-production-cd.ps1
# Script tự động deploy CD lên server production

param(
    [switch]$SkipBuild = $false
)

# ============ LOGGING CONFIG ============
$LogDir = ".\logs"
if (-not (Test-Path $LogDir)) { New-Item -ItemType Directory -Path $LogDir | Out-Null }
$LogTimestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$LogFile = "$LogDir\deploy_cd_$LogTimestamp.log"

# Bắt đầu ghi log
Start-Transcript -Path $LogFile -Append

# ============ CẤU HÌNH CD ============
$ServerPath = "\\192.168.60.13\d$\public\hr-frontend"
$Username = "tyxuan2\86230"
$Password = "LHTA@456"
$ServerIP = "192.168.60.13"
$AppName = "hr-frontend"
$AppPort = "8386"
# ==================================

Write-Host "========================================" -ForegroundColor Magenta
Write-Host "  DEPLOY CD-FRONTEND TO PRODUCTION" -ForegroundColor Magenta
Write-Host "  Start Time: $(Get-Date)" -ForegroundColor Magenta
Write-Host "  Log File: $LogFile" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""

try {
    # Bước 1: Tự động tăng version CD
    Write-Host "[1/7] Bumping CD version..." -ForegroundColor Yellow
    node scripts/bump-version.cjs patch cd
    if ($LASTEXITCODE -ne 0) {
        throw "Bump version FAILED!"
    }
    Write-Host "[1/7] CD Version bumped!" -ForegroundColor Green

    # Bước 2: Build (nếu không skip)
    if (-not $SkipBuild) {
        Write-Host "[2/7] Building production..." -ForegroundColor Yellow
        npm run build
        if ($LASTEXITCODE -ne 0) {
            throw "Build FAILED!"
        }
        Write-Host "[2/7] Build SUCCESS!" -ForegroundColor Green
    } else {
        Write-Host "[2/7] Skipped build (using existing dist/)" -ForegroundColor Gray
    }

    # Bước 3: Kết nối Network Drive với credential
    Write-Host "[3/7] Connecting to server..." -ForegroundColor Yellow

    # Xóa kết nối cũ nếu có
    net use $ServerPath /delete 2>$null

    # Tạo kết nối mới với credential
    $securePassword = ConvertTo-SecureString $Password -AsPlainText -Force
    $credential = New-Object System.Management.Automation.PSCredential($Username, $securePassword)

    # Dùng net use để mount
    $connectResult = net use $ServerPath /user:$Username $Password 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to connect to server: $connectResult"
    }
    Write-Host "[3/7] Connected to server!" -ForegroundColor Green

    # Bước 4: Backup version hiện tại trước khi deploy
    Write-Host "[4/8] Backing up current version..." -ForegroundColor Yellow
    
    $versionsDir = "$ServerPath\versions"
    if (-not (Test-Path $versionsDir)) {
        New-Item -ItemType Directory -Path $versionsDir -Force | Out-Null
    }
    
    # Đọc version hiện tại từ server (nếu có)
    $currentVersionFile = "$ServerPath\dist\version.json"
    if (Test-Path $currentVersionFile) {
        $currentVersionContent = Get-Content $currentVersionFile -Raw | ConvertFrom-Json
        $currentVersion = $currentVersionContent.version
        $backupDir = "$versionsDir\v$currentVersion"
        
        # Chỉ backup nếu chưa tồn tại
        if (-not (Test-Path $backupDir)) {
            Write-Host "    Backing up v$currentVersion..." -ForegroundColor Gray
            Copy-Item -Path "$ServerPath\dist" -Destination $backupDir -Recurse -Force
            Write-Host "    Backup saved to: $backupDir" -ForegroundColor Gray
        } else {
            Write-Host "    v$currentVersion already backed up, skipping..." -ForegroundColor Gray
        }
    } else {
        Write-Host "    No previous version found, skipping backup..." -ForegroundColor Gray
    }
    Write-Host "[4/8] Backup complete!" -ForegroundColor Green

    # Bước 5: Copy dist/ lên server
    Write-Host "[5/8] Copying dist/ to server..." -ForegroundColor Yellow

    $source = ".\dist\*"
    $destination = "$ServerPath\dist\"

    # Tạo thư mục dist nếu chưa có
    if (-not (Test-Path "$ServerPath\dist")) {
        New-Item -ItemType Directory -Path "$ServerPath\dist" -Force | Out-Null
    }

    # Xóa dist cũ trên server
    if (Test-Path "$ServerPath\dist") {
        Remove-Item -Path "$ServerPath\dist\*" -Recurse -Force -ErrorAction SilentlyContinue
    }

    # Copy dist mới
    Copy-Item -Path $source -Destination $destination -Recurse -Force
    if ($LASTEXITCODE -ne 0) {
        throw "Copy FAILED!"
    }
    
    # Copy version-cd.json to server (app fetches this for CD version)
    Copy-Item -Path ".\public\version-cd.json" -Destination "$ServerPath\dist\version-cd.json" -Force
    
    Write-Host "[5/8] Copy dist SUCCESS!" -ForegroundColor Green

    # Bước 6: Copy server.cjs và package.json
    Write-Host "[6/9] Copying server files..." -ForegroundColor Yellow
    Copy-Item -Path ".\server.cjs" -Destination "$ServerPath\server.cjs" -Force
    Copy-Item -Path ".\package.json" -Destination "$ServerPath\package.json" -Force
    Copy-Item -Path ".\package-lock.json" -Destination "$ServerPath\package-lock.json" -Force -ErrorAction SilentlyContinue
    Copy-Item -Path ".\ecosystem.config.cjs" -Destination "$ServerPath\ecosystem.config.cjs" -Force
    
    # Copy certs directory if exists
    if (Test-Path ".\certs") {
        Write-Host "    Copying certs directory..." -ForegroundColor Gray
        $CertDest = "$ServerPath\certs"
        if (-not (Test-Path $CertDest)) { New-Item -ItemType Directory -Path $CertDest -Force | Out-Null }
        Copy-Item -Path ".\certs\*" -Destination $CertDest -Force
    }

    Write-Host "[6/9] Copy server files SUCCESS!" -ForegroundColor Green

    # Bước 7: Tạo versions-list.json (static file cho Frontend)
    Write-Host "[7/9] Generating versions-list.json..." -ForegroundColor Yellow
    
    $versionsList = @{
        success = $true
        versions = @()
        currentVersion = $null
    }
    
    # Đọc current version
    $currentVersionFile = "$ServerPath\dist\version.json"
    if (Test-Path $currentVersionFile) {
        $versionsList.currentVersion = Get-Content $currentVersionFile -Raw | ConvertFrom-Json
    }
    
    # Đọc danh sách versions từ thư mục versions/
    $versionsDir = "$ServerPath\versions"
    if (Test-Path $versionsDir) {
        $versionFolders = Get-ChildItem -Path $versionsDir -Directory | Where-Object { $_.Name -like "v*" }
        foreach ($folder in $versionFolders) {
            $versionInfo = @{
                version = $folder.Name.TrimStart('v')
                folder = $folder.Name
                backupDate = $folder.CreationTime.ToString("yyyy-MM-ddTHH:mm:ssZ")
            }
            
            # Đọc version.json nếu có
            $versionJsonPath = Join-Path $folder.FullName "version.json"
            if (Test-Path $versionJsonPath) {
                $versionData = Get-Content $versionJsonPath -Raw | ConvertFrom-Json
                $versionInfo.buildDate = $versionData.buildDate
                $versionInfo.buildTime = $versionData.buildTime
                $versionInfo.copyright = $versionData.copyright
            }
            
            $versionsList.versions += $versionInfo
        }
        # Sắp xếp theo version giảm dần
        $versionsList.versions = $versionsList.versions | Sort-Object -Property version -Descending
    }
    
    # Ghi file JSON vào dist/
    $versionsListPath = "$ServerPath\dist\versions-list.json"
    $versionsList | ConvertTo-Json -Depth 10 | Set-Content -Path $versionsListPath -Encoding UTF8
    Write-Host "    Generated: $versionsListPath" -ForegroundColor Gray
    Write-Host "[7/9] Versions list generated!" -ForegroundColor Green

    # Bước 8: Restart PM2 trên server từ xa với --update-env
    Write-Host "[8/9] Restarting PM2 on server..." -ForegroundColor Yellow

    # Sử dụng PowerShell Remoting để chạy lệnh PM2 trực tiếp trên server
    # Điều này đảm bảo environment variables từ ecosystem.config.cjs được cập nhật
    $pm2Restarted = $false
    
    try {
        Write-Host "    Attempting PowerShell Remoting (WinRM)..." -ForegroundColor Gray
        
        $securePassword = ConvertTo-SecureString $Password -AsPlainText -Force
        $remoteCred = New-Object System.Management.Automation.PSCredential($Username, $securePassword)
        
        # Tạo session và chạy lệnh PM2 restart với --update-env
        $session = New-PSSession -ComputerName $ServerIP -Credential $remoteCred -ErrorAction Stop
        
        $result = Invoke-Command -Session $session -ScriptBlock {
            param($AppPath, $AppName)
            
            Set-Location $AppPath
            
            # Kiểm tra PM2 có đang chạy app không
            $pm2List = & pm2 jlist 2>$null | ConvertFrom-Json
            $appRunning = $pm2List | Where-Object { $_.name -eq $AppName }
            
            if ($appRunning) {
                # App đang chạy - restart với --update-env để load config mới
                Write-Output "Restarting $AppName with --update-env..."
                & pm2 restart ecosystem.config.cjs --update-env 2>&1
            } else {
                # App chưa chạy - start mới
                Write-Output "Starting $AppName..."
                & pm2 start ecosystem.config.cjs --env production 2>&1
            }
            
            # Lưu config PM2
            & pm2 save 2>&1
            
            # Trả về status
            & pm2 list 2>&1
        } -ArgumentList "D:\public\hr-frontend", $AppName
        
        Write-Host $result -ForegroundColor Gray
        Remove-PSSession $session
        $pm2Restarted = $true
        Write-Host "    PM2 restarted with updated environment!" -ForegroundColor Green
        
    } catch {
        Write-Host "    WinRM failed: $_" -ForegroundColor Yellow
        Write-Host "    Falling back to API reload..." -ForegroundColor Yellow
        
        # Fallback: Gọi API /internal/reload (chỉ restart, không update env)
        try {
            $reloadUrl = "https://$ServerIP`:$AppPort/internal/reload"
            # Bỏ qua SSL cert errors cho self-signed cert
            [System.Net.ServicePointManager]::ServerCertificateValidationCallback = { $true }
            $reloadResponse = Invoke-WebRequest -Uri $reloadUrl -Method POST -TimeoutSec 5 -UseBasicParsing -ErrorAction SilentlyContinue
            if ($reloadResponse.StatusCode -eq 200) {
                Write-Host "    Reload API called successfully!" -ForegroundColor Gray
                Write-Host "    WARNING: Environment variables may not be updated!" -ForegroundColor Yellow
                Write-Host "    Please manually run: pm2 restart ecosystem.config.cjs --update-env" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "    Reload API timed out (expected - server is restarting)" -ForegroundColor Gray
        }
    }
    
    # Đợi server restart
    Write-Host "    Waiting for server to restart..." -ForegroundColor Gray
    Start-Sleep -Seconds 5
    
    # Kiểm tra server đã up chưa
    $retryCount = 0
    $serverOnline = $false
    while ($retryCount -lt 3 -and -not $serverOnline) {
        try {
            # Bỏ qua SSL cert errors
            [System.Net.ServicePointManager]::ServerCertificateValidationCallback = { $true }
            $healthCheck = Invoke-WebRequest -Uri "https://$ServerIP`:$AppPort/" -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
            if ($healthCheck.StatusCode -eq 200) {
                Write-Host "    Server is back online!" -ForegroundColor Green
                $serverOnline = $true
            }
        } catch {
            $retryCount++
            Write-Host "    Retry $retryCount/3 - Server may still be starting up..." -ForegroundColor Yellow
            Start-Sleep -Seconds 2
        }
    }

    Write-Host "[8/9] Server reload completed!" -ForegroundColor Green
    
    # Bước 9: Copy Log file lên server
    Write-Host "[9/9] Copying deploy log to server..." -ForegroundColor Yellow
    $ServerLogDir = "$ServerPath\logs"
    if (-not (Test-Path $ServerLogDir)) {
        New-Item -ItemType Directory -Path $ServerLogDir -Force | Out-Null
    }
    # Stop transcript trước khi copy để đảm bảo file được ghi đầy đủ
    Stop-Transcript
    
    Copy-Item -Path $LogFile -Destination $ServerLogDir -Force
    Write-Host "[9/9] Log file copied to server: $ServerLogDir" -ForegroundColor Green

    Write-Host ""
    Write-Host "========================================" -ForegroundColor Magenta
    Write-Host "  CD DEPLOY COMPLETED!" -ForegroundColor Magenta
    Write-Host "========================================" -ForegroundColor Magenta
    
} catch {
    Write-Host "ERROR: $_" -ForegroundColor Red
    
    # Nếu lỗi xảy ra, vẫn cố gắng copy log lên server nếu đã kết nối được
    if (Test-Path $ServerPath) {
        $ServerLogDir = "$ServerPath\logs"
        if (-not (Test-Path $ServerLogDir)) {
            New-Item -ItemType Directory -Path $ServerLogDir -Force | Out-Null
        }
        Stop-Transcript
        Copy-Item -Path $LogFile -Destination $ServerLogDir -Force -ErrorAction SilentlyContinue
    } else {
        Stop-Transcript
    }
    
    # Ngắt kết nối và exit
    net use $ServerPath /delete 2>$null
    exit 1
}

# Ngắt kết nối
net use $ServerPath /delete 2>$null

Write-Host ""
Write-Host "Access your CD app at: https://$ServerIP`:$AppPort" -ForegroundColor Magenta
