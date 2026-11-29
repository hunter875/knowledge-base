# Trình lắng nghe phím tắt Ctrl + Alt + S VÀ Cầu nối Extension (127.0.0.1:8766) chạy ngầm trên System Tray
$ErrorActionPreference = "Stop"
$RepoRoot = "D:\knowledge-base"
$InboxDir = Join-Path $RepoRoot "inbox"
$PidFile  = Join-Path $RepoRoot "scripts\.hotkey.pid"

if (Test-Path $PidFile) {
    $oldPid = (Get-Content $PidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($oldPid -match '^\d+$' -and [int]$oldPid -ne $PID) {
        Stop-Process -Id ([int]$oldPid) -Force -ErrorAction SilentlyContinue
        Start-Sleep -Milliseconds 400
    }
}
Set-Content -Path $PidFile -Value $PID -NoNewline -Encoding ASCII

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Web.Extensions

Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing, System.Web.Extensions @"
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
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
    private const uint VK_S = 0x53;
    private const int WM_HOTKEY = 0x0312;
    private const int BRIDGE_PORT = 8766;
    private const int MAX_BODY_BYTES = 25 * 1024 * 1024; // 25 MB (~25 triệu ký tự)

    private NotifyIcon trayIcon;
    private string inboxDir;
    private string pidFile;
    private TcpListener listener;
    private volatile bool running = true;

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
        menu.Items.Add("Tắt phím tắt & Cầu nối Extension", null, (s, e) => {
            Application.Exit();
        });

        trayIcon = new NotifyIcon();
        trayIcon.Icon = SystemIcons.Information;
        trayIcon.Text = "Knowledge Base (Ctrl+Alt+S | Port 8766)";
        trayIcon.ContextMenuStrip = menu;
        trayIcon.Visible = true;
    }

    protected override void OnHandleCreated(EventArgs e) {
        base.OnHandleCreated(e);
        RegisterHotKey(this.Handle, HOTKEY_ID, MOD_CONTROL | MOD_ALT | MOD_NOREPEAT, VK_S);
        StartHttpBridge();
    }

    protected override void SetVisibleCore(bool value) {
        if (!this.IsHandleCreated) {
            this.CreateHandle();
        }
        base.SetVisibleCore(false);
    }

    private void StartHttpBridge() {
        Thread serverThread = new Thread(() => {
            try {
                listener = new TcpListener(IPAddress.Loopback, BRIDGE_PORT);
                listener.Start();
                while (running) {
                    if (!listener.Pending()) {
                        Thread.Sleep(40);
                        continue;
                    }
                    TcpClient client = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
                }
            } catch { }
        });
        serverThread.IsBackground = true;
        serverThread.Start();
    }

    private bool AllowedOrigin(string origin) {
        if (string.IsNullOrEmpty(origin)) return true;
        return origin.StartsWith("chrome-extension://", StringComparison.OrdinalIgnoreCase) ||
               origin.StartsWith("moz-extension://", StringComparison.OrdinalIgnoreCase);
    }

    private void WriteHttpResponse(NetworkStream stream, int code, string statusText, string origin, string jsonBody) {
        byte[] bodyBytes = Encoding.UTF8.GetBytes(jsonBody ?? "");
        StringBuilder sb = new StringBuilder();
        sb.AppendFormat("HTTP/1.1 {0} {1}\r\n", code, statusText);
        if (!string.IsNullOrEmpty(origin) && AllowedOrigin(origin)) {
            sb.AppendFormat("Access-Control-Allow-Origin: {0}\r\n", origin);
            sb.Append("Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n");
            sb.Append("Access-Control-Allow-Headers: Content-Type, X-KB-Bridge\r\n");
            sb.Append("Access-Control-Allow-Private-Network: true\r\n");
        }
        sb.Append("Content-Type: application/json; charset=utf-8\r\n");
        sb.AppendFormat("Content-Length: {0}\r\n", bodyBytes.Length);
        sb.Append("Connection: close\r\n\r\n");
        byte[] headerBytes = Encoding.ASCII.GetBytes(sb.ToString());
        stream.Write(headerBytes, 0, headerBytes.Length);
        if (bodyBytes.Length > 0) stream.Write(bodyBytes, 0, bodyBytes.Length);
        stream.Flush();
    }

    private void HandleClient(TcpClient client) {
        using (client) {
            client.ReceiveTimeout = 30000;
            client.SendTimeout = 30000;
            try {
                using (NetworkStream stream = client.GetStream()) {
                    MemoryStream headerBuf = new MemoryStream();
                    byte[] one = new byte[1];
                    int state = 0;
                    while (headerBuf.Length < 65536 && stream.Read(one, 0, 1) == 1) {
                        headerBuf.WriteByte(one[0]);
                        byte b = one[0];
                        if ((state == 0 || state == 2) && b == (byte)'\r') state++;
                        else if ((state == 1 || state == 3) && b == (byte)'\n') state++;
                        else state = (b == (byte)'\r') ? 1 : 0;
                        if (state == 4) break;
                    }
                    string headerStr = Encoding.UTF8.GetString(headerBuf.ToArray());
                    string[] lines = headerStr.Split(new string[] { "\r\n" }, StringSplitOptions.None);
                    if (lines.Length == 0) return;

                    string[] reqParts = lines[0].Split(' ');
                    if (reqParts.Length < 2) return;
                    string method = reqParts[0].ToUpperInvariant();
                    string path = reqParts[1].Split('?')[0];

                    string origin = "";
                    string bridgeHeader = "";
                    int contentLength = 0;
                    for (int i = 1; i < lines.Length; i++) {
                        int idx = lines[i].IndexOf(':');
                        if (idx <= 0) continue;
                        string k = lines[i].Substring(0, idx).Trim().ToLowerInvariant();
                        string v = lines[i].Substring(idx + 1).Trim();
                        if (k == "origin") origin = v;
                        else if (k == "x-kb-bridge") bridgeHeader = v;
                        else if (k == "content-length") int.TryParse(v, out contentLength);
                    }

                    if (!AllowedOrigin(origin)) {
                        WriteHttpResponse(stream, 403, "Forbidden", "", "{\"error\":\"Origin not allowed\"}");
                        return;
                    }

                    if (method == "OPTIONS") {
                        WriteHttpResponse(stream, 204, "No Content", origin, "");
                        return;
                    }

                    if (method == "GET" && path == "/health") {
                        WriteHttpResponse(stream, 200, "OK", origin, "{\"status\":\"ok\",\"inbox\":\"D:\\\\knowledge-base\\\\inbox\\\\dump.md\"}");
                        return;
                    }

                    if (method == "POST" && (path == "/ingest" || path == "/copy")) {
                        if (bridgeHeader != "1") {
                            WriteHttpResponse(stream, 403, "Forbidden", origin, "{\"error\":\"Missing X-KB-Bridge header\"}");
                            return;
                        }
                        if (contentLength <= 0 || contentLength > MAX_BODY_BYTES) {
                            WriteHttpResponse(stream, 413, "Payload Too Large", origin, "{\"error\":\"Payload vuot 25MB hoac rong\"}");
                            return;
                        }
                        byte[] body = new byte[contentLength];
                        int readTotal = 0;
                        while (readTotal < contentLength) {
                            int r = stream.Read(body, readTotal, contentLength - readTotal);
                            if (r <= 0) break;
                            readTotal += r;
                        }
                        string json = Encoding.UTF8.GetString(body, 0, readTotal);
                        JavaScriptSerializer ser = new JavaScriptSerializer();
                        ser.MaxJsonLength = int.MaxValue;
                        var data = ser.Deserialize<Dictionary<string, object>>(json);

                        string text = data.ContainsKey("text") && data["text"] != null ? data["text"].ToString() : "";
                        string title = data.ContainsKey("title") && data["title"] != null ? data["title"].ToString() : "Chat Session";
                        string sourceUrl = data.ContainsKey("source_url") && data["source_url"] != null ? data["source_url"].ToString() : "";
                        int turns = 0;
                        if (data.ContainsKey("count") && data["count"] != null) int.TryParse(data["count"].ToString(), out turns);
                        bool saveInbox = (path == "/ingest") && (!data.ContainsKey("save_inbox") || Convert.ToBoolean(data["save_inbox"]));
                        bool alsoCopy = (path == "/copy") || (data.ContainsKey("also_copy") && Convert.ToBoolean(data["also_copy"]));

                        if (string.IsNullOrWhiteSpace(text)) {
                            WriteHttpResponse(stream, 400, "Bad Request", origin, "{\"error\":\"Noi dung trong\"}");
                            return;
                        }

                        bool isDuplicate = false;
                        Exception uiErr = null;
                        this.Invoke((MethodInvoker)delegate {
                            try {
                                isDuplicate = SaveAndCopyOnStaThread(text.Trim(), title, sourceUrl, turns, saveInbox, alsoCopy);
                            } catch (Exception ex) {
                                uiErr = ex;
                            }
                        });

                        if (uiErr != null) {
                            WriteHttpResponse(stream, 500, "Internal Server Error", origin, "{\"error\":\"Loi ghi file/clipboard\"}");
                            return;
                        }

                        string resp = ser.Serialize(new Dictionary<string, object> {
                            { "status", isDuplicate ? "duplicate" : "saved" },
                            { "chars", text.Length },
                            { "turns", turns },
                            { "copied", alsoCopy },
                            { "saved_inbox", saveInbox && !isDuplicate }
                        });
                        WriteHttpResponse(stream, 200, "OK", origin, resp);
                        return;
                    }

                    WriteHttpResponse(stream, 404, "Not Found", origin, "{\"error\":\"Not found\"}");
                }
            } catch { }
        }
    }

    private string ComputeSha256(string input) {
        using (SHA256 sha = SHA256.Create()) {
            byte[] bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(input));
            return BitConverter.ToString(bytes).Replace("-", "");
        }
    }

    private bool SaveAndCopyOnStaThread(string trimmed, string title, string sourceUrl, int turns, bool saveInbox, bool alsoCopy) {
        if (alsoCopy) {
            Clipboard.SetText(trimmed);
        }
        bool isDup = false;
        if (saveInbox) {
            Directory.CreateDirectory(this.inboxDir);
            string hashHex = ComputeSha256(trimmed);
            string hashFile = Path.Combine(this.inboxDir, ".last_hash");
            if (File.Exists(hashFile) && File.ReadAllText(hashFile).Trim() == hashHex) {
                isDup = true;
            } else {
                string now = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss");
                string safeTitle = (title ?? "").Replace("-->", "--");
                string urlMeta = string.IsNullOrEmpty(sourceUrl) ? "" : (" | URL: " + sourceUrl.Replace("-->", "--"));
                string turnMeta = turns > 0 ? (" | TURNS: " + turns) : "";
                string header = Environment.NewLine + "---" + Environment.NewLine +
                                "<!-- === [CAPTURED: " + now + " | SOURCE: " + safeTitle + urlMeta + turnMeta + "] === -->" +
                                Environment.NewLine + Environment.NewLine;
                string dumpFile = Path.Combine(this.inboxDir, "dump.md");
                File.AppendAllText(dumpFile, header + trimmed + Environment.NewLine, new UTF8Encoding(false));
                File.WriteAllText(hashFile, hashHex, Encoding.ASCII);
            }
        }

        string msg = saveInbox
            ? (isDup ? "Đã copy lại (Inbox đã có bản này rồi)" : string.Format("{0:N0} ký tự ({1} lượt) -> inbox/dump.md", trimmed.Length, turns))
            : string.Format("Đã chép {0:N0} ký tự vào Clipboard", trimmed.Length);
        trayIcon.ShowBalloonTip(1500, "Knowledge Base", msg, ToolTipIcon.Info);
        return isDup;
    }

    private string GetActiveTitle() {
        StringBuilder sb = new StringBuilder(512);
        IntPtr h = GetForegroundWindow();
        if (GetWindowText(h, sb, 512) > 0) return sb.ToString();
        return "Unknown Window";
    }

    private void CaptureFromHotkey() {
        try {
            string title = GetActiveTitle();
            if (!Clipboard.ContainsText()) {
                trayIcon.ShowBalloonTip(1000, "Clipboard trống", "Hãy Ctrl+C văn bản trước khi bấm Ctrl+Alt+S.", ToolTipIcon.Warning);
                return;
            }
            string raw = Clipboard.GetText();
            if (string.IsNullOrWhiteSpace(raw)) return;
            SaveAndCopyOnStaThread(raw.Trim(), title, "", 0, true, false);
        } catch (Exception ex) {
            trayIcon.ShowBalloonTip(2000, "Lỗi lưu Inbox", ex.Message, ToolTipIcon.Error);
        }
    }

    protected override void WndProc(ref Message m) {
        if (m.Msg == WM_HOTKEY && m.WParam.ToInt32() == HOTKEY_ID) {
            CaptureFromHotkey();
        }
        base.WndProc(ref m);
    }

    protected override void Dispose(bool disposing) {
        if (disposing) {
            running = false;
            try { if (listener != null) listener.Stop(); } catch {}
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
