param(
  [string]$ExePath = "$env:ProgramFiles\CyberFlowAgent\CyberFlowAgent.exe"
)
# Añade regla de firewall para permitir tráfico entrante y saliente para el ejecutable especificado.
if (-Not (Test-Path $ExePath)) { Write-Error "No se encontró el ejecutable en $ExePath"; exit 1 }
$baseName = [System.IO.Path]::GetFileNameWithoutExtension($ExePath)
# Inbound
New-NetFirewallRule -DisplayName "$baseName - Allow Inbound" -Direction Inbound -Program $ExePath -Action Allow -Profile Any -ErrorAction SilentlyContinue
# Outbound
New-NetFirewallRule -DisplayName "$baseName - Allow Outbound" -Direction Outbound -Program $ExePath -Action Allow -Profile Any -ErrorAction SilentlyContinue
Write-Output "Reglas de firewall añadidas para $ExePath"