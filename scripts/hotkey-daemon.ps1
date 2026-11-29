# Trình lắng nghe phím tắt toàn cục Ctrl + Alt + S chạy ngầm trên khay hệ thống (System Tray)
$ErrorActionPreference = "Stop"
$RepoRoot = "D:\knowledge-base"
$InboxDir = Join-Path $RepoRoot "inbox"
$PidFile  = Join-Path $RepoRoot "scripts\.hotkey.pid"

# Tắt tiến trình cũ nếu đang chạy để tránh trùng hotkey
if (Test-Path $PidFile) {
    $oldPid = (Get-Content $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($oldPid -match '^\d+$' -and [int]$oldPid -ne $PID) {
        Stop-Process -Id ([int]$oldPid) -Force -ErrorAction SilentlyContinue
        Start-Sleep -Milliseconds 300
    }
}
Set-Content -Path $PidFile -Value $PID -NoNewline -Encoding ASCII

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing @"
using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Windows.Forms;
using System.Drawing;
using System.Diagnostics;

public class HotkeyTrayForm : Form {
    [DllImport("user32.dll")]
    private static extern bool RegisterHotKey(IntPtr hWnd, int id, uint fsModifiers, uint vk);

    [DllImport("user32.dll")]
    private static extern bool UnregisterHotKey(IntPtr hWnd, int id);

    [DllImport("user32.dll")]
    private static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);

    private const int HOTKEY_ID = 9001;
    private const uint MOD_ALT = 0x0001;
    private const uint MOD_CONTROL = 0x0002;
    private const uint MOD_NOREPEAT = 0x4000;
    private const uint VK_S = 0x53; // Phím S
    private const int WM_HOTKEY = 0x0312;

    private NotifyIcon trayIcon;
    private string inboxDir;
    private string pidFile;

    public HotkeyTrayForm(string inboxPath, string pidPath) {
        this.inboxDir = inboxPath;
        this.pidFile = pidPath;
        this.ShowInTaskbar = false;
        this.WindowState = FormWindowState.Minimized;
        this.FormBorderStyle = FormBorderStyle.FixedToolWindow;
        this.Opacity = 0;

        ContextMenuStrip menu = new ContextMenuStrip();
        menu.Items.Add("Mở sổ nháp (dump.md)", null, (s, e) => {
            string dumpPath = Path.Combine(this.inboxDir, "dump.md");
            if (File.Exists(dumpPath)) Process.Start(new ProcessStartInfo(dumpPath) { UseShellExecute = true });
        });
        menu.Items.Add("Mở thư mục inbox/", null, (s, e) => {
            if (Directory.Exists(this.inboxDir)) Process.Start(new ProcessStartInfo(this.inboxDir) { UseShellExecute = true });
        });
        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add("Tắt phím tắt (Ctrl+Alt+S)", null, (s, e) => {
            Application.Exit();
        });

        trayIcon = new NotifyIcon();
        trayIcon.Icon = SystemIcons.Information;
        trayIcon.Text = "Knowledge Base Inbox (Ctrl + Alt + S)";
        trayIcon.ContextMenuStrip = menu;
        trayIcon.Visible = true;
    }

    protected override void OnHandleCreated(EventArgs e) {
        base.OnHandleCreated(e);
        bool ok = RegisterHotKey(this.Handle, HOTKEY_ID, MOD_CONTROL | MOD_ALT | MOD_NOREPEAT, VK_S);
        if (ok) {
            trayIcon.ShowBalloonTip(1500, "Knowledge Base Sẵn Sàng", "Bấm Ctrl+C rồi Ctrl+Alt+S để quăng đoạn chat vào Inbox.", ToolTipIcon.Info);
        } else {
            trayIcon.ShowBalloonTip(3000, "Không đăng ký được Ctrl+Alt+S", "Phím tắt đang bị ứng dụng khác chiếm.", ToolTipIcon.Warning);
        }
    }

    protected override void SetVisibleCore(bool value) {
        base.SetVisibleCore(false);
    }

    private string GetActiveTitle() {
        StringBuilder sb = new StringBuilder(512);
        IntPtr h = GetForegroundWindow();
        if (GetWindowText(h, sb, 512) > 0) return sb.ToString();
        return "Unknown Window";
    }

    private void CaptureClipboard() {
        try {
            string title = GetActiveTitle();
            if (!Clipboard.ContainsText()) {
                trayIcon.ShowBalloonTip(1000, "Clipboard trống", "Hãy Ctrl+C văn bản trước khi bấm Ctrl+Alt+S.", ToolTipIcon.Warning);
                return;
            }
            string raw = Clipboard.GetText();
            if (string.IsNullOrWhiteSpace(raw)) return;
            string trimmed = raw.Trim();

            byte[] hashBytes;
            using (SHA256 sha = SHA256.Create()) {
                hashBytes = sha.ComputeHash(Encoding.UTF8.GetBytes(trimmed));
            }
            string hashHex = BitConverter.ToString(hashBytes).Replace("-", "");

            Directory.CreateDirectory(this.inboxDir);
            string hashFile = Path.Combine(this.inboxDir, ".last_hash");
            if (File.Exists(hashFile)) {
                string prev = File.ReadAllText(hashFile).Trim();
                if (prev == hashHex) {
                    trayIcon.ShowBalloonTip(1000, "Đã bỏ qua (Trùng lặp)", "Đoạn này vừa được lưu vào Inbox rồi.", ToolTipIcon.Info);
                    return;
                }
            }

            string now = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
            string dumpFile = Path.Combine(this.inboxDir, "dump.md");
            string block = Environment.NewLine + "---" + Environment.NewLine +
                           "<!-- === [CAPTURED: " + now + " | SOURCE: " + title.Replace("-->", "--") + "] === -->" + Environment.NewLine + Environment.NewLine +
                           trimmed + Environment.NewLine;

            File.AppendAllText(dumpFile, block, new UTF8Encoding(false));
            File.WriteAllText(hashFile, hashHex, Encoding.ASCII);

            trayIcon.ShowBalloonTip(1000, "Đã quăng vào Inbox!", trimmed.Length + " ký tự từ: " + title, ToolTipIcon.Info);
        } catch (Exception ex) {
            trayIcon.ShowBalloonTip(2000, "Lỗi lưu Inbox", ex.Message, ToolTipIcon.Error);
        }
    }

    protected override void WndProc(ref Message m) {
        if (m.Msg == WM_HOTKEY && m.WParam.ToInt32() == HOTKEY_ID) {
            CaptureClipboard();
        }
        base.WndProc(ref m);
    }

    protected override void Dispose(bool disposing) {
        if (disposing) {
            UnregisterHotKey(this.Handle, HOTKEY_ID);
            if (trayIcon != null) {
                trayIcon.Visible = false;
                trayIcon.Dispose();
            }
            try { if (File.Exists(pidFile)) File.Delete(pidFile); } catch {}
        }
        base.Dispose(disposing);
    }
}
"@

[System.Windows.Forms.Application]::EnableVisualStyles()
$form = New-Object HotkeyTrayForm($InboxDir, $PidFile)
[System.Windows.Forms.Application]::Run($form)
