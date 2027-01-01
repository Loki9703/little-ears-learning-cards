// Short physical effects for free drawing. A small burst of filtered noise
// gives the snow its crunch.
type TouchSound = "flower" | "bubble" | "pop" | "firefly" | "snow";
export function touchSamples(kind: TouchSound, rate: number) {
  const wet = kind === "bubble" || kind === "pop";
  const airy = kind === "flower" || kind === "snow";
  const length = kind === "pop" ? .105 : wet ? .195 : .24;
  const samples = new Float32Array(Math.ceil(length * rate));
  let phase = 0, seed = 17, low = 0, high = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate, f = i / samples.length;
    const envelope = Math.min(t / .006, 1) * (1 - f) ** 2;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    low += .12 * (noise - low);
    high += .48 * (noise - high);
    if (airy) {
      const crunch = .56 + .44 * Math.cos(28 * f + Math.sin(f * 41));
      samples[i] = envelope * crunch * (kind === "snow" ? low * .48 : (high - low) * .27);
    } else {
      const frequency = kind === "pop" ? 810 - 590 * f : wet ? 288 + 690 * f : 1560 - 480 * f;
      phase += Math.PI * 2 * frequency / rate;
      samples[i] = envelope * (wet ? .10 : .045) * (Math.sin(phase) + low * .32);
    }
  }
  return samples;
}

export function createTouchAudio() {
  let context: AudioContext | undefined;
  let source: AudioBufferSourceNode | undefined;
  const sounds = new Map<TouchSound, AudioBuffer>();
  const clips = new Map<TouchSound, HTMLAudioElement>();
  let clip: HTMLAudioElement | undefined;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let session = 0;
  let last = -Infinity;
  function stop() {
    session++;
    source?.stop();
    source = undefined;
    clearTimeout(timeout);
    clip?.pause();
    clip = undefined;
  }
  function file(kind: TouchSound, token: number) {
    if (token !== session || document.hidden) return;
    // Webviews can reject Web Audio and still play a short local WAV.
    try {
      clip = clips.get(kind);
      if (!clip) {
        clip = new Audio("/audio/effects/island-" + kind + ".wav");
        clips.set(kind, clip);
      } else if (clip.error) clip.load();
      else clip.currentTime = 0;
      timeout = setTimeout(stop, 560);
      void clip.play().catch(() => {});
    } catch { /* Leave the visual response in place without a sound device. */ }
  }
  function play(kind: TouchSound) {
    const now = performance.now();
    if (now - last < 110 || document.hidden) return;
    last = now;
    stop();
    const token = session;
    try {
      if (!globalThis.AudioContext) return file(kind, token);
      const c = context ??= new AudioContext();
      let buffer = sounds.get(kind);
      if (!buffer) {
        const samples = touchSamples(kind, c.sampleRate);
        buffer = c.createBuffer(1, samples.length, c.sampleRate);
        buffer.copyToChannel(samples, 0);
        sounds.set(kind, buffer);
      }
      const speak = () => {
        if (token !== session || document.hidden || performance.now() - now > 420) return;
        source = c.createBufferSource();
        source.buffer = buffer;
        source.connect(c.destination);
        source.start();
      };
      if (c.state === "running") speak();
      else void c.resume().then(speak).catch(() => file(kind, token));
    } catch { file(kind, token); }
  }
  return {
    play, stop,
    dispose() {
      stop();
      clips.clear();
      if (context) void context.close().catch(() => {});
    },
  };
}
