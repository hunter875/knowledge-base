@echo off
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s = (New-Object -ComObject WScript.Shell).CreateShortcut([Environment]::GetFolderPath('Startup') + '\KnowledgeBaseHotkey.lnk'); $s.TargetPath = 'wscript.exe'; $s.Arguments = '\"D:\knowledge-base\Bat-Phim-Tat-CtrlAltS.vbs\"'; $s.WorkingDirectory = 'D:\knowledge-base'; $s.Save(); Write-Host 'Da bat tu khoi dong Ctrl+Alt+S cung Windows!' -ForegroundColor Green"
timeout /t 2 >nul
