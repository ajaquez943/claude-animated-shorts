# Renders a Blender episode on this PC (Windows).  Usage, from the repo folder:
#   powershell -ExecutionPolicy Bypass -File .\render.ps1 godzilla_teaser
# Add -Preview for a fast quarter-size test. The MP4 lands in blender\out\ and that folder opens when done.
param([string]$Episode = "godzilla_teaser", [switch]$Preview)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
git pull
$blender = Get-ChildItem "C:\Program Files\Blender Foundation\*\blender.exe" | Sort-Object FullName -Descending | Select-Object -First 1
if (-not $blender) { Write-Host "Blender not found in C:\Program Files\Blender Foundation" -ForegroundColor Red; exit 1 }
Write-Host "Rendering $Episode with $($blender.FullName) ..." -ForegroundColor Cyan
$extra = @(); if ($Preview) { $extra = @("--preview") }
$t = Get-Date
& $blender.FullName -b -P "blender\episodes\$Episode.py" -- @extra
$mins = [math]::Round(((Get-Date) - $t).TotalMinutes, 1)
Write-Host "Done in $mins minutes. Video is in blender\out\" -ForegroundColor Green
Start-Process "blender\out"
