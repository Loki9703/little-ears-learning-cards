import type { AnimalSlug } from "../animalMotion";
import { tapSlop } from "../play/touch";
import { createFireworkAudio, flightTime } from "./fireworkAudio";
import { burstFrame, drawing, lightHits, lightTargets, samplePath, skyOrder } from "./lights";
import { fireworks, twilight, type Burst } from "./nightPaint";
import type { Region } from "./places";
import { distance } from "./railway";
import type { createIsland } from "./stage";
import { createTouchAudio } from "./touchAudio";
import type { Point, Screen } from "./world";

type Options = {
  area: Region; show: boolean; lit: AnimalSlug[]; complete: boolean;
  paused: boolean; audible: boolean; dialog: boolean;
  reveal: (ids: AnimalSlug[]) => void;
  onPlay: () => void;
};
type Hand = { id: number; line: Point[]; ids: AnimalSlug[]; moved: boolean };
type Launch = { delay?: number; auto?: boolean; sketch?: ReturnType<typeof drawing> };

export function createNight(root: HTMLElement, stage: { current: ReturnType<typeof createIsland> | null }, initial: Options) {
  let options = initial;
  const { area, show } = initial;
  const canvas = root.querySelector("canvas")!;
  const c = canvas.getContext("2d")!;
  const nodes = new Map(Array.from(root.querySelectorAll<HTMLButtonElement>("[data-light]"),
    node => [node.dataset.light as AnimalSlug, node] as const));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const audio = createTouchAudio();
  const rockets = createFireworkAudio();
  let size: Screen = { width: 0, height: 0 };
  let frame = 0, last = 0, time = 0, step = 0;
  let design = area, hand: Hand | undefined;
  let bursts: Burst[] = [];
  const usable = () => !options.dialog && !document.hidden;
  const still = () => options.paused || reduced.matches;
  // Pausing automatic play still allows a tap to move an animal. Follow
  // its last few frames so the star stays beside it on the new lily pad.
  const active = () => !still() || stage.current?.moving || (!show && stage.current?.animating);
  const targets = () => lightTargets(stage.current?.players() ?? [], area, size);
  function sound(burst: Burst, auto: boolean) {
    if (options.audible && usable() && !(auto && still())) {
      void rockets.play(auto, () => still() ? 0 : burst.age + flightTime);
    }
  }
  function add(at: Point, id: Region, { delay = 0, sketch, auto = false }: Launch = {}) {
    const bounds = burstFrame(size, sketch ?? at, sketch ? sketch.radius * 1.18 : 0);
    const burst = { ...bounds, area: id, shape: sketch?.shape, age: still() ? .9 : -flightTime - delay };
    bursts.push(burst);
    if (bursts.length > (still() ? 1 : 6)) bursts.shift();
    if (!delay) sound(burst, auto);
  }
  function fanfare() {
    const { width, height } = size;
    add({ x: width * .5, y: height * .35 }, area, { auto: true });
    if (!show || still()) return;
    const index = skyOrder.indexOf(area);
    for (let i = 1; i < (options.complete ? 5 : 3); i++) {
      add({ x: width * (i % 2 ? .23 : .77), y: height * (i < 3 ? .66 : .29) },
        skyOrder[(index + i) % skyOrder.length], { delay: i * flightTime * .85 });
    }
  }
  function draw(dt: number) {
    if (!still()) time += dt;
    const friends = show ? [] : targets();
    const lit = new Set([...options.lit, ...(hand?.ids ?? [])]);
    for (const p of friends) {
      const node = nodes.get(p.slug)!;
      node.style.transform = `translate3d(${p.star.x}px,${p.star.y}px,0)`;
      if (node.style.width !== p.diameter + "px") node.style.width = p.diameter + "px";
    }
    const on = [...lit].flatMap(id => friends.filter(p => p.slug === id));
    twilight(c, size, time, show, on, friends.filter(p => !lit.has(p.slug)), hand?.line ?? []);
    bursts = bursts.filter(burst => {
      const waiting = burst.age < -flightTime;
      burst.age += dt;
      if (waiting && burst.age >= -flightTime) sound(burst, true);
      return burst.age < 2.36;
    });
    for (const burst of bursts) fireworks(c, burst, size);
  }
  function tick() {
    frame = 0;
    if (!usable()) return;
    // A frame timestamp can predate the work of mounting the entire map.
    // Start the flight clock when the first frame is actually painted.
    const now = performance.now();
    const playing = active();
    if (!playing || !last || now - last >= (hand || bursts.length || stage.current?.moving ? 15 : 32)) {
      draw(last && !still() ? (now - last) / 1000 : 0);
      last = now;
    }
    if (playing) frame = requestAnimationFrame(tick);
    else last = 0;
  }
  function refresh() {
    if (!usable()) return;
    draw(0);
    if (!frame && active()) frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    hand = undefined;
    audio.stop();
    rockets.stop();
    if (still()) {
      bursts = bursts.slice(-1);
      for (const b of bursts) b.age = .9;
    }
    refresh();
  }
  function launch(id: Region = design, at?: Point, sketch?: ReturnType<typeof drawing>) {
    if (!usable() || !show) return;
    options.onPlay();
    // Once the child takes over, drop the unlaunched part of the opening display.
    bursts = bursts.filter(b => b.age >= -flightTime);
    design = id;
    const x = [.5, .23, .77, .38, .66][step++ % 5];
    add(at ?? { x: size.width * x, y: size.height * (step % 2 ? .39 : .62) }, id, { sketch });
    refresh();
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = root;
    if (!width || !height || (size.width === width && size.height === height)) return;
    const first = !size.width;
    hand = undefined;
    size = { width, height };
    const ratio = Math.min(1.5, devicePixelRatio || 1);
    canvas.width = Math.ceil(width * ratio);
    canvas.height = Math.ceil(height * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    bursts = [];
    rockets.stop();
    if (first && show) fanfare();
    refresh();
  }
  function cancel() {
    if (!hand) return;
    hand = undefined;
    refresh();
  }
  const point = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY });
  function down(e: PointerEvent) {
    if (hand || !usable() || !e.isPrimary || e.button) return;
    const start = point(e);
    root.setPointerCapture(e.pointerId);
    hand = { id: e.pointerId, line: [start], ids: show ? [] : lightHits(targets(), start, start), moved: false };
    refresh();
  }
  function move(e: PointerEvent) {
    if (hand?.id !== e.pointerId) return;
    const end = point(e), from = hand.line.at(-1)!;
    if (distance(end, from) < (hand.moved ? 3 : tapSlop)) return;
    hand.moved = true;
    if (hand.line.length >= 168) hand.line = samplePath(hand.line, 84);
    hand.line.push(end);
    if (!show) {
      for (const id of lightHits(targets(), from, end)) {
        if (hand.ids.includes(id)) continue;
        hand.ids.push(id);
        if (options.audible) audio.play("firefly");
      }
    }
    if (still()) refresh();
  }
  function up(e: PointerEvent) {
    if (hand?.id !== e.pointerId) return;
    move(e);
    const { line, ids } = hand;
    hand = undefined;
    if (show) return launch(design, point(e), drawing(line));
    if (ids.length) options.reveal(ids);
    else add(point(e), area);
    refresh();
  }
  function key(e: KeyboardEvent) {
    if (!usable() || e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey) return;
    if ((e.key === " " || e.key === "Enter") && e.target === root) {
      e.preventDefault();
      if (e.repeat) return;
      if (show) launch();
      else {
        const id = [...nodes.keys()].find(id => !options.lit.includes(id));
        if (id) options.reveal([id]);
        else root.nextElementSibling?.querySelector<HTMLButtonElement>(".glow-show")?.click();
      }
    } else if (e.key.startsWith("Arrow")) {
      const list = show ? Array.from(root.nextElementSibling!.querySelectorAll("button")) : [...nodes.values()];
      const i = list.findIndex(el => el === document.activeElement);
      const forward = e.key === "ArrowRight" || e.key === "ArrowDown";
      list[(i < 0 ? forward ? 0 : list.length - 1 : (i + (forward ? 1 : -1) + list.length) % list.length)]
        ?.focus({ preventScroll: true });
      e.preventDefault();
    }
  }
  const events = new AbortController();
  const opts = { signal: events.signal };
  root.addEventListener("pointerdown", down, opts);
  root.addEventListener("pointermove", move, opts);
  root.addEventListener("pointerup", up, opts);
  root.addEventListener("pointercancel", cancel, opts);
  root.addEventListener("lostpointercapture", cancel, opts);
  root.addEventListener("contextmenu", e => e.preventDefault(), opts);
  document.addEventListener("pointerdown", e => {
    if (hand && e.pointerId !== hand.id) cancel();
  }, { ...opts, capture: true });
  document.addEventListener("keydown", key, opts);
  document.addEventListener("visibilitychange", sync, opts);
  window.addEventListener("blur", cancel, opts);
  reduced.addEventListener("change", sync, opts);
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  // The parent frames the court after mounting the controls. Read that
  // projection once even when animations have been disabled.
  if (!frame) frame = requestAnimationFrame(tick);
  return {
    launch,
    configure(next: Options) {
      const reset = next.dialog !== options.dialog || next.paused !== options.paused;
      const done = !show && options.lit.length < nodes.size && next.lit.length === nodes.size;
      if (!next.lit.length && options.lit.length) bursts = [];
      options = next;
      if (!options.audible) {
        audio.stop();
        rockets.stop();
      }
      if (done) fanfare();
      if (reset) sync();
      else refresh();
    },
    dispose() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      audio.dispose();
      rockets.dispose();
    },
  };
}
