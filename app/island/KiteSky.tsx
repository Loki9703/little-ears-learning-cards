import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../valley/ExplorerControls";
import { useFamily } from "../play/useFamily";
import { oval, path, place, stroke, type Brush } from "../zoo/paint";
import { Cloud, KiteArt } from "./KiteArt";
import { kites } from "./treasure";
import type { Region } from "./places";
import type { Point } from "./world";
import { createFlight, skyLayout, type Flight } from "./wind";
import { createTouchAudio } from "./touchAudio";

type Options = {
  area: Region; paused: boolean; dialog: boolean; audible: boolean;
  next: () => void; celebrate: () => void;
};
type Puff = Point & { age: number };
const colors = ["#ff656e", "#ffb436", "#ffff74", "#6cecad", "#65c5ff", "#bb8bff"];

function ribbon(c: Brush, flight: Flight, unit: number, color: string, puffs: Puff[]) {
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(flight.kite.x, flight.kite.y);
  for (const p of flight.tail) c.lineTo(p.x, p.y);
  for (const [width, ink] of [[6, "#ffffee"], [3, color]] as const) {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke();
  }
  flight.tail.forEach(({ x, y }, i, tail) => {
    if (i % 4 !== 2) return;
    const angle = Math.atan2(tail[i-1].x - x, y - tail[i-1].y);
    place(c, x, y, unit / 112, () => {
      path(c, "M0 0L-13-8V8L13-8V8Z", colors[(i >> 2) * 2 % 5]);
      stroke(c, "M0 0L-13-8V8L13-8V8Z", "#fffde1", 1.8);
      oval(c, 0, 0, 4, 4, "#ffed86");
    }, angle);
  });
  for (const { x, y, age } of puffs) {
    const f = age / .95;
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7, r = unit * (.17 + .92 * (1 - (1-f) ** 2));
      place(c, x + Math.cos(a)*r, y + Math.sin(a)*r + f*f*unit*.45, (1-f) * unit / 100, () => {
        path(c, "M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12", colors[i%6]);
      }, a + f * 2);
    }
  }
}

function fly(root: HTMLElement, wave: number, onCatch: (ids: number[]) => void) {
  const canvas = root.querySelector("canvas")!;
  const c = canvas.getContext("2d")!;
  const sail = root.querySelector<HTMLElement>(".kite-pilot")!;
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-cloud]"));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const audio = createTouchAudio();
  let options: Options | undefined;
  let frame = 0, last = 0, time = 0;
  let layout: ReturnType<typeof skyLayout>, flight: Flight;
  let pointer: number | undefined;
  let puffs: Puff[] = [];
  function draw(dt: number) {
    if (!options) return;
    if (!options.paused) time += dt;
    const hits = flight.advance(dt, reduced.matches, time);
    if (hits.length) {
      if (!reduced.matches) puffs.push(...hits.map(i => ({ ...layout.clouds[i], age: 0 })));
      if (flight.found.size === buttons.length) options.celebrate();
      else if (options.audible) audio.play("pop");
      if (hits.some(id => document.activeElement === buttons[id])) {
        (buttons[flight.next()] ?? root.parentElement!.querySelector<HTMLElement>(".kite-wind"))?.focus({ preventScroll: true });
      }
      onCatch([...flight.found]);
    }
    puffs = puffs.filter(p => (p.age += dt) < .95);
    c.clearRect(0, 0, layout.width, layout.height);
    ribbon(c, flight, layout.unit, kites[options.area].color, puffs);
    const { x, y, tilt } = flight.kite;
    sail.style.transform = `translate3d(${x}px,${y}px,0) rotate(${tilt}rad)`;
  }
  function tick(now: number) {
    frame = 0;
    if (!options || options.dialog || document.hidden) return;
    if (!last || now - last > (flight.moving ? 12 : 32)) {
      draw(last ? Math.min(.06, (now - last)/1000) : .016);
      last = now;
    }
    if (flight.moving || puffs.length || !options.paused) frame = requestAnimationFrame(tick);
    else last = 0;
  }
  function run() {
    if (!options || options.dialog || document.hidden) return;
    if (reduced.matches) draw(0);
    else if (!frame) frame = requestAnimationFrame(tick);
  }
  function cancel() {
    pointer = undefined;
  }
  function resize() {
    const width = root.clientWidth, height = root.clientHeight;
    if (!width || !height || (layout?.width === width && layout.height === height)) return;
    cancel();
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.ceil(width*ratio);
    canvas.height = Math.ceil(height*ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    layout = skyLayout({ width, height }, wave);
    flight = createFlight(layout, flight ? [...flight.found] : []);
    root.style.setProperty("--kite-unit", layout.unit + "px");
    buttons.forEach((button, i) => {
      button.style.left = layout.clouds[i].x + "px";
      button.style.top = layout.clouds[i].y + "px";
      button.style.width = layout.radius * 2 + "px";
    });
    puffs = [];
    draw(0);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = frame = 0;
    cancel();
    audio.stop();
    if (reduced.matches) puffs = [];
    run();
  }
  function visit(id = flight.next()) {
    if (id < 0) return;
    flight.steer(layout.clouds[id]);
    run();
  }
  function steer(e: PointerEvent, start: boolean) {
    const { x, y } = root.getBoundingClientRect();
    flight.steer({ x: e.clientX - x, y: e.clientY - y }, start);
    run();
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button || pointer !== undefined || options?.dialog) return;
    root.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    const button = e.target instanceof Element && e.target.closest<HTMLElement>("[data-cloud]");
    if (button) visit(Number(button.dataset.cloud));
    else steer(e, true);
  }
  function move(e: PointerEvent) {
    if (pointer === e.pointerId) steer(e, false);
  }
  function up(e: PointerEvent) {
    if (pointer !== e.pointerId) return;
    if (e.type === "pointerup") move(e);
    cancel();
  }
  function key(e: KeyboardEvent) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || options?.dialog) return;
    const { x, y } = flight.kite;
    const d = layout.unit * .74;
    switch (e.key) {
      case "ArrowRight": flight.steer({ x: x+d, y }); break;
      case "ArrowLeft": flight.steer({ x: x-d, y }); break;
      case "ArrowUp": flight.steer({ x, y: y-d }); break;
      case "ArrowDown": flight.steer({ x, y: y+d }); break;
      default: return;
    }
    e.preventDefault();
    run();
  }
  const events = new AbortController();
  const opts = { signal: events.signal };
  document.addEventListener("pointerdown", e => {
    if (pointer !== undefined && e.pointerId !== pointer) cancel();
  }, { ...opts, capture: true });
  root.addEventListener("pointerdown", down, opts);
  root.addEventListener("pointermove", move, opts);
  root.addEventListener("pointerup", up, opts);
  root.addEventListener("pointercancel", up, opts);
  root.addEventListener("lostpointercapture", up, opts);
  root.addEventListener("contextmenu", e => e.preventDefault(), opts);
  document.addEventListener("keydown", key, opts);
  document.addEventListener("visibilitychange", sync, opts);
  window.addEventListener("blur", cancel, opts);
  reduced.addEventListener("change", sync, opts);
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  return {
    visit,
    configure(next: Options) {
      const reset = !options || next.dialog !== options.dialog || next.paused !== options.paused;
      options = next;
      if (!next.audible) audio.stop();
      if (reset) sync();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      events.abort();
      audio.dispose();
    },
  };
}

export function KiteSky(options: Options) {
  const root = useRef<HTMLDivElement>(null);
  const game = useRef<ReturnType<typeof fly> | null>(null);
  const [found, setFound] = useState<number[]>([]);
  const [wave, setWave] = useState(0);
  const { baby } = useFamily();
  const done = found.length === 3;
  const next = [0,1,2].find(i => !found.includes(i));
  useLayoutEffect(() => {
    const field = root.current!;
    game.current = fly(field, wave, setFound);
    field.focus({ preventScroll: true });
    return () => game.current?.dispose();
  }, [wave]);
  useLayoutEffect(() => game.current?.configure(options));
  return <>
    <div ref={root} className="kite-sky" role="group" tabIndex={-1} data-rainbow={done}
      aria-label="放风筝。点一朵云，或用手划过三朵云，变出彩虹。也可以按方向键。">
      {done && <svg viewBox="0 0 240 122" className="kite-rainbow" aria-hidden="true">
        {colors.map((color, i) => <path key={color} d={`M${16+i*7} 111a${104-i*7} ${104-i*7} 0 0 1 ${208-i*14} 0`}
          stroke={color} strokeWidth="8" fill="none" strokeLinecap="round"/>)}
        {[34,206].map(x => <g key={x} fill="white">
          <ellipse cx={x} cy="105" rx="32" ry="15"/><circle cx={x} cy="93" r="18"/>
        </g>)}
      </svg>}
      {[0,1,2].map(i => <button type="button" key={i} data-cloud={i} hidden={found.includes(i)}
        data-guide={baby && !options.dialog && !options.paused && next === i || undefined}
        aria-label={`穿过第${i+1}朵云`} onClick={e => { if (!e.detail) game.current?.visit(i); }}><Cloud index={i}/></button>)}
      <canvas aria-hidden="true"/>
      <span className="kite-pilot" aria-hidden="true"><KiteArt id={options.area}/></span>
    </div>
    <footer className="kite-controls">
      <button type="button" className="kite-wind" onClick={() => {
        if (!done) game.current?.visit();
        else { setFound([]); setWave(n => n + 1); }
      }}>
        <Cloud index={next ?? 0}/><span aria-live="polite">{done ? "再变彩虹" : `穿云朵 ${found.length}/3`}</span>
      </button>
      <button type="button" className="kite-more" onClick={options.next}>下一站<Icon name="right"/></button>
    </footer>
  </>;
}
