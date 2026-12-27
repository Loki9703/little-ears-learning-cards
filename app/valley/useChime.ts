import { useEffect, useRef } from "react";

// Unlock on a gesture. Effects are short and are cancelled on mute, navigation or narration.
export function useChime(enabled: boolean, notes?: readonly number[]) {
  const audio = useRef<AudioContext | null>(null);
  const close = () => {
    const ctx = audio.current;
    audio.current = null;
    if (ctx) void ctx.close().catch(() => {});
  };
  useEffect(() => {
    if (!enabled) close();
    return close;
  }, [enabled]);
  useEffect(() => {
    const ctx = audio.current;
    if (!ctx || !enabled || !notes || document.hidden) return;
    notes.forEach((frequency, i) => {
      const when = ctx.currentTime + i * 0.1,
        osc = ctx.createOscillator(),
        amp = ctx.createGain();
      osc.frequency.value = frequency;
      amp.gain.setValueAtTime(0, when);
      amp.gain.linearRampToValueAtTime(0.048, when + 0.017);
      amp.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(when);
      osc.stop(when + 0.2);
    });
  }, [notes, enabled]);
  return () => {
    if (!enabled || typeof AudioContext === "undefined") return;
    try {
      const ctx = (audio.current ??= new AudioContext());
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    } catch {
      /* Touch play still works without Web Audio. */
    }
  };
}
