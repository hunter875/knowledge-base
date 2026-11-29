@echo off
if exist "D:\knowledge-base\scripts\.hotkey.pid" (
    for /f %%i in (D:\knowledge-base\scripts\.hotkey.pid) do taskkill /PID %%i /F >nul 2>&1
    del /f /q "D:\knowledge-base\scripts\.hotkey.pid" >nul 2>&1
    echo Da tat phim tat Ctrl+Alt+S.
) else (
    echo Phim tat Ctrl+Alt+S hien khong chay.
)
timeout /t 2 >nul
