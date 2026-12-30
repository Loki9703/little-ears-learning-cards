import { useLayoutEffect, useState } from "react";

export type Clip = { src: string; limit?: number; volume?: number };
export type Say = (clips: Clip[]) => void;

// Timed story and rescue actions keep the same say() reference. Check the
// current sound setting at playback time, even for a gesture before mute.
export function createClipPlayer(setBlocked: (value: boolean) => void) {
  let enabled = false;
  let audio: HTMLAudioElement | null = null;
  let active = "";
  let timer: ReturnType<typeof setTimeout> | undefined;
  let session = 0;
  function stop() {
    session++;
    active = "";
    clearTimeout(timer);
    if (audio) {
      audio.onwaiting = audio.onplaying = audio.onended = audio.onerror = null;
      audio.pause();
    }
  }
  function setEnabled(value: boolean) {
    enabled = value;
    if (!enabled) stop();
  }
  function attach(element: HTMLAudioElement | null) {
    if (audio !== element) stop();
    audio = element;
  }
  function say(clips: Clip[]) {
    if (!enabled || !audio || !clips.length) return;
    const key = clips.map((clip) => clip.src).join("|");
    if (active === key) return;
    stop();
    active = key;
    const player = audio;
    const token = session;
    let i = 0;
    setBlocked(false);
    function advance() {
      if (session !== token) return;
      clearTimeout(timer);
      player.onwaiting = player.onplaying = player.onended = player.onerror = null;
      const clip = clips[i++];
      if (!clip) {
        active = "";
        return;
      }
      let done = false;
      const next = (failed = false) => {
        if (done || session !== token) return;
        done = true;
        if (failed) setBlocked(true);
        player.pause();
        advance();
      };
      player.onended = () => next();
      player.onerror = () => next(true);
      player.src = clip.src;
      player.volume = clip.volume ?? 0.86;
      // A slow download must not use up the child's entire listening time.
      const buffering = () => {
        if (done || session !== token) return;
        clearTimeout(timer);
        timer = setTimeout(() => next(true), 8000);
      };
      player.onwaiting = buffering;
      buffering();
      player.onplaying = () => {
        if (done || session !== token) return;
        clearTimeout(timer);
        if (clip.limit) timer = setTimeout(() => next(), Math.max(0, clip.limit - player.currentTime * 1000));
      };
      void player.play().catch(() => next(true));
    }
    advance();
  }
  return { say, stop, setEnabled, attach };
}

export function useClips(enabled: boolean) {
  const [blocked, setBlocked] = useState(false);
  const [player] = useState(() => createClipPlayer(setBlocked));
  useLayoutEffect(() => {
    const sync = () => player.setEnabled(enabled && !document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      player.setEnabled(false);
    };
  }, [player, enabled]);
  return { say: player.say, stop: player.stop, blocked, speaker: player.attach };
}
