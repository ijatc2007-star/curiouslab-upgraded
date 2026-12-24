$ErrorActionPreference = 'Stop'
$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = Join-Path $scriptDir 'EduPlatformUpgraded.cs'
$outDir = Join-Path $scriptDir 'dist'
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }
$outExe = Join-Path $outDir 'EduPlatformUpgraded.exe'
& $csc /nologo /target:winexe /optimize+ /out:$outExe /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll $src
if ($LASTEXITCODE -ne 0) { throw "Compilation failed: $LASTEXITCODE" }
$hash = (Get-FileHash -Path $outExe -Algorithm SHA256).Hash.ToLowerInvariant()
Write-Host "Built: $outExe"
Write-Host "Size: $((Get-Item $outExe).Length) bytes"
Write-Host "SHA256: $hash"
