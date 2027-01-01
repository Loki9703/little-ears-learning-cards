import { clamp } from "../valley/motion";
import { distance, passed } from "./railway";
import type { Point, Screen } from "./world";

// Coordinates in the strip between the header and the kite controls.
export function skyLayout({ width, height }: Screen, flight: number) {
  const unit = clamp(Math.min(width * .36, height * .46), 64, 177);
  const radius = clamp(unit * .4, 30, 62);
  const margin = unit * .55;
  const spanX = Math.max(0, width - 2 * margin), spanY = Math.max(0, height - 2 * margin);
  const place = (x: number, y: number) => ({ x: margin + x * spanX, y: margin + y * spanY });
  const tall = height >= width;
  const clouds = (tall ? [[.07,.13],[.96,.27],[.36,.93]] : [[.09,.31],[.48,.04],[.93,.68]])
    .map(([x, y], i) => place(flight % 2 ? 1 - x : x, flight % 3 === 2 && i !== 1 ? 1 - y : y));
  return {
    width, height, unit, radius, clouds, start: place(.5, .62),
    bound: (p: Point) => ({
      x: clamp(p.x, margin, width - margin), y: clamp(p.y, margin, height - margin),
    }),
  };
}
type Layout = ReturnType<typeof skyLayout>;

// Keep only important bends (a cloud the finger actually crossed), so a
// fast swipe never drops a target or leaves seconds of drawing to replay.
export function createFlight(layout: Layout, cleared: number[] = []) {
  const kite = { ...layout.start, tilt: 0 };
  const tail = Array.from({ length: 15 }, (_, i) => ({
    x: kite.x, y: kite.y + layout.unit * (.26 + i * .092),
  }));
  const found = new Set(cleared);
  const route: number[] = [];
  let target = layout.start, previous: Point | undefined;
  function steer(p: Point, start = true) {
    const to = layout.bound(p);
    const from = !start && previous ? previous : to;
    const crossed = layout.clouds.map((cloud, i) => ({ i, cloud }))
      .filter(({ i, cloud }) => !found.has(i) && !route.includes(i) && passed(cloud, from, to, layout.radius))
      .sort((a, b) => distance(a.cloud, from) - distance(b.cloud, from));
    route.push(...crossed.map(c => c.i));
    previous = target = to;
  }
  function next() {
    return layout.clouds.findIndex((_, i) => !found.has(i) && !route.includes(i));
  }
  function advance(dt: number, still: boolean, time: number) {
    const caught: number[] = [];
    const old = { x: kite.x, y: kite.y };
    const speed = Math.max(480, Math.min(1950, Math.max(layout.width, layout.height) * 1.68));
    const steps = still ? route.length + 1 : 1;
    for (let i = 0; i < steps; i++) {
      const goal = layout.clouds[route[0]] ?? target;
      const before = { x: kite.x, y: kite.y };
      const d = distance(goal, kite);
      const f = still || d < .75 ? 1 : Math.min(1, speed * dt / d, 1 - Math.exp(-dt * 16));
      kite.x += (goal.x - kite.x) * f;
      kite.y += (goal.y - kite.y) * f;
      layout.clouds.forEach((cloud, id) => {
        if (found.has(id) || !passed(cloud, before, kite, layout.radius)) return;
        found.add(id);
        caught.push(id);
        const index = route.indexOf(id);
        if (index !== -1) route.splice(index, 1);
      });
    }
    const wind = Math.sin(time * 1.9);
    const turn = clamp((kite.x - old.x) / (speed * dt || 1), -1, 1);
    kite.tilt = still ? 0 : kite.tilt + (.46 * turn + .05 * wind - kite.tilt) * (1 - Math.exp(-dt * 10));
    // The bows are attached to links of fixed length, each pulled by
    // the previous one. Gravity and crosswind curl the tail at rest.
    const link = layout.unit * .092;
    let head = { x: kite.x - Math.sin(kite.tilt) * layout.unit * .3, y: kite.y + layout.unit * .3 };
    tail.forEach((p, i) => {
      const dx = still ? Math.sin(i * .44) : p.x - head.x + dt * link * (wind * 4 + Math.sin(time * 3 - i * .4) * 5);
      const dy = still ? 1 : p.y - head.y + dt * link * 5;
      const d = Math.hypot(dx, dy);
      p.x = head.x + (d ? dx * link / d : 0);
      p.y = head.y + (d ? dy * link / d : link);
      head = p;
    });
    return caught;
  }
  return {
    kite, tail, found, steer, advance, next,
    get moving() { return route.length > 0 || distance(target, kite) > .01; },
  };
}
export type Flight = ReturnType<typeof createFlight>;
