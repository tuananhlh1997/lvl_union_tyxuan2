$folders = @(
    "certificates\CertificatePage.tsx",
    "computerSkill\ComputerSkillPage.tsx",
    "contractType\ContractTypePage.tsx",
    "decided\DecidedPage.tsx",
    "foreignLanguage\ForeignLanguagePage.tsx",
    "job\JobPage.tsx",
    "nation\NationPage.tsx",
    "position\PositionPage.tsx",
    "qualification\QualificationPage.tsx",
    "rating\RatingPage.tsx",
    "ratingMoney\RatingMoneyPage.tsx",
    "religion\ReligionPage.tsx",
    "state\StatePage.tsx",
    "vacation\VacationPage.tsx"
)

foreach ($file in $folders) {
    $path = "src\modules\category\$file"
    if (Test-Path $path) {
        $content = Get-Content $path -Raw
        
        # Add import if not exists
        if ($content -notmatch "import.*\{.*Download.*Plus.*\}.*from 'lucide-react'") {
            $content = $content -replace "(import.*from '@/components/ui/button')", "`$1`nimport { Download, Plus } from 'lucide-react'"
        }
        
        # Update Thêm button
        $content = $content -replace "(\s+<Button[^>]*onClick=\{\(\) => setShowAddModal\(true\)\}[^>]*>\s*)Thêm(\s*</Button>)", "`$1<Plus className=`"h-3.5 w-3.5 mr-1`" />`nThêm`$2"
        
        # Update Xuất button
        $content = $content -replace "(\s+<Button[^>]*onClick=\{handleExportExcel\}[^>]*>\s*)\{exportMutation\.isPending \? 'Đang xuất\.\.\.' : 'Xuất'\}(\s*</Button>)", "`$1<Download className=`"h-3.5 w-3.5 mr-1`" />`n{exportMutation.isPending ? 'Đang xuất...' : 'Xuất Excel'}`$2"
        
        Set-Content $path $content -NoNewline
        Write-Host "Updated: $file"
    }
}
