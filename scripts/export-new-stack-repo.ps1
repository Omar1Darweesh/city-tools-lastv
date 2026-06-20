# Export a clean copy of the NEW City Tools stack for a standalone repo.
# Usage: .\scripts\export-new-stack-repo.ps1
#        .\scripts\export-new-stack-repo.ps1 -Dest "C:\path\city-tools-platform"

param(
    [string]$Dest = (Join-Path (Split-Path (Split-Path $PSScriptRoot -Parent) -Parent) "city-tools-platform")
)

$Src = Split-Path $PSScriptRoot -Parent
$ExcludeDirs = @('node_modules', 'dist', '.next', 'CityTools-Server-0.0.1', '.git', 'uploads', 'coverage', 'postgresql-data', 'postgresql-portable', 'node-portable', 'backups')

Write-Host "Export NEW stack only"
Write-Host "  From: $Src"
Write-Host "  To:   $Dest"

if (Test-Path $Dest) {
    Write-Host "Removing existing $Dest ..."
    Remove-Item -Recurse -Force $Dest
}
New-Item -ItemType Directory -Path $Dest | Out-Null

function Copy-Tree {
    param([string]$RelativePath)
    $from = Join-Path $Src $RelativePath
    $to = Join-Path $Dest $RelativePath
    if (-not (Test-Path $from)) {
        Write-Warning "Skip missing: $RelativePath"
        return
    }
    Write-Host "  + $RelativePath"
    robocopy $from $to /E /NFL /NDL /NJH /NJS /nc /ns /np `
        /XD $ExcludeDirs `
        /XF *.zip .env .env.local .env.production | Out-Null
}

@('backend', 'website', 'backoffice', 'pos-client', 'scripts') | ForEach-Object { Copy-Tree $_ }

foreach ($file in @('deploy-city-tools.sh')) {
    $from = Join-Path $Src $file
    if (Test-Path $from) {
        Copy-Item $from (Join-Path $Dest $file)
        Write-Host "  + $file"
    }
}

# Remove legacy bundled server if copied
$legacy = Join-Path $Dest "backend\CityTools-Server-0.0.1"
if (Test-Path $legacy) { Remove-Item -Recurse -Force $legacy }
Get-ChildItem (Join-Path $Dest "backend") -Filter "CityTools-Server*.zip" -ErrorAction SilentlyContinue | Remove-Item -Force

Write-Host ""
Write-Host "Done. Next:"
Write-Host "  cd `"$Dest`""
Write-Host "  git init"
Write-Host "  git add ."
Write-Host "  git commit -m `"Initial commit: City Tools new stack`""
Write-Host "  gh repo create YOUR_ORG/city-tools-platform --private --source=. --push"
