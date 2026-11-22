$python = "C:\Users\user\AppData\Local\Programs\Python\Python312\python.exe"
if (-not (Test-Path $python)) {
    $python = (Get-Command python -ErrorAction SilentlyContinue).Source
}

Write-Host "Starting Scribe & Quill..." -ForegroundColor Cyan
Start-Process "http://127.0.0.1:5000"
& $python "d:\MY PROJECTS\notes-app\app.py"
