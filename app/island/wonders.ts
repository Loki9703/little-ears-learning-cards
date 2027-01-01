import { clamp } from "../valley/motion";
import { bloom, oval, path, place, stroke, type Brush } from "../zoo/paint";
import { blend } from "../zoo/playPose";
import type { IslandLight } from "./effects";
import { passed } from "./railway";
import type { Point, Screen } from "./world";

type Kind = "bubble" | "flower" | "snow" | "firefly" | "pop" | "heart";
type Trace = Point & { kind: Kind; age: number; size: number; seed: number; linger: boolean; wave?: number };
const lifetime = { bubble: 5.8, flower: 19, snow: 20, firefly: 6, pop: .62, heart: .94 };
const colors = ["#ff7197", "#ffb723", "#b889ff", "#ff867c", "#fff8f2"];
const tau = Math.PI * 2;

// Space motifs by screen distance. Interpolate fast swipes, but never
// generate an unbounded batch from one coalesced pointer event.
export function brushStroke(scale: number, stamp: (at: Point) => void) {
  let last: Point | undefined;
  return (point: Point) => {
    if (!last) {
      last = point;
      stamp(point);
      return;
    }
    const dx = point.x - last.x, dy = point.y - last.y;
    const n = Math.min(12, Math.floor(Math.hypot(dx, dy) * scale / 38));
    if (!n) return;
    for (let i = 1; i <= n; i++) stamp({ x: last.x + dx * i / n, y: last.y + dy * i / n });
    last = point;
  };
}

function drift({ x, y, age, size, seed, kind }: Trace) {
  if (kind === "bubble" || kind === "firefly") {
    return { x: x + size * .49 * Math.sin(age * 2) * Math.cos(seed),
      y: y - size * (age * .61 + blend(age, 0, .58) * .45) };
  }
  return { x, y };
}

// A touch leaves a small piece of scenery in map space. The child can catch
// the same bubble after panning. Capture it on press, even if it drifts away.
export function createWonders(water: (x: number, y: number) => boolean) {
  const traces: Trace[] = [];
  let seed = 0, caught = 0, lights = 0, moon = 0;
  function add(p: Point, scale: number, kind: Kind, still: boolean, delay?: number) {
    const size = clamp(18 / scale, 18, 62);
    const limit = still ? 10 : 18;
    if (traces.length >= limit) traces.splice(0, traces.length - limit + 1);
    const age = still ? kind === "pop" ? .32 : .55 : delay ? -delay : 0;
    traces.push({ x: p.x, y: p.y, size, seed: seed++, kind, age, linger: delay !== undefined });
  }
  function catchAt(p: Point, scale: number) {
    return traces.findLast(trace => {
      if (trace.age < 0) return false;
      if (trace.kind === "snow") {
        return Math.hypot(p.x - trace.x, p.y - trace.y + trace.size * 1.54) <= Math.max(22 / scale, trace.size * 1.4);
      }
      if (trace.kind !== "bubble" && trace.kind !== "firefly") return false;
      const { x, y } = drift(trace);
      return Math.hypot(p.x - x, p.y - y) <= Math.max(25 / scale, trace.size * 1.2);
    });
  }
  function pop(trace: Trace, scale: number, light: IslandLight, still: boolean) {
    const at = traces.indexOf(trace);
    if (at === -1) return;
    if (trace.kind === "snow") {
      // The wave starts with the tapped snowman and travels both ways
      // through the row in drawing order. No detached timers to cancel.
      traces.forEach((friend, i) => {
        if (friend.kind !== "snow") return;
        friend.wave = friend.age + (still ? -.36 : Math.abs(i - at) * .1);
      });
      trace.seed++;
      return;
    }
    traces.splice(at, 1);
    add(drift(trace), scale, "pop", still);
    if (trace.kind === "firefly") {
      if (++lights % 3 === 0) moon = still ? 5 : 6;
      return;
    }
    if (++caught % 3 === 0) {
      if (light.night) add(drift(trace), scale, "heart", still);
      else light.rainbow = still ? 8 : 10;
    }
  }
  // A small hand can sweep through a whole row in a single pointer move.
  // Start with the one caught on press, even if it has drifted since then.
  function sweep(first: Trace, start: Point, scale: number, light: IslandLight, still: boolean) {
    let last = start, pressed = true;
    return (to: Point) => {
      const hits = traces.filter(t => t.kind === first.kind && t.age >= 0 &&
        ((pressed && t === first) || passed(drift(t), last, to, Math.max(25 / scale, t.size * 1.2))));
      for (const t of hits) pop(t, scale, light, still);
      last = to;
      pressed = false;
      return hits.length;
    };
  }
  function plant(p: Point, scale: number, light: IslandLight, still: boolean, delay?: number) {
    const kind = water(p.x, p.y) ? "bubble" : light.weather === "snow" ? "snow" : light.night ? "firefly" : "flower";
    add(p, scale, kind, still, delay);
    return kind;
  }
  // Three distinct, neighbouring blossoms make a route. Sample the actual
  // drawing order and flower heads, even after a change in zoom.
  function flowerTrail(scale: number) {
    const heads: Point[] = [];
    for (let i = traces.length - 1; i >= 0 && heads.length < 9; i--) {
      const t = traces[i];
      // A brush stroke may end over the water. Keep the contiguous patch
      // on the last bank, without joining flowers on opposite banks.
      if (!heads.length && t.kind === "bubble") continue;
      if (t.kind !== "flower" || t.age > 7) break;
      const x = t.x, y = t.y - t.size * 26 / 24;
      if (heads.length && Math.hypot(x - heads.at(-1)!.x, y - heads.at(-1)!.y) * scale > 195) break;
      if (heads.every(p => Math.hypot(p.x - x, p.y - y) * scale >= 22)) heads.push({ x, y });
    }
    if (heads.length >= 3) return heads.reverse();
  }
  function tick(dt: number) {
    moon = Math.max(0, moon - dt);
    for (let i = traces.length - 1; i >= 0; i--) {
      const t = traces[i];
      // Give the five bubbles in the picture book a gentle drift. Ordinary
      // splashes still rise quickly, including those behind the paper boat.
      t.age += dt * (t.linger && t.age >= .58 && (t.kind === "bubble" || t.kind === "firefly") ? .22 : 1);
      if (t.age >= lifetime[t.kind]) traces.splice(i, 1);
    }
  }
  return {
    traces, add, catchAt, pop, sweep, plant, flowerTrail, tick,
    get popped() { return caught; },
    get moon() { return moon; },
    get lights() { return lights; },
    get firefly() { return traces.find(t => t.kind === "firefly" && t.age >= 0); },
    get snowman() { return traces.find(t => t.kind === "snow" && t.age >= 0); },
    get bubble() { return traces.find(t => t.kind === "bubble" && t.age >= 0); },
    clear: () => { traces.length = caught = lights = moon = 0; },
  };
}
export type Wonders = ReturnType<typeof createWonders>;

function floatingBubble(c: Brush, t: Trace) {
  const stretch = 1 + .065 * Math.sin(t.age * 6);
  oval(c, 0, 0, 24 * stretch, 24 / stretch, "#ccfaff50");
  c.lineWidth = 2.6;
  c.strokeStyle = "#f1ffff";
  c.stroke();
  stroke(c, "M-17-5Q-14-16-3-17", "#ffffff", 4.5);
  stroke(c, "M-12 15Q1 25 14 13", "#ffb2e8", 4);
  oval(c, 12, 6, 5, 3, "#fff3a8", -.82);
  oval(c, 1, -12, 2.6, 2.6, "white");
}

function snowFriend(c: Brush, seed: number, wave: number) {
  const scarf = ["#e94b57", "#0ba38c", "#8370c7"][seed % 3];
  oval(c, 0, 3, 29, 6, "#47676035");
  const k = wave > 0 && wave < 1.2 ? Math.sin(Math.PI * wave / 1.2) : 0;
  for (const side of [-1, 1]) place(c, 14 * side, -20, 1, () => {
    c.scale(side, 1);
    stroke(c, "M0 0L17-6M14-5L15-11", "#835238", 3);
  }, side * (.3 - k * (1 + .36 * Math.sin(wave * 19))));
  oval(c, 0, -13, 23, 19, "#c4edff");
  oval(c, 0, -16, 21, 17, "white");
  oval(c, 0, -29, 20, 6, scarf);
  stroke(c, "M11-29Q17-19 25-19", scarf, 7);
  oval(c, 0, -43, 18, 16, "white");
  for (const x of [-7, 7]) oval(c, x, -45, 2.2, 2.6, "#3e4356");
  path(c, "M-1-43L14-39L-1-37Z", "#fa8527");
  if (k) {
    for (const x of [-10, 10]) oval(c, x, -39, 4 * k, 2.3 * k, "#ff94a1");
    stroke(c, "M-5-36Q0-30 5-36", "#63454c", 2);
    c.translate(0, -12 * k);
  }
  path(c, "M-18-53Q-16-72 0-72Q16-72 18-53Z", scarf);
  oval(c, 0, -73, 6, 6, "#ffedaf");
  stroke(c, "M-18-53H18", scarf, 6);
}

export function drawWonders(c: Brush, wonders: Wonders) {
  for (const t of wonders.traces) {
    const { age, seed, kind, size } = t;
    if (age < 0) continue;
    const { x, y } = drift(t);
    const fade = 1 - blend(age, lifetime[kind] * .81, lifetime[kind]);
    const growth = .16 + .84 * blend(age, 0, .34) + .15 * Math.sin(blend(age, .12, .58) * Math.PI);
    place(c, x, y, size / 24, () => {
      c.globalAlpha = fade;
      if (kind === "bubble" && age < .82) {
        const f = age / .82;
        c.save();
        c.globalAlpha = 1 - f;
        oval(c, (t.x - x) * 24 / size, (t.y - y) * 24 / size, 12 + 48 * f, 5 + 18 * f, "#b6ffff47");
        c.lineWidth = 3;
        c.strokeStyle = "white";
        c.stroke();
        c.restore();
      }
      if (kind === "pop" || kind === "heart") {
        const f = age / lifetime[kind];
        for (let i = 0; i < 9; i++) {
          const a = i * tau / 9 + seed;
          const r = 12 + 42 * (1 - (1 - f) ** 2);
          oval(c, Math.cos(a) * r, Math.sin(a) * r + f * f * 19, 7 * (1 - f), 4, colors[i % 5], a);
        }
        if (kind === "heart") place(c, 0, -46 * f, growth, () => {
          const heart = "M0 14C-35-7-13-29 0-14C13-29 35-7 0 14Z";
          stroke(c, heart, "#fff9d7", 5);
          path(c, heart, "#ff6883");
        });
        return;
      }
      c.scale(growth, growth);
      if (kind === "bubble") floatingBubble(c, t);
      else if (kind === "snow") snowFriend(c, seed, age - (t.wave ?? Infinity));
      else if (kind === "flower") {
        path(c, "M0 2Q-24 1-23-14Q-2-14 0 2Q5-15 21-14Q20-1 0 2Z", "#3b9e54");
        stroke(c, "M0 1V-24", "#328453", 4);
        bloom(c, 0, -26, 11, colors[seed % 5]);
      } else {
        const flap = 12 + Math.sin(age * 18) * 4;
        oval(c, 0, 1, 28, 28, "#fff78042");
        for (const s of [-1, 1]) oval(c, s * 12, -10, flap, 7, "#ebfffece", s * -.53);
        oval(c, 0, 5, 10, 12, "#fff836");
        oval(c, 0, -8, 8, 8, "#453f55");
        oval(c, -3, -10, 2, 2, "#fff");
      }
    });
  }
}

export function moonlight(c: Brush, screen: Screen, time: number) {
  const t = 6 - time;
  const scale = Math.min(screen.width / 365, screen.height / 410, 1.6);
  place(c, screen.width / 2, Math.max(85 + scale * 48, screen.height * .24), scale, () => {
    c.globalAlpha = blend(t, 0, .46) * blend(time, 0, .67);
    const halo = c.createRadialGradient(0, 0, 15, 0, 0, 76);
    halo.addColorStop(0, "#fff289a6"); halo.addColorStop(1, "#fff48c00");
    oval(c, 0, 0, 76, 76, halo);
    path(c, "M10-47A48 48 0 1 0 43 22Q-25 30 10-47", "#ed9735");
    path(c, "M10-47A45 45 0 1 0 43 22Q-25 30 10-47", "#fff39c");
    stroke(c, "M-30 0Q-25 7-20 0M-19 17Q-14 22-8 15", "#754926", 3);
    oval(c, -31, 10, 6, 3.7, "#ffa27c");
    for (const sign of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = sign * (70 + 38 * i), y = (i === 1 ? -16 : 12) + Math.sin(t * 3 + i) * 7;
      place(c, x, y, blend(t, i * .21, i * .21 + .4) * (1 + .16 * Math.sin(5 * t + i)), () => {
        const d = "M0-17L5-6L17-4L8 4L10 16L0 10L-10 16L-8 4L-17-4L-5-6Z";
        stroke(c, d, "#fffcda", 4);
        path(c, d, i === 1 ? "#ffaf49" : "#ffdc4e");
      }, .29 * Math.sin(t + i));
    }
  });
}
