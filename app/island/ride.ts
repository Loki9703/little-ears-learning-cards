import type { AnimalSlug } from "../animalMotion";
import { tapSlop } from "../play/touch";
import { clamp } from "../valley/motion";
import { bindZooFigure } from "../zoo/figure";
import { oval, path, place, type Brush } from "../zoo/paint";
import { regions, type Region } from "./places";
import { createTrain, distance, names, resizeTrain, trackLayout, type Layout, type Ticket, type Train } from "./railway";
import { greeting } from "./stories";
import { initialPosition, type Point } from "./world";

type Controls = {
  paused: boolean; dialog: boolean; baby: boolean;
  collect: (found: Region[]) => void;
  greet: (slug?: AnimalSlug) => void;
};
type Puff = Point & { age: number; speed: number; scale: number };
type Burst = Point & { age: number };
const colors = ["#ff6873", "#ffc849", "#fff685", "#72e4a7", "#61d4ff", "#c995ff"];

function drawRainbow(c: Brush, { width, height }: Layout) {
  const r = Math.min(width * .32, height * .25);
  place(c, width / 2, height * .293, r / 100, () => {
    for (const [i, color] of colors.entries()) {
      c.beginPath();
      c.arc(0, 0, 100 - i * 6, Math.PI, 2 * Math.PI);
      c.strokeStyle = color;
      c.lineWidth = 6.4;
      c.stroke();
    }
    for (const side of [-1, 1]) place(c, side * 85, 0, 1, () => {
      path(c, "M-25 10A11 11 0 1 1-19-12A19 19 0 0 1 18-11A11 11 0 1 1 25 11Z", "#fffef2");
      path(c, "M-31 4Q-17 9-12 3Q1 12 14 4Q28 9 32 3Q31 14 13 12H-17Q-31 12-31 4", "#d4f8ff");
      oval(c, -7, -5, 2.3, 3, "#226278"); oval(c, 7, -5, 2.3, 3, "#226278");
      path(c, "M-4-2Q0 6 4-2", "#ea8464");
    });
  });
}

function drawTrack(c: Brush, layout: Layout, train: Train, steam: Puff[], bursts: Burst[]) {
  const { width, height, unit } = layout;
  const { cars, engine, queue, path: trail } = train;
  c.clearRect(0, 0, width, height);
  c.lineCap = c.lineJoin = "round";
  if (train.collected.size === regions.length) drawRainbow(c, layout);
  const stroke = (color: string, w: number) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  };
  // Preview the route that is still ahead of the wheels.
  if (queue.length) {
    c.beginPath();
    c.moveTo(engine.x, engine.y);
    for (const point of queue) c.lineTo(point.x, point.y);
    stroke("#16848687", 10);
    c.setLineDash([1, 14]);
    stroke("#fffadb", 6);
    c.setLineDash([]);
    const end = queue.at(-1)!;
    oval(c, end.x, end.y, 10, 10, "#ffbd26");
    stroke("#fffeec", 4);
  }
  // Wind the ribbon from the tail through the actual wheel positions.
  // A short quadratic join rounds off corners drawn by quick fingers.
  const track = [...trail, ...cars.slice().reverse()];
  c.save();
  c.translate(0, unit * .41);
  c.beginPath();
  c.moveTo(track[0].x, track[0].y);
  for (let i = 1; i < track.length - 1; i++) {
    const a = track[i], b = track[i + 1];
    c.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
  }
  c.lineTo(engine.x, engine.y);
  c.globalAlpha = .94;
  stroke("#fffdee", unit * .36);
  for (let n = 0; n < 4; n++) stroke(colors[n], unit * (.29 - .073 * n));
  c.restore();
  c.beginPath();
  cars.forEach(({ x, y }, i) => {
    if (i) c.lineTo(x, y + unit * .31);
    else c.moveTo(x, y + unit * .31);
  });
  stroke("#1b5978", unit * .14);
  stroke("#ffe193", unit * .058);
  for (const { x, y } of cars) {
    oval(c, x, y + unit * .45, unit * .48, unit * .105, "#10557240");
    for (let i = -1; i <= 1; i++)
      oval(c, x + i * unit * .28, y + unit * .404, unit * .24, unit * .09, "#effffa");
  }
  for (const p of steam) {
    const t = p.age / .8, r = unit * (.05 + t * .16) * p.scale;
    c.globalAlpha = .91 * (1 - t * t);
    const x = p.x + p.speed * t, y = p.y - t * unit * .75;
    oval(c, x, y, r, r * .88, "#fffcee");
    oval(c, x + r * .7, y + r * .18, r * .58, r * .62, "#fffcee");
  }
  for (const burst of bursts) {
    const f = burst.age / 1.1;
    c.globalAlpha = Math.min(1, (1 - f) * 3);
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      const r = unit * (.26 + (1 - (1 - f) ** 3) * (1.05 + i % 3 * .27));
      const x = burst.x + Math.cos(angle) * r, y = burst.y + Math.sin(angle) * r + unit * f * f * .64;
      place(c, x, y, clamp(unit / 71, .73, 1.32) * (1 - f * .48), () => {
        if (i % 2) {
          path(c, "M0-11Q2-2 9 0Q1 1 0 11Q-2 2-9 0Q-2-1 0-11", "#fffada");
        } else {
          oval(c, 0, 0, 7, 5, colors[(i / 2) % colors.length]);
          stroke("white", 2);
        }
      }, angle + f * 1.9);
    }
  }
  c.globalAlpha = 1;
}

function rider(el: HTMLElement, slug: AnimalSlug) {
  const figure = bindZooFigure(el.querySelector<SVGSVGElement>(".rail-passenger svg")!, slug);
  const pos = initialPosition(slug);
  return (time: number, direction: number, wave: number) => {
    pos.direction = direction > 0 ? 1 : -1;
    figure.draw(time, wave > 0 ? greeting(slug, pos, wave) : null, pos);
  };
}

export function createRide(root: HTMLElement, ticket: Ticket) {
  const canvas = root.querySelector("canvas")!, c = canvas.getContext("2d")!;
  const parts = Array.from(root.querySelectorAll<HTMLElement>(".rail-part"));
  const speech = root.querySelector<HTMLElement>(".rail-speech")!;
  const wheels = parts.map(part => part.querySelectorAll<SVGGElement>(".rail-spokes"));
  const riders = ticket.crew.map((slug, index) => rider(parts[index + 1], slug));
  const stops = new Map(regions.map(id => [id, root.querySelector<HTMLButtonElement>(`[data-station="${id}"]`)!]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let layout: Layout, train: Train;
  let options: Controls;
  let pointer: { id: number; start: Point; drawing: boolean; part: number } | undefined;
  let waving = 0;
  let frame = 0, previous = 0, time = 0, waveAt = -10, puffAt = -10, riderTime = -1;
  let steam: Puff[] = [], bursts: Burst[] = [];

  function guide() {
    const next = options?.baby && !options.paused && !options.dialog && !train.queue.length
      ? train.nearest(train.engine) : undefined;
    for (const [id, button] of stops) {
      if (id === next) button.dataset.guide = "true";
      else if (button.dataset.guide) {
        delete button.dataset.guide;
        delete button.dataset.pointing;
      }
    }
  }
  function draw() {
    const wave = clamp((time - waveAt) / 1.6);
    // The carriages follow each animation frame. The tiny passengers can
    // breathe at a slower cadence except when greeting a child.
    const refreshRiders = reduced.matches || time - riderTime >= (wave < 1 ? .032 : .088)
      || (wave === 1 && riderTime < waveAt + 1.6);
    drawTrack(c, layout, train, steam, bursts);
    train.cars.forEach(({ x, y, facing, tilt, roll }, i) => {
      const node = parts[i];
      const bob = reduced.matches ? 0 : Math.sin(roll * 1.8 + i) * layout.unit * .014;
      node.style.transform = `translate3d(${x}px,${y + bob}px,0) rotate(${tilt}rad) scaleX(${i ? 1 : facing})`;
      const rotation = `rotate(${(i ? facing : 1) * roll}rad)`;
      // Inheriting a CSS variable from the carriage forces the browser to
      // restyle every joint of the animal for each turn of its wheels.
      for (const wheel of wheels[i]) wheel.style.transform = rotation;
      if (i && refreshRiders) riders[i - 1](reduced.matches ? 0 : time, facing, wave < 1 && (!waving || i === waving) ? wave : 0);
    });
    if (refreshRiders) riderTime = time;
    if (speech.textContent) {
      const car = train.cars[waving];
      const x = clamp(car.x, 54, layout.width - 54);
      const gap = layout.unit * .57 + 23;
      const y = car.y < gap + 20 ? car.y + gap : car.y - gap;
      speech.style.transform = `translate(${x}px,${y}px)`;
      if (wave >= 1) speech.textContent = "";
    }
    const moving = String(!!train.queue.length);
    if (root.dataset.moving !== moving) {
      root.dataset.moving = moving;
      guide();
    }
  }
  function collect(found: Region[]) {
    if (!found.length) return;
    speech.textContent = "";
    if (!reduced.matches) {
      waving = 0;
      waveAt = time;
      for (const id of found) bursts.push({ ...layout.targets[id], age: 0 });
      if (train.collected.size === regions.length) {
        for (const id of regions) if (!found.includes(id)) bursts.push({ ...layout.targets[id], age: 0 });
      }
    }
    const focused = found.some(id => document.activeElement === stops.get(id));
    if (focused) {
      const next = train.nearest(train.engine);
      const target = next ? stops.get(next) : root.parentElement?.querySelector<HTMLButtonElement>(".rail-go");
      target?.focus({ preventScroll: true });
    }
    options.collect(found);
  }
  function tick(now: number) {
    frame = 0;
    if (options.dialog || document.hidden || reduced.matches) return;
    const dt = previous ? clamp((now - previous) / 1000, 0, .055) : .016;
    previous = now;
    time += dt;
    const engine = train.engine;
    if (train.queue.length && time - puffAt > .105) {
      steam.push({ x: engine.x + engine.facing * layout.unit * .28, y: engine.y - layout.unit * .32,
        age: 0, speed: -engine.facing * layout.unit * .26, scale: .8 + .2 * Math.sin(time * 14) });
      puffAt = time;
    }
    steam = steam.filter(p => (p.age += dt) < .8);
    bursts = bursts.filter(p => (p.age += dt) < 1.1);
    collect(train.advance(dt, false));
    draw();
    if (train.queue.length || train.settling || steam.length || bursts.length || time - waveAt < 1.64) frame = requestAnimationFrame(tick);
    else previous = 0;
  }
  function run() {
    if (!options || options.dialog || document.hidden) return;
    if (reduced.matches) {
      collect(train.advance(0, true));
      draw();
    } else if (!frame) frame = requestAnimationFrame(tick);
  }
  function send(point: Point, start: boolean, id?: Region) {
    if (reduced.matches) { waveAt = -10; bursts = []; }
    train.route(point, start, id);
    run();
  }
  function salute(i: number) {
    if (options.dialog || document.hidden) return;
    const car = train.cars[i];
    options.greet(ticket.crew[i - 1]);
    speech.textContent = i ? names.get(ticket.crew[i - 1])! : "呜呜！";
    waving = i;
    waveAt = reduced.matches ? time - .67 : time;
    if (reduced.matches) bursts = [];
    bursts.push({ x: car.x, y: car.y - layout.unit * .28, age: reduced.matches ? .39 : 0 });
    if (bursts.length > 7) bursts.shift();
    run();
  }
  function visit(id?: Region) {
    const dest = id ?? train.nearest(train.engine);
    if (dest) send(layout.targets[dest], true, dest);
  }
  function cancel() {
    pointer = undefined;
    delete root.dataset.drawing;
  }
  function resize() {
    const width = root.clientWidth, height = root.clientHeight;
    if (!width || !height || (layout?.width === width && layout?.height === height)) return;
    cancel();
    const ratio = Math.min(1.6, devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const next = trackLayout({ width, height }, ticket.round);
    train = train ? resizeTrain(train, layout, next) : createTrain(next, ticket.crew.length, ticket.stars);
    layout = next;
    root.style.setProperty("--unit", layout.unit + "px");
    root.style.setProperty("--station-size", layout.radius * 2 + "px");
    for (const [id, el] of stops) {
      el.style.left = layout.targets[id].x + "px";
      el.style.top = layout.targets[id].y + "px";
    }
    steam = []; bursts = [];
    draw();
    guide();
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
    cancel();
    if (reduced.matches) {
      steam = []; bursts = [];
      waveAt = -10;
    }
    if (!options?.dialog && !document.hidden) run();
  }
  function local(e: PointerEvent) {
    const { left, top } = root.getBoundingClientRect();
    return { x: e.clientX - left, y: e.clientY - top };
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || options.dialog || pointer) return;
    root.setPointerCapture(e.pointerId);
    const start = local(e);
    const part = train.nearest(start, layout.radius) ? -1 : train.cars.findIndex(car => distance(start, car) < Math.max(23, layout.unit * .54));
    pointer = { id: e.pointerId, start, part, drawing: false };
  }
  function move(e: PointerEvent) {
    if (!pointer || e.pointerId !== pointer.id) return;
    const p = local(e);
    if (!pointer.drawing) {
      if (distance(pointer.start, p) < (e.pointerType === "mouse" ? 5 : tapSlop)) return;
      pointer.drawing = true;
      root.dataset.drawing = "";
      send(pointer.start, true);
    }
    send(p, false);
  }
  function up(e: PointerEvent) {
    if (!pointer || e.pointerId !== pointer.id) return;
    if (e.type === "pointerup") {
      move(e);
      if (!pointer.drawing) {
        if (pointer.part < 0) send(pointer.start, true);
        else salute(pointer.part);
      }
    }
    cancel();
  }
  function key(e: KeyboardEvent) {
    if (options.dialog || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const p = { ...(train.queue.at(-1) ?? train.engine) };
    const step = layout.unit;
    switch (e.key) {
      case "ArrowLeft": p.x -= step; break;
      case "ArrowRight": p.x += step; break;
      case "ArrowUp": p.y -= step; break;
      case "ArrowDown": p.y += step; break;
      default: return;
    }
    e.preventDefault();
    send(p, true);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  const menu = (e: Event) => e.preventDefault();
  const contact = (e: PointerEvent) => { if (pointer && e.pointerId !== pointer.id) cancel(); };
  document.addEventListener("pointerdown", contact, true);
  root.addEventListener("contextmenu", menu);
  root.addEventListener("pointerdown", down);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerup", up);
  root.addEventListener("pointercancel", up);
  root.addEventListener("lostpointercapture", up);
  window.addEventListener("blur", cancel);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("keydown", key);
  reduced.addEventListener("change", sync);
  return {
    visit, salute,
    configure(next: Controls) {
      const changed = !options || options.dialog !== next.dialog;
      options = next;
      if (changed) sync();
      guide();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("pointerdown", contact, true);
      root.removeEventListener("contextmenu", menu);
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
      root.removeEventListener("lostpointercapture", up);
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("keydown", key);
      reduced.removeEventListener("change", sync);
    },
  };
}
