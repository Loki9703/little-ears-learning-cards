# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=2", "scipy>=1.13", "pyloudnorm>=0.1"]
# ///
"""Render the original, imaginary dinosaur voices offline. Run from the repo root."""
import json
import zlib
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
from scipy import signal
from scipy.interpolate import PchipInterpolator
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter1d

RATE = 24000
TAU = 2 * np.pi
METER = pyln.Meter(RATE)

# Resonant frequencies, spectral widths, breathiness, irregularity and trill rate.
# These are sound-design settings, not measurements of extinct animals.
VOICES = {
    "roar":  ((388, 732, 1340), .34, .34, .93, 31),
    "rasp":  ((470, 1070, 2080), .36, .29, .73, 26),
    "gurgle": ((260, 590, 950), .30, .29, .91, 19),
    "snort": ((315, 730, 1270), .41, .48, .82, 24),
    "hoot":  ((390, 640, 922), .24, .14, .24, 6),
    "low":   ((217, 433, 871), .36, .22, .76, 14),
    "horn":  ((283, 540, 810), .20, .13, .11, 4),
    "yawn":  ((520, 965, 1540), .29, .26, .4, 9),
    "cluck": ((509, 1018, 2090), .28, .21, .45, 15),
    "chirp": ((1280, 2340, 3750), .55, .08, .09, 29),
    "trill": ((800, 1580, 2600), .38, .20, .52, 22),
    "glide": ((770, 1570, 2940), .31, .30, .4, 15),
}

# Each phrase has its own rhythm. A syllable gives its entrance, duration,
# source, pitch contour in Hz and level relative to its neighbours.
SCORES = {
    "tyrannosaurus": [
        (0, .41, "snort", [75, 54, 48], .31),
        (.19, 1.78, "roar", [46, 73, 104, 134, 121, 127, 87, 59, 45, 31], 1),
        (.43, 1.51, "gurgle", [43, 67, 54, 39, 31, 28], .56),
        (1.59, .56, "snort", [52, 41, 37], .16)],
    "triceratops": [
        (0, .46, "snort", [121, 101, 69], .55),
        (.53, .97, "yawn", [110, 158, 167, 109, 85], 1),
        (1.52, .42, "snort", [103, 85, 72], .42)],
    "brachiosaurus": [
        (0, 1.38, "hoot", [142, 192, 254, 248, 239, 184, 131], 1),
        (1.45, .59, "hoot", [130, 164, 143, 112], .69)],
    "stegosaurus": [
        (0, .53, "cluck", [143, 211, 135, 110], .84),
        (.64, .35, "cluck", [168, 235, 178], .71),
        (1.05, .82, "gurgle", [148, 169, 126, 84], 1)],
    "velociraptor": [
        (0, .19, "chirp", [740, 1300, 1000], .66),
        (.26, .24, "chirp", [820, 1150, 1480, 1190], .82),
        (.69, .41, "trill", [766, 1140, 902, 645], .68),
        (1.19, .17, "chirp", [823, 1350, 1040], .72),
        (1.41, .22, "chirp", [1020, 1340, 620], .68)],
    "ankylosaurus": [
        (0, .62, "gurgle", [90, 125, 99, 69], .9),
        (.77, .64, "low", [72, 97, 88, 74, 62], .84),
        (1.37, .4, "snort", [82, 63, 54], .53)],
    "parasaurolophus": [
        (0, 2.17, "horn", [101, 131, 137, 136, 133, 127, 106, 91], 1),
        (.42, 1.61, "low", [66, 69, 68, 64, 54], .33)],
    "spinosaurus": [
        (0, .85, "gurgle", [48, 72, 79, 95], .85),
        (.48, 1.41, "rasp", [82, 132, 177, 119, 70, 55], .97),
        (1.23, .92, "snort", [102, 76, 47], .37)],
    "pteranodon": [
        (0, .87, "glide", [392, 620, 938, 865, 703, 499], 1),
        (1.10, .60, "glide", [436, 708, 618, 470, 316], .71)],
    "brontosaurus": [
        (0, .93, "low", [56, 82, 89, 62, 50], .93),
        (.94, 1.24, "low", [67, 102, 89, 65, 50, 40], 1),
        (1.34, .75, "gurgle", [84, 66, 59, 42], .3)],
    "diplodocus": [
        (0, .59, "hoot", [205, 257, 275, 240], .81),
        (.75, 1.25, "hoot", [238, 352, 334, 273, 261, 187], 1)],
    "allosaurus": [
        (0, .47, "rasp", [98, 194, 135, 80], .88),
        (.57, 1.22, "rasp", [129, 203, 188, 182, 148, 86], 1),
        (.65, .90, "yawn", [151, 200, 165, 150, 97], .45),
        (1.48, .44, "snort", [91, 75, 66], .24)],
    "dilophosaurus": [
        (0, .43, "trill", [314, 512, 622, 425], .7),
        (.53, .31, "glide", [380, 520, 338], .65),
        (1, .81, "trill", [370, 623, 567, 312, 262], 1)],
    "carnotaurus": [
        (0, .36, "snort", [93, 129, 73], .61),
        (.52, .58, "roar", [76, 148, 148, 106, 75], 1),
        (1.16, .72, "roar", [90, 133, 87, 58, 45], .93)],
    "iguanodon": [
        (0, .47, "cluck", [237, 288, 176], .7),
        (.63, 1.03, "yawn", [157, 211, 274, 246, 154], 1)],
    "pachycephalosaurus": [
        (0, .29, "cluck", [305, 203, 144], .72),
        (.36, .28, "cluck", [372, 296, 212], .8),
        (.77, .28, "cluck", [312, 224, 178], .7),
        (1.23, .55, "hoot", [250, 312, 148], 1)],
    "therizinosaurus": [
        (0, .74, "rasp", [147, 195, 260, 278, 197], .65),
        (.66, .64, "trill", [284, 423, 521, 300], .94),
        (1.47, .39, "trill", [351, 447, 290, 226], .67)],
    "hadrosaurus": [
        (0, .39, "horn", [145, 251, 213], .85),
        (.47, .46, "horn", [165, 260, 173], 1),
        (1.06, .73, "yawn", [151, 190, 177, 133, 104], .86)],
    "deinonychus": [
        (0, .51, "trill", [389, 510, 661, 379], 1),
        (.66, .24, "chirp", [670, 1030, 629], .61),
        (1.04, .22, "chirp", [605, 922, 590], .63),
        (1.37, .4, "rasp", [274, 241, 136], .46)],
    "argentinosaurus": [
        (0, 2.31, "low", [39, 54, 63, 69, 65, 62, 53, 43], 1),
        (.16, 1.84, "hoot", [85, 132, 162, 163, 151, 163, 108, 79], .80),
        (1.89, .45, "snort", [60, 51, 40], .17)],
}


def rms(x):
    return np.sqrt(np.mean(x**2))


def syllable(rng, duration, voice, pitch, gain):
    formants, width, breath, grit, rate = VOICES[voice]
    n = round(RATE * duration)
    t = np.arange(n) / RATE
    u = t / duration

    def contour(values):
        return PchipInterpolator(np.linspace(0, 1, len(values)), values)(u)

    def drift(hz):
        return contour(rng.normal(size=max(3, round(hz * duration))))

    # An irregular pulse train plus escaping breath. The two sides of the
    # sound source can move independently during raspy calls.
    trill = np.sin(TAU * rate * t + 1.4 * drift(7))
    freq = contour(pitch) * (1 + (.008 + .05 * grit) * drift(17)
                             + .09 * grit * drift(87) + .056 * grit * trill)
    phase = TAU * np.cumsum(freq) / RATE
    # A narrow pulse at closure excites the upper partials. The overlapping
    # vibration and turbulent air keep the low registers from sounding pitched.
    wind = rng.normal(size=n)
    hiss = signal.sosfilt(signal.butter(2, 3100, fs=RATE, output="sos"), wind)
    buzz = (np.exp(4 * (np.cos(phase) - 1)) - .207) * 2
    buzz += grit * (.65 * np.sin(phase * .51 + drift(12)) + .34 * np.sin(phase * 1.42 + drift(16)))
    buzz *= np.clip(1 + .44 * grit * drift(79), .12, 1.7)
    excitation = (1 - breath * .96) * buzz + hiss * breath * (1.22 + .27 * drift(12))
    if voice in ("roar", "rasp", "gurgle", "snort", "low"):
        beat = np.cumsum((1.1 - .35 * u + drift(21) * .17) * rate * TAU / RATE)
        pulse = (1 + np.cos(beat)) / 2
        texture = (.12 + 1.75 * pulse**2) * np.clip(.85 + .28 * drift(19), .23, 1.4)
        mix = {"snort": .15, "roar": .39, "rasp": .47, "gurgle": .63, "low": .39}[voice]
        texture = 1 + (texture - .8) * mix
        excitation *= texture
        buzz *= texture
    elif voice in ("trill", "glide"):
        excitation *= .68 + .32 * trill
    elif voice == "cluck":
        excitation *= .5 + np.exp(-3 * u)

    # Opening the throat raises the resonances. Crossfade two banks of
    # broad formants rather than snapping between them at syllable boundaries.
    fullness = np.clip(contour([0, .72, 1, .64, .06]) + .08 * drift(9), 0, 1)
    sound = (.16 if voice == "snort" else .09) * buzz
    if voice == "snort":
        sound += .12 * np.sin(phase * 2)
    for f, level in zip(formants, [1, .72, .36]):
        lo = signal.lfilter(*signal.iirpeak(f * .79, 1 / width, fs=RATE), excitation)
        hi = signal.lfilter(*signal.iirpeak(f * 1.13, 1 / width, fs=RATE), excitation)
        sound += level * ((1 - fullness) * lo + fullness * hi)
    if voice == "chirp":
        sound = sound * .35 + .51 * np.sin(phase)
    elif voice in ("glide", "hoot"):
        sound += .30 * np.sin(phase) * (1 + .14 * trill)
    attack = .25 if voice in ("low", "hoot", "horn", "snort", "roar") else .11
    envelope = np.sin(np.pi / 2 * np.clip(u / attack, 0, 1))**2
    envelope *= np.sin(np.pi / 2 * np.clip((1 - u) / .32, 0, 1))**2
    envelope *= (.66 + .34 * fullness) * np.clip(1 + drift(10) * .08, .64, 1.28)
    return gain * sound * envelope / rms(sound)


def render(slug, score):
    rng = np.random.default_rng(zlib.crc32(slug.encode()))
    length = max(start + duration for start, duration, *_ in score)
    audio = np.zeros(round((length + .34) * RATE))
    for start, *part in score:
        wave = syllable(rng, *part)
        pos = round((start + .04) * RATE)
        audio[pos:pos + len(wave)] += wave
    audio = signal.sosfilt(signal.butter(2, [63, 4900], btype="bandpass", fs=RATE, output="sos"), audio)
    # Short, diffuse reflections behind the direct sound.
    t = np.arange(round(.32 * RATE)) / RATE
    room = rng.normal(size=len(t)) * np.exp(-t * 19) * (t > .021)
    audio += .14 * signal.fftconvolve(audio, room / np.linalg.norm(room))[:len(audio)]
    audio = np.tanh(audio * .40)
    target = -22 if max(max(s[3]) for s in score) < 500 else -25
    audio *= 10**((target - METER.integrated_loudness(audio)) / 20)
    audio *= min(1, .62 / np.max(np.abs(audio)))
    audio[-1200:] *= np.linspace(1, 0, 1200)
    return audio


def mouth_curve(audio):
    """Sample the smoothed RMS every 50 ms. One digit encodes each jaw opening."""
    step = RATE // 20
    padded = np.pad(audio, step // 2)
    frames = [rms(padded[t:t + step]) for t in range(0, len(audio), step)]
    envelope = gaussian_filter1d(frames, .7)
    amount = np.clip(envelope / np.percentile(envelope, 94), 0, 1)
    digits = np.rint(9 * amount**.72).astype(int)
    digits[0] = 0
    return "".join(map(str, digits)) + "0"


def main():
    folder = Path("public/audio/dinosaurs/calls")
    folder.mkdir(exist_ok=True, parents=True)
    curves = {}
    for slug, score in SCORES.items():
        audio = render(slug, score)
        curves[slug] = mouth_curve(audio)
        wavfile.write(folder / f"{slug}.wav", RATE, np.rint(32767 * audio).astype("int16"))
        print(f"{slug:20s} {len(audio)/RATE:5.2f} {METER.integrated_loudness(audio):5.1f} {np.max(np.abs(audio)):6.3f}")
    Path("app/dinosaurCallEnvelopes.json").write_text(
        json.dumps(curves, indent=2) + "\n", encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    main()
