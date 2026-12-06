# Elimina logs comprimidos y reportes Excel antiguos. Programado diariamente a las 03:00.
param(
    [string]$CarpetaLogs = "C:\Users\sumo\git\repository\autocare360-api\logs",
    [string]$CarpetaReportes = "C:\Users\sumo\git\repository\autocare360-api\reportes",
    [int]$DiasLogs = 30,
    [int]$DiasReportes = 90,
    [string]$Bitacora = "C:\autocare360\logs\mantenimiento.log"
)
function Limpiar([string]$carpeta, [string]$patron, [int]$dias) {
    if (-not (Test-Path $carpeta)) { return 0 }
    $limite = (Get-Date).AddDays(-$dias)
    $antiguos = @(Get-ChildItem $carpeta -Filter $patron -File | Where-Object { $_.LastWriteTime -lt $limite })
    $antiguos | Remove-Item -Force
    return $antiguos.Count
}
New-Item -ItemType Directory -Force (Split-Path $Bitacora) | Out-Null
$logs = Limpiar $CarpetaLogs "*.json.gz" $DiasLogs
$reportes = Limpiar $CarpetaReportes "*.xlsx" $DiasReportes
$linea = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') LIMPIEZA logs_eliminados=$logs reportes_eliminados=$reportes"
Add-Content -Path $Bitacora -Value $linea
Write-Output $linea