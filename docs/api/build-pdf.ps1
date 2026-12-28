# Rebuilds docs/ClearPopz-CRM-Order-API.pdf from order-api.html using headless Edge.
$src = Join-Path $PSScriptRoot 'order-api.html'
$out = Join-Path (Split-Path $PSScriptRoot) 'ClearPopz-CRM-Order-API.pdf'
& 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 "--print-to-pdf=$out" "file:///$($src -replace '\\','/')" | Out-Null
