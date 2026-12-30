# Generate a matching set of short, offline Mandarin instructions.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$lines = Get-Content -LiteralPath (Join-Path $root "app/play/prompts.json") -Raw -Encoding utf8 | ConvertFrom-Json
$folder = New-Item -ItemType Directory -Force -Path (Join-Path $root "public/audio/play")
$voice = New-Object -ComObject SAPI.SpVoice
$mandarin = $voice.GetVoices("Language=804")
if (!$mandarin.Count) { throw "Install a Simplified Chinese SAPI voice to regenerate these clips." }
$voice.Voice = $mandarin.Item(0)
$voice.Rate = -1
foreach ($line in $lines.PSObject.Properties) {
  $file = New-Object -ComObject SAPI.SpFileStream
  $file.Format.Type = 22 # 22.05 kHz mono PCM
  $file.Open((Join-Path $folder.FullName ($line.Name + ".wav")), 3)
  try {
    $voice.AudioOutputStream = $file
    [void]$voice.Speak("<pitch absmiddle='2'>" + $line.Value + "</pitch>", 8)
  } finally { $file.Close() }
}
