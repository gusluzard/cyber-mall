$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = (Resolve-Path (Join-Path $scriptDir '..\..\..')).Path
$project = Join-Path $repoRoot 'client-agent\CyberFlowAgent\CyberFlowAgent.csproj'
$publishDir = Join-Path $repoRoot 'client-agent\CyberFlowAgent\bin\Release\net8.0-windows\win-x64\publish'
$installerScript = Join-Path $scriptDir 'Setup.iss'
$innoCandidates = @(
    (Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 7\ISCC.exe'),
    (Join-Path $env:ProgramFiles 'Inno Setup 7\ISCC.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'),
    (Join-Path $env:ProgramFiles 'Inno Setup 6\ISCC.exe')
)

$compiler = Get-Command ISCC.exe -ErrorAction SilentlyContinue
if ($compiler) {
    $isccPath = $compiler.Source
} else {
    $isccPath = $innoCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $isccPath) {
    throw 'No se encontró ISCC.exe de Inno Setup 6 o 7. Instala Inno Setup o agrega ISCC.exe al PATH.'
}

Write-Host 'Publicando agente autocontenido para Windows x64…'
dotnet publish $project -c Release -f net8.0-windows -r win-x64 --self-contained true `
    -p:PublishSingleFile=true `
    -p:IncludeNativeLibrariesForSelfExtract=true `
    -p:EnableCompressionInSingleFile=true `
    -p:DebugType=None `
    -p:DebugSymbols=false `
    -o $publishDir
if ($LASTEXITCODE -ne 0) { throw 'Falló la publicación de CyberFlow Agent.' }

Write-Host 'Compilando instalador EXE…'
& $isccPath $installerScript
if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación del instalador Inno Setup.' }

$output = Join-Path $scriptDir '..\Output\CyberFlowAgent-Setup.exe'
Write-Host "Instalador generado: $((Resolve-Path $output).Path)" -ForegroundColor Green
