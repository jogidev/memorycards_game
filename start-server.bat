@echo off
echo Starting Memory Game Server...
echo.
echo The game will be available at: http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.
python -m http.server 8000
pause
