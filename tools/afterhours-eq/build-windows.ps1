param([string]$OutputPath = (Join-Path $PSScriptRoot "afterhours-eq.exe"))
$ErrorActionPreference = "Stop"

$csc = Join-Path $env:WINDIR "Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path -LiteralPath $csc)) { $csc = Join-Path $env:WINDIR "Microsoft.NET\Framework\v4.0.30319\csc.exe" }
if (-not (Test-Path -LiteralPath $csc)) { throw "The .NET Framework C# compiler was not found: $csc" }
$outputDir = Split-Path -Parent $OutputPath
New-Item -ItemType Directory -Force -Path $outputDir | Out-Null

& $csc /nologo /optimize+ /unsafe /target:winexe "/out:$OutputPath" (Join-Path $PSScriptRoot "main.cs")
if ($LASTEXITCODE -ne 0) { throw "csc failed to build afterhours-eq.exe" }
Write-Output "Built $OutputPath"
