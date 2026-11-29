Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -File ""D:\knowledge-base\scripts\hotkey-daemon.ps1""", 0, False
