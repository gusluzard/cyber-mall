param(
	[string]$Configuration = "Release"
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location $scriptDir

# Paths
$wixBin = "${env:ProgramFiles(x86)}\WiX Toolset v3.14\bin"
$candle = Join-Path $wixBin 'candle.exe'
$light = Join-Path $wixBin 'light.exe'

if (-not (Test-Path $candle)) { Write-Error "No se encontró candle.exe en $wixBin. Ajusta la ruta del WiX Bin."; exit 1 }
if (-not (Test-Path $light)) { Write-Error "No se encontró light.exe en $wixBin. Ajusta la ruta del WiX Bin."; exit 1 }

# Build
if (Test-Path obj) { Remove-Item obj -Recurse -Force }
New-Item -ItemType Directory -Path obj | Out-Null

& $candle -out "obj\Bundle.wixobj" "Bundle.wxs"
if ($LASTEXITCODE -ne 0) { Write-Error "candle falló"; exit $LASTEXITCODE }

& $light -out "bin\$Configuration\CyberFlowAgentInstaller.exe" "obj\Bundle.wixobj" -ext WixBalExtension
if ($LASTEXITCODE -ne 0) { Write-Error "light falló"; exit $LASTEXITCODE }

$out = "bin\$Configuration\CyberFlowAgentInstaller.exe"
if (Test-Path $out) { Write-Host "Bundle creado en: $(Resolve-Path $out)" -ForegroundColor Green } else { Write-Host "Bundle creado en: $out" -ForegroundColor Yellow }
Pop-Location
