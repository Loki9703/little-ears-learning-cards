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
  const size = Math.min(w / 1000, 0.88);
  return { w, h, top, bottom, span, size, scale, compact: width <= height };
}
export type Layout = ReturnType<typeof townLayout>;
export const airborne = (route: Route) => route.surface === "air" || route.surface === "orbit";
export function horizon(route: Route, l: Layout) {
  if (route.id === "train") return Math.min(l.top + 0.47 * l.span, railway(l).upper - 67 * l.size);
  return l.top + l.span * (airborne(route) ? 0.72 : route.surface === "sea" ? 0.42 : 0.47);
}
export function curve(x: number) {
  return 15 * (x * 2 - 1) ** 2;
}
export const curb = (route: Route, l: Layout) => horizon(route, l) + Math.min(55, 0.082 * l.span);
export const doorOffset = (id: Vehicle) => (id === "bus" ? 30 : id === "taxi" ? -31 : -9);
export function doorstep(route: Route, l: Layout, side: Side) {
  const pin = landmark(route, l, side);
  return { x: pin.x, y: curb(route, l) + curve(pin.x / l.w) - 13 * l.size };
}

// The origin of the train drawing is in the engine, not the middle of the train.
export function trainGeometry(l: Layout) {
  const width = l.compact ? 380 : 503;
  const half = 134 * l.size;
  const scale = (half * 2) / width;
  return { width, scale, engine: (width / 2 - 133) * scale, half };
}

// The two lines run past the station on the left. Only change tracks once
// the last coach has cleared the portal (or the far end of the platform).
export function railway(l: Layout) {
  const s = l.size;
  const lower = l.top + l.span * 0.865;
  const upper = lower - clamp(l.span * 0.253, 181 * s, 297 * s);
  const portal = l.w - 117 * s;
  const edge = portal + 43 * s;
  const approach = (portal - 149 * s) / l.w;
  const exit = { x: approach - 0.105, y: 1 };
  const { half } = trainGeometry(l);
  return { upper, lower, portal, edge, approach, exit, half };
}

function changeTrack(l: Layout, from: Point, to: Point, progress: number): Point {
  const { edge, half } = railway(l);
  const back = from.y === 1;
  const hidden = (back ? -half : edge + half) / l.w;
  const incoming = Math.abs(hidden - from.x);
  const outgoing = Math.abs(hidden - to.x);
  const gap = 0.058;
  const d = smooth(progress) * (incoming + gap + outgoing);
  const dir = back ? -1 : 1;
  if (d < incoming) return { x: from.x + dir * d, y: from.y };
  if (d >= incoming + gap + outgoing) return to;
  return { x: hidden - dir * Math.max(0, d - incoming - gap), y: to.y };
}

// A cutaway view of a short road tunnel. Leave room to park beyond either
// mouth and use the same smooth climb for the road surface and the rider.
export function mountainRoad(l: Layout) {
  const s = l.size;
  const center = 0.4 * l.w;
  const left = center - 125 * s,
    right = center + 125 * s;
  const low = l.top + 0.83 * l.span;
  const high = low - Math.min(77 * s, 0.16 * l.span);
  const start = right + 55 * s,
    end = l.w * 0.82 - 68 * s;
  return { center, left, right, low, high, start, end, before: (left - 125 * s) / l.w, after: (right + 125 * s) / l.w };
}
export function roadHeight(l: Layout, x: number) {
  const { start, end, low, high } = mountainRoad(l);
  return mix(low, high, smooth((x - start) / (end - start)));
}

// The cubic sides of the ramps have horizontal tangents at the floor and
// at the lip. Sample the same profile under each wheel of the board.
export const ramp = { foot: 214, lip: 124, height: 53, axle: 68 };
export function rampHeight(l: Layout, x: number) {
  const distance = (Math.min(x, l.w - x) - l.w * 0.174) / l.size;
  return ramp.height * smooth((ramp.foot - distance) / (ramp.foot - ramp.lip));
}

const runway = { x: 0.174, y: 0.94 };
const cruise = { x: 0.826, y: 0.18 };
const climb = (u: number) => smooth((u - 0.31) / 0.52);
export const cloudTime = 0.6;

// The pin is the physical base of the drawn landmark. Parking, signs and touch
// targets must follow that point even when the playfield changes aspect ratio.
export function landmark(route: Route, l: Layout, side: Side) {
  const { id, surface } = route;
  const x = l.w * (side ? 0.826 : 0.174);
  const ground = horizon(route, l);
  const scale = Math.min(1.3, l.span / 460, l.w / 670);
  let y = ground + 6;
  if (surface === "work") {
    return { x, y: curb(route, l) + 126 * l.size, scale: l.size };
  }
  if (surface === "rail") {
    if (id === "train") {
      const { upper, portal } = railway(l);
      if (side) return { x: portal, y: upper, scale: l.size };
      const y = upper - 37 * l.size;
      return { x: l.w * 0.195, y, scale: Math.min(scale, l.size * 1.15, (y - l.top - 5) / 163) };
    }
    const rail = project(route, l, { x: 0.5, y: 0 }).y;
    const train = trainGeometry(l);
    if (side) return { x: l.w * 0.79, y: rail, scale: l.size };
    y = rail - 148 * train.scale;
  } else if (id === "helicopter") {
    // Leave headroom for both the rotor and the sling above the snow shelf.
    const raised = clamp(ground + 25 - l.top - 302 * l.size, 0, 121 * l.size);
    return { x, y: ground + 25 - (side ? 0 : raised), scale: l.size };
  } else if (id === "airplane" && side) {
    const crossing = project(route, l, {
      x: mix(runway.x, cruise.x, smooth(cloudTime)),
      y: mix(runway.y, cruise.y, climb(cloudTime)),
    });
    return { x: crossing.x, y: crossing.y - 14 * l.size, scale: l.size };
  } else if (id === "rocket") {
    const base = project(route, l, { x: x / l.w, y: side ? 0.18 : 0.94 }).y;
    y = base + (side ? 129 * scale : 0);
  } else if (id === "car" && side) {
    return { x, y: curb(route, l) + 124 * l.size + curve(x / l.w), scale: l.size };
  } else if (id === "policecar" && side) {
    return { x, y: curb(route, l) + 120 * l.size, scale: l.size };
  } else if (id === "motorcycle") {
    const road = mountainRoad(l);
    return { x: side ? x : road.center, y: side ? road.high : road.low, scale: l.size };
  } else if (id === "skateboard") {
    return { x, y: curb(route, l) + 134 * l.size, scale: l.size };
  } else if (id === "racecar" && side) {
    // The rear wing clears the 32-unit finish stripe before the car stops.
    return { x: x - 140 * l.size - 16, y, scale };
  }
  return { x, y, scale };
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
  const { id, surface } = route;
  const pin = landmark(route, l, side);
  const dir = side ? 1 : -1,
    s = l.size;
  // Offsets are measured in vehicle drawing units, positive toward the nose.
  const park = (offset: number, height: number) => {
    const x = pin.x - dir * offset * s;
    return roadPoint(route, l, x, curb(route, l) + curve(x / l.w) + height * s);
  };
  if (passenger(id)) return park(doorOffset(id), id === "taxi" ? 141 : 135);
  if (id === "car") return side ? park(0, 124) : { x: crosswalk(route, l).before, y: 0.56 };
  if (id === "policecar") return side ? roadPoint(route, l, pin.x - 218 * s, pin.y) : { x: stopInset(l), y: 0.56 };
  if (id === "firetruck") return park(side ? 184 : 25, 137);
  if (id === "truck") return park(-22, 129);
  if (id === "bicycle") return park(77, 141);
  if (id === "forklift") return roadPoint(route, l, pin.x - dir * (side ? 117 : 113) * s, pin.y);
  if (id === "excavator") return roadPoint(route, l, pin.x - dir * (side ? 187 : 151) * s, pin.y);
  if (id === "helicopter") return roadPoint(route, l, pin.x, pin.y - 255 * s);
  if (id === "airplane") return { ...(side ? cruise : runway) };
  if (airborne(route)) return { x: pin.x / l.w, y: side ? 0.18 : 0.94 };
  if (surface === "rail") {
    const train = trainGeometry(l);
    const intake = id === "train" ? 57.5 : 67;
    if (id === "train" && side) return { x: railway(l).approach, y: 0 };
    const x = side ? pin.x : pin.x + train.engine - intake * train.scale;
    if (id === "train") return { x: x / l.w, y: 1 };
    return roadPoint(route, l, x, pin.y);
  }
  if (surface === "sea") return roadPoint(route, l, pin.x, pin.y + (side ? 202 : 122) * s);
  if (id === "motorcycle") return { x: side ? pin.x / l.w : mountainRoad(l).before, y: 0.56 };
  if (id === "skateboard") return { x: (pin.x - dir * 45 * s) / l.w, y: 0 };
  if (id === "racecar" && side) return { x: 0.826, y: 0.56 };
  if (id === "tractor") return roadPoint(route, l, pin.x, l.bottom - 42 * s);
  return { x: pin.x / l.w, y: 0.56 };
}

// The same normalized coordinates survive rotation and preserve a constant vehicle size.
export function project(route: Route, l: Layout, p: Point) {
  const x = p.x * l.w;
  if (route.id === "train") {
    const track = railway(l);
    return { x, y: p.y === 1 ? track.lower : track.upper };
  }
  if (route.id === "motorcycle") return { x, y: roadHeight(l, x) };
  if (route.id === "skateboard") {
    const axle = ramp.axle * l.size;
    const rise = (rampHeight(l, x - axle) + rampHeight(l, x + axle)) / 2;
    const surface = curb(route, l) + (134 - rise) * l.size;
    return { x, y: mix(surface, l.bottom - 26 * l.size + curve(p.x), p.y) };
  }
  if (route.surface === "rail") return { x, y: l.top + 0.826 * l.span };
  const sky = airborne(route);
  const low = sky ? l.top + (route.id === "rocket" ? 177 : 147) * l.size : curb(route, l) + 44 * l.size;
  const high = route.id === "helicopter" ? horizon(route, l) - 72 : l.bottom - 26 * l.size;
  return { x, y: mix(low, high, p.y) + (sky || route.surface === "sea" ? 0 : curve(p.x)) };
}
export function roadPoint(route: Route, l: Layout, x: number, y: number): Point {
  const pad = Math.max(0.1, (140 * l.size) / l.w);
  if (route.id === "train") return { x: clamp(x / l.w, pad, railway(l).approach), y: 0 };
  const nx = clamp(x / l.w, pad, 1 - pad);
  if (route.id === "motorcycle") {
    const { center, before, after } = mountainRoad(l);
    return { x: x < center ? Math.min(nx, before) : Math.max(nx, after), y: 0.56 };
  }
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
    route.id === "rocket" || route.id === "airplane" || route.id === "racecar"
      ? endpoint(route, l, 0)
      : { x: 0.5, y: airborne(route) ? 0.47 : 0.56 };
  if (route.id === "car") pos.x = Math.max(pos.x, crosswalk(route, l).before);
  if (route.id === "train") {
    pos.x = 0.425;
    pos.y = 0;
  }
  if (route.id === "motorcycle") pos.x = mountainRoad(l).after + 0.035;
  if (route.id === "skateboard") pos.y = 0;
  return {
    pos,
    from: pos,
    target: pos,
    phase: "rest",
    elapsed: 0,
    duration: 2.4,
    dir: route.id === "car" || route.id === "motorcycle" ? -1 : 1,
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
export function atStop(route: Route, l: Layout, side: Side, target: Point, t: number): Point {
  if (route.id === "train" && side) return changeTrack(l, target, railway(l).exit, t);
  if (route.id === "car" && !side) return crossingPoint(route, l, target, t);
  if (route.id === "tractor") {
    const end = endpoint(route, l, side ? 0 : 1);
    return { x: mix(target.x, end.x, smooth(t)), y: target.y };
  }
  return target;
}
export function moveProgress(r: Ride) {
  return r.phase === "move" ? clamp(r.elapsed / r.duration) : 0;
}
const leavingStation = (route: Route, r: Ride) =>
  route.id === "train" && r.phase === "move" && r.stop === 1 && r.from.y === 1;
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
    if (
      leavingStation(route, r) ||
      (r.phase === "act" && (passenger(id) || freight(id) || id === "car" || id === "train"))
    ) {
      r.manual = true;
      r.pending = destination;
      return;
    }
  }
  if (passenger(id) && r.aboard && destination === r.source) return;
  if (freight(id) && r.aboard && destination === 0) return;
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
  if (
    destination === 1 &&
    (id === "rocket" || id === "airplane" || id === "racecar") &&
    distance(route, l, r.pos, endpoint(route, l, 0)) > 1
  ) {
    r.pending = 1;
    destination = 0;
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
  // Both platforms serve the station. Free steering follows the current rail.
  if (id === "train" && r.stop !== 1) r.target = { ...r.target, y: r.pos.y };
  if (id === "motorcycle" && r.stop === 0 && r.pos.x * l.w < mountainRoad(l).center)
    r.target = { ...r.target, x: mountainRoad(l).after };
  if (id === "car" && r.stop === 0 && fromLeft) r.target = { ...r.target, x: road.after };
  r.elapsed = 0;
  if (r.target.x !== r.pos.x) r.dir = r.target.x < r.pos.x ? -1 : 1;
  // Reverse the last few inches if the vehicle was already beyond the stop.
  if (r.stop !== null && (passenger(id) || freight(id) || route.surface === "rail")) r.dir = r.stop ? 1 : -1;
  const launch = route.id === "rocket" && r.stop === 1;
  const lights = route.id === "racecar" && r.stop === 1;
  r.phase = launch || lights ? "prepare" : "move";
  if (leavingStation(route, r)) r.dir = -1;
  r.duration = launch ? 2.1 : lights ? 1.2 : driveTime(route, r, l);
}
function driveTime(route: Route, r: Ride, l: Layout) {
  if (leavingStation(route, r)) return r.manual ? 3.3 : 4.6;
  const units = distance(route, l, r.from, r.target);
  if (route.id === "airplane" && r.stop !== null) return r.manual ? 2.65 : 3.95;
  if (route.id === "rocket" && r.stop !== null) return r.manual ? 2.1 : 3.1;
  const pace = r.manual ? 224 : 136;
  return clamp(0.24 + units / (pace * route.speed), 0.19, r.manual ? 3.2 : 5);
}
function stopDuration(route: Route, r: Ride) {
  if (passenger(route.id)) return 2.35;
  if (route.id === "car" && r.stop === 0) return r.pending !== null ? 2.25 : 3.3;
  if (route.id === "train" && r.stop === 1) return 3.35;
  if (route.id === "motorcycle" && r.stop === 0) return 1.28;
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
        if (
          r.last !== null &&
          r.visits % 2 === 0 &&
          !["rocket", "airplane", "racecar", "train", "motorcycle"].includes(route.id)
        ) {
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
        if (route.id === "train") aim = { ...aim, y: r.pos.y };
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
        v = r.stop ? climb(u) : smooth((u - 0.08) / 0.62);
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
      const returning = leavingStation(route, r);
      const pos = returning
        ? changeTrack(l, r.from, r.target, u)
        : { x: mix(r.from.x, r.target.x, horizontal), y: mix(r.from.y, r.target.y, v) };
      if (returning) r.dir = pos.y === 1 ? -1 : 1;
      const travel = returning ? Math.abs(pos.x - r.pos.x) * l.w : distance(route, l, r.pos, pos);
      r.wheel = (r.wheel + travel / l.size) % 100000;
      r.pos = u === 1 ? r.target : pos;
      if (u >= 1) {
        if (r.stop === null) finish(r, route);
        else {
          r.phase = "act";
          r.elapsed = 0;
          if (route.id === "car" && r.stop === 0) r.dir = r.target.x * l.w < crosswalk(route, l).x ? 1 : -1;
          if (route.id === "tractor") r.dir = r.stop ? -1 : 1;
          r.duration = reduced ? 0.48 : stopDuration(route, r);
        }
      }
      break;
    }
    case "act":
      if (route.id === "train" && r.stop === 1) {
        const pos = atStop(route, l, 1, r.target, reduced ? 1 : actProgress(r));
        r.wheel += (Math.abs(pos.x - r.pos.x) * l.w) / l.size;
        r.pos = pos;
        r.dir = pos.y === 1 ? -1 : 1;
      }
      if (r.stop !== null && (route.id === "car" || route.id === "tractor")) {
        const pos = atStop(route, l, r.stop, r.target, reduced ? 1 : actProgress(r));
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
