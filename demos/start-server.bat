@echo off
cd /d "D:\Developer\code\G0DM0D3\demos"
echo Starting HTTP Server on port 9000...
python -m http.server 9000 --bind 127.0.0.1
