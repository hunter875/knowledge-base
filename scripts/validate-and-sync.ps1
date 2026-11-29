param(
    [string]$Message = "docs: cap nhat kho tai lieu knowledge-base",
    [string]$RepoRoot = "D:\knowledge-base",
    [switch]$CleanInbox,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$MaxBytes = 95MB
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

Push-Location $RepoRoot
try {
    # Buoc 1: Quet va an Secret bang Regex tren toan bo kho chinh
    & (Join-Path $RepoRoot "scripts\redact-secrets.ps1") -RepoRoot $RepoRoot

    # Buoc 2: Kiem tra gioi han dung luong < 95MB cho GitHub (gioi han cung 100MB)
    $OversizedDir = Join-Path $RepoRoot "local_oversized"
    if (-not (Test-Path $OversizedDir)) { New-Item -ItemType Directory -Path $OversizedDir | Out-Null }

    foreach ($dir in @("topics", "projects", "notes", "assets")) {
        $fullDir = Join-Path $RepoRoot $dir
        if (Test-Path $fullDir) {
            Get-ChildItem -Path $fullDir -Recurse -File | Where-Object { $_.Length -ge $MaxBytes } | ForEach-Object {
                $sizeMB = [math]::Round($_.Length / 1MB, 2)
                $dest = Join-Path $OversizedDir $_.Name
                Move-Item -Path $_.FullName -Destination $dest -Force
                Write-Warning "File '$($_.Name)' ($sizeMB MB) >= 95MB -> da chuyen sang local_oversized/ de bao ve git push."
            }
        }
    }

    # Buoc 3: Kiem tra quy tac _index.md cho thu muc co >= 5 bai viet
    $missingIndexes = @()
    foreach ($rootName in @("topics", "projects")) {
        $rootPath = Join-Path $RepoRoot $rootName
        if (Test-Path $rootPath) {
            Get-ChildItem -Path $rootPath -Directory -Recurse | ForEach-Object {
                $mdCount = (Get-ChildItem -Path $_.FullName -File -Filter *.md | Where-Object { $_.Name -ne "_index.md" }).Count
                $indexPath = Join-Path $_.FullName "_index.md"
                if ($mdCount -ge 5 -and -not (Test-Path $indexPath)) {
                    $rel = $_.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/')
                    $missingIndexes += "$rel ($mdCount bai)"
                }
            }
        }
    }
    if ($missingIndexes.Count -gt 0) {
        Write-Error "THIEU _index.md tai cac thu muc >= 5 bai: $($missingIndexes -join ', '). Hay tao _index.md truoc khi push!"
        exit 1
    }

    # Buoc 4: Kiem tra toan bo duong dan tuong doi (Relative Links) de chong loi 404 tren dien thoai
    $checkFiles = @()
    foreach ($fName in @("INDEX.md", "README.md", "WORKFLOW.md")) {
        $p = Join-Path $RepoRoot $fName
        if (Test-Path $p) { $checkFiles += Get-Item $p }
    }
    foreach ($dir in @("topics", "projects", "notes")) {
        $dPath = Join-Path $RepoRoot $dir
        if (Test-Path $dPath) {
            $checkFiles += Get-ChildItem -Path $dPath -Recurse -File -Filter *.md
        }
    }

    $brokenLinks = @()
    foreach ($cf in $checkFiles) {
        $raw = [System.IO.File]::ReadAllText($cf.FullName, [System.Text.Encoding]::UTF8)
        # Bo qua noi dung nam trong fenced code blocks (``` ... ``` hoac ~~~ ... ~~~) va inline code (`...`)
        $noCode = [regex]::Replace($raw, '(?s)```.*?```|~~~.*?~~~', '')
        $noCode = [regex]::Replace($noCode, '`[^`\r\n]+`', '')

        $linkMatches = [regex]::Matches($noCode, '!?\[[^\]]*\]\(([^)]+)\)')
        foreach ($m in $linkMatches) {
            $target = $m.Groups[1].Value.Trim()
            # Bo qua title trong markdown link neu co: (path "title")
            if ($target -match '^([^\s]+)\s+["'']') { $target = $Matches[1] }
            $target = $target.Trim('<', '>')

            if ([string]::IsNullOrWhiteSpace($target)) { continue }
            if ($target -match '^(https?|mailto|tel|obsidian|file):' -or $target.StartsWith('#')) { continue }

            # Tach phan #anchor phia sau neu co
            $cleanRel = ($target -split '#')[0]
            if ([string]::IsNullOrWhiteSpace($cleanRel)) { continue }
            $cleanRel = [System.Uri]::UnescapeDataString($cleanRel)

            $resolved = Join-Path $cf.DirectoryName $cleanRel
            if (-not (Test-Path $resolved)) {
                $relSource = $cf.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/')
                $brokenLinks += "$relSource -> '$target'"
            }
        }
    }

    if ($brokenLinks.Count -gt 0) {
        Write-Error "PHAT HIEN LINK HONG (404):`n - $($brokenLinks -join "`n - ")"
        exit 1
    }
    Write-Host "Link & Structure Validator: OK (0 broken links across $($checkFiles.Count) markdown files)." -ForegroundColor Green

    if ($DryRun) {
        Write-Host "DryRun hoan tat — bo qua git commit, push va don inbox." -ForegroundColor Yellow
        exit 0
    }

    # Buoc 5: Pull --rebase, Commit & Push len GitHub TRUOC khi xoa nhap
    git pull --rebase --autostash origin main
    git add -A

    $status = git status --porcelain
    if ($status) {
        git commit -m $Message
        git push origin main
        $hash = git rev-parse --short HEAD
        Write-Host "SUCCESS: Da commit [$hash] va push len https://github.com/hunter875/knowledge-base !" -ForegroundColor Green
    } else {
        Write-Host "Khong co thay doi moi can push len GitHub."
    }

    # Buoc 6: CHI don sach inbox/ va reset dump.md SAU KHI git push da thanh cong 100%
    if ($CleanInbox) {
        $inboxDir = Join-Path $RepoRoot "inbox"
        $dumpFile = Join-Path $inboxDir "dump.md"
        $resetDump = @"
<!-- SỔ NHÁP TRUNG TÂM (dump.md)
- Cách 1: Bấm Ctrl+C ở trình duyệt/app rồi bấm Ctrl+Alt+S -> nội dung sẽ tự động nối vào cuối file này kèm giờ + tiêu đề cửa sổ nguồn.
- Cách 2: Mở file này dán trực tiếp (Ctrl+V) nhiều đoạn liên tiếp trong buổi research.
Sau khi gọi "dọn inbox", AI sẽ xử lý hết nội dung ở đây và làm sạch lại file này cho buổi tiếp theo. -->
"@
        [System.IO.File]::WriteAllText($dumpFile, $resetDump, $utf8NoBom)

        Get-ChildItem -Path $inboxDir -Force -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -notin @("dump.md", "README.md", ".gitkeep") } |
            Remove-Item -Recurse -Force
        Write-Host "Da tu dong clear dump.md va don sach inbox/ sau khi push thanh cong." -ForegroundColor Cyan
    }
}
finally {
    Pop-Location
}
