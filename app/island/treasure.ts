import type { AnimalSlug } from "../animalMotion";
import type { Cue } from "../play/games";
import { attractions, places, regions, toys, type Activity, type Region } from "./places";
import { friends } from "./post";
import type { Point } from "./world";

export const kites = {
  pond: { name: "小鱼", cue: "kitePond", color: "#f96244" },
  plain: { name: "狮子", cue: "kitePlain", color: "#ffa92b" },
  woods: { name: "熊猫", cue: "kiteWoods", color: "#16ad87" },
  farm: { name: "燕子", cue: "kiteFarm", color: "#408be6" },
  garden: { name: "蝴蝶", cue: "kiteGarden", color: "#bc61db" },
} as const;

// In world units, on open ground between the animals' paths.
export const chests: Record<Region, Point> = {
  pond: { x: 856, y: 401 }, plain: { x: 1700, y: 763 }, woods: { x: 1681, y: 433 },
  farm: { x: 369, y: 351 }, garden: { x: 564, y: 897 },
};
export const chestSize = 76;
export type Clue = AnimalSlug | Activity;
export type Hunt = { area: Region; target: Clue | null; hint: boolean; flying: boolean };
export type Collection = Record<Region, number>;
const key = "little-ears-island-kites-v1";

export function landmark(id: Clue): id is Activity {
  return Object.hasOwn(toys, id);
}
export function clueVoice(id: Clue): Cue {
  return landmark(id) ? toys[id].cue : ("kite" + id.charAt(0).toUpperCase() + id.slice(1)) as Cue;
}

// Save each find at once. A fourth action, opening the chest, starts a new
// round without losing the kite or progress in any other habitat.
export function progress(count: number) {
  return { round: Math.floor(count / 4), gems: count % 4 };
}
export function clues(area: Region, round: number): Clue[] {
  const animals = friends[area], objects = attractions.get(area)!;
  const offset = animals.length % 2 ? 0 : Math.floor(round / (animals.length / 2)) % 2;
  const a = (2 * (round % animals.length) + offset) % animals.length;
  const pair = [animals[a], animals[(a + 1) % animals.length]];
  const toy = objects[round % objects.length];
  return round % 3 === 1 ? [toy, ...pair] : round % 3 === 2 ? [...pair, toy] : [pair[0], toy, pair[1]];
}

export function nextHunt(collection: Collection, start: Region) {
  let area = start;
  let unopened: Region | undefined;
  for (let i = 0; i < regions.length; i++, area = places[area].next) {
    if (progress(collection[area]).gems) return area;
    if (!collection[area]) unopened ??= area;
  }
  return unopened ?? start;
}

export function readCollection(raw: string | null): Collection {
  const result = { pond: 0, woods: 0, garden: 0, plain: 0, farm: 0 };
  try {
    const data = JSON.parse(raw || "null");
    for (const area of regions) {
      const count = data?.[area];
      if (Number.isSafeInteger(count) && count >= 0 && count < Number.MAX_SAFE_INTEGER) result[area] = count;
    }
  } catch { /* Missing data leaves all five chests available. */ }
  return result;
}
export function loadCollection() {
  try { return readCollection(localStorage.getItem(key)); }
  catch { return readCollection(null); }
}
export function saveCollection(data: Collection) {
  try { localStorage.setItem(key, JSON.stringify(data)); }
  catch { /* Continue this visit even if local storage is disabled. */ }
}
