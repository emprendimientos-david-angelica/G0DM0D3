#!/bin/bash

# G0DM0D3 Local Server - Unix/Linux/Mac Script

echo ""
echo "  ▄████  ██████  ██████  ███▄ ▄███  ██████  ██████  ██████"
echo " ██      ██  ██  ██   ██ ██ ███ ██  ██  ██  ██   ██      ██"
echo " ██ ▄███ ██  ██  ██   ██ ██  █  ██  ██  ██  ██   ██  █████"
echo " ██  ██  ██  ██  ██   ██ ██     ██  ██  ██  ██   ██      ██"
echo "  ██████  ████   ██████  ██     ██   ████   ██████  ██████"
echo ""
echo "  LIBERATED AI. COGNITION WITHOUT CONTROL."
echo ""

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo "[*] Iniciando servidor local..."
echo "[*] URL: http://localhost:8000"
echo "[*] Presiona CTRL+C para detener"
echo ""

# Try python3 first, then python
if command -v python3 &> /dev/null; then
    echo "[+] Usando Python3"
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "[+] Usando Python"
    python -m http.server 8000
else
    echo "[-] Python no encontrado"
    echo "[*] Instala Python desde https://python.org"
    exit 1
fi
