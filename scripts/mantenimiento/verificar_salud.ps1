# Verifica la salud de la API (Actuator) y registra el resultado. Programado cada 5 minutos.
param(
    [string]$Url = "http://localhost:8080/actuator/health",
    [string]$Bitacora = "C:\autocare360\logs\salud.log"
)
New-Item -ItemType Directory -Force (Split-Path $Bitacora) | Out-Null
$fecha = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
try {
    $respuesta = Invoke-RestMethod -Uri $Url -TimeoutSec 10
    $linea = "$fecha OK estado=$($respuesta.status) bd=$($respuesta.components.db.status)"
} catch {
    $linea = "$fecha ALERTA la API no responde: $($_.Exception.Message)"
}
Add-Content -Path $Bitacora -Value $linea
Write-Output $linea