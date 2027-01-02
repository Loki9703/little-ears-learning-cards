import { spoken } from "../play/games";
import type { Clip } from "../play/useClips";
import type { Discovery } from "./Discoveries";
import type { Species } from "./park";

// Keep the call and the existing Mandarin line in the same interruptible queue.
// A missing effect can then be skipped without losing the introduction.
export function greetingClips(cue: Species | Discovery): Clip[] {
  const line = spoken(cue);
  if (cue === "shanCarousel") return [line];
  return [{ src: `/audio/shangfangshan/${cue}.wav`, volume: .8 }, line];
}
