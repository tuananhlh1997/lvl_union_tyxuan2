$files = @(
    "src\modules\system\permission\PermissionPage.tsx",
    "src\modules\system\program\ProgramPage.tsx",
    "src\modules\system\user\UserPage.tsx"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        $content = Get-Content $file -Raw
        
        # Add import if not exists
        if ($content -notmatch "import.*\{.*Download.*Plus.*\}.*from 'lucide-react'") {
            $content = $content -replace "(import.*from '@/components/ui/button')", "`$1`nimport { Download, Plus } from 'lucide-react'"
        }
        
        # Update Thêm button
        $content = $content -replace "(\s+<Button[^>]*onClick=\{\(\) => setShowAddModal\(true\)\}[^>]*>\s*)Thêm(\s*</Button>)", "`$1<Plus className=`"h-3.5 w-3.5 mr-1`" />`nThêm`$2"
        
        # Update Xuất button
        $content = $content -replace "(\s+<Button[^>]*onClick=\{handleExportExcel\}[^>]*>\s*)\{exportMutation\.isPending \? 'Đang xuất\.\.\.' : 'Xuất'\}(\s*</Button>)", "`$1<Download className=`"h-3.5 w-3.5 mr-1`" />`n{exportMutation.isPending ? 'Đang xuất...' : 'Xuất Excel'}`$2"
        
        Set-Content $file $content -NoNewline
        Write-Host "Updated: $file"
    }
}
