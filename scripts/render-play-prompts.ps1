# Keep the existing Windows entry point for full and prefix-based renders.
param([string]$Prefix = "")
$ErrorActionPreference = "Stop"
$script = Join-Path $PSScriptRoot "render-play-prompts.py"
$arguments = @("run", $script)
if ($Prefix) { $arguments += $Prefix }
& uv @arguments
if ($LASTEXITCODE -ne 0) { throw "The voice render failed. See the prompt IDs above." }
