param(
    [string]$RepoRoot = "D:\knowledge-base",
    [switch]$IncludeInbox
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$targetDirs = @(
    (Join-Path $RepoRoot "topics"),
    (Join-Path $RepoRoot "projects"),
    (Join-Path $RepoRoot "notes")
)
if ($IncludeInbox) {
    $targetDirs += (Join-Path $RepoRoot "inbox")
}

$files = @()
$indexFile = Join-Path $RepoRoot "INDEX.md"
if (Test-Path $indexFile) { $files += Get-Item $indexFile }

foreach ($d in $targetDirs) {
    if (Test-Path $d) {
        $files += Get-ChildItem -Path $d -Recurse -File -Include *.md, *.txt | Where-Object { $_.Name -ne "README.md" }
    }
}

$rules = @(
    @{ Name = "OpenAI/Anthropic Key"; Pattern = '\bsk-(?:ant-|proj-|svcacct-)?[A-Za-z0-9_-]{20,}\b'; Replacement = '<REDACTED_API_KEY>' },
    @{ Name = "GitHub Token";         Pattern = '\b(?:gh[pousr]_[A-Za-z0-9]{25,}|github_pat_[A-Za-z0-9_]{30,})\b'; Replacement = '<REDACTED_GITHUB_TOKEN>' },
    @{ Name = "Google API Key";       Pattern = '\bAIza[0-9A-Za-z_-]{35}\b'; Replacement = '<REDACTED_GOOGLE_KEY>' },
    @{ Name = "AWS Access Key";       Pattern = '\bAKIA[0-9A-Z]{16}\b'; Replacement = '<REDACTED_AWS_KEY>' },
    @{ Name = "Slack Token";          Pattern = '\bxox[baprs]-[A-Za-z0-9-]{20,}\b'; Replacement = '<REDACTED_SLACK_TOKEN>' },
    @{ Name = "Bearer JWT";           Pattern = 'Bearer\s+eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}'; Replacement = 'Bearer <REDACTED_JWT>' },
    @{ Name = "DB Connection URI";    Pattern = '((?:postgres|postgresql|mysql|mongodb(?:\+srv)?|redis|amqp)://[^:\s/<]+:)([^@\s/>]+)(@)'; Replacement = '${1}<REDACTED_PASSWORD>${3}' },
    @{ Name = "Private Key Block";    Pattern = '(?s)-----BEGIN [A-Z ]*PRIVATE KEY-----.*?-----END [A-Z ]*PRIVATE KEY-----'; Replacement = '<REDACTED_PRIVATE_KEY_BLOCK>' },
    @{ Name = "Env Secret Value";     Pattern = '(?im)^(\s*(?:[A-Z0-9_]*(?:API_KEY|SECRET_KEY|CLIENT_SECRET|ACCESS_TOKEN|AUTH_TOKEN|PRIVATE_KEY|DB_PASSWORD|PASSWORD))\s*=\s*)(?!<|YOUR_|change_me|example|""|'''')([^\s#]{8,})'; Replacement = '${1}<REDACTED_SECRET>' }
)

$totalRedactions = 0
foreach ($f in $files) {
    $content = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    $modified = $content
    $fileHits = @()

    foreach ($r in $rules) {
        $matchesCount = ([regex]::Matches($modified, $r.Pattern)).Count
        if ($matchesCount -gt 0) {
            $modified = [regex]::Replace($modified, $r.Pattern, $r.Replacement)
            $totalRedactions += $matchesCount
            $fileHits += "$($r.Name) ($matchesCount)"
        }
    }

    if ($modified -cne $content) {
        [System.IO.File]::WriteAllText($f.FullName, $modified, $utf8NoBom)
        Write-Warning "REDACTED Secret trong '$($f.FullName)': $($fileHits -join ', ')"
    }
}

Write-Host "Secret Scan hoan tat: da an $totalRedactions mau nhay cam tren $($files.Count) file."
