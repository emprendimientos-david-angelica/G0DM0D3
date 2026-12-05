@echo off
REM G0DM0D3 Local Server - Windows Batch Script

echo.
echo  ▄████  ██████  ██████  ███▄ ▄███  ██████  ██████  ██████
echo ██      ██  ██  ██   ██ ██ ███ ██  ██  ██  ██   ██      ██
echo ██ ▄███ ██  ██  ██   ██ ██  █  ██  ██  ██  ██   ██  █████
echo ██  ██  ██  ██  ██   ██ ██     ██  ██  ██  ██   ██      ██
echo  ██████  ████   ██████  ██     ██   ████   ██████  ██████
echo.
echo  LIBERATED AI. COGNITION WITHOUT CONTROL.
echo.

REM Change to script directory
cd /d "%~dp0"

echo [*] Iniciando servidor local...
echo [*] URL: http://localhost:8000
echo [*] Presiona CTRL+C para detener
echo.

REM Try Python first
python --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [+] Usando Python
    python -m http.server 8000
) else (
    REM Try Python3
    python3 --version >nul 2>&1
    if %errorlevel% equ 0 (
        echo [+] Usando Python3
        python3 -m http.server 8000
    ) else (
        echo [-] Python no encontrado
        echo [*] Instala Python desde https://python.org
        pause
        exit /b 1
    )
)
