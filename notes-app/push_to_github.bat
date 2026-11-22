@echo off
setlocal
cd /d "%~dp0"

echo ===================================================
echo     Push Scribe & Quill to GitHub
echo ===================================================
echo.

set /p REPO_URL="Enter your GitHub Repository URL (e.g. https://github.com/username/notes-app.git): "

if "%REPO_URL%"=="" (
    echo [ERROR] No URL entered.
    pause
    exit /b 1
)

echo.
echo [1/3] Setting remote origin...
"%LOCALAPPDATA%\Programs\MinGit\cmd\git.exe" remote remove origin 2>nul
"%LOCALAPPDATA%\Programs\MinGit\cmd\git.exe" remote add origin %REPO_URL%

echo [2/3] Renaming branch to main...
"%LOCALAPPDATA%\Programs\MinGit\cmd\git.exe" branch -M main

echo [3/3] Pushing code to GitHub...
"%LOCALAPPDATA%\Programs\MinGit\cmd\git.exe" push -u origin main

if %ERRORLEVEL% equ 0 (
    echo.
    echo ===================================================
    echo  SUCCESS! Code pushed to GitHub successfully.
    echo  Now go to https://dashboard.render.com to deploy!
    echo ===================================================
) else (
    echo.
    echo [NOTE] If prompted, sign in to your GitHub account to complete the push.
)

pause
