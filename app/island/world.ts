import type { AnimalSlug } from "../animalMotion";
import { planSteps, walkSeconds } from "../valley/footfalls";
import { clamp, type Journey, type Position } from "../valley/motion";
import { zooBounds } from "../zoo/framing";
import { sampleZooTrip, zooActs } from "../zoo/motion";
import { island, pads, pond, riverX } from "./scenery";

// Include the rotating fan tail when reserving space along the narrower bend.
const fishSize = 126;
const fishOffset = fishSize * (zooBounds("fish").bottom - .5);

// x, y locate the feet (or waterline) in the same drawing as the scenery.
// Each animal has room to turn, with separate paths for the two swimmers.
function home(area: string, x: number, y: number, size: number, dx: number, dy: number) {
  return { area, x, y, size, dx, dy };
}
export const homes = {
  rooster:   home("牧场", 478, 331, 124, 30, 14),
  cow:       home("牧场", 661, 414, 163, 42, 21),
  pig:       home("牧场", 246, 486, 139, 42, 19),
  sheep:     home("牧场", 442, 567, 148, 32, 21),
  horse:     home("牧场", 644, 612, 171, 44, 16),
  dog:       home("草地", 310, 751, 155, 56, 24),
  cat:       home("草地", 535, 826, 145, 44, 19),
  rabbit:    home("花田", 743, 992, 139, 36, 30),
  bee:       home("花田", 242, 959, 108, 44, 42),
  butterfly: home("花田", 494, 1053, 130, 64, 35),
  bird:      home("山谷", 1048, 311, 126, 69, 32),
  goose:     home("荷花池", 1110, 603, 163, 56, 23),
  duck:      home("荷花池", 905, 704, 139, 52, 24),
  frog:      home("荷花池", pads[0].x, pads[0].y, 111, pads[1].x - pads[0].x, 0),
  turtle:    home("池塘边", 962, 1001, 138, 73, 22),
  fish:      home("小河", riverX(624), 624 + fishOffset, fishSize, 11, 78),
  bear:      home("森林", 1559, 390, 157, 34, 17),
  panda:     home("竹林", 1813, 445, 160, 36, 22),
  monkey:    home("森林", 1660, 626, 149, 66, 21),
  elephant:  home("草原", 1551, 946, 200, 34, 19),
  lion:      home("草原", 1791, 978, 184, 35, 18),
} satisfies Record<AnimalSlug, ReturnType<typeof home>>;

export type Point = { x: number; y: number };
export type Screen = { width: number; height: number };
export type Camera = Point & { scale: number };

// Tall phones have space above and below the coast. Elsewhere keep the
// five large destination buttons in two gutters, clear of animal hit areas.
export function verticalAtlas({ width, height }: Screen) {
  return height >= width * island.height / island.width + 276;
}

export function overview({ width, height }: Screen) {
  const gutter = verticalAtlas({ width, height }) ? 0 : width < 720 ? 68 : 90;
  return Math.min(Math.max(1, width - 2 * gutter) / island.width, height / island.height,
    Math.max(1, height - 128) / 980);
}

export function detail(screen: Screen) {
  const short = Math.min(screen.width, screen.height);
  return Math.max(overview(screen) * 1.9, clamp(short / 560, .63, 1.08));
}

export function zoomLimit(screen: Screen, scale: number) {
  const fit = overview(screen);
  return clamp(scale, fit, Math.max(1.8, fit * 3));
}

export function constrain(screen: Screen, target: Camera): Camera {
  const scale = zoomLimit(screen, target.scale);
  const edge = (center: number, pixels: number, extent: number) => {
    // A tall viewport can see both coasts. Let the extra sea move with the
    // camera so the farm and the flower garden still have distinct centres.
    const travel = clamp((scale / overview(screen) - 1) / .48);
    const half = Math.min(extent / 2 - (extent / 2 - 350) * travel, pixels / (2 * scale));
    return clamp(center, half, extent - half);
  };
  return {
    x: edge(target.x, screen.width, island.width),
    y: edge(target.y, screen.height, island.height),
    scale,
  };
}

export function startCamera(screen: Screen) {
  const fit = overview(screen);
  return fit >= .42 ? constrain(screen, { ...pond, scale: fit }) : pondCamera(screen);
}

export function pondCamera(screen: Screen) {
  // The lantern and chest sit on the far bank. Keep the road and both
  // landing pads between the toolbars, preserving the tall phone close-up.
  const margin = screen.height <= 480 ? 148 : 176;
  const scale = Math.min(detail(screen), Math.max(.36, (screen.height - margin) / 464));
  const y = Math.min(pond.y, 358 + (screen.height - margin) / (2 * scale));
  return constrain(screen, { ...pond, y, scale });
}

export function animalCamera(screen: Screen, slug: AnimalSlug, center: Point) {
  const short = Math.min(screen.width, screen.height);
  const size = homes[slug].size;
  const available = slug === "frog" ? (screen.height - 160) / 1.65 : Infinity;
  const closeup = Math.min(1.6, short * .38 / size, available / size);
  // The frog jumps immediately when greeted. Frame the whole arc, even
  // if a tap arrives in mid-air or motion is reduced to an instant hop.
  const focus = slug === "frog" ? {
    x: (pads[0].x + pads[1].x) / 2,
    y: (pads[0].y + pads[1].y) / 2 - (zooBounds(slug).bottom - .5 + .12) * size,
  } : center;
  return constrain(screen, { ...focus, scale: Math.max(detail(screen), closeup) });
}

export function toWorld(screen: Screen, camera: Camera, point: Point) {
  return {
    x: (point.x - screen.width / 2) / camera.scale + camera.x,
    y: (point.y - screen.height / 2) / camera.scale + camera.y,
  };
}

// Keep the same world point under the fingers while both panning and pinching.
export function moveCamera(screen: Screen, anchor: Point, point: Point, scale: number) {
  const bounded = zoomLimit(screen, scale);
  return constrain(screen, {
    x: anchor.x - (point.x - screen.width / 2) / bounded,
    y: anchor.y - (point.y - screen.height / 2) / bounded,
    scale: bounded,
  });
}

// Trips use local coordinates in [0, 1] so the zoo's gait, hop and flight
// samplers can be reused without tying their stride length to the zoom.
export function locate(slug: AnimalSlug, point: Position): Point {
  const h = homes[slug];
  if (slug === "frog") {
    return { x: h.x + point.x * h.dx, y: h.y + point.x * (pads[1].y - h.y) };
  }
  const y = h.y + (point.depth * 2 - 1) * h.dy;
  const center = slug === "fish" ? riverX(y - fishOffset) : h.x;
  return { x: center + (point.x * 2 - 1) * h.dx, y };
}

export function initialPosition(slug: AnimalSlug): Position {
  return { x: slug === "frog" ? 0 : .5, depth: .5, direction: homes[slug].x < pond.x ? 1 : -1 };
}

export function planRoam(slug: AnimalSlug, from: Position, target?: Point): Journey {
  const h = homes[slug];
  const act = zooActs[slug];
  const opposite = (value: number) => value > .5 ? .07 : .93;
  const depth = target && h.dy ? clamp(.5 + (target.y - h.y) / (2 * h.dy)) : opposite(from.depth);
  const cx = locate(slug, { ...from, depth, x: .5 }).x;
  const x = slug === "frog" ? (from.x < .5 ? 1 : 0) : target ? clamp(.5 + (target.x - cx) / (2 * h.dx))
    : from.x === .5 ? .5 + .4 * from.direction : opposite(from.x);
  const to = { x, depth, direction: from.direction };
  const start = locate(slug, from), end = locate(slug, to);
  const dx = (end.x - start.x) * 128 / h.size, dy = (end.y - start.y) * 128 / h.size;
  if (Math.abs(dx) > 2) to.direction = dx > 0 ? 1 : -1;
  const path = act.gait ? { dx, dy, turn: from.direction !== to.direction } : undefined;
  const cycles = act.gait && path ? planSteps(act.gait, path) : slug === "frog" ? 1 : 3;
  const speed = slug === "fish" ? clamp(Math.hypot(dx, dy) / 42, 1, 3.8)
    : slug === "frog" ? .95 : (target ? 1.3 : 2.1) / act.pace;
  return {
    from, to, kind: "walk", auto: !target, path, cycles, stride: .11,
    duration: Math.max(speed, walkSeconds({ path, cycles }, 2.25)),
  };
}

export function islandStep(slug: AnimalSlug, trip: Journey, elapsed: number) {
  const step = sampleZooTrip(slug, trip, elapsed);
  if (slug === "fish") {
    // Follow the local tangent, including a tap towards either bank.
    const y = locate(slug, step.point).y - fishOffset;
    const dy = (trip.to.depth - trip.from.depth) * 2 * homes.fish.dy;
    const dx = (trip.to.x - trip.from.x) * 2 * homes.fish.dx + (riverX(y + 1) - riverX(y - 1)) * .5 * dy;
    step.point.direction = Math.abs(dx) < .01 ? trip.to.direction : dx > 0 ? 1 : -1;
  }
  return step;
}
