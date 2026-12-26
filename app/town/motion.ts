import type { Route, Side, Vehicle } from "./routes";

export type Point = { x: number; y: number };
export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function smooth(n: number) {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
}
export const arc = (t: number) => (t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t));

export function townLayout(width: number, height: number, header: number, footer: number) {
  const available = Math.max(1, footer - header);
  const scale = Math.max(0.01, Math.min(width / 720, available / 360));
  const w = width / scale,
    h = height / scale,
    top = header / scale,
    bottom = footer / scale;
  const span = bottom - top;
  // A 238-unit car occupies at most 23.8% of the road. Limit height on wide screens.
  const size = Math.min(w / 1000, .88);
  return { w, h, top, bottom, span, size, scale, compact: width <= height };
}
export type Layout = ReturnType<typeof townLayout>;
export const airborne = (route: Route) => route.surface === "air" || route.surface === "orbit";
export function horizon(route: Route, l: Layout) {
  return l.top + l.span * (airborne(route) ? 0.72 : route.surface === "sea" ? 0.42 : 0.47);
}
export function curve(x: number) {
  return 15 * (x * 2 - 1) ** 2;
}
export function landmark(route: Route, l: Layout, side: Side) {
  const high = airborne(route) && side && route.id !== "helicopter";
  return {
    x: l.w * (side ? 0.826 : 0.174),
    y: high ? l.top + l.span * 0.19 : horizon(route, l) - (airborne(route) ? 6 : 9),
  };
}
const usesBucket = (id: Vehicle) => id === "excavator" || id === "forklift";
const stopInset = (l: Layout) => Math.max(0.215, (187 * l.size) / l.w);
// Reserve room for a whole car on either side, even on a narrow phone.
export function crosswalk(route: Route, l: Layout) {
  const half = Math.min(53, l.w * 0.043);
  const clearance = 119 * l.size + 9 + half;
  const x = route.id === "policecar" ? stopInset(l) * l.w + clearance : Math.max(l.w * 0.225, 140 * l.size + clearance);
  return { x, half, before: (x + clearance) / l.w, after: (x - clearance) / l.w };
}
export function endpoint(route: Route, l: Layout, side: Side): Point {
  let offset = stopInset(l);
  if (route.id === "car") offset = side ? Math.min(offset, 1 - crosswalk(route, l).before) : crosswalk(route, l).before;
  if (usesBucket(route.id) || (route.id === "firetruck" && side)) offset = 0.174 + (152 * l.size) / l.w;
  if (route.id === "helicopter" || route.id === "rocket" || route.id === "airplane") offset = 0.255;
  const x = side ? 1 - offset : offset;
  if (route.id === "helicopter") return { x, y: 0.34 };
  if (airborne(route)) return { x, y: side ? 0.18 : 0.94 };
  return { x, y: route.id === "car" && side ? 0.29 : 0.56 };
}

// The same normalized coordinates survive rotation and preserve a constant vehicle size.
export function project(route: Route, l: Layout, p: Point) {
  const x = p.x * l.w;
  if (route.surface === "rail") return { x, y: l.top + 0.826 * l.span };
  const sky = airborne(route);
  const low = sky
    ? l.top + (route.id === "rocket" ? 177 : 147) * l.size
    : horizon(route, l) + Math.min(100, 48 + l.span * 0.053);
  const high = route.id === "helicopter" ? horizon(route, l) - 72 : l.bottom - 26 * l.size;
  return { x, y: mix(low, high, p.y) + (sky || route.surface === "sea" ? 0 : curve(p.x)) };
}
export function roadPoint(route: Route, l: Layout, x: number, y: number): Point {
  const pad = Math.max(0.1, (140 * l.size) / l.w);
  const nx = clamp(x / l.w, pad, 1 - pad);
  const min = project(route, l, { x: nx, y: 0 }).y;
  const max = project(route, l, { x: nx, y: 1 }).y;
  return { x: nx, y: max === min ? 0.56 : clamp((y - min) / (max - min)) };
}
export function distance(route: Route, l: Layout, a: Point, b: Point) {
  const from = project(route, l, a),
    to = project(route, l, b);
  return Math.hypot(to.x - from.x, to.y - from.y);
}

type Phase = "rest" | "prepare" | "move" | "act";
export type Ride = {
  pos: Point;
  from: Point;
  target: Point;
  phase: Phase;
  elapsed: number;
  duration: number;
  dir: 1 | -1;
  stop: Side | null;
  next: Side;
  aboard: boolean;
  source: Side;
  manual: boolean;
  clock: number;
  wheel: number;
  flash: number;
  visits: number;
  last: Side | null;
  // Keep completed work independent of the last place the vehicle parked.
  completed: Side | null;
  pending: Side | Point | null;
  reduced: boolean;
};
export function newRide(route: Route, l: Layout): Ride {
  const pos =
    route.id === "rocket" || route.id === "airplane"
      ? endpoint(route, l, 0)
      : { x: 0.5, y: airborne(route) ? 0.47 : 0.56 };
  if (route.id === "car") pos.x = Math.max(pos.x, crosswalk(route, l).before);
  return {
    pos,
    from: pos,
    target: pos,
    phase: "rest",
    elapsed: 0,
    duration: 2.4,
    dir: route.id === "car" ? -1 : 1,
    stop: null,
    next: "first" in route ? route.first : 0,
    aboard: false,
    source: 0,
    manual: false,
    clock: 0,
    wheel: 0,
    flash: 0,
    visits: 0,
    last: null,
    completed: null,
    pending: null,
    reduced: false,
  };
}
export const passenger = (id: Vehicle) => id === "bus" || id === "taxi" || id === "ambulance";
export const freight = (id: Vehicle) =>
  usesBucket(id) ||
  id === "truck" ||
  id === "helicopter" ||
  id === "bicycle" ||
  id === "firetruck" ||
  id === "tractor" ||
  id === "locomotive";
export function actProgress(r: Ride) {
  return r.phase === "act" ? clamp(r.elapsed / r.duration) : 0;
}
export function crossingPoint(route: Route, l: Layout, stop: Point, t: number): Point {
  const road = crosswalk(route, l);
  return { ...stop, x: mix(stop.x, stop.x * l.w < road.x ? road.before : road.after, smooth(3 * t - 2)) };
}
export function moveProgress(r: Ride) {
  return r.phase === "move" ? clamp(r.elapsed / r.duration) : 0;
}
export function depart(r: Ride, route: Route, l: Layout, destination: Side | Point, manual = true) {
  const id = route.id;
  const road = crosswalk(route, l);
  const fromLeft = r.pos.x * l.w < road.x;
  const across = (goal: Point) => goal.x * l.w < road.x !== fromLeft;
  // Repeated presses during boarding must not queue a second exchange at the same stop.
  if (manual && r.phase !== "rest") {
    if (
      id === "car" &&
      r.phase === "move" &&
      r.stop === 0 &&
      typeof destination !== "number" &&
      r.pending !== null &&
      across(destination)
    ) {
      r.pending = destination;
      r.manual = true;
      return;
    }
    if (typeof destination === "number" && r.stop === destination) {
      r.manual = true;
      return;
    }
    if (r.phase === "act" && (passenger(id) || freight(id) || id === "car" || id === "train")) {
      r.manual = true;
      r.pending = destination;
      return;
    }
  }
  if (passenger(id) && r.aboard && destination === r.source) return;
  r.manual = manual;
  r.pending = null;
  // Visiting the delivery site first starts a full round trip.
  if (manual && typeof destination === "number" && !r.aboard) {
    const pickup = passenger(id) ? r.source : freight(id) ? 0 : null;
    if (pickup !== null && pickup !== destination) {
      r.pending = destination;
      destination = pickup;
    }
  }
  // The crossing belongs to the road as well as the signal button.
  if (id === "car" && destination !== 0 && r.last !== 0) {
    const goal = typeof destination === "number" ? endpoint(route, l, destination) : destination;
    if (across(goal) && Math.abs(r.pos.x * l.w - road.x) > road.half) {
      r.pending = destination;
      destination = 0;
    }
  }
  r.stop = typeof destination === "number" ? destination : null;
  if (r.stop === null) r.last = null;
  r.from = r.pos;
  r.target = typeof destination === "number" ? endpoint(route, l, destination) : destination;
  if (id === "car" && r.stop === 0 && fromLeft) r.target = { ...r.target, x: road.after };
  r.elapsed = 0;
  if (r.target.x !== r.pos.x) r.dir = r.target.x < r.pos.x ? -1 : 1;
  const launch = route.id === "rocket" && r.stop === 1;
  const lights = route.id === "racecar" && r.stop === 1;
  r.phase = launch || lights ? "prepare" : "move";
  r.duration = launch ? 2.1 : lights ? 1.2 : driveTime(route, r, l);
}
function driveTime(route: Route, r: Ride, l: Layout) {
  const units = distance(route, l, r.from, r.target);
  if (route.id === "airplane" && r.stop !== null) return r.manual ? 2.65 : 3.95;
  if (route.id === "rocket" && r.stop !== null) return r.manual ? 2.1 : 3.1;
  const pace = r.manual ? 224 : 136;
  return clamp(0.24 + units / (pace * route.speed), 0.19, r.manual ? 3.2 : 5);
}
function stopDuration(route: Route, r: Ride) {
  if (passenger(route.id)) return 1.8;
  if (route.id === "car" && r.stop === 0) return r.pending !== null ? 2.25 : 3.3;
  if (route.id === "train" && r.stop === 1) return 3.35;
  if (route.id === "tractor") return 2.75;
  return 2.12;
}
export function tapVehicle(r: Ride, route: Route, l: Layout) {
  if (route.id === "train" && r.phase === "rest") depart(r, route, l, r.next);
  if (route.id === "racecar") {
    if (r.phase === "move" || r.phase === "prepare") r.manual = true;
    else depart(r, route, l, endpoint(route, l, r.pos.x > 0.5 ? 0 : 1));
  }
  r.flash = 1;
}
function finish(r: Ride, route: Route) {
  const stop = r.stop;
  if (stop !== null) {
    if (passenger(route.id)) {
      if (r.aboard) {
        r.source = stop;
        r.aboard = false;
      } else if (r.source === stop) r.aboard = true;
      r.next = r.aboard ? (stop ? 0 : 1) : r.source;
    } else {
      r.next = stop ? 0 : 1;
      if (freight(route.id)) r.aboard = !stop;
    }
    r.last = stop;
    r.completed = stop;
    r.visits++;
  }
  r.phase = "rest";
  r.duration = r.manual ? 5.2 : stop === null ? 1.15 : 2.45;
  r.manual = false;
  r.stop = null;
  r.elapsed = 0;
}
export function advance(r: Ride, route: Route, l: Layout, dt: number, paused: boolean, reduced: boolean, aim?: Point) {
  r.reduced = reduced;
  r.flash = Math.max(0, r.flash - dt);
  if (!r.manual && (paused || reduced)) return;
  r.clock += dt;
  const boost = route.id === "racecar" && r.phase === "move" ? r.flash : 0;
  r.elapsed += dt * (1 + boost);
  switch (r.phase) {
    case "rest":
      if (r.elapsed >= r.duration) {
        // A free excursion between visits keeps the town alive beyond its two landmarks.
        if (r.last !== null && r.visits % 2 === 0 && route.id !== "rocket") {
          r.last = null;
          depart(r, route, l, { x: 0.39 + Math.random() * 0.22, y: 0.1 + Math.random() * 0.74 }, false);
        } else depart(r, route, l, r.next, false);
      }
      break;
    case "prepare":
      if (reduced || r.elapsed >= r.duration) {
        r.phase = "move";
        r.elapsed = 0;
        r.duration = driveTime(route, r, l);
      }
      break;
    case "move": {
      if (aim && r.stop === null && !reduced) {
        // Integrate from the previous frame so a fast drag never teleports or restarts easing.
        const d = distance(route, l, r.pos, aim);
        const weight = Math.min(1 - Math.exp(-12 * dt), (dt * 650 * route.speed) / Math.max(0.01, d));
        if (Math.abs(aim.x - r.pos.x) > 0.006) r.dir = aim.x < r.pos.x ? -1 : 1;
        r.target = aim;
        r.from = r.pos;
        r.pos = { x: mix(r.pos.x, aim.x, weight), y: mix(r.pos.y, aim.y, weight) };
        r.wheel += distance(route, l, r.from, r.pos) / l.size;
        r.elapsed = 0.5 * r.duration * clamp(d / 45);
        break;
      }
      const u = reduced ? 1 : moveProgress(r);
      const t = smooth(u);
      const sky = airborne(route);
      const plane = route.id === "airplane" && r.stop !== null;
      let v = t,
        horizontal = t;
      if (plane) {
        // Roll on the runway before rotation, then level off and coast after touchdown.
        v = r.stop ? smooth((u - 0.31) / 0.64) : smooth((u - 0.08) / 0.62);
      } else if (route.id === "rocket" && r.stop !== null) {
        horizontal = r.stop ? smooth((u - 0.2) / 0.8) : smooth(u / 0.85);
        v = r.stop ? u * u * (2 - u) : t;
      } else if (route.id === "helicopter") {
        v = smooth(u * 1.16);
      } else if (!sky && route.surface !== "rail") {
        // A shallow bend rather than simultaneous straight-line changes in both axes.
        const amount = clamp(Math.abs(r.target.x - r.from.x) * 3);
        v = t + amount * t * (1 - t) * (route.surface === "sea" ? -0.64 : 0.58);
      }
      const pos = { x: mix(r.from.x, r.target.x, horizontal), y: mix(r.from.y, r.target.y, v) };
      r.wheel = (r.wheel + distance(route, l, r.pos, pos) / l.size) % 100000;
      r.pos = u === 1 ? r.target : pos;
      if (u >= 1) {
        if (r.stop === null) finish(r, route);
        else {
          r.phase = "act";
          r.elapsed = 0;
          if (route.id === "car" && r.stop === 0) r.dir = r.target.x * l.w < crosswalk(route, l).x ? 1 : -1;
          else if (usesBucket(route.id) || route.id === "firetruck" || route.id === "train") r.dir = r.stop ? 1 : -1;
          r.duration = reduced ? 0.48 : stopDuration(route, r);
        }
      }
      break;
    }
    case "act":
      if (route.id === "train" && r.stop === 1 && !reduced) {
        r.wheel += (dt * l.w) / (l.size * r.duration);
      }
      if (route.id === "car" && r.stop === 0) {
        const pos = crossingPoint(route, l, r.target, reduced ? 1 : actProgress(r));
        r.wheel += distance(route, l, r.pos, pos) / l.size;
        r.pos = pos;
      }
      if (r.elapsed >= r.duration) {
        const queued = r.pending;
        finish(r, route);
        if (queued !== null) depart(r, route, l, queued);
      }
  }
}
