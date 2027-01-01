import type { AnimalSlug } from "../animalMotion";
import type { Cue } from "../play/games";
import { clamp } from "../valley/motion";
import { places, regionCamera, regions, type Region } from "./places";
import { constrain, homes, type Point, type Screen } from "./world";

type Present = { name: string; invite: Cue; reply: Cue };
export const presents = {
  duck: { name: "泳圈", invite: "postDuck", reply: "postThanksDuck" },
  frog: { name: "荷叶", invite: "postFrog", reply: "postThanksFrog" },
  goose: { name: "蝴蝶结", invite: "postGoose", reply: "postThanksGoose" },
  turtle: { name: "小伞", invite: "postTurtle", reply: "postThanksTurtle" },
  fish: { name: "泡泡", invite: "postFish", reply: "postThanksFish" },
  bird: { name: "鸟窝", invite: "postBird", reply: "postThanksBird" },
  elephant: { name: "小花苗", invite: "postElephant", reply: "postThanksElephant" },
  lion: { name: "皇冠", invite: "postLion", reply: "postThanksLion" },
  panda: { name: "竹子", invite: "postPanda", reply: "postThanksPanda" },
  monkey: { name: "香蕉", invite: "postMonkey", reply: "postThanksMonkey" },
  bear: { name: "蜂蜜", invite: "postBear", reply: "postThanksBear" },
  horse: { name: "苹果", invite: "postHorse", reply: "postThanksHorse" },
  cow: { name: "青草", invite: "postCow", reply: "postThanksCow" },
  pig: { name: "草帽", invite: "postPig", reply: "postThanksPig" },
  sheep: { name: "围巾", invite: "postSheep", reply: "postThanksSheep" },
  rooster: { name: "玉米", invite: "postRooster", reply: "postThanksRooster" },
  dog: { name: "彩球", invite: "postDog", reply: "postThanksDog" },
  cat: { name: "毛线球", invite: "postCat", reply: "postThanksCat" },
  rabbit: { name: "胡萝卜", invite: "postRabbit", reply: "postThanksRabbit" },
  butterfly: { name: "小雏菊", invite: "postButterfly", reply: "postThanksButterfly" },
  bee: { name: "向日葵", invite: "postBee", reply: "postThanksBee" },
} satisfies Record<AnimalSlug, Present>;

// Decorations last for the current visit. The saved trip only needs its
// starting point and position; there is no inventory for the child to manage.
export const wearables = new Set<AnimalSlug>(["duck", "goose", "pig", "lion", "sheep", "turtle"]);

export const friends: Record<Region, AnimalSlug[]> = {
  pond: ["duck", "frog", "fish", "bird", "turtle", "goose"],
  plain: ["elephant", "lion"],
  woods: ["panda", "monkey", "bear"],
  farm: ["cow", "horse", "pig", "sheep", "rooster"],
  garden: ["dog", "rabbit", "cat", "bee", "butterfly"],
};

// One friend per place. Every friend in a place gets a turn before anyone
// there repeats, even when the family leaves halfway through an outing.
export type Journey = { start: Region; round: number; sent: number };
export type Stop = { area: Region; slug: AnimalSlug };
export function route({ start, round }: Journey) {
  let area = start;
  return regions.map((): Stop => {
    const group = friends[area];
    const stop = { area, slug: group[round % group.length] };
    area = places[area].next;
    return stop;
  });
}

export function readJourney(value: string | null, start: Region): Journey {
  try {
    const saved = JSON.parse(value || "null");
    const { round, sent } = saved;
    if (regions.includes(saved.start) && Number.isSafeInteger(round) && round >= 0 && round < Number.MAX_SAFE_INTEGER
        && Number.isInteger(sent) && sent >= 0 && sent <= regions.length) {
      return { round, sent, start: sent === 0 ? start : saved.start };
    }
  } catch { /* Missing or invalid progress starts a fresh outing. */ }
  return { start, round: 0, sent: 0 };
}

const storageKey = "little-ears-island-mail-v1";
export function loadJourney(start: Region) {
  try { return readJourney(localStorage.getItem(storageKey), start); }
  catch { return readJourney(null, start); }
}
export function saveJourney(journey: Journey) {
  try { localStorage.setItem(storageKey, JSON.stringify(journey)); }
  catch { /* Storage is optional. Keep playing in this session. */ }
}

export function postCamera(screen: Screen, { area, slug }: Stop, center: Point) {
  const region = regionCamera(screen, area);
  const { size } = homes[slug];
  const { width, height } = screen;
  // Keep friends in view as clues, and reserve space above the gift tray.
  const pixels = Math.min(183, height * .26, width * .29);
  const scale = Math.max(region.scale, pixels / size);
  const reach = (extent: number) => Math.max(0, extent / scale - size * .57);
  const dx = reach(width / 2 - 21), dy = reach(height / 2 - 102);
  return constrain(screen, {
    x: clamp(region.x * .62 + center.x * .38, center.x - dx, center.x + dx),
    y: clamp(region.y * .62 + center.y * .38, center.y - dy, center.y + dy) + 11 / scale,
    scale,
  });
}

export function acceptsDrop(p: Point, center: Point, diameter: number) {
  return Math.hypot(p.x - center.x, p.y - center.y) <= Math.max(46, diameter * .58 + 14);
}
