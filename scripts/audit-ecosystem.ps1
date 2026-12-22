<#
.SYNOPSIS
  Audytuje cały ekosystem bogaleccy.com (pliki marki, dokumentacje, ikony 180x180,
  blokade workers_dev, czystosc Git oraz testy HTTP live na Cloudflare).
#>
$ErrorActionPreference = "Continue";
Add-Type -AssemblyName System.Drawing;

function Test-Check {
    param([string]$Label, [bool]$Ok, [string]$Note = "")
    if ($Ok) { Write-Host ("  [OK]    {0} {1}" -f $Label, $Note) -ForegroundColor Green; }
    else     { Write-Host ("  [BRAK]  {0} {1}" -f $Label, $Note) -ForegroundColor Red; }
}

function Check-Git {
    param([string]$Dir)
    Push-Location $Dir;
    $dirty  = @(git status --porcelain 2>$null);
    $branch = (git branch --show-current 2>$null).Trim();
    $ahead  = (git rev-list --count "@{u}..HEAD" 2>$null);
    Pop-Location;
    Test-Check "Git: czysty katalog ($branch)" ($dirty.Count -eq 0) $(if ($dirty.Count -gt 0) { "-> $($dirty -join ' | ')" } else { "" });
    if ($ahead -match '^\d+$') {
        Test-Check "Git: wypchniete na origin/$branch" ([int]$ahead -eq 0) $(if ([int]$ahead -gt 0) { "-> czeka $ahead commit(ow)" } else { "" });
    }
}

function Test-Icon180 {
    param([string]$Path)
    if (-not (Test-Path $Path)) { Test-Check "apple-touch-icon.png (180x180)" $false "-> brak pliku"; return; }
    $img = [System.Drawing.Image]::FromFile($Path);
    $w = $img.Width; $h = $img.Height;
    $img.Dispose();
    Test-Check "apple-touch-icon.png (${w}x${h})" ($w -eq 180 -and $h -eq 180);
}

function Check-WranglerLock {
    param([string]$Dir)
    $w = Get-ChildItem $Dir -Filter "wrangler.*" -File -ErrorAction SilentlyContinue | Select-Object -First 1;
    if (-not $w) { Test-Check "wrangler.*" $false "-> brak pliku"; return; }
    $raw = Get-Content $w.FullName -Raw -Encoding UTF8;
    Test-Check "workers_dev = false ($($w.Name))" ($raw -match 'workers_dev["\s:=]+false');
    Test-Check "preview_urls = false ($($w.Name))" ($raw -match 'preview_urls["\s:=]+false');
}

# === 1. HUB ===
$Hub = "C:\Bogaleccy_Hub\Hub";
Write-Host "`n=== 1. HUB ($Hub) ===" -ForegroundColor Cyan;
foreach ($f in @("brand\BRAND.md","brand\MOTION.md","brand\PROMPTS.md","docs\ARCHITECTURE.md","docs\CONTEXT-PACK.md","docs\DECISIONS.md","docs\apps\hub.md","docs\apps\finanse.md","docs\apps\kindle.md","scripts\sync-brand.ps1","scripts\audit-ecosystem.ps1",".assetsignore","icon.svg","apps.json")) {
    Test-Check $f (Test-Path "$Hub\$f");
}
$mJs = if (Test-Path "$Hub\brand\bog-motion.js") { Get-Content "$Hub\brand\bog-motion.js" -Raw } else { "" };
Test-Check "bog-motion.js v1.1 (kindle + cytaty)" (($mJs -match "app === 'kindle'") -and ($mJs -match "app === 'cytaty'"));
$ign = if (Test-Path "$Hub\.assetsignore") { Get-Content "$Hub\.assetsignore" -Raw } else { "" };
Test-Check ".assetsignore blokuje docs/ i scripts/" (($ign -match '(?m)^docs/') -and ($ign -match '(?m)^scripts/'));
Test-Icon180 "$Hub\apple-touch-icon.png";
Check-Git $Hub;

# === 2. BOGFINANSE ===
$Fin = "C:\Bogaleccy_Hub\Finanse";
$FinPub = "$Fin\public";
Write-Host "`n=== 2. BOGFINANSE ($Fin) ===" -ForegroundColor Cyan;
if (Test-Path $Fin) {
    $fmJs = if (Test-Path "$FinPub\brand\bog-motion.js") { Get-Content "$FinPub\brand\bog-motion.js" -Raw } else { "" };
    Test-Check "bog-motion.js v1.1 zsynchronizowane" ($fmJs -match "app === 'kindle'");
    Test-Check "icon.svg istnieje" (Test-Path "$FinPub\icon.svg");
    Test-Icon180 "$FinPub\apple-touch-icon.png";
    Check-WranglerLock $Fin;
    Check-Git $Fin;
}

# === 3. BOGKINDLE ===
$Knd = "C:\Bogaleccy_Hub\panel-kindle";
$KndPub = "$Knd\public";
Write-Host "`n=== 3. BOGKINDLE ($Knd) ===" -ForegroundColor Cyan;
if (Test-Path $Knd) {
    $kmJs = if (Test-Path "$KndPub\brand\bog-motion.js") { Get-Content "$KndPub\brand\bog-motion.js" -Raw } else { "" };
    Test-Check "bog-motion.js v1.1 zsynchronizowane" ($kmJs -match "app === 'kindle'");
    Test-Check "icon.svg istnieje" (Test-Path "$KndPub\icon.svg");
    Test-Icon180 "$KndPub\apple-touch-icon.png";
    Check-WranglerLock $Knd;
    Check-Git $Knd;
}

# === 4. TEST LIVE (CLOUDFLARE) ===
Write-Host "`n=== 4. TEST LIVE (CLOUDFLARE) ===" -ForegroundColor Cyan;
$checks = @(
    @{ Label = "bogaleccy.com/brand/BRAND.md zablokowane";      Url = "https://bogaleccy.com/brand/BRAND.md";      Expect = "404" },
    @{ Label = "bogaleccy.com/docs/ARCHITECTURE.md zablokowane"; Url = "https://bogaleccy.com/docs/ARCHITECTURE.md"; Expect = "404" },
    @{ Label = "bogaleccy.com/scripts/sync-brand.ps1 zablokowane"; Url = "https://bogaleccy.com/scripts/sync-brand.ps1"; Expect = "404" },
    @{ Label = "bogaleccy.com/brand/bog-motion.js dostepne";    Url = "https://bogaleccy.com/brand/bog-motion.js"; Expect = "200" },
    @{ Label = "finanse.bogaleccy.com za CF Access";            Url = "https://finanse.bogaleccy.com/";            Expect = "302" },
    @{ Label = "panelkindle.bogaleccy.com za CF Access";        Url = "https://panelkindle.bogaleccy.com/";        Expect = "302" }
);
foreach ($c in $checks) {
    $code = curl.exe -s -o NUL -w "%{http_code}" $c.Url;
    Test-Check $c.Label ($code -eq $c.Expect) "(HTTP $code)";
}
