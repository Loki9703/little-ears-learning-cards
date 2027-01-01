"""Render the Mandarin play prompts with the learning cards' existing voice.

Run with uv run scripts/render-play-prompts.py [prefix ...]. Requires FFmpeg.
Only the written prompts are sent to the speech service. The game plays local WAVs.
"""
# /// script
# requires-python = ">=3.10"
# dependencies = ["edge-tts==7.4.2"]
# ///
import argparse
import asyncio
from array import array
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import wave

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
TEXT = ROOT / "app/play/prompts.json"
VERSIONS = ROOT / "app/play/voiceVersions.json"
AUDIO = ROOT / "public/audio/play"
CACHE = ROOT / "tmp/voice-lab/raw"
VOICE = "zh-CN-XiaoxiaoNeural"
RATE = 22050
FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg")


def delivery(key, text):
    # Keep one speaker. Let invitations breathe, and keep reactions brief.
    if key in ("glowAll", "kiteRainbow", "railBoard", "relayBravo", "yummy", "found", "railPhoto"):
        return "-9%", "+12Hz"
    if key.startswith(("postThanks", "story", "shore")):
        return "-13%", "+7Hz"
    if text.endswith("？"):
        return "-14%", "+9Hz"
    if text.endswith("！") and len(text) < 10:
        return "-10%", "+10Hz"
    return "-14%", "+8Hz"


async def speech(key, text):
    rate, pitch = delivery(key, text)
    version = sha256(f"{VOICE}/{rate}/{pitch}/{text}".encode()).hexdigest()[:16]
    raw = CACHE / f"{key}-{version}.mp3"
    if not raw.exists():
        audio = bytearray()
        speaker = edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch)
        async for packet in speaker.stream():
            if packet["type"] == "audio":
                audio.extend(packet["data"])
        if len(audio) < 2000:
            raise ValueError("Empty recording")
        raw.write_bytes(audio)
    return raw


def ffmpeg(*args, pcm=None):
    return subprocess.run([FFMPEG, "-nostdin", "-hide_banner", "-nostats", "-xerror", *args],
                          input=pcm, capture_output=True, check=True)


def finish(raw, path):
    # Trim only the leading/trailing quiet. Keep unvoiced consonants and all
    # internal pauses, including the child's time to react to a question.
    decoded = ffmpeg("-i", raw, "-af", "highpass=f=55", "-ar", str(RATE), "-ac", "1", "-f", "s16le", "-")
    samples = array("h", decoded.stdout)
    if sys.byteorder != "little":
        samples.byteswap()
    hop = RATE // 200
    active = [i for i in range(0, len(samples), hop)
              if sum(x*x for x in samples[i:i+hop]) > hop * 62**2]
    if not active:
        raise ValueError("Silent recording")
    start = max(0, active[0] - round(.065 * RATE))
    end = min(len(samples), active[-1] + hop + round(.18 * RATE))
    samples = samples[start:end]
    if not .42 < len(samples) / RATE < 6.8:
        raise ValueError(f"Check the phrase length ({len(samples)/RATE:.2f}s)")
    # Match the prerecorded lessons. Use constant gain, never automatic
    # compression of the quiet syllables or the gaps within a phrase.
    pcm = decoded.stdout[2*start:2*end]
    stats = ffmpeg("-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                   "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-", pcm=pcm)
    report = stats.stderr.decode(errors="replace")
    loudness = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", report)[-1])
    peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", report)[-1])
    db = min(-19.5 - loudness, -2.0 - peak)
    gain = 10**(db/20)
    for i, value in enumerate(samples):
        fade = min(1, i/(RATE*.006), (len(samples)-1-i)/(RATE*.018))
        samples[i] = round(value * gain * fade)
    if sys.byteorder != "little":
        samples.byteswap()
    with wave.open(str(path), "wb") as out:
        out.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        out.writeframes(samples.tobytes())
    return f"{len(samples)/RATE:.2f}s {loudness+db:.1f} LUFS"


async def render(keys, lines):
    versions = json.loads(VERSIONS.read_text("utf-8")) if VERSIONS.exists() else {}
    if set(lines) - set(versions) - set(keys):
        raise SystemExit("Render the full set once before updating individual prompts.")
    limit = asyncio.Semaphore(3)
    problems = []
    ready = ROOT / "tmp/voice-lab/ready"
    ready.mkdir(parents=True, exist_ok=True)
    CACHE.mkdir(parents=True, exist_ok=True)

    async def take(key):
        async with limit:
            try:
                try:
                    source = await speech(key, lines[key])
                except asyncio.TimeoutError:
                    # Retry one stalled download. Successful MP3s are cached by text and delivery.
                    await asyncio.sleep(2)
                    source = await speech(key, lines[key])
                stats = await asyncio.to_thread(finish, source, ready / f"{key}.wav")
                print(key, stats, flush=True)
            except Exception as exc:
                problems.append(key)
                print(key, type(exc).__name__, flush=True)

    await asyncio.gather(*(take(key) for key in keys))
    if problems:
        raise SystemExit("Unfinished prompts: " + " ".join(problems))
    AUDIO.mkdir(parents=True, exist_ok=True)
    for key in keys:
        wav = ready / f"{key}.wav"
        versions[key] = sha256(wav.read_bytes()).hexdigest()[:12]
        shutil.copyfile(wav, AUDIO / wav.name)
    index = {key: versions[key] for key in lines}
    VERSIONS.write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prefix", nargs="*")
    args = parser.parse_args()
    if not FFMPEG:
        parser.error("Put FFmpeg on PATH or set FFMPEG to its executable.")
    prompts = json.loads(TEXT.read_text("utf-8"))
    selected = [key for key in prompts if not args.prefix or key.startswith(tuple(args.prefix))]
    if not selected:
        parser.error("No prompt has that prefix.")
    asyncio.run(render(selected, prompts))
