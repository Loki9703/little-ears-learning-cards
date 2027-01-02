import type { createMapCamera } from "../island/camera";
import type { Screen } from "../island/world";
import { stops, views } from "./park";

export type Ride = { index: number; paused: boolean; finished: boolean };

// One leg at a time keeps both the stops and the bends aligned with the drawn
// circuit. Sample the path once, not on every animation frame of the ride.
function leg(index: number) {
  const { x, y, road } = stops[index];
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", `M${x} ${y}${road}`);
  const length = path.getTotalLength();
  const count = Math.ceil(length / 4);
  const samples = Array.from({ length: count + 1 }, (_, i) => path.getPointAtLength(length * i / count));
  return {
    duration: length * 5,
    position(t: number) {
      const i = Math.min(count - 1, Math.floor(count * t));
      const a = samples[i], b = samples[i + 1], k = t * count - i;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, left: b.x < a.x };
    },
  };
}

export function shuttle(
  camera: ReturnType<typeof createMapCamera>, bus: HTMLElement, reduced: MediaQueryList,
  update: (ride: Ride | null) => void, announce: (index: number) => void,
) {
  let index = 0, elapsed = 0, last = 0, frame = 0, running = false, paused = false;
  let segment: ReturnType<typeof leg>;
  let position = { x: Number(stops[0].x), y: Number(stops[0].y), left: true };
  const follow = (screen: Screen) => ({
    x: position.x, y: position.y - 15, scale: Math.max(views.overview(screen), views.detail(screen) * .73),
  });
  function draw(t: number) {
    position = segment.position(t);
    bus.style.transform = "translate("+(position.x-stops[0].x)+"px,"+(position.y-stops[0].y)+"px)";
    bus.dataset.left = String(position.left);
  }
  function tick(now: number) {
    if (paused || !running) return;
    elapsed += Math.min(80, now - last);
    last = now;
    const t = Math.max(0, (elapsed - 1900) / segment.duration);
    if (t >= 1) return next();
    if (t > 0 && !reduced.matches) {
      draw(t*t*(3-2*t));
      camera.follow(follow);
    }
    frame = requestAnimationFrame(tick);
  }
  function arrive(i: number) {
    index = i;
    elapsed = 0;
    last = performance.now();
    segment = leg(i);
    draw(0);
    camera.frame(follow);
    update({ index, paused, finished: false });
    announce(i);
    if (!paused) frame = requestAnimationFrame(tick);
  }
  function next() {
    if (!running) return;
    cancelAnimationFrame(frame);
    if (index + 1 < stops.length) return arrive(index + 1);
    draw(1);
    camera.frame(follow);
    running = false;
    update({ index: 0, paused: false, finished: true });
  }
  function pause(value: boolean) {
    if (!running || paused === value) return;
    paused = value;
    cancelAnimationFrame(frame);
    update({ index, paused, finished: false });
    if (!paused) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function stop() {
    cancelAnimationFrame(frame);
    running = false;
    bus.style.removeProperty("transform");
    delete bus.dataset.left;
    update(null);
  }
  return {
    start() {
      cancelAnimationFrame(frame);
      running = true;
      paused = false;
      arrive(0);
    },
    stop, pause, next,
    dispose: () => cancelAnimationFrame(frame),
  };
}
