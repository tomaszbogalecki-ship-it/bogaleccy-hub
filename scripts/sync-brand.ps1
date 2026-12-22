<#
.SYNOPSIS
  Synchronizuje oficjalny pakiet marki (bog-tokens, bog-theme-init, bog-motion)
  z centralnego repozytorium Hub do wszystkich zarejestrowanych subdomen.
#>
$ErrorActionPreference = "Stop";
$HubBrand = "C:\Bogaleccy_Hub\Hub\brand";

$CoreFiles = @(
    "bog-tokens.css",
    "bog-theme-init.js",
    "bog-motion.css",
    "bog-motion.js"
);

# Rejestr subdomen (przy dodaniu nowej aplikacji dopisz tu wpis)
$Targets = @(
    @{ Name = "BogFinanse";   Dir = "C:\Bogaleccy_Hub\Finanse\public\brand";      DeployHint = "npx wrangler deploy" },
    @{ Name = "BogKindle";    Dir = "C:\Bogaleccy_Hub\panel-kindle\public\brand"; DeployHint = "npm run deploy (przebudowuje dist/public)" }
);

Write-Host "`n=== SYNC BRAND -> SUBDOMENY BOGALECCY.COM ===" -ForegroundColor Cyan;
foreach ($t in $Targets) {
    $parentRepo = Split-Path (Split-Path $t.Dir -Parent) -Parent;
    if (-not (Test-Path $parentRepo)) {
        Write-Host "  [POMINIETO] $($t.Name): brak repozytorium $parentRepo" -ForegroundColor Yellow;
        continue;
    }
    if (-not (Test-Path $t.Dir)) { New-Item -ItemType Directory -Path $t.Dir -Force | Out-Null; }

    foreach ($f in $CoreFiles) {
        Copy-Item (Join-Path $HubBrand $f) (Join-Path $t.Dir $f) -Force;
    }
    Write-Host "  [OK] $($t.Name) -> $($t.Dir)" -ForegroundColor Green;
    Write-Host "       Pamietaj o deployu: $($t.DeployHint)" -ForegroundColor DarkGray;
}
Write-Host "`nZakonczono synchronizacje. Uruchom .\scripts\audit-ecosystem.ps1, aby sprawdzic status Git." -ForegroundColor Cyan;
