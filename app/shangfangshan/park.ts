import prompts from "../play/prompts.json";
import type { Camera, Point, Screen } from "../island/world";
import { clamp } from "../valley/motion";

// North is up. Coordinates are in our illustration, not GPS locations.
// Landmarks and approximate positions from the public guides listed in README.
export const zones = [
  "鸟禽一区", "草食一区", "灵长区", "草食二区", "猛兽区", "两栖馆", "鸟禽二区",
] as const;
type Zone = typeof zones[number];
type Voice = Extract<keyof typeof prompts, `shan${string}`>;

// Paths are traced in guide units. Animals walk in a larger world, with
// independent sizes in the same 128-unit drawing system as the island.
export const grid = 2.5;
export const ground = (x: number, y: number) => ({ x: x * grid, y: y * grid });

function animal<T extends Voice>(cue: T, zone: Zone, x: number, y: number, size: number,
  across: number, deep: number) {
  const [name, line] = prompts[cue].split("。");
  return { cue, name, line, zone, ...ground(x, y), size, dx: across * grid, dy: deep * grid };
}

// Bounds describe where each animal can put its feet (or meet the water).
// Each exhibit has a long axis for moving and a shorter one for changing depth.
export const animals = [
  animal("shanSwan", "鸟禽一区", 1325, 749, 188, 46, 21),
  animal("shanFlamingo", "鸟禽一区", 1293, 886, 174, 20, 12),
  animal("shanCrane", "鸟禽一区", 1155, 795, 165, 18, 15),
  animal("shanPeacock", "鸟禽一区", 1420, 981, 172, 26, 13),
  animal("shanParrot", "鸟禽一区", 1300, 1059, 148, 24, 9),
  animal("shanMilu", "草食一区", 1047, 870, 166, 32, 11),
  animal("shanAlpaca", "草食一区", 1007, 976, 149, 29, 13),
  animal("shanKangaroo", "草食一区", 1156, 1030, 170, 22, 14),
  animal("shanZebra", "草食一区", 1040, 1092, 175, 27, 11),
  animal("shanElephant", "草食一区", 899, 993, 212, 44, 22),
  animal("shanGiraffe", "草食一区", 829, 1098, 215, 33, 18),
  animal("shanMonkey", "灵长区", 640, 961, 156, 17, 11),
  animal("shanLemur", "灵长区", 568, 1103, 149, 28, 12),
  animal("shanPanda", "灵长区", 708, 842, 150, 19, 8),
  animal("shanDeer", "草食二区", 197, 812, 170, 35, 19),
  animal("shanBharal", "草食二区", 170, 949, 166, 42, 21),
  animal("shanLion", "猛兽区", 244, 606, 196, 37, 22),
  animal("shanWhite", "猛兽区", 356, 501, 181, 44, 15),
  animal("shanPanther", "猛兽区", 436, 626, 180, 30, 14),
  animal("shanTiger", "猛兽区", 673, 656, 200, 47, 22),
  animal("shanAmur", "猛兽区", 850, 605, 186, 42, 19),
  animal("shanWolf", "猛兽区", 1011, 538, 177, 42, 12),
  animal("shanBear", "猛兽区", 957, 410, 183, 22, 16),
  animal("shanBrown", "猛兽区", 1081, 419, 194, 24, 17),
  animal("shanAlligator", "两栖馆", 895, 754, 178, 23, 10),
  animal("shanTurtle", "两栖馆", 1086, 744, 126, 11, 9),
  animal("shanToucan", "鸟禽二区", 1296, 401, 165, 32, 11),
  animal("shanVulture", "鸟禽二区", 1149, 324, 170, 35, 13),
  animal("shanHornbill", "鸟禽二区", 1181, 216, 164, 26, 9),
];
export type Animal = typeof animals[number];
export type Species = Animal["cue"];
export const shortcuts: Species[][] = [
  ["shanTiger", "shanAlligator", "shanToucan"],
  ["shanDeer", "shanMonkey", "shanGiraffe", "shanFlamingo"],
];
export const passportKey = "little-ears-shangfangshan-v1";

export function readVisits(value: string | null) {
  try {
    const saved: unknown = JSON.parse(value ?? "[]");
    if (Array.isArray(saved)) return animals.map(a => a.cue).filter(cue => saved.includes(cue));
  } catch { /* A damaged local entry should not prevent a visit. */ }
  return [];
}

export function animalAt(point: Point, scale: number, locate: (a: Animal) => Point = a => a) {
  let best: Animal | undefined;
  let nearest = Infinity;
  for (const a of animals) {
    const center = locate(a);
    const distance = Math.hypot(point.x - center.x, point.y - center.y);
    if (distance < nearest && distance <= Math.max(a.size * .56, 25 / scale)) {
      best = a;
      nearest = distance;
    }
  }
  return best;
}

// The same cubic curves paint the ring road and carry the electric shuttle.
// Each stop is the first point of its outgoing leg.
export const guideStops = [
  { name: "主入口", cue: "shanBoard", x: 1543, y: 835, road: "C1545 965 1491 1077 1336 1148" },
  { name: "鸟禽一区", cue: "shanLagoon", x: 1336, y: 1148, road: "C1262 1174 1128 1146 1005 1161" },
  { name: "草食一区", cue: "shanMeadow", x: 1005, y: 1161, road: "C862 1174 814 1268 680 1256 S619 1237 553 1237" },
  { name: "灵长区", cue: "shanIsland", x: 553, y: 1237, road: "C414 1241 269 1233 270 1076" },
  { name: "林泉小筑", cue: "shanWest", x: 270, y: 1076, road: "C270 951 284 757 437 747" },
  { name: "猛兽区", cue: "shanCats", x: 437, y: 747, road: "C590 733 602 809 744 770 C837 748 865 707 925 664" },
  { name: "生境馆", cue: "shanHills", x: 925, y: 664, road: "C1021 581 1066 651 1150 614 S1207 520 1265 491" },
  { name: "鸟禽二区", cue: "shanBirds", x: 1265, y: 491, road: "C1328 471 1349 553 1407 594 S1520 652 1543 716" },
  { name: "湖畔餐厅", cue: "shanHome", x: 1543, y: 716, road: "Q1550 771 1543 835" },
] as const;
export const stops = guideStops.map(s => ({ ...s, ...ground(s.x,s.y),
  road:s.road.replace(/\d+/g,n=>String(Number(n)*grid)) }));
export const circuit = "M" + stops[0].x + " " + stops[0].y + stops.map(s => s.road).join(" ") + "Z";

export const landmarks = [
  ["主入口", 1627, 880], ["湖畔餐厅", 1453, 776], ["鸟禽一区", 1358, 1149],
  ["草食一区", 977, 1166], ["灵长区", 587, 1235], ["小熊猫馆", 721, 903],
  ["游乐园", 471, 1002], ["草食二区", 199, 744], ["猛兽区", 417, 741],
  ["华南虎基地", 659, 765], ["生境馆", 1024, 698], ["两栖馆", 911, 820],
  ["鸟禽二区", 1311, 478],
  ["林泉小筑", 133, 1148, true], ["游客中心", 1607, 1155, true], ["兽医院", 152, 546, true],
  ["田园餐厅", 359, 899, true], ["猴岛", 639, 1082, true], ["往植物园", 1259, 136, true],
] as const;

// Start among the water birds. Full park is a separate, reversible view.
const center = ground(902,714);
const overview = ({ width, height }: Screen) =>
  Math.max(.01, Math.min(width / 1770, Math.max(1, height - (height < 540 ? 70 : 100)) / 1180) / grid);
const detail = (s: Screen) => Math.max(overview(s) * 2.8, clamp(Math.min(s.width,s.height) / 602, .53, 1.16));
export const startCamera = (s: Screen) => {
  const wide = s.width / s.height > 1.08;
  // Keep the school below the title and the flamingo above the controls.
  const top = s.height < 540 ? 58 : 76;
  const bottom = s.height < 540 ? 66 : 94;
  const north = 600, south = 937;
  const lakeScale = (s.height - top - bottom) / ((south - north) * grid);
  const scale = Math.max(overview(s)*2, Math.min(s.width/(wide ? 1490 : 624), lakeScale, 1.16));
  const y = Math.min(wide ? 842 : 851, north + (s.height/2 - top) / (scale * grid));
  return { ...ground(wide ? 1300 : 1278, y), scale };
};
export const portrait = (a: Animal, target: Point = a) => (s: Screen) => {
  const room = Math.min(s.width * .43, (s.height - (s.height < 490 ? 108 : 184)) * .6);
  const scale = Math.min(room / a.size, Math.max(2.2,detail(s)));
  return { x:target.x, y:target.y + Math.min(36, s.height*.044) / scale, scale };
};

function boundedScale(s: Screen, scale: number) {
  return clamp(scale, overview(s), Math.max(2.6, overview(s) * 5));
}
function constrain(s: Screen, camera: Camera): Camera {
  const scale = boundedScale(s, camera.scale);
  const pan = clamp((scale / overview(s) - 1) / .68);
  const axis = (point: number, middle: number, limit: number, pixels: number) => {
    const distance = Math.min(limit * pan, Math.max(limit * .72 * pan, middle - pixels / (2 * scale) + 235));
    return clamp(point, middle - distance, middle + distance);
  };
  return { x: axis(camera.x, center.x, 807*grid, s.width), y: axis(camera.y, center.y, 615*grid, s.height), scale };
}
function moveCamera(s: Screen, anchor: Point, p: Point, requested: number) {
  const scale = boundedScale(s, requested);
  return constrain(s, {
    x: anchor.x - (p.x - s.width / 2) / scale, y: anchor.y - (p.y - s.height / 2) / scale, scale,
  });
}

export const views = { center, overview, detail, startCamera, constrain, moveCamera };
