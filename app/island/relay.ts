import type { AnimalSlug } from "../animalMotion";
import { clamp } from "../valley/motion";
import { zooBounds } from "../zoo/framing";
import { places, regions, type Region } from "./places";
import { friends } from "./post";
import { along, distance } from "./railway";
import { constrain, homes, locate, type Point, type Screen } from "./world";

export const team = regions.flatMap(area => friends[area]);
export const homeTeam = (id: AnimalSlug) => regions.find(area => friends[area].includes(id))!;
export type Court = Region | "all";
export type Player = Point & { slug: AnimalSlug; size: number };
export type Pass = AnimalSlug | Point;
const key = "little-ears-island-relay-v1";

// A child's first catches become the choreography. The game never needs
// raw finger traces, timestamps, or a recording of the screen.
export function readRelay(raw: string | null): AnimalSlug[] {
  try {
    const value = JSON.parse(raw || "null");
    if (Array.isArray(value)) return [...new Set(value.filter(id => team.includes(id)))];
  } catch { /* Keep the court playable even with a damaged save. */ }
  return [];
}
export function loadRelay() {
  try { return readRelay(localStorage.getItem(key)); }
  catch { return []; }
}
export function saveRelay(order: AnimalSlug[]) {
  try { localStorage.setItem(key, JSON.stringify(order)); }
  catch { /* A private session still remembers the current team. */ }
}

export function nextCourt(area: Region, order: AnimalSlug[]) {
  let next = places[area].next;
  for (let n = 1; n < regions.length; n++, next = places[next].next) {
    if (friends[next].some(id => !order.includes(id))) return next;
  }
  return places[area].next;
}

// Frame both ends of every path. This includes the distant bird, river bend
// and turtle in the pond group, and both of the frog's landing pads.
export function courtCamera(screen: Screen, area: Region) {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const id of friends[area]) {
    const size = homes[id].size, base = zooBounds(id).bottom;
    for (const x of [0, 1]) for (const depth of [0, .5, 1]) {
      const p = locate(id, { x, depth, direction: 1 });
      left = Math.min(left, p.x - size * .53);
      right = Math.max(right, p.x + size * .53);
      top = Math.min(top, p.y - size * base);
      bottom = Math.max(bottom, p.y + size * (1 - base));
    }
  }
  const scale = Math.min(1.58, (screen.width - 22) / (right - left),
    Math.max(130, screen.height - (screen.height > 480 ? 190 : 136)) / (bottom - top));
  return constrain(screen, { x: (left + right) / 2, y: (top + bottom) / 2 + 6 / scale, scale });
}

// In a crowded group, pressing selects one closest animal. A real stroke
// uses the swept segment, even if a browser coalesces many touch samples.
export function crossed(players: Player[], from: Point, to: Point) {
  const dx = to.x - from.x, dy = to.y - from.y, span = dx * dx + dy * dy;
  const hits: { id: AnimalSlug; at: number; d: number }[] = [];
  for (const player of players) {
    const at = span ? clamp(((player.x - from.x) * dx + (player.y - from.y) * dy) / span) : 0;
    const d = distance(player, along(from, to, at));
    if (d <= Math.max(span ? 18 : 26, player.size * (span ? .42 : .55))) hits.push({ id: player.slug, at, d });
  }
  hits.sort((a, b) => a.at - b.at || a.d - b.d);
  return (span ? hits : hits.slice(0, 1)).map(hit => hit.id);
}

export function pitchBounds({ width, height }: Screen, radius: number) {
  const margin = (height <= 480 ? 65 : 85) + radius;
  return (point: Point) => ({
    x: clamp(point.x, radius + 3, width - radius - 3),
    y: clamp(point.y, Math.min(margin, height / 2), Math.max(height / 2, height - margin - 8)),
  });
}

export function landing(target: Player, radius: number, screen: Screen) {
  // Balance above the head near the middle, then roll smoothly to the
  // inside shoulder. Crossing the centre must never teleport a held ball.
  const side = clamp((screen.width / 2 - target.x) / Math.max(1, target.size * .44), -1, 1);
  return pitchBounds(screen, radius)({
    x: target.x + side * (target.size * .37 + radius * .38),
    y: target.y - target.size * (.51 - .175 * side * side) - radius,
  });
}

// Sample a parabolic throw to a moving hand, followed by two progressively
// smaller rebounds. Keep both the contact and the apex below the toolbar.
export function tossPose(from: Point, to: Point, elapsed: number, seconds: number, ceiling: number) {
  const travel = clamp(elapsed / seconds);
  const t = elapsed - seconds;
  const point = along(from, to, travel);
  const arc = Math.min(142, 37 + distance(from, to) * .23);
  const lift = t < 0 ? 4 * travel * (1 - travel) * arc
    : t < .24 ? 24 * (1 - (t / .12 - 1) ** 2)
    : t < .36 ? 6 * (1 - ((t - .24) / .06 - 1) ** 2) : 0;
  const room = Math.max(0, point.y - ceiling);
  const height = lift * (t < 0 ? Math.min(1, room / arc) : Math.min(1, room / 24));
  return { x: point.x, y: point.y - height, height, travel,
    squash: Math.max(0, 1 - Math.abs(t) / .075) * .23 };
}

// Keep queued recipients as identities so a hopping frog, a swimming fish,
// and a screen rotation can all move the end of a throw while it is aloft.
export function createRelay(screen: Screen, show: boolean) {
  let pending: Pass[] = [];
  let flight: { from: Point; to: Pass; time: number; duration: number; arrived: boolean } | undefined;
  let holder: AnimalSlug | undefined;
  const ball = { x: screen.width / 2, y: screen.height * .53, height: 0, squash: 0, angle: 0 };
  const radius = () => clamp(Math.min(screen.width, screen.height) * (show ? .036 : .06), show ? 12 : 18, show ? 25 : 37);
  function resize(next: Screen) {
    const previous = screen;
    screen = next;
    const bound = pitchBounds(next, radius());
    const scale = (p: Point) => {
      // A ball resting on the ground has no animal to reposition it after
      // rotation. Keep loose balls and pending splashes clear of the controls.
      Object.assign(p, bound({
        x: previous.width ? p.x * next.width / previous.width : next.width / 2,
        y: previous.height ? p.y * next.height / previous.height : next.height / 2,
      }));
    };
    scale(ball);
    if (flight) {
      scale(flight.from);
      if (typeof flight.to !== "string") scale(flight.to);
    }
    for (const to of pending) if (typeof to !== "string") scale(to);
  }
  function send(passes: Pass[], replace = false) {
    if (replace) {
      flight = undefined;
      pending = [];
    }
    for (const to of passes) {
      if (typeof to === "string") {
        if (pending.includes(to) || (!flight?.arrived && flight?.to === to)) continue;
        pending.push(to);
      } else {
        // A new splash replaces the previous splash, never a friend's turn.
        pending = pending.filter(p => typeof p === "string");
        pending.push({ ...to });
      }
    }
  }
  function aiming() {
    const queue = pending.filter((p): p is AnimalSlug => typeof p === "string");
    if (flight && !flight.arrived && typeof flight.to === "string") queue.unshift(flight.to);
    return queue;
  }
  function passAlong(area: Region, order: AnimalSlug[]) {
    // Small hands can follow the ball itself. Reserve a different friend
    // for every quick tap, then go round the team again after everyone plays.
    const group = friends[area];
    const queue = aiming();
    const fresh = group.find(id => !order.includes(id) && !queue.includes(id));
    const last = queue.at(-1) ?? holder;
    const index = last ? group.indexOf(last) : -1;
    send([fresh ?? group[(index + 1) % group.length]]);
  }
  function step(players: Player[], dt: number, still: boolean) {
    const bound = pitchBounds(screen, radius());
    const goal = (to: Pass) => typeof to !== "string" ? bound(to)
      : landing(players.find(p => p.slug === to)!, radius(), screen);
    const hits: Pass[] = [];
    do {
      if (!flight) {
        if (holder) Object.assign(ball, goal(holder));
        const to = pending.shift();
        if (!to) break;
        const length = distance(ball, goal(to));
        flight = { from: { x: ball.x, y: ball.y }, to, time: 0,
          duration: clamp(.31 + length / 930, .32, show ? .58 : .72), arrived: false };
        holder = undefined;
      }
      const f = flight;
      const to = goal(f.to);
      // A reduced-motion replay is a sequence of still portraits. Keep each
      // visible for a beat, instead of resolving 21 reactions in one frame.
      f.time += dt;
      const pose = tossPose(f.from, to, still ? f.duration + .4 : f.time, f.duration, bound({ x: 0, y: 0 }).y);
      if (!still) ball.angle += (pose.x - ball.x) / (radius() * 1.6);
      Object.assign(ball, pose);
      if ((still || f.time >= f.duration) && !f.arrived) {
        f.arrived = true;
        hits.push(f.to);
        if (typeof f.to === "string") holder = f.to;
      }
      if (still ? !show || f.time >= .95 : f.time >= f.duration + (pending.length && !show ? .17 : .36)) flight = undefined;
    } while (still && !show && pending.length);
    return hits;
  }
  return {
    ball, resize, send, passAlong, step,
    get radius() { return radius(); },
    get moving() { return !!flight || !!pending.length; },
    get aiming() { return aiming(); },
  };
}
