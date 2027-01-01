import type { AnimalSlug } from "../animalMotion";
import type { Cue } from "../play/games";
import { clamp } from "../valley/motion";
import { riverHalfWidth, riverX } from "./scenery";
import { constrain, overview, pondCamera, type Point, type Screen } from "./world";

export const regions = ["farm", "pond", "woods", "garden", "plain"] as const;
export type Region = typeof regions[number];

// Positions are shared by the illustration, touch surface, idle hand and
// keyboard focus. The animal is the first participant in the little story.
function toy(region: Region, slug: AnimalSlug, label: string, cue: Cue, x: number, y: number, w = 100, h = 96) {
  return { region, slug, label, cue, x, y, w, h };
}

export const toys = {
  lotus: toy("pond", "duck", "点点荷花", "islandLotus", 872, 560),
  mill: toy("pond", "bird", "转转风车", "islandMill", 871, 233, 190, 190),
  fall: toy("pond", "fish", "放纸船", "shoreFall", 1239, 247, 127, 110),
  shade: toy("pond", "turtle", "转转花伞", "shoreShade", 883, 1047, 131, 87),
  bell: toy("farm", "rooster", "摇摇铃铛", "islandBell", 295, 275),
  sail: toy("farm", "rooster", "扬帆出海", "shoreSail", 117, 142, 110, 113),
  ball: toy("garden", "dog", "滚滚球", "islandBall", 399, 812, 84, 82),
  apple: toy("garden", "rabbit", "摘个苹果", "islandApple", 683, 759, 124, 113),
  bloom: toy("garden", "butterfly", "点点小花", "islandBloom", 367, 1024),
  bamboo: toy("woods", "panda", "摇摇竹子", "islandBamboo", 1853, 254, 133, 112),
  banana: toy("woods", "monkey", "摘香蕉", "islandBanana", 1806, 524, 106, 102),
  bud: toy("plain", "elephant", "点点花苞", "islandBud", 1447, 979, 88, 94),
  ocean: toy("plain", "lion", "找海豚", "shoreSea", 1918, 1060, 127, 119),
  bridge: toy("pond", "elephant", "过桥去草原", "islandBridge", riverX(883), 868, 322, 109),
  crossing: toy("pond", "panda", "过桥去竹林", "islandCrossing", riverX(388), 373, 249, 95),
};
export type Toy = keyof typeof toys;
export const toyIds = Object.keys(toys) as Toy[];
export type Activity = Exclude<Toy, "bridge" | "crossing">;
export const narration: Record<Activity, Cue> = {
  lotus: "storyLotus", mill: "storyMill", bell: "storyBell", ball: "storyBall",
  apple: "storyApple", bloom: "storyBloom", bamboo: "storyBamboo", banana: "storyBanana", bud: "storyBud",
  fall: "shoreRiver", sail: "shoreWind", ocean: "shoreJump", shade: "shoreCrab",
};

type Place = Point & {
  title: string; face: AnimalSlug; next: Region; width: number; height: number; activities: Toy[];
};
export const places: Record<Region, Place> = {
  pond: { title: "荷花池", face: "duck", x: 1010, y: 650, width: 530, height: 400,
    next: "plain", activities: ["lotus", "mill", "fall", "shade", "bridge", "crossing"] },
  plain: { title: "草原", face: "elephant", x: 1646, y: 870, width: 548, height: 375,
    next: "woods", activities: ["bud", "ocean"] },
  woods: { title: "竹林", face: "panda", x: 1696, y: 422, width: 542, height: 476,
    next: "farm", activities: ["bamboo", "banana"] },
  farm: { title: "牧场", face: "cow", x: 449, y: 409, width: 628, height: 460,
    next: "garden", activities: ["bell", "sail"] },
  garden: { title: "花田", face: "butterfly", x: 501, y: 873, width: 680, height: 493,
    next: "pond", activities: ["apple", "ball", "bloom"] },
};

// Keep bridges available as shortcuts on the ground. The play button always
// offers a local story, even after several trips away from the same spot.
export const attractions = new Map(regions.map(id => [id,
  places[id].activities.filter((toy): toy is Activity => Object.hasOwn(narration, toy))]));

export function nextActivity(region: Region, last?: Activity) {
  const choices = attractions.get(region)!;
  return choices[last ? (choices.indexOf(last) + 1) % choices.length : 0];
}

export function regionAt({ x, y }: Point): Region {
  if (x < 780) return y < 639 ? "farm" : "garden";
  // The bend with the goldfish runs east of the ordinary pond boundary.
  if (x < 1395 || (y > 220 && Math.abs(x - riverX(y)) < riverHalfWidth(y))) return "pond";
  return y < 690 ? "woods" : "plain";
}

export function regionCamera(screen: Screen, region: Region, activity?: Toy) {
  if (activity === "sail" || activity === "ocean" || activity === "shade" || activity === "fall") {
    const focus = {
      sail: { x: 234, y: 201 }, ocean: { x: 1790, y: 1080 },
      shade: { x: 890, y: 1056 }, fall: { x: 1240, y: 283 },
    }[activity];
    const scale = Math.max(overview(screen) * 1.52,
      Math.min(1.28, (screen.width - 16) / 425, Math.max(160, screen.height - 124) / 246));
    return constrain(screen, { ...focus, scale });
  }
  if (region === "pond" && activity !== "mill") return pondCamera(screen);
  const { x, y, width, height } = activity === "mill"
    ? { x: 958, y: 272, width: 438, height: 322 } : places[region];
  const scale = Math.max(overview(screen) * 1.58, Math.min(1.44, (screen.width - 16) / width,
    Math.max(144, screen.height - 154) / height));
  // On a tall phone show the neighbouring path instead of a long strip of sea.
  const share = activity === "mill" ? 0 : .52 * clamp((screen.height / screen.width - 1.26) / .7);
  return constrain(screen, { x, y: y + (640 - y) * share, scale });
}

export function bridgeTo(id: Toy, view: Point): Region | undefined {
  if (id === "bridge" || id === "crossing") {
    if (view.x > toys[id].x) return "pond";
    return id === "bridge" ? "plain" : "woods";
  }
}

export function hitToy(point: Point, scale: number, minRadius: number) {
  // The two smaller blossoms are just as inviting to a child as the large one.
  if (Math.hypot(point.x - 1190, point.y - 655) < 37 || Math.hypot(point.x - 906, point.y - 789) < 31) return "lotus";
  return toyIds.find(id => {
    const { x, y, w, h } = toys[id];
    return Math.abs(point.x - x) <= Math.max(w / 2, minRadius / scale)
      && Math.abs(point.y - y) <= Math.max(h / 2, minRadius / scale);
  });
}
