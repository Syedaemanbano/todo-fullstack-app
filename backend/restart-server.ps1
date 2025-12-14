# PowerShell script to restart the backend server
Write-Host "Stopping any running Node processes on port 5000..."
Get-Process -Name node -ErrorAction SilentlyContinue | ForEach-Object {
    $port = (Get-NetTCPConnection -OwningProcess $_.Id -ErrorAction SilentlyContinue | Where-Object LocalPort -eq 5000)
    if ($port) {
        Write-Host "Stopping process $($_.Id)..."
        Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue
    }
}

Start-Sleep -Seconds 2

Write-Host "Starting backend server..."
Write-Host "================================"
node index.js


