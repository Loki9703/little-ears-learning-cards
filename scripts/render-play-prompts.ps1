# Generate a matching set of short, offline Mandarin instructions.
param([string]$Prefix = "")
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$lines = Get-Content -LiteralPath (Join-Path $root "app/play/prompts.json") -Raw -Encoding utf8 | ConvertFrom-Json
$folder = New-Item -ItemType Directory -Force -Path (Join-Path $root "public/audio/play")
$voice = New-Object -ComObject SAPI.SpVoice
$mandarin = $voice.GetVoices("Language=804")
if (!$mandarin.Count) { throw "Install a Simplified Chinese SAPI voice to regenerate these clips." }
$voice.Voice = $mandarin.Item(0)
$voice.Rate = -1
function Shorten-IslandPause([string]$Path) {
  # SAPI leaves nearly a second of silence at the end. Keep the consonant
  # tail and 180 ms of quiet. Only touch a final 16-bit mono PCM data chunk.
  $bytes = [IO.File]::ReadAllBytes($Path)
  $data = [Text.Encoding]::ASCII.GetString($bytes, 0, [Math]::Min(256, $bytes.Length)).IndexOf('data')
  if ($data -lt 36 -or [BitConverter]::ToUInt16($bytes, 20) -ne 1 -or
      [BitConverter]::ToUInt16($bytes, 22) -ne 1 -or [BitConverter]::ToUInt16($bytes, 34) -ne 16 -or
      $data + 8 + [BitConverter]::ToInt32($bytes, $data + 4) -ne $bytes.Length) { return }
  $end = $bytes.Length
  while ($end -gt $data + 8 -and [Math]::Abs([int][BitConverter]::ToInt16($bytes, $end - 2)) -lt 64) {
    $end -= 2
  }
  $length = [int]($end + 2 * [Math]::Round([BitConverter]::ToInt32($bytes, 24) * 0.18))
  if ($length -ge $bytes.Length -or $end -eq $data + 8) { return }
  [Array]::Resize([ref]$bytes, $length)
  [BitConverter]::GetBytes([int]($length - 8)).CopyTo($bytes, 4)
  [BitConverter]::GetBytes([int]($length - $data - 8)).CopyTo($bytes, $data + 4)
  [IO.File]::WriteAllBytes($Path, $bytes)
}
foreach ($line in $lines.PSObject.Properties) {
  if (!$line.Name.StartsWith($Prefix)) { continue }
  $file = New-Object -ComObject SAPI.SpFileStream
  $file.Format.Type = 22 # 22.05 kHz mono PCM
  $outFile = Join-Path $folder.FullName ($line.Name + ".wav")
  $file.Open($outFile, 3)
  try {
    $voice.AudioOutputStream = $file
    [void]$voice.Speak("<pitch absmiddle='2'>" + $line.Value + "</pitch>", 8)
  } finally { $file.Close() }
  if ($line.Name -cmatch '^(post|island|story|rail|shore|book|kite|relay|glow)[A-Z]') { Shorten-IslandPause $outFile }
}
