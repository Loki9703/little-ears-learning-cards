// Time from the start of the whistle to the report in the bundled WAV.
export const flightTime = .9;

export function createFireworkAudio() {
  // Let Vite fingerprint the clip and serve it with the rest of the bundle.
  const url = new URL("./island-firework.wav", import.meta.url).href;
  let context: AudioContext | undefined;
  let buffer: Promise<AudioBuffer> | undefined;
  const voices = new Set<AudioBufferSourceNode>();
  const clips = new Set<HTMLAudioElement>();
  let session = 0, lastTap = -Infinity;

  function stop() {
    session++;
    lastTap = -Infinity;
    for (const voice of voices) voice.stop();
    voices.clear();
    for (const clip of clips) clip.pause();
    clips.clear();
  }

  function file(volume: number) {
    // Some embedded browsers support media elements but not Web Audio.
    try {
      const clip = new Audio(url);
      clip.volume = volume;
      clips.add(clip);
      clip.onended = clip.onerror = () => clips.delete(clip);
      void clip.play().catch(() => clips.delete(clip));
    } catch { /* Keep the visual effect available without an audio device. */ }
  }

  async function play(automatic: boolean, elapsed: () => number) {
    const now = performance.now(), token = session;
    // A new rocket must not cut off the previous one before its report.
    if (document.hidden || now - lastTap < 160) return;
    const volume = automatic ? .42 : now - lastTap < 380 ? .66 : .9;
    if (!automatic) lastTap = now;
    const current = () => token === session && !document.hidden;
    try {
      if (!globalThis.AudioContext) return file(volume);
      const c = context ??= new AudioContext();
      const ready = c.state === "running" ? undefined : c.resume();
      buffer ??= fetch(url).then(r => r.arrayBuffer()).then(data => c.decodeAudioData(data));
      const [sample] = await Promise.all([buffer, ready]);
      // The island can take a few frames to mount. Catch up only to the
      // visible trail, so that first visit still gets the full whistle.
      const offset = elapsed();
      if (!current() || offset >= flightTime) return;
      const voice = c.createBufferSource(), gain = c.createGain();
      gain.gain.value = volume;
      voice.buffer = sample;
      voice.connect(gain).connect(c.destination);
      voices.add(voice);
      voice.onended = () => voices.delete(voice);
      voice.start(0, offset);
    } catch {
      if (current() && elapsed() < flightTime) file(volume);
    }
  }
  return {
    play, stop,
    dispose() {
      stop();
      if (context) void context.close().catch(() => {});
    },
  };
}
