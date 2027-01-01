import type { Cue } from "../play/games";
import { clamp } from "../valley/motion";
import { narration, regionCamera, toys, type Activity } from "./places";
import { riverX } from "./scenery";
import type { StoryId } from "./stories";
import { constrain, overview, type Screen } from "./world";

// Each picture is a direct invitation. Stamps are a memory of what the
// child played, never a prerequisite or a record of automatic scenes.
export type Discovery = StoryId | "bubbles";
export type Special = Exclude<Discovery, Activity>;
export const discoveries: Discovery[] = [
  "lotus", "parade", "fall", "bubbles",
  "mill", "visit", "bamboo", "banana",
  "bell", "race", "ball", "apple",
  "bloom", "trail", "bud", "echo",
  "river", "shade", "sail", "ocean",
];
const extras = {
  parade: "小鸭排队", visit: "小鸟串门", race: "小马快跑", river: "乌龟探头",
  echo: "狮子吼吼", trail: "画一画", bubbles: "戳泡泡",
};
const prompts: Record<Special, Cue> = {
  parade: "bookParade", visit: "bookVisit", race: "bookRace", river: "bookRiver",
  echo: "bookEcho", trail: "bookFlowers", bubbles: "bookBubbles",
};
export function isActivity(id: Discovery): id is Activity {
  return Object.hasOwn(narration, id);
}
export function discoveryLabel(id: Discovery) {
  return isActivity(id) ? toys[id].label : extras[id];
}
export function discoveryCue(id: Discovery, night: boolean, snow: boolean): Cue {
  if (isActivity(id)) return narration[id];
  if (id === "trail") return snow ? "bookSnow" : night ? "bookNight" : prompts.trail;
  return prompts[id];
}

const key = "little-ears-island-stickers-v1";
export function readStickers(raw: string | null) {
  try {
    const list = JSON.parse(raw || "null");
    if (Array.isArray(list)) return new Set(discoveries.filter(id => list.includes(id)));
  } catch { /* Old or incomplete storage should open an empty book. */ }
  return new Set<Discovery>();
}
export function loadStickers() {
  try { return readStickers(localStorage.getItem(key)); }
  catch { return readStickers(null); }
}
export function saveStickers(stamps: Set<Discovery>) {
  try { localStorage.setItem(key, JSON.stringify([...stamps])); }
  catch { /* The book still works in memory. */ }
}

// The open path just north of the pond and the bend below the second
// bridge leave a clear patch even when the animals wander to their limits.
export const flowerPath = Array.from({ length: 6 }, (_, i) => ({
  x: 880 + i * 52, y: 414 - Math.sin(i * Math.PI / 5) * 38,
}));
export const bubblePool = [-2, -1, 0, 1, 2].map(i => {
  const y = 1019 + (i % 2 ? 35 : -17);
  return { x: riverX(y) + 46 * i, y };
});

export function sceneCamera(screen: Screen, id: Special) {
  if (id === "parade") return regionCamera(screen, "pond");
  if (id === "race") return regionCamera(screen, "farm");
  if (id === "echo") return regionCamera(screen, "plain");
  const [x, y, w, h] = {
    visit: [1312, 237, 741, 372], river: [1198, 744, 693, 562],
    trail: [1010, 374, 334, 218], bubbles: [1250, 992, 263, 188],
  }[id];
  const zoom = Math.min((screen.width - 16) / w, Math.max(126, screen.height - 142) / h);
  return constrain(screen, { x, y, scale: clamp(zoom, overview(screen) * 1.6, 1.38) });
}
