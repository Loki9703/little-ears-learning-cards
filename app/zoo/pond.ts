import { clamp, shoreline, type Position, type View } from "../valley/motion";
import { diveSeconds } from "./duckDive";
import { zooActs } from "./motion";
import type { DuckGame } from "./playbook";

type Point = { x: number; y: number };
type Duck = Point & { direction: Position["direction"]; phase: number; speed: number };
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const ease = (t: number) => t * t * (3 - 2 * t);

// A duck's position is the centre of its waterline. Only a change in viewport
// can change its size. Leave room for heads, ripples and the bottom controls.
export function pondArea({ width, height, ceiling, floor }: View) {
  const shore = height * shoreline(width, height);
  const size = Math.max(1, Math.min(width * .19, (floor - shore) * .45, (floor - ceiling) * .32, 240));
  const left = size * .49 + Math.min(12, width * .02);
  const top = Math.max(shore + size * .18, ceiling + size * .91);
  const bottom = Math.max(top + 1, floor - size * .13);
  const right = width - left;
  return {
    size, left, top, right, bottom,
    point: (u: number, v: number) => ({ x: left + u * (right - left), y: top + v * (bottom - top) }),
    constrain: (x: number, y: number) => ({ x: clamp(x, left, right), y: clamp(y, top, bottom) }),
  };
}

type Area = ReturnType<typeof pondArea>;

// One duck reaches the exact tap. Fan the others out on the open side of
// the water, even when the tap is right in a corner.
function gather(area: Area, tap: Point) {
  const { x, y } = tap;
  const dx = x < (area.left + area.right) / 2 ? 1 : -1;
  const dy = y < (area.top + area.bottom) / 2 ? 1 : -1;
  const gap = area.size * .98;
  const offset = (u: number, v: number) => area.constrain(x + u * dx * gap, y + v * dy * gap);
  if (Math.min(x - area.left, area.right - x) >= gap * .9) {
    return [tap, offset(-.96, .47), offset(.96, .47)];
  }
  if (Math.min(y - area.top, area.bottom - y) >= gap * .55) {
    return [tap, offset(.84, -.92), offset(.84, .92)];
  }
  return [tap, offset(1.1, .04), offset(.12, 1.08)];
}

// When a duck is tapped, approach it from the current side. The closest
// companion takes the first open space, the next can trail behind it.
function approach(ducks: Duck[], anchor: Duck, size: number) {
  const goals = new Map<Duck, Point>();
  for (const duck of [...ducks].sort((a, b) => distance(a, anchor) - distance(b, anchor))) {
    const length = distance(duck, anchor);
    let goal: Point = { x: duck.x, y: duck.y };
    for (let r = size * 1.07; r < length; r += size * .05) {
      const x = anchor.x + (duck.x - anchor.x) * r / length;
      const y = anchor.y + (duck.y - anchor.y) * r / length;
      if ([...goals.values()].every(p => distance(p, { x, y }) >= size)) {
        goal = { x, y };
        break;
      }
    }
    goals.set(duck, goal);
  }
  return ducks.map(duck => goals.get(duck)!);
}

// Least squared travel over the six assignments avoids crossed routes.
function assign(ducks: Duck[], goals: Point[]) {
  let best = goals, cost = Infinity;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    if (i === j) continue;
    const order = [goals[i], goals[j], goals[3 - i - j]];
    const score = ducks.reduce((sum, duck, k) => sum + distance(duck, order[k]) ** 2, 0);
    if (score < cost) { best = order; cost = score; }
  }
  return best;
}

function explore(area: Area, random: () => number) {
  const goals = [area.point(random(), random())];
  while (goals.length < 3) {
    let best = goals[0], space = 0;
    for (let n = 0; n < 20; n++) {
      const candidate = area.point(random(), random());
      const gap = Math.min(...goals.map(p => distance(candidate, p)));
      if (gap > space) { best = candidate; space = gap; }
      if (gap > 1.28 * area.size) break;
    }
    goals.push(best);
  }
  return goals;
}

export function createFlock(view: View, random = Math.random) {
  let area = pondArea(view);
  const ducks: Duck[] = [[.5, .73], [.1, .27], [.9, .36]].map(([u, v], i) => ({
    ...area.point(u, v), direction: i === 1 ? 1 : -1, phase: i / 3, speed: 0,
  }));
  let rest = .85, elapsed = 0, duration = 0, auto = false;
  let game: DuckGame = "splash";
  const seconds = { splash: zooActs.duck.seconds, dive: diveSeconds, line: 7.6, forage: 4.1 };
  let ring: { start: Point; angle: number }[] = [];
  function lotus() {
    const { x, y } = area.point(.5, .5);
    return { x, y: y - area.size * .56, radius: clamp(area.size * .17, 18, 42) };
  }
  function station(angle: number) {
    const center = area.point(.5, .5);
    const rx = Math.min(area.size * 1.45, (area.right - area.left) / 2);
    const ry = Math.min(area.size * .94, (area.bottom - area.top) / 2);
    return { x: center.x + rx * Math.cos(angle), y: center.y + ry * Math.sin(angle) };
  }
  // Measure the final path after the ducks have made room for one another.
  function swim(targets: Point[], delta: number) {
    const from = ducks.map(({ x, y }) => ({ x, y }));
    ducks.forEach((duck, i) => Object.assign(duck, targets[i]));
    separate();
    ducks.forEach((duck, i) => {
      const travel = distance(duck, from[i]) / area.size;
      duck.speed = delta ? clamp(travel / delta) : 0;
      duck.phase += travel * 1.45;
    });
  }
  function swimRing(delta: number) {
    const t = ease(clamp(gameTime / 1.65));
    const lap = clamp((gameTime - 1.65) / (seconds.line - 1.65));
    const angle = Math.PI * 2 * (lap - Math.sin(2 * Math.PI * lap) * .08);
    const targets = ducks.map((duck, i) => {
      const entry = ring[i], end = station(entry.angle + angle);
      const x = entry.start.x + (end.x - entry.start.x) * t;
      const y = entry.start.y + (end.y - entry.start.y) * t;
      if (Math.abs(x - duck.x) > .04) duck.direction = x < duck.x ? -1 : 1;
      return { x, y };
    });
    swim(targets, delta);
  }
  let gameTime = Infinity, nextGame = 8, diver = -1;
  let tap: Point | null = null;
  let paths: { start: Point; end: Point; length: number; bend: number }[] = [];

  function start(destination: Point | null, reduced = false, anchor?: Duck) {
    if (destination) {
      gameTime = Infinity;
      nextGame = Math.max(nextGame, 5);
    }
    tap = destination;
    auto = !tap;
    const goals = anchor ? approach(ducks, anchor, area.size)
      : assign(ducks, tap ? gather(area, tap) : explore(area, random));
    paths = ducks.map((duck, i) => {
      const end = goals[i];
      const length = distance(duck, end);
      if (Math.abs(end.x - duck.x) > area.size * .09) duck.direction = end.x < duck.x ? -1 : 1;
      const bend = auto ? (random() - .5) * Math.min(area.size * .56, length * .5) : 0;
      return { start: { x: duck.x, y: duck.y }, end, length, bend };
    });
    const longest = Math.max(...paths.map(path => path.length)) / area.size;
    duration = auto ? clamp(1.3 + longest * 1.13, 2, 6) : clamp(.58 + longest * .53, .75, 3.5);
    elapsed = 0;
    if (reduced) advance(duration, false);
  }

  // Keep room between faces during a turn or a change of course.
  function separate() {
    // The bank can stop one duck yielding space. Give the others a chance
    // to move away, especially after a wide pond rotates to portrait.
    for (let pass = 0; pass < 12; pass++) {
      let clear = true;
      for (let i = 0; i < ducks.length; i++) for (let j = i + 1; j < ducks.length; j++) {
        const a = ducks[i], b = ducks[j], d = distance(a, b);
        const push = (area.size * .96 - d) / 2;
        if (push < .05) continue;
        clear = false;
        const dx = d ? (a.x - b.x) / d : 1, dy = d ? (a.y - b.y) / d : 0;
        Object.assign(a, area.constrain(a.x + dx * push, a.y + dy * push));
        Object.assign(b, area.constrain(b.x - dx * push, b.y - dy * push));
      }
      if (clear) break;
    }
  }

  function stop() {
    paths = [];
    tap = null;
    for (const duck of ducks) duck.speed = 0;
  }

  function perform(reduced: boolean, kind: DuckGame = "splash") {
    game = kind;
    gameTime = 0;
    nextGame = 12;
    if (game === "line") {
      stop();
      const angles = [0, 1, 2].map(i => Math.PI * (.5 + i * 2 / 3));
      const goals = angles.map(station);
      const slots = assign(ducks, goals);
      ring = ducks.map((d, i) => ({ start: { ...d }, angle: angles[goals.indexOf(slots[i])] }));
      if (reduced) { gameTime = 1.65; swimRing(0); }
    } else if (game === "forage") {
      stop();
      ducks.forEach(d => { d.direction = d.x > lotus().x ? -1 : 1; });
      if (reduced) gameTime = 1.36;
    } else if (game === "dive") {
      // Keep a fixed waterline and leave room for the fish on the open side.
      stop();
      diver = (diver + 1) % ducks.length;
      const duck = ducks[diver];
      duck.direction = duck.x < (area.left + area.right) / 2 ? 1 : -1;
      rest = 1.2;
      if (reduced) gameTime = diveSeconds * .7;
    } else if (reduced) gameTime = zooActs.duck.seconds * .48;
  }

  function advance(delta: number, roaming: boolean) {
    const before = gameTime;
    gameTime += delta;
    if (roaming) nextGame -= delta;
    if (game === "line" && before < seconds.line) {
      swimRing(delta);
      if (gameTime >= seconds.line) { stop(); rest = 1.2; }
      return;
    }
    if (game === "forage" && gameTime < seconds.forage) return;
    if (roaming) {
      // Keep the pause between games even while the flock swims a lap.
      if (nextGame <= 0) {
        const next: Record<DuckGame, DuckGame> = { splash: "dive", dive: "line", line: "forage", forage: "splash" };
        perform(false, next[game]);
        nextGame = 9.5 + random() * 2.5;
        if (game === "line" || game === "forage") return;
      }
      if (game === "dive" && gameTime < diveSeconds) return;
      if (!paths.length && (rest -= delta) <= 0) start(null);
    }
    if (!paths.length) return;
    elapsed += delta;
    const progress = clamp(elapsed / duration);
    const targets = paths.map(({ start, end, length, bend }, i) => {
      const delay = (auto ? .09 : .035) * i;
      const t = ease(clamp((progress - delay) / (1 - delay)));
      const curve = Math.sin(t * Math.PI) * bend / Math.max(length, 1);
      const x = start.x + (end.x - start.x) * t - (end.y - start.y) * curve;
      const y = start.y + (end.y - start.y) * t + (end.x - start.x) * curve;
      return area.constrain(x, y);
    });
    swim(targets, delta);
    if (progress === 1) {
      rest = auto ? .45 + random() * .7 : 2.7;
      stop();
    }
  }

  return {
    ducks, advance, perform,
    get size() { return area.size; },
    get target() { return tap && { ...tap, opacity: 1 - elapsed / duration }; },
    get active() { return !!paths.length || gameTime < seconds[game]; },
    get lotus() { return lotus(); },
    forage(i: number) {
      const t = (gameTime - .29 * i) / (seconds.forage - .58);
      return game === "forage" && t > 0 && t < 1 ? Math.sin(t * Math.PI * 2) ** 2 : 0;
    },
    action(i: number) {
      if (game !== "splash") return 0;
      const t = (gameTime - i * .23) / (zooActs.duck.seconds - .46);
      return t > 0 && t < 1 ? t : 0;
    },
    dive(i: number) {
      return game === "dive" && i === diver && gameTime < diveSeconds ? gameTime / diveSeconds : 0;
    },
    swimTo(x: number, y: number, reduced: boolean) {
      start(area.constrain(x, y), reduced);
    },
    join(x: number, y: number, reduced: boolean) {
      const center = { x, y: y + area.size * .41 };
      const nearest = ducks.reduce((a, b) => distance(a, center) < distance(b, center) ? a : b);
      start({ x: nearest.x, y: nearest.y }, reduced, nearest);
    },
    pause() {
      if (auto) stop();
      gameTime = Infinity;
      rest = .65;
    },
    resize(view: View) {
      const next = pondArea(view);
      if (next.right === area.right && next.top === area.top && next.bottom === area.bottom && next.size === area.size) return;
      const map = (p: Point) => next.point((p.x - area.left) / (area.right - area.left), (p.y - area.top) / (area.bottom - area.top));
      for (const duck of ducks) Object.assign(duck, map(duck));
      const dest = tap && map(tap);
      area = next;
      if (game === "line") gameTime = Infinity;
      stop();
      separate();
      if (dest) start(dest);
    },
  };
}
