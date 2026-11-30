param(
    [string]$RepoRoot = "D:\knowledge-base"
)

$ErrorActionPreference = "Stop"

Write-Output "================ 1. INBOX QUEUE ================"
$inboxDir = Join-Path $RepoRoot "inbox"
$dumpFile = Join-Path $inboxDir "dump.md"
if (Test-Path $dumpFile) {
    $rawDump = [System.IO.File]::ReadAllText($dumpFile, [System.Text.Encoding]::UTF8)
    $stripped = [regex]::Replace($rawDump, '(?s)<!--.*?-->', '').Trim()
    $captures = ([regex]::Matches($rawDump, '\[CAPTURED:')).Count
    Write-Output "dump.md: $($stripped.Length) ky tu noi dung thuc | So lan capture ghi nhan: $captures"
} else {
    Write-Output "dump.md: (Khong ton tai)"
}

$inboxFiles = Get-ChildItem -Path $inboxDir -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -notin @("dump.md", "README.md", ".gitkeep", ".last_hash") }
if ($inboxFiles) {
    foreach ($if in $inboxFiles) {
        $mb = [math]::Round($if.Length / 1MB, 2)
        Write-Output "Inbox File: $($if.Name) ($mb MB)"
    }
} else {
    Write-Output "Inbox Extra Files: (Trong)"
}

Write-Output ""
Write-Output "================ 2. SUBFOLDER COUNTS (_index.md Threshold >= 5) ================"
foreach ($rootName in @("topics", "projects")) {
    $rootPath = Join-Path $RepoRoot $rootName
    if (Test-Path $rootPath) {
        Get-ChildItem -Path $rootPath -Directory -Recurse | ForEach-Object {
            $mdCount = (Get-ChildItem -Path $_.FullName -File -Filter *.md | Where-Object { $_.Name -ne "_index.md" }).Count
            if ($mdCount -eq 0) { return }
            $hasIndex = Test-Path (Join-Path $_.FullName "_index.md")
            $rel = $_.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/')
            $flag = if ($mdCount -ge 5 -and -not $hasIndex) { " [CAN TAO _index.md!]" } elseif ($hasIndex) { " [Co _index.md]" } else { "" }
            Write-Output "$rel : $mdCount bai$flag"
        }
    }
}

Write-Output ""
Write-Output "================ 3. EXISTING ARTICLES CATALOG (Compact) ================"
$collapsedCounts = @{}
foreach ($section in @("topics", "projects", "notes")) {
    $secPath = Join-Path $RepoRoot $section
    if (-not (Test-Path $secPath)) { continue }
    $mdFiles = Get-ChildItem -Path $secPath -Recurse -File -Filter *.md
    foreach ($f in $mdFiles) {
        $rel = $f.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/')
        # Rut gon cac thu muc sinh tu dong (Daily_Lessons, 10_Mock_Exams) thanh 1 dong tom tat de giu ngu canh sach
        if ($rel -match '^(.+/(?:Daily_Lessons|10_Mock_Exams))/[^/]+\.md$' -and $f.Name -ne '_index.md') {
            $groupKey = $Matches[1]
            if (-not $collapsedCounts.ContainsKey($groupKey)) { $collapsedCounts[$groupKey] = 0 }
            $collapsedCounts[$groupKey]++
            continue
        }

        $text = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
        $title = ""
        $tags = ""
        $summary = ""
        if ($text -match '(?s)\A---\r?\n(.*?)\r?\n---') {
            $fm = $Matches[1]
            if ($fm -match '(?m)^title:\s*(.+)$')   { $title = $Matches[1].Trim('"', "'", ' ') }
            if ($fm -match '(?m)^tags:\s*(.+)$')    { $tags = $Matches[1].Trim() }
            if ($fm -match '(?m)^summary:\s*(.+)$') { $summary = $Matches[1].Trim('"', "'", ' ') }
        }
        $headings = ([regex]::Matches($text, '(?m)^##\s+(.+)$') | Select-Object -First 6 | ForEach-Object { $_.Groups[1].Value.Trim() }) -join " | "
        Write-Output "- [$rel] Title: '$title' | Tags: $tags | H2: [$headings]"
    }
}
foreach ($k in ($collapsedCounts.Keys | Sort-Object)) {
    Write-Output "- [$k/*] (Collapsed: $($collapsedCounts[$k]) buoi/de thi thu — xem $k/_index.md)"
}

Write-Output ""
Write-Output "================ 4. STORED PDFS (assets/pdfs/) ================"
$pdfDir = Join-Path $RepoRoot "assets\pdfs"
if (Test-Path $pdfDir) {
    $pdfs = Get-ChildItem -Path $pdfDir -Recurse -File -Filter *.pdf
    if ($pdfs) {
        foreach ($p in $pdfs) {
            $rel = $p.FullName.Substring($RepoRoot.Length + 1).Replace('\', '/')
            $mb = [math]::Round($p.Length / 1MB, 2)
            Write-Output "- $rel ($mb MB)"
        }
    } else {
        Write-Output "(Chua co file PDF nao)"
    }
}
