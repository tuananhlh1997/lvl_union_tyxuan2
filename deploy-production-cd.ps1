param(
    [switch]$SkipBuild = $false,
    [string]$Target = "23" # Options: 23, 13, all
)

# ============ LOGGING CONFIG ============
$LogDir = ".\logs"
if (-not (Test-Path $LogDir)) { New-Item -ItemType Directory -Path $LogDir | Out-Null }
$LogTimestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$LogFile = "$LogDir\deploy_cd_$LogTimestamp.log"

# Bắt đầu ghi log
Start-Transcript -Path $LogFile -Append

# ============ CẤU HÌNH CD ============
$Username = "tyxuan2\86230"
$Password = "LHTA@456"
$AppName = "cd-frontend"
$AppPort = "8387"

# Xác định danh sách IP mục tiêu
$TargetIPs = @()
if ($Target -eq "all") {
    $TargetIPs = @("192.168.60.23", "192.168.60.13")
} elseif ($Target -eq "13") {
    $TargetIPs = @("192.168.60.13")
} else {
    $TargetIPs = @("192.168.60.23")
}
# ==================================

Write-Host "========================================" -ForegroundColor Magenta
Write-Host "  DEPLOY CD-FRONTEND TO PRODUCTION" -ForegroundColor Magenta
Write-Host "  Start Time: $(Get-Date)" -ForegroundColor Magenta
Write-Host "  Targets: $($TargetIPs -join ', ')" -ForegroundColor Magenta
Write-Host "  Log File: $LogFile" -ForegroundColor Magenta
Write-Host "========================================" -ForegroundColor Magenta
Write-Host ""

try {
    # Bước 1: Tự động tăng version CD (Chỉ làm 1 lần)
    Write-Host "[1/7] Bumping CD version..." -ForegroundColor Yellow
    node scripts/bump-version.cjs patch cd
    if ($LASTEXITCODE -ne 0) {
        throw "Bump version FAILED!"
    }
    Write-Host "[1/7] CD Version bumped!" -ForegroundColor Green

    # Bước 2: Build (Chỉ làm 1 lần)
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

    foreach ($CurrentIP in $TargetIPs) {
        Write-Host ""
        Write-Host ">>> DEPLOYING TO: $CurrentIP" -ForegroundColor Cyan
        
        $ServerPath = "\\$CurrentIP\d$\public\cd-frontend"
        $ServerRoot = "\\$CurrentIP\d$\public"
        Write-Host "    Path: $ServerPath" -ForegroundColor Gray

        # Bước 3: Kết nối Network Drive với credential
        Write-Host "    [3/7] Checking server connection..." -ForegroundColor Yellow
        if (-not (Test-Path $ServerRoot)) {
            Write-Host "          Root path not accessible, attempting to connect..." -ForegroundColor Gray
            net use $ServerRoot /delete 2>$null
            $connectResult = net use $ServerRoot /user:$Username $Password 2>&1
            if ($LASTEXITCODE -ne 0) {
                Write-Host "          Failed to connect to ${CurrentIP}: $connectResult" -ForegroundColor Red
                continue # Bỏ qua server này và tiếp tục server khác
            }
            Write-Host "          Connected to server root!" -ForegroundColor Green
        } else {
            Write-Host "          Server root is already accessible!" -ForegroundColor Green
        }

        # Bước 4: Backup version hiện tại trước khi deploy
        Write-Host "    [4/8] Backing up current version..." -ForegroundColor Yellow
        $versionsDir = "$ServerPath\versions"
        if (-not (Test-Path $versionsDir)) {
            New-Item -ItemType Directory -Path $versionsDir -Force | Out-Null
        }
        
        $currentVersionFile = "$ServerPath\version.json"
        if (Test-Path $currentVersionFile) {
            $currentVersionContent = Get-Content $currentVersionFile -Raw | ConvertFrom-Json
            $currentVersion = $currentVersionContent.version
            $backupDir = "$versionsDir\v$currentVersion"
            
            if (-not (Test-Path $backupDir)) {
                Write-Host "          Backing up v$currentVersion..." -ForegroundColor Gray
                $filesToBackup = Get-ChildItem -Path $ServerPath -Exclude "logs", "versions"
                New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
                $filesToBackup | Copy-Item -Destination $backupDir -Recurse -Force
                Write-Host "          Backup saved to: $backupDir" -ForegroundColor Gray
            } else {
                Write-Host "          v$currentVersion already backed up, skipping..." -ForegroundColor Gray
            }
        }
        Write-Host "    [4/8] Backup complete!" -ForegroundColor Green

        # Bước 5: Copy dist/ lên server
        Write-Host "    [5/8] Copying dist/ to server root..." -ForegroundColor Yellow
        if (-not (Test-Path $ServerPath)) {
            New-Item -ItemType Directory -Path $ServerPath -Force | Out-Null
        }

        $source = ".\dist\*"
        $destination = "$ServerPath\"
        Copy-Item -Path $source -Destination $destination -Recurse -Force
        Copy-Item -Path ".\public\version-cd.json" -Destination "$ServerPath\version-cd.json" -Force
        Write-Host "    [5/8] Copy dist SUCCESS!" -ForegroundColor Green

        # Bước 7: Tạo versions-list.json
        Write-Host "    [7/9] Generating versions-list.json..." -ForegroundColor Yellow
        $versionsList = @{ success = $true; versions = @(); currentVersion = $null }
        $currentVersionFile = "$ServerPath\version.json"
        if (Test-Path $currentVersionFile) {
            $versionsList.currentVersion = Get-Content $currentVersionFile -Raw | ConvertFrom-Json
        }
        if (Test-Path $versionsDir) {
            $versionFolders = Get-ChildItem -Path $versionsDir -Directory | Where-Object { $_.Name -like "v*" }
            foreach ($folder in $versionFolders) {
                $versionInfo = @{
                    version = $folder.Name.TrimStart('v')
                    folder = $folder.Name
                    backupDate = $folder.CreationTime.ToString("yyyy-MM-ddTHH:mm:ssZ")
                }
                $versionJsonPath = Join-Path $folder.FullName "version.json"
                if (Test-Path $versionJsonPath) {
                    $versionData = Get-Content $versionJsonPath -Raw | ConvertFrom-Json
                    $versionInfo.buildDate = $versionData.buildDate
                    $versionInfo.buildTime = $versionData.buildTime
                    $versionInfo.copyright = $versionData.copyright
                }
                $versionsList.versions += $versionInfo
            }
            $versionsList.versions = $versionsList.versions | Sort-Object -Property version -Descending
        }
        $versionsListPath = "$ServerPath\versions-list.json"
        $versionsList | ConvertTo-Json -Depth 10 | Set-Content -Path $versionsListPath -Encoding UTF8
        Write-Host "    [7/9] Versions list generated!" -ForegroundColor Green

        # Bước 9: Copy Log file lên server
        Write-Host "    [9/9] Copying deploy log to server..." -ForegroundColor Yellow
        $ServerLogDir = "$ServerPath\logs"
        if (-not (Test-Path $ServerLogDir)) { New-Item -ItemType Directory -Path $ServerLogDir -Force | Out-Null }
        Copy-Item -Path $LogFile -Destination $ServerLogDir -Force
        Write-Host "    [9/9] Log file copied to server!" -ForegroundColor Green

        # Ngắt kết nối
        net use $ServerRoot /delete 2>$null
    }

    Write-Host ""
    Write-Host "========================================" -ForegroundColor Magenta
    Write-Host "  ALL CD DEPLOYS COMPLETED!" -ForegroundColor Magenta
    Write-Host "========================================" -ForegroundColor Magenta
    Stop-Transcript

} catch {
    Write-Host "ERROR: $_" -ForegroundColor Red
    Stop-Transcript
    exit 1
}
