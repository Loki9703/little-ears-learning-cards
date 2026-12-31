import type { AnimalSlug } from "../animalMotion";
import { bindZooFigure } from "../zoo/figure";
import { zooActs } from "../zoo/motion";
import type { Journey, Step } from "../valley/motion";
import { islandCamera } from "./camera";
import { riverSurface } from "./river";
import { pads, paintIsland } from "./scenery";
import {
  animalCamera, homes, initialPosition, islandStep, locate, overview, planRoam, pondCamera, zoomLimit,
  type Camera, type Point, type Screen,
} from "./world";

type Options = {
  paused: boolean;
  dialog: boolean;
  baby: boolean;
  speaking: boolean;
  onPick: (index: number) => void;
  soundTime: () => number | undefined;
};

function resident(button: HTMLButtonElement, index: number) {
  const slug = button.dataset.resident as AnimalSlug;
  const { size } = homes[slug];
  const svg = button.querySelector("svg")!;
  const figure = bindZooFigure(svg, slug);
  const art = slug === "fish" ? svg : button.querySelector<HTMLElement>(".island-art")!;
  const bottom = figure.bounds.bottom;
  const swims = slug === "duck" || slug === "goose" || slug === "fish";
  const flies = slug === "bee" || slug === "butterfly" || slug === "bird";
  const position = initialPosition(slug);
  button.style.width = button.style.height = size + "px";
  button.style.setProperty("--feet", bottom * 100 + "%");
  return {
    index, slug, size, bottom, button, art, figure, position,
    center: locate(slug, position), trip: null as Journey | null,
    time: 0, elapsed: 0, action: 0, wait: .2 + (index * 1.61) % (swims || flies ? 2 : 9),
    rest: swims || flies ? .65 : 4.2 + index % 6,
    visible: true,
  };
}
type Resident = ReturnType<typeof resident>;

function responding(a: Resident) {
  return a.action > 0 || (a.trip !== null && !a.trip.auto);
}

function advance(animal: Resident, dt: number, paused: boolean): Step | null {
  if (animal.action > 0) {
    const t = Math.min(1, animal.action + dt / Math.min(3.2, zooActs[animal.slug].seconds));
    animal.action = t === 1 ? 0 : t;
    // Greetings stay in the clearing. Jumping animals also flex their legs.
    const phase = t * 2;
    return {
      action: t, point: animal.position, progress: t, phase, stride: 0,
      walking: animal.slug === "rabbit" ? Math.sin(phase * Math.PI) ** 2 : 0,
    };
  }
  if (!animal.trip && !paused && (animal.wait -= dt) <= 0) {
    animal.trip = planRoam(animal.slug, animal.position);
    animal.elapsed = 0;
  }
  if (!animal.trip) return null;
  if (!paused || !animal.trip.auto) animal.elapsed += dt;
  const step = islandStep(animal.slug, animal.trip, animal.elapsed);
  animal.position = step.point;
  if (step.progress === 1) {
    animal.trip = null;
    animal.wait = animal.rest;
  }
  return step;
}

export function createIsland(field: HTMLElement, setOverview: (fit: boolean) => void) {
  paintIsland(field.querySelector("canvas")!);
  const drawRiver = riverSurface(field.querySelector<HTMLCanvasElement>(".island-river")!);
  const animals = Array.from(field.querySelectorAll<HTMLButtonElement>("[data-resident]"), resident);
  const plus = field.parentElement!.querySelector<HTMLButtonElement>(".island-zoom button")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let options: Options;
  let selected: Resident | undefined;
  let guide: Resident | undefined;
  let view: Camera, screen: Screen;
  let fit: boolean | undefined;
  let frame = 0, last = 0;

  function updateView(next: Camera, size: Screen) {
    view = next;
    screen = size;
    const full = view.scale === overview(screen);
    const atLimit = view.scale === zoomLimit(screen, Infinity);
    if (plus.disabled !== atLimit) plus.disabled = atLimit;
    if (fit !== full) {
      fit = full;
      setOverview(full);
    }
    let candidate: Resident | undefined, nearest = Infinity;
    for (const animal of animals) {
      const dx = (animal.center.x - view.x) * view.scale;
      const dy = (animal.center.y - view.y) * view.scale;
      const radius = animal.size * view.scale * .6;
      animal.visible = Math.abs(dx) < screen.width / 2 + radius && Math.abs(dy) < screen.height / 2 + radius;
      if (Math.abs(dx) > screen.width / 2 - 39 || Math.abs(dy) > screen.height / 2 - 96) continue;
      const distance = Math.hypot(dx, dy) - (animal === guide ? 40 : 0);
      if (distance < nearest) {
        nearest = distance;
        candidate = animal;
      }
    }
    if (!options?.baby || options.speaking || options.paused || options.dialog) candidate = undefined;
    if (guide !== candidate) {
      if (guide) delete guide.button.dataset.guide;
      guide = candidate;
      if (guide) guide.button.dataset.guide = "true";
    }
  }

  function paint(dt: number) {
    const paused = reduced.matches || options.paused;
    const sound = options.soundTime();
    for (const animal of animals) {
      // A greeting is still available while paused. Only its recipient
      // should animate, not every other resident in the background.
      if (paused && dt > 0 && !responding(animal)) continue;
      animal.time += dt;
      const step = advance(animal, dt, paused);
      const { button, art, size, bottom, slug, position, figure } = animal;
      const { x, y } = locate(slug, position);
      const top = y - bottom * size;
      animal.center = { x, y: top + size * .5 };
      // The position stays current offscreen. Only visible SVG joints need painting.
      button.style.transform = `translate(${x - size / 2}px,${top}px)`;
      if (!animal.visible && dt > 0 && !paused) continue;
      const sample = figure.draw(animal.time, step, position, animal === selected ? sound : undefined);
      if (slug === "fish") {
        // Pitch into the current about the middle of the body. The marker
        // and water stay level while the head and tail turn underneath.
        const trip = animal.trip;
        const flow = trip ? Math.sign(trip.to.depth - trip.from.depth) : 0;
        const angle = .4 * sample.angle + .38 * flow * (step?.walking ?? 0) * (2 * sample.pose.turn - 1);
        art.style.transform = `rotate(${angle}rad)`;
        drawRiver(animal.center, size, animal.time, sample.pose.turn, angle, step?.action ?? 0);
        continue;
      }
      art.style.transform = `translateY(${-sample.lift * size}px) rotate(${sample.angle}rad)`;
      animal.center.y -= sample.lift * size;
    }
    updateView(view, screen);
  }

  function tick(now: number) {
    frame = 0;
    if (document.hidden || options.dialog || reduced.matches) return;
    if (!last || now - last >= 32) {
      paint(last ? Math.min(.08, (now - last) / 1000) : 0);
      last = now;
    }
    if (!options.paused || animals.some(responding)) frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (options.dialog || document.hidden) camera.cancelGesture();
    paint(0);
    if (!reduced.matches && !options.dialog && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function motionChanged() {
    if (reduced.matches) {
      for (const a of animals) {
        a.trip = null;
        a.action = 0;
        if (a.slug === "frog") a.position.x = Math.round(a.position.x);
      }
    }
    sync();
  }
  function travel(a: Resident, point?: Point) {
    const trip = planRoam(a.slug, a.position, point);
    trip.auto = false;
    a.action = a.elapsed = 0;
    if (reduced.matches) {
      a.position = trip.to;
      a.trip = null;
    } else a.trip = trip;
  }
  function focusAnimal(a: Resident) {
    camera.frame(size => animalCamera(size, a.slug, a.center));
  }
  function greet(index: number, focus = false) {
    const a = animals[index];
    if (selected && selected !== a && reduced.matches) selected.action = 0;
    if (selected) {
      delete selected.button.dataset.current;
      selected.button.removeAttribute("aria-current");
    }
    selected = a;
    a.button.dataset.current = "true";
    a.button.setAttribute("aria-current", "true");
    const radius = a.size * view.scale / 2;
    const clipped = (x: number, y: number) =>
      Math.abs(x - view.x) * view.scale + radius > screen.width / 2 ||
      Math.abs(y - view.y) * view.scale + radius > screen.height / 2 - 64;
    const outside = a.slug === "frog"
      ? pads.some(pad => clipped(pad.x, pad.y - (a.bottom - .5) * a.size))
      : clipped(a.center.x, a.center.y);
    if (focus || radius < 24 || (!fit && outside)) focusAnimal(a);
    if (a.slug === "frog") {
      if (!a.trip) travel(a);
      else a.trip.auto = false;
    } else {
      a.trip = null;
      a.action = reduced.matches ? .45 : .001;
      a.wait = a.rest;
    }
    options.onPick(index);
    paint(0);
    if (!reduced.matches && !frame) frame = requestAnimationFrame(tick);
  }
  function pick(point: Point, scale: number) {
    let hit: Resident | undefined, closest: Resident | undefined;
    let best = Infinity, near = Infinity;
    for (const a of animals) {
      const dx = Math.abs(a.center.x - point.x), dy = Math.abs(a.center.y - point.y);
      const radius = Math.max((options.baby ? 25 : 21) / scale, a.size * .5);
      const distance = Math.hypot(dx, dy);
      if (dx <= radius && dy <= radius && distance < best) {
        best = distance;
        hit = a;
      }
      if (distance < near) {
        closest = a;
        near = distance;
      }
    }
    return () => {
      if (hit) return greet(hit.index);
      if (fit) return camera.focus(point);
      if (!closest || near > closest.size * 1.55) return;
      // A tap near an animal invites it over, within its own habitat.
      travel(closest, { x: point.x, y: point.y + (closest.bottom - .5) * closest.size });
      paint(0);
      if (!reduced.matches && !frame) frame = requestAnimationFrame(tick);
    };
  }

  const camera = islandCamera(field, reduced, updateView, pick);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", motionChanged);
  return {
    configure(next: Options) {
      const changed = !options || next.paused !== options.paused || next.dialog !== options.dialog;
      options = next;
      if (changed) sync();
      else updateView(view, screen);
    },
    greet,
    focus(index: number) { focusAnimal(animals[index]); },
    toggle() {
      if (!fit) camera.fit();
      else if (selected) focusAnimal(selected);
      else camera.frame(pondCamera);
    },
    zoom: camera.zoom,
    dispose() {
      camera.dispose();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", motionChanged);
    },
  };
}
