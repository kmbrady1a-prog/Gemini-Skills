<#
.SYNOPSIS
    Synchronizes custom /my-* Antigravity plugins between the Gemini-Skills Git repository
    and the global Antigravity plugins directory (~/.gemini/config/plugins/).

.PARAMETER Direction
    'PushToGlobal' (default): Copies plugins from Gemini-Skills/plugins/* to ~/.gemini/config/plugins/*
    'PullFromGlobal': Copies plugins from ~/.gemini/config/plugins/my-* back into Gemini-Skills/plugins/*

.PARAMETER RemoveLegacyUnprefixed
    When set during PushToGlobal, removes legacy unprefixed 'discuss-design' and 'refactor-audit'
    directories from ~/.gemini/config/plugins/ so duplicate skills do not appear in the slash menu.
#>
[CmdletBinding()]
param(
    [ValidateSet('PushToGlobal', 'PullFromGlobal')]
    [string]$Direction = 'PushToGlobal',

    [switch]$RemoveLegacyUnprefixed
)

$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent $PSScriptRoot
$RepoPluginsDir = Join-Path $RepoRoot 'plugins'
$GlobalPluginsDir = Join-Path $env:USERPROFILE '.gemini\config\plugins'

if (-not (Test-Path $GlobalPluginsDir)) {
    New-Item -ItemType Directory -Path $GlobalPluginsDir -Force | Out-Null
}

if ($Direction -eq 'PushToGlobal') {
    $pluginDirs = Get-ChildItem -Path $RepoPluginsDir -Directory
    foreach ($dir in $pluginDirs) {
        $targetPath = Join-Path $GlobalPluginsDir $dir.Name
        if (Test-Path $targetPath) {
            Remove-Item -Path $targetPath -Recurse -Force
        }
        Copy-Item -Path $dir.FullName -Destination $targetPath -Recurse -Force
        Write-Host "[PushToGlobal] Synced $($dir.Name) -> $targetPath" -ForegroundColor Green
    }

    if ($RemoveLegacyUnprefixed) {
        foreach ($legacy in @('discuss-design', 'refactor-audit')) {
            $legacyPath = Join-Path $GlobalPluginsDir $legacy
            if (Test-Path $legacyPath) {
                Remove-Item -Path $legacyPath -Recurse -Force
                Write-Host "[Cleanup] Removed legacy unprefixed plugin folder: $legacyPath" -ForegroundColor Yellow
            }
        }
    }
}
else {
    $globalDirs = Get-ChildItem -Path $GlobalPluginsDir -Directory -Filter 'my-*'
    foreach ($dir in $globalDirs) {
        $targetPath = Join-Path $RepoPluginsDir $dir.Name
        if (Test-Path $targetPath) {
            Remove-Item -Path $targetPath -Recurse -Force
        }
        Copy-Item -Path $dir.FullName -Destination $targetPath -Recurse -Force
        Write-Host "[PullFromGlobal] Synced $($dir.FullName) -> $targetPath" -ForegroundColor Cyan
    }
}
