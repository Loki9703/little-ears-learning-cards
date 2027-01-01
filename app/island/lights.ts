import type { AnimalSlug } from "../animalMotion";
import { clamp } from "../valley/motion";
import type { Region } from "./places";
import { friends } from "./post";
import { along, distance } from "./railway";
import { team, type Player } from "./relay";
import type { Point, Screen } from "./world";

export const lamp = { x: 1010, y: 405, size: 94 };
const key = "little-ears-island-lights-v1";

// Remember lit friends only. A drawing is ephemeral, even in a private tab.
export function readLights(raw: string | null): AnimalSlug[] {
  try {
    const ids = JSON.parse(raw || "null");
    if (Array.isArray(ids)) return team.filter(id => ids.includes(id));
  } catch { /* An unreadable save is a new visit. */ }
  return [];
}
export function loadLights() {
  try { return readLights(localStorage.getItem(key)); }
  catch { return []; }
}
export function saveLights(ids: AnimalSlug[]) {
  try { localStorage.setItem(key, JSON.stringify(ids)); }
  catch { /* The current walk works without storage. */ }
}

// A fresh tour of a completed place must not remove its permanent lights.
export function beginWalk(area: Region, saved: AnimalSlug[]) {
  const here = friends[area].filter(id => saved.includes(id));
  return { area, lit: here.length === friends[area].length ? [] : here };
}

// Reserve an approach from the same side throughout a jump or turn. On a
// short landscape phone the stars can be larger than the animals themselves.
const sides: Record<AnimalSlug, [number, number]> = {
  bird: [-1, -.5], duck: [-1, -.55], goose: [.98, -.8], fish: [1.18, -.4], frog: [1, .76], turtle: [-1, .36],
  rooster: [-.66, -1], cow: [.75, -1], pig: [-1, -.4], sheep: [-.65, .98], horse: [.93, .82],
  dog: [-1, -.85], cat: [.23, -1], rabbit: [.93, -.8], butterfly: [.12, 1], bee: [-1, .7],
  panda: [.75, -.94], bear: [-.8, -.92], monkey: [.87, .8], elephant: [.53, -1], lion: [.72, -1],
};
export function lightTargets(players: Player[], area: Region, screen: Screen) {
  const edge = screen.height <= 480 ? 68 : 88;
  const size = clamp(Math.min(screen.width, screen.height) * .117, 46, 62);
  return players.filter(p => friends[area].includes(p.slug)).map(p => {
    const [dx, dy] = sides[p.slug];
    const r = p.size * .39 + size * .49;
    const boundX = (x: number) => clamp(x, size / 2 + 1, screen.width - size / 2 - 1);
    const boundY = (y: number) => clamp(y, edge + size / 2, screen.height - edge - size / 2 - 4);
    let x = boundX(p.x + dx * r);
    let y = boundY(p.y + dy * r);
    // Slide along the edge, rather than pinning the star over the face.
    const gap = size * .54 + p.size * .23;
    if (Math.hypot(x - p.x, y - p.y) < gap) {
      if (x !== p.x + dx * r) y = boundY(p.y + Math.sign(dy) * Math.sqrt(gap ** 2 - (x - p.x) ** 2));
      else x = boundX(p.x + Math.sign(dx) * Math.sqrt(gap ** 2 - (y - p.y) ** 2));
    }
    return { ...p, star: { x, y }, diameter: size };
  });
}
type Target = ReturnType<typeof lightTargets>[number];

// A stationary finger picks the nearest friend. A quick stroke can sweep
// through several animals and stars between two browser samples.
export function lightHits(targets: Target[], from: Point, to: Point) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const length2 = dx * dx + dy * dy;
  function project(point: Point) {
    const t = length2 ? clamp(((point.x - from.x) * dx + (point.y - from.y) * dy) / length2) : 0;
    return { t, d: distance(point, along(from, to, t)) };
  }
  const hits = targets.flatMap(p => {
    const body = project(p), star = project(p.star);
    const circles = [body, star].filter((test, i) =>
      test.d <= Math.max(27, i ? p.diameter * .65 : p.size * .54));
    if (!circles.length) return [];
    return [{ id: p.slug, ...circles.sort((a, b) => a.t - b.t || a.d - b.d)[0] }];
  });
  hits.sort((a, b) => a.t - b.t || a.d - b.d);
  return (length2 ? hits : hits.slice(0, 1)).map(h => h.id);
}

export const designs = {
  pond: { name: "爱心", color: "#ff81b3" },
  plain: { name: "星星", color: "#ffcf4d" },
  woods: { name: "蝴蝶", color: "#77f4dc" },
  farm: { name: "兔子", color: "#f2b2ff" },
  garden: { name: "小花", color: "#ff9466" },
} as const;
export const skyOrder: Region[] = ["pond", "plain", "woods", "farm", "garden"];

// Unit silhouettes are shared by the shape buttons and the bursts. Straight
// segments include the last closing edge, freehand paths stay open.
function outline(area: Region): Point[] {
  if (area === "farm") {
    const half = [[0,-.29],[.16,-.76],[.29,-.97],[.41,-1],[.5,-.92],[.51,-.7],
      [.39,-.19],[.64,.02],[.75,.31],[.7,.57],[.51,.76],[.25,.87],[0,.89]];
    return [...half, ...half.slice(0,-1).reverse().map(([x,y]) => [-x,y])].map(([x,y]) => ({ x, y }));
  }
  const steps = area === "plain" ? 10 : 96;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = 2 * Math.PI * i / steps;
    if (area === "pond") return {
      x: Math.sin(a) ** 3, y: -(13 * Math.cos(a) - 5 * Math.cos(2*a) - 2 * Math.cos(3*a) - Math.cos(4*a) + 2) / 16,
    };
    const r = area === "plain" ? (i%2 ? .46 : 1)
      : area === "garden" ? .78 + .22 * Math.cos(5*a)
      : .26 + .84 * Math.abs(Math.sin(2*a)) ** .68 + .13 * Math.cos(a);
    return { x: Math.sin(a) * r, y: -Math.cos(a) * r };
  });
}

export function samplePath(points: Point[], count: number) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i-1] + distance(points[i-1], points[i]));
  const total = lengths.at(-1)!;
  if (!total || count < 2) return points.slice(0, 1);
  let hi = 1;
  return Array.from({ length: count }, (_, i) => {
    const d = i / (count - 1) * total;
    while (hi < lengths.length - 1 && lengths[hi] < d) hi++;
    return along(points[hi-1], points[hi], (d - lengths[hi-1]) / (lengths[hi] - lengths[hi-1] || 1));
  });
}
export const shapes = new Map(skyOrder.map(area => [area, samplePath(outline(area), 65)]));

// Preserve the aspect ratio and order of the child's line. Tap-sized marks
// use the selected picture. Long strokes are bounded before every redraw.
export function drawing(points: Point[]) {
  if (points.length < 2) return;
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
  const radius = Math.max(Math.max(...xs) - x, Math.max(...ys) - y);
  if (radius < 16) return;
  return { x, y, radius, shape: samplePath(points.map(p => ({ x: (p.x - x) / radius, y: (p.y - y) / radius })), 65) };
}

export function burstFrame(screen: Screen, at: Point, requested = 0) {
  const edge = screen.height <= 480 ? 68 : 90;
  const limit = Math.min(screen.width * .44, (screen.height - edge * 2) * .43);
  const radius = Math.max(1, Math.min(limit, Math.max(requested, Math.min(151, limit * .66))));
  return {
    radius,
    x: clamp(at.x, radius + 8, screen.width - radius - 8),
    y: clamp(at.y, edge + radius + 2, screen.height - edge - radius - 5),
  };
}
