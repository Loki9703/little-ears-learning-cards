import { animalProfiles, type AnimalSlug } from "../animalMotion";
import type { Settings } from "../play/useFamily";
import { clamp } from "../valley/motion";
import { regions, type Region } from "./places";
import type { Point, Screen } from "./world";

export const seats = 3;
export const albumSize = 6;
export const names = new Map(Object.entries(animalProfiles).map(([name, p]) => [p.slug, name]));
type Passengers = { crew: AnimalSlug[]; slots?: number[] };
export type Photo = Passengers & { night: boolean; weather: Settings["weather"]; stars: Region[] };
export type Ticket = Passengers & { riding: boolean; stars: Region[]; round: number };
export type Railway = { ticket: Ticket; photos: Photo[] };
export const emptyTicket = (round = 0): Ticket => ({ crew: [], riding: false, stars: [], round });
const key = "little-ears-island-train-v1";

// Leave the other passengers in their chosen coloured carriages. Trips
// saved without seat numbers simply fill the train from left to right.
export function carriages({ crew, slots }: Passengers) {
  const places = Array<AnimalSlug | undefined>(seats).fill(undefined);
  crew.forEach((slug, i) => { places[slots?.[i] ?? i] = slug; });
  return places;
}

export function seatFriend(ticket: Passengers, slug?: AnimalSlug, index?: number): Passengers {
  const cars = carriages(ticket);
  const seat = index ?? cars.indexOf(undefined);
  if (seat < 0 || seat >= seats || (slug && (cars[seat] || cars.includes(slug)))) return ticket;
  cars[seat] = slug;
  return { crew: cars.filter((s): s is AnimalSlug => !!s), slots: cars.flatMap((s, i) => s ? [i] : []) };
}

function seatNumbers({ slots, crew }: Passengers) {
  if (Array.isArray(slots) && slots.length === crew.length &&
      slots.every((n, i) => Number.isInteger(n) && n >= 0 && n < seats && (!i || n > slots[i - 1]))) {
    return { slots };
  }
  return {};
}

function validCrew(list: unknown): list is AnimalSlug[] {
  return Array.isArray(list) && list.length <= seats && new Set(list).size === list.length
    && list.every(slug => names.has(slug));
}
function validStars(list: unknown): list is Region[] {
  return Array.isArray(list) && list.length <= regions.length && new Set(list).size === list.length
    && list.every(id => regions.includes(id));
}
export function readRailway(raw: string | null): Railway {
  const railway: Railway = { ticket: emptyTicket(), photos: [] };
  try {
    const data = JSON.parse(raw || "null");
    const t = data?.ticket;
    if (validCrew(t?.crew) && validStars(t.stars) && typeof t.riding === "boolean"
        && (!t.riding || t.crew.length > 0) && Number.isSafeInteger(t.round) && t.round >= 0) {
      railway.ticket = { crew: t.crew, stars: t.stars, riding: t.riding, round: t.round, ...seatNumbers(t) };
    }
    if (Array.isArray(data?.photos)) {
      for (const p of data.photos.slice(0, albumSize)) {
        if (validCrew(p?.crew) && p.crew.length && validStars(p.stars) && p.stars.length === regions.length
            && typeof p.night === "boolean" && ["rain", "snow", "clear"].includes(p.weather)) {
          railway.photos.push({ crew: p.crew, stars: p.stars, night: p.night, weather: p.weather, ...seatNumbers(p) });
        }
      }
    }
  } catch { /* A damaged save must never keep a child off the train. */ }
  return railway;
}

export function loadRailway() {
  try { return readRailway(localStorage.getItem(key)); }
  catch { return readRailway(null); }
}
export function saveRailway(data: Railway) {
  try { localStorage.setItem(key, JSON.stringify(data)); }
  catch { /* Continue in memory in private browsers. */ }
}

// Store only drawing instructions. The album never needs a camera, a URL
// or a bitmap, and even a full album is smaller than one thumbnail.
export function takePhoto(data: Railway, night: boolean, weather: Photo["weather"]): Railway {
  const { stars, crew, riding, round } = data.ticket;
  if (!riding || !crew.length || stars.length !== regions.length) return data;
  return { ticket: emptyTicket((round + 1) % 120),
    photos: [{ crew, stars, night, weather, ...seatNumbers(data.ticket) }, ...data.photos.slice(0, albumSize - 1)] };
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const along = (a: Point, b: Point, f: number) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });

// Use the space between the controls, including the water around the coast
// on tall screens. Stars stay near their own habitat across every rotation.
export function trackLayout({ width, height }: Screen, round: number) {
  const unit = clamp(Math.min(width / 6.1, height / 4.25), 38, 104);
  const radius = clamp(unit * .59, 27, 49);
  const edge = Math.max(radius + 4, unit * .81);
  const span = Math.min(width * .34, Math.max(height * .72, width * .235), width / 2 - edge);
  const row = Math.min(height * .335, height / 2 - edge, width * .47);
  const tight = clamp((unit * 2.45 - row) / unit);
  const shift = (n: number) => Math.sin((round % 7) * (n + 1) * 2.1) * .14;
  const dock = (side: number, offset: number): Point => ({
    x: width / 2 + side * span,
    y: height / 2 + offset * row,
  });
  const targets: Record<Region, Point> = {
    farm: dock(-.94 + shift(0) * .4, -.84 + shift(1)),
    pond: dock(shift(2), -.5 + shift(0) - .31 * tight),
    woods: dock(.94 + shift(1) * .4, -.84 + shift(3)),
    garden: dock(-.81 + shift(3) - .09 * tight, .92 + shift(2) * .5),
    plain: dock(.81 + shift(4) + .09 * tight, .92 + shift(4) * .5),
  };
  const bound = (point: Point) => ({
    x: clamp(point.x, edge, width - edge), y: clamp(point.y, edge, height - edge),
  });
  return { width, height, targets, unit, radius, bound, home: dock(0, .28 - .21 * tight) };
}
export type Layout = ReturnType<typeof trackLayout>;

export function passed(point: Point, start: Point, end: Point, reach: number) {
  const dx = end.x - start.x, dy = end.y - start.y;
  const f = clamp(((point.x - start.x) * dx + (point.y - start.y) * dy) / (dx * dx + dy * dy || 1));
  return distance(point, along(start, end, f)) <= reach;
}

type Car = Point & { facing: number; tilt: number; roll: number };
const car = (x: number, y: number): Car => ({ x, y, facing: 1, tilt: 0, roll: 0 });

// Each coupling pulls the next carriage along the route already travelled.
// On a tight U-turn the inside car swings out instead of stacking with the
// engine. Cars stay upright even when the train climbs a vertical rail.
function pull(cars: Car[], { unit, width, height }: Layout, trace: Point[]) {
  const margin = unit * .475;
  const previous = cars.map(p => ({ x: p.x, y: p.y }));
  // Look backwards along the actual rail for each axle. On a hairpin the
  // couplings below take over until there is room to rejoin the track.
  let cursor = trace.length - 1;
  for (let j = 1; j < cars.length; j++) {
    const front = cars[j - 1], wagon = cars[j], gap = unit * (j === 1 ? 1 : .94);
    while (cursor >= 0 && distance(trace[cursor], front) < gap) cursor--;
    if (cursor < 0) break;
    const p = trace[cursor], q = trace[cursor + 1] ?? front;
    const d = distance(p, front);
    const aim = along(p, q, clamp((d - gap) / (d - distance(q, front) || 1)));
    const steering = clamp(.72 - distance(wagon, aim) / unit, 0, .56);
    wagon.x += (aim.x - wagon.x) * steering;
    wagon.y += (aim.y - wagon.y) * steering;
  }
  // Solve short, linked lengths in small steps. Share the correction between
  // neighbours, keeping the engine pinned to the rail the child drew.
  for (let pass = 0; pass < 7; pass++) {
    for (let j = cars.length - 1; j > 0; j--) {
      const b = cars[j];
      for (let i = j - 1; i >= 0; i--) {
        const a = cars[i];
        const d = distance(a, b);
        const gap = unit * (j === i + 1 ? i === 0 ? 1 : .96 : j === i + 2 ? 1.29 : 1.12);
        if (j > i + 1 && d >= gap) continue;
        const dx = (b.x - a.x) / (d || 1), dy = (b.y - a.y) / (d || 1);
        const diff = gap - d, share = i === 0 ? 0 : .45;
        a.x -= diff * dx * share;
        a.y -= diff * dy * share;
        b.x += diff * dx * (1 - share);
        b.y += diff * dy * (1 - share);
        // A perfectly straight reverse needs a small sideways nudge to
        // bend the chain before its last carriage reaches the boundary.
        if (diff > unit * .018 && j === i + 1) {
          const nudge = diff * .33 * ((width / 2 - b.x) * dy > (height / 2 - b.y) * dx ? -1 : 1);
          b.x -= dy * nudge;
          b.y += dx * nudge;
        }
      }
      b.x = clamp(b.x, margin, width - margin);
      b.y = clamp(b.y, margin, height - margin);
    }
  }
  for (let i = 1; i < cars.length; i++) {
    const front = cars[i - 1], wagon = cars[i];
    const prev = previous[i], delta = distance(wagon, prev);
    if (delta > unit * .16) {
      const p = along(prev, wagon, unit * .16 / delta);
      wagon.x = p.x; wagon.y = p.y;
    }
    if (Math.abs(front.x - wagon.x) > unit * .25) wagon.facing = front.x > wagon.x ? 1 : -1;
    wagon.tilt = (front.y - wagon.y) / unit * wagon.facing * .16;
    wagon.roll = cars[0].roll;
  }
}

// At a dead end a whole set of couplings may be folded into a corner.
// Find the nearest free swing for each axle, backing up one if the last
// carriage can't fit. With three passengers this is a small bounded search.
function parking(cars: Car[], { width, height, unit }: Layout) {
  const space = unit * .47;
  const inside = (p: Point) => Math.min(p.x, p.y, width - p.x, height - p.y) >= space;
  const needsRoom = cars.some((car, i) => {
    if (!i) return false;
    const gap = distance(car, cars[i - 1]) / unit;
    return !inside(car) || gap < .9 || gap > 1.11 || cars.slice(0, i - 1).some(p => distance(p, car) < unit);
  });
  if (!needsRoom) return;
  const bay: Point[] = [cars[0]];
  function fit(i: number): boolean {
    if (i === cars.length) return true;
    const a = bay[i - 1], b = cars[i];
    const theta = Math.atan2(b.y - a.y, b.x - a.x);
    const len = unit * (i === 1 ? 1 : .96);
    for (let k = 0; k < 16; k++) {
      const angle = theta + Math.ceil(k / 2) * (k % 2 ? 1 : -1) * Math.PI / 8;
      const p = { x: a.x + len * Math.cos(angle), y: a.y + len * Math.sin(angle) };
      if (!inside(p) || bay.slice(0, i - 1).some(q => distance(p, q) < unit * 1.17)) continue;
      bay[i] = p;
      if (fit(i + 1)) return true;
    }
    return false;
  }
  if (fit(1)) return bay;
}

// Motion and collection use CSS pixels, independent of canvas resolution.
// A swipe lays rails ahead. A new tap redirects the engine. Star taps are
// kept as explicit stops so quick fingers can ask for several in a row.
export function createTrain(layout: Layout, count: number, visited: Region[]) {
  const { home, unit, targets, radius } = layout;
  const cars = Array.from({ length: count + 1 }, (_, i) => car(home.x + (count * .5 - i) * unit, home.y));
  const engine = cars[0];
  const collected = new Set(visited);
  const queue: (Point & { stop?: Region })[] = [];
  const path: Point[] = [];
  const trace: Point[] = [];
  const speed = clamp(Math.hypot(layout.width, layout.height) * .74, 285, 950);
  const reach = radius + unit * .24;
  let velocity = 0;
  let berth: Point[] | undefined;
  function nearest(p: Point, max = Infinity) {
    let choice: Region | undefined;
    for (const id of regions) {
      if (collected.has(id) || queue.some(q => q.stop === id)) continue;
      const d = distance(p, targets[id]);
      if (d < max) { max = d; choice = id; }
    }
    return choice;
  }
  function route(p: Point, start: boolean, explicit?: Region) {
    const point = layout.bound(p);
    const stop = explicit ?? regions.find(id => !collected.has(id) && distance(point, targets[id]) <= reach);
    if (stop && (collected.has(stop) || queue.some(q => q.stop === stop))) return;
    berth = undefined;
    if (start) {
      const keep = stop ? queue.filter(q => q.stop) : [];
      queue.splice(0, queue.length, ...keep);
    }
    const last = queue.at(-1);
    if (!stop && last && distance(last, point) < 5) return;
    if (queue.length >= 88) {
      const shorter = queue.filter((q, i) => q.stop || i % 2 === 0);
      queue.splice(0, queue.length, ...shorter);
    }
    queue.push(stop ? { ...targets[stop], stop } : point);
  }
  function advance(dt: number, instant: boolean) {
    const found: Region[] = [];
    const last = queue.at(-1);
    if (!last && !berth) return found;
    const targetSpeed = !last ? 0 : queue.length > 1 ? speed * (1 + Math.min(1.7, queue.length / 18))
      : Math.min(speed, Math.sqrt(6 * speed * distance(last, engine)) + 28);
    velocity = Math.min(velocity + 5 * speed * dt, targetSpeed);
    let remaining = instant ? Infinity : velocity * dt;
    while (remaining > 0 && queue.length) {
      const next = queue[0];
      const d = distance(engine, next);
      const step = Math.min(d, remaining, unit * .072);
      const pos = along(engine, next, d > 0 ? step / d : 1);
      for (const id of regions) {
        if (!collected.has(id) && passed(targets[id], engine, pos, reach)) {
          collected.add(id);
          found.push(id);
        }
      }
      if (d > .01) {
        const dx = pos.x - engine.x, dy = pos.y - engine.y;
        if (Math.abs(dx) > step * .12) engine.facing = dx > 0 ? 1 : -1;
        engine.roll += step / (unit * .137);
        engine.tilt += (clamp(dy / step, -1, 1) * engine.facing * .22 - engine.tilt) * .35;
        const tail = cars[cars.length - 1];
        for (const [line, axle] of [[trace, engine], [path, tail]] as const) {
          if (!line.length || distance(line[line.length - 1], axle) >= unit * .07) {
            line.push({ x: axle.x, y: axle.y });
            if (line.length > 78) line.shift();
          }
        }
        engine.x = pos.x; engine.y = pos.y;
        pull(cars, layout, trace);
      }
      remaining -= step;
      if (step >= d) queue.shift();
    }
    if (!queue.length) {
      velocity = 0;
      engine.tilt = 0;
      berth ??= parking(cars, layout);
      if (berth) {
        const max = instant ? Infinity : dt * 5 * unit;
        let settled = true;
        for (let i = 1; i < cars.length; i++) {
          const d = distance(cars[i], berth[i]);
          if (d > max) settled = false;
          Object.assign(cars[i], d > max ? along(cars[i], berth[i], max / d) : berth[i]);
        }
        if (settled) berth = undefined;
      }
    }
    return found;
  }
  return { engine, cars, queue, collected, path, nearest, route, advance, get settling() { return !!berth; } };
}
export type Train = ReturnType<typeof createTrain>;

// Address-bar changes and rotations can both resize the play area. Keep the
// drawing in relative coordinates and snap named stops to their new stars.
export function resizeTrain(train: Train, before: Layout, layout: Layout) {
  const project = (p: Point) => ({ x: p.x / before.width * layout.width, y: p.y / before.height * layout.height });
  const next = createTrain(layout, train.cars.length - 1, [...train.collected]);
  if (!train.engine.roll && !train.queue.length) return next;
  const center = layout.bound(project(train.engine));
  const ratio = layout.unit / before.unit;
  train.cars.forEach((p, i) => {
    Object.assign(next.cars[i], p, {
      x: center.x + (p.x - train.engine.x) * ratio,
      y: center.y + (p.y - train.engine.y) * ratio,
    });
  });
  parking(next.cars, layout)?.forEach((p, i) => Object.assign(next.cars[i], p));
  next.queue.push(...train.queue.map(q => q.stop ? { ...layout.targets[q.stop], stop: q.stop } : layout.bound(project(q))));
  next.path.push(...train.path.map(project));
  return next;
}
