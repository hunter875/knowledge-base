param(
    [string]$InboxDir = "D:\knowledge-base\inbox"
)

$ErrorActionPreference = "Stop"

if (-not ("Win32WindowHelper" -as [type])) {
    Add-Type @"
using System;
using System.Runtime.InteropServices;
using System.Text;

public class Win32WindowHelper {
    [DllImport("user32.dll")]
    public static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);

    public static string GetActiveWindowTitle() {
        const int nChars = 512;
        StringBuilder buff = new StringBuilder(nChars);
        IntPtr handle = GetForegroundWindow();
        if (GetWindowText(handle, buff, nChars) > 0) {
            return buff.ToString();
        }
        return "Unknown Window";
    }
}
"@
}

if (-not (Test-Path $InboxDir)) {
    New-Item -ItemType Directory -Path $InboxDir -Force | Out-Null
}

$clip = Get-Clipboard -Raw
if ([string]::IsNullOrWhiteSpace($clip)) {
    Write-Warning "Clipboard dang trong!"
    exit 1
}

$trimmed = $clip.Trim()
$bytes = [System.Text.Encoding]::UTF8.GetBytes($trimmed)
$sha = [System.BitConverter]::ToString([System.Security.Cryptography.SHA256]::Create().ComputeHash($bytes)).Replace("-", "")

$hashFile = Join-Path $InboxDir ".last_hash"
if (Test-Path $hashFile) {
    $lastHash = (Get-Content $hashFile -Raw).Trim()
    if ($lastHash -eq $sha) {
        Write-Host "SKIP: Noi dung giong het lan luu ngay truoc do (da chan copy dup)." -ForegroundColor Yellow
        exit 0
    }
}

$winTitle = [Win32WindowHelper]::GetActiveWindowTitle()
$now = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$dumpFile = Join-Path $InboxDir "dump.md"

$entry = @"

---
<!-- === [CAPTURED: $now | SOURCE: $winTitle] === -->

$trimmed
"@

Add-Content -Path $dumpFile -Value $entry -Encoding UTF8
Set-Content -Path $hashFile -Value $sha -NoNewline -Encoding ASCII

Write-Host "OK: Da noi $($trimmed.Length) ky tu vao $dumpFile [Nguon: $winTitle]" -ForegroundColor Green
