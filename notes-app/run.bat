@echo off
setlocal
cd /d "%~dp0"

echo ===================================================
echo     Scribe & Quill - Classic Personal Notes App
echo ===================================================
echo.

:: Detect Python executable
set "PYTHON_EXE="
where python >nul 2>&1
if %ERRORLEVEL% equ 0 (
    set "PYTHON_EXE=python"
) else (
    if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" (
        set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
    ) else if exist "%LOCALAPPDATA%\Programs\Python\Launcher\py.exe" (
        set "PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Launcher\py.exe"
    ) else (
        echo [ERROR] Python not found. Please ensure Python is installed.
        pause
        exit /b 1
    )
)

echo [1/2] Verifying Flask installation...
"%PYTHON_EXE%" -m pip install -r requirements.txt --quiet

echo [2/2] Starting server at http://127.0.0.1:5000 ...
start "" http://127.0.0.1:5000

echo.
echo Application is running! Press Ctrl+C in this terminal to stop.
echo.
"%PYTHON_EXE%" app.py
pause
