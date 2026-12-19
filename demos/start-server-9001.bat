@echo off
cd /d "D:\Developer\code\G0DM0D3\demos"
echo Starting HTTP Server on port 9001...
echo Serving: http://localhost:9001/todo-app.html
python -m http.server 9001 --bind 127.0.0.1
