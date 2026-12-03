<#
.SYNOPSIS
    Synchronizes custom /flow-* and repo-tracked imported Antigravity plugins between the
    Gemini-Skills Git repository and the global Antigravity plugins directory (~/.gemini/config/plugins/).

.PARAMETER Direction
    'PushToGlobal' (default): Copies plugins from Gemini-Skills/plugins/* to ~/.gemini/config/plugins/*
    'PullFromGlobal': Copies flow-* and repo-tracked plugins from ~/.gemini/config/plugins/ back into Gemini-Skills/plugins/*

.PARAMETER RemoveLegacyUnprefixed
    When set during PushToGlobal, removes legacy unprefixed 'discuss-design' and 'refactor-audit'
    directories from ~/.gemini/config/plugins/ so duplicate skills do not appear in the slash menu.

.PARAMETER RemoveLegacyMyPrefixed
    When set during PushToGlobal, removes superseded 'my-*' plugin directories from
    ~/.gemini/config/plugins/ so duplicate slash commands and duplicate global rules do not load.
#>
[CmdletBinding()]
param(
    [ValidateSet('PushToGlobal', 'PullFromGlobal')]
    [string]$Direction = 'PushToGlobal',

    [switch]$RemoveLegacyUnprefixed,

    [switch]$RemoveLegacyMyPrefixed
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

    if ($RemoveLegacyMyPrefixed) {
        $legacyMyDirs = Get-ChildItem -Path $GlobalPluginsDir -Directory -Filter 'my-*'
        foreach ($legacyDir in $legacyMyDirs) {
            Remove-Item -Path $legacyDir.FullName -Recurse -Force
            Write-Host "[Cleanup] Removed superseded my-* plugin folder: $($legacyDir.FullName)" -ForegroundColor Yellow
        }
    }
}
else {
    $repoPluginNames = @(Get-ChildItem -Path $RepoPluginsDir -Directory | Select-Object -ExpandProperty Name)
    $globalDirs = Get-ChildItem -Path $GlobalPluginsDir -Directory | Where-Object {
        $_.Name -like 'flow-*' -or ($repoPluginNames -contains $_.Name)
    }
    foreach ($dir in $globalDirs) {
        $targetPath = Join-Path $RepoPluginsDir $dir.Name
        if (Test-Path $targetPath) {
            Remove-Item -Path $targetPath -Recurse -Force
        }
        Copy-Item -Path $dir.FullName -Destination $targetPath -Recurse -Force
        Write-Host "[PullFromGlobal] Synced $($dir.FullName) -> $targetPath" -ForegroundColor Cyan
    }
}
