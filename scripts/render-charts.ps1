<#
.SYNOPSIS
    Renders the 3 HTML/CSS flowchart templates in docs/charts/*.html into
    3840x2160 (4K 16:9) PNG files in docs/*.png using headless Chrome or Edge.
#>
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot

$browserCandidates = @(
    'C:\Program Files\Google\Chrome\Application\chrome.exe',
    'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
    'C:\Program Files\Microsoft\Edge\Application\msedge.exe'
)
$browserPath = $browserCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browserPath) {
    Write-Error 'Neither chrome.exe nor msedge.exe was found on standard Windows paths.'
    exit 1
}

$targets = @(
    @{ Html = 'docs\charts\playbook-page1.html'; Png = 'docs\ai-development-playbook-flowchart.png' },
    @{ Html = 'docs\charts\playbook-page2.html'; Png = 'docs\ai-development-playbook-flowchart-page2.png' },
    @{ Html = 'docs\charts\suite-modes.html';    Png = 'docs\flow-skills-modes-flowchart.png' }
)

Add-Type -AssemblyName System.Drawing
$tempUserData = Join-Path $env:TEMP ('gemini-chart-render-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $tempUserData | Out-Null

try {
    foreach ($item in $targets) {
        $htmlPath = Join-Path $RepoRoot $item.Html
        $pngPath  = Join-Path $RepoRoot $item.Png
        if (-not (Test-Path $htmlPath)) {
            Write-Error "Missing template: $htmlPath"
            exit 1
        }
        $uri = ([System.Uri]$htmlPath).AbsoluteUri
        $argList = @(
            '--headless=new',
            '--disable-gpu',
            '--hide-scrollbars',
            '--no-sandbox',
            "--user-data-dir=$tempUserData",
            '--window-size=1920,1080',
            '--force-device-scale-factor=2',
            '--virtual-time-budget=1000',
            "--screenshot=$pngPath",
            $uri
        )
        $proc = Start-Process -FilePath $browserPath -ArgumentList $argList -Wait -PassThru -NoNewWindow
        if ($proc.ExitCode -ne 0 -or -not (Test-Path $pngPath)) {
            Write-Error "Failed rendering $htmlPath (exit $($proc.ExitCode))"
            exit 1
        }
        $img = [System.Drawing.Image]::FromFile($pngPath)
        $w = $img.Width
        $h = $img.Height
        $img.Dispose()
        if ($w -ne 3840 -or $h -ne 2160) {
            Write-Error "Unexpected PNG dimensions for $($item.Png): ${w}x${h} (expected 3840x2160)"
            exit 1
        }
        Write-Host "[OK]   Rendered $($item.Png) (${w}x${h})" -ForegroundColor Green
    }
}
finally {
    if (Test-Path $tempUserData) {
        Remove-Item -Path $tempUserData -Recurse -Force -ErrorAction SilentlyContinue
    }
}

exit 0
