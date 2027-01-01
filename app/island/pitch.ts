import type { AnimalSlug } from "../animalMotion";
import { tapSlop } from "../play/touch";
import { oval, path, place, type Brush } from "../zoo/paint";
import { distance } from "./railway";
import { createRelay, crossed, type Court, type Player } from "./relay";
import type { createIsland } from "./stage";
import { createTouchAudio } from "./touchAudio";
import type { Point, Screen } from "./world";

type Scene = ReturnType<typeof createIsland>;
type Spark = Point & { age: number; wet: boolean; big: boolean };
type Hand = { id: number; start: Point; tip: Point; order: AnimalSlug[]; dragged: boolean; onBall: boolean };
export type PitchOptions = {
  court: Court; order: AnimalSlug[]; first?: AnimalSlug;
  paused: boolean; dialog: boolean; audible: boolean;
  receive: (id: AnimalSlug, last: boolean) => boolean;
  onPlay: () => void;
  onFinish: () => void;
};
const colors = ["#ff6588", "#ffa935", "#fff459", "#75f6b7", "#58d5ff", "#bd94ff"];
const tau = Math.PI * 2;

function burst(c: Brush, s: Spark, unit: number) {
  const f = s.age / (s.big ? 1.4 : .82);
  if (f >= 1) return;
  const r = unit * (s.big ? 6.5 : 3.1) * (1 - (1 - f) ** 3);
  c.save();
  c.globalAlpha = Math.min(1, 3 * (1 - f));
  if (s.wet) {
    oval(c, s.x, s.y + unit, r, .27 * r, "#c8ffff45");
    c.strokeStyle = "#fff";
    c.lineWidth = 3;
    c.stroke();
  }
  const n = s.big ? 26 : 12;
  for (let j = 0; j < n; j++) {
    const a = j * tau / n;
    const reach = r * (.76 + .12 * (j % 3));
    const y = s.y + Math.sin(a) * reach + unit * (f * f * 2.2 - f * 1.8);
    place(c, s.x + Math.cos(a) * reach, y, (1 - f * .47) * unit / 23, () => {
      if (s.wet && j % 2) {
        oval(c, 0, 0, 6, 7, "#66e9ff");
        c.strokeStyle = "white"; c.lineWidth = 2; c.stroke();
      } else {
        path(c, "M0-12Q2-2 10 0Q1 1 0 13Q-2 1-10 0Q-2-2 0-12", j % 2 ? "#fffef4" : colors[(j / 2) % 6]);
      }
    }, a + f * 3);
  }
  c.restore();
}

const ringRadius = (player: Player) => Math.max(20, player.size * .48);

function route(c: Brush, start: Point, targets: Player[], size: Screen, tip?: Point) {
  if (!targets.length && !tip) return;
  c.save();
  // Leave a clear window around each face, even when the line doubles back.
  c.beginPath();
  c.rect(0, 0, size.width, size.height);
  for (const p of targets) {
    const r = ringRadius(p);
    c.moveTo(p.x + r, p.y);
    c.arc(p.x, p.y, r, 0, tau);
  }
  c.clip("evenodd");
  c.lineJoin = c.lineCap = "round";
  c.beginPath();
  c.moveTo(start.x, start.y);
  for (const p of targets) c.lineTo(p.x, p.y);
  if (tip) c.lineTo(tip.x, tip.y);
  c.lineWidth = 9; c.strokeStyle = "#1681879c"; c.stroke();
  c.lineWidth = 5; c.strokeStyle = "#fff7bc"; c.setLineDash([1, 12]); c.stroke();
  c.restore();
}

function flag(c: Brush, player: Player, i: number, size: Screen) {
  const r = ringRadius(player);
  c.save();
  c.beginPath(); c.arc(player.x, player.y, r, 0, tau);
  c.lineWidth = 5; c.strokeStyle = "#ffb43c"; c.stroke();
  c.lineWidth = 2.5; c.strokeStyle = "#fffbc7"; c.stroke();
  const x = Math.max(16, Math.min(size.width - 16, player.x + r * .38));
  const top = player.y - r - 10;
  const y = top >= (size.height <= 480 ? 77 : 92) ? top : player.y + r + 10;
  oval(c, x, y, 13, 13, "#ffcc48");
  c.strokeStyle = "#fffcf4"; c.stroke();
  c.font = "bold 16px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = "#5d380b"; c.fillText(String(i + 1), x, y + .5);
  c.restore();
}

export function createPitch(root: HTMLElement, scene: Scene, initial: PitchOptions) {
  const canvas = root.querySelector("canvas")!;
  const c = canvas.getContext("2d")!;
  const sprite = root.querySelector<HTMLElement>(".relay-sprite")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const audio = createTouchAudio();
  const show = initial.court === "all";
  let options = initial;
  let size = { width: root.clientWidth, height: root.clientHeight };
  const game = createRelay(size, show);
  let sparks: Spark[] = [];
  const tail: Point[] = [];
  let hand: Hand | undefined;
  let frame = 0, last = 0, started = false, finished = false;
  const usable = () => !options.dialog && !document.hidden;
  function draw(dt: number) {
    const { width, height } = size;
    const players = scene.players();
    const player = (slug: AnimalSlug) => players.find(p => p.slug === slug)!;
    const { ball, radius } = game;
    if (!started && !scene.moving) {
      started = true;
      if (show) game.send(options.order);
      else if (initial.first && !game.moving) game.send([initial.first]);
    }
    const hits = scene.moving ? [] : game.step(players, dt, reduced.matches);
    const queue = game.aiming;
    for (const [i, target] of hits.entries()) {
      const id = typeof target === "string" ? target : undefined;
      if (id) scene.cheer([id]);
      const end = i === hits.length - 1 && !queue.length;
      const big = id ? options.receive(id, end) : false;
      const wet = id ? ["duck", "goose", "frog", "fish"].includes(id) : scene.overWater(ball);
      if (!reduced.matches) sparks.push({ x: ball.x, y: ball.y, age: 0, wet, big });
      if (options.audible && (!end || !id || show)) audio.play(wet ? "bubble" : "pop");
    }
    if (started && show && !finished && !game.moving) {
      finished = true;
      options.onFinish();
    }
    c.clearRect(0, 0, width, height);
    const flying = game.moving && !reduced.matches;
    if (flying && (!tail.length || distance(tail.at(-1)!, ball) > 2)) {
      tail.push({ x: ball.x, y: ball.y });
      if (tail.length > 16) tail.shift();
    } else if (dt) tail.shift();
    for (const [i, p] of tail.entries()) {
      const f = (i + 1) / tail.length;
      c.globalAlpha = f * .84;
      oval(c, p.x, p.y, radius * f * .66, radius * f * .66, colors[i % 6]);
    }
    c.globalAlpha = 1;
    sparks = sparks.filter(s => (s.age += dt) < (s.big ? 1.4 : .82));
    for (const s of sparks) burst(c, s, radius);
    if (show) {
      // The island itself is small in portrait mode. Trace just the hand-off
      // in progress instead of covering its animals with every prior throw.
      if (!finished && !reduced.matches && queue.length) {
        c.globalAlpha = .57;
        route(c, ball, [player(queue[0])], size);
        c.globalAlpha = 1;
      }
    } else {
      const targets = (hand?.dragged ? hand.order : queue).map(player);
      route(c, ball, targets, size, hand?.dragged ? hand.tip : undefined);
      targets.forEach((p, i) => flag(c, p, i, size));
    }
    const squash = ball.squash;
    oval(c, ball.x, ball.y + radius + ball.height, radius * (.85 + squash), radius * .18, "#11445b44");
    sprite.style.transform = `translate3d(${ball.x}px,${ball.y}px,0) scale(${1+squash},${1-squash}) rotate(${ball.angle}rad)`;
  }
  function tick(now: number) {
    frame = 0;
    if (!usable()) return;
    const dt = last ? Math.min(reduced.matches ? .2 : .075, (now - last) / 1000) : 0;
    const interval = reduced.matches ? 90 : game.moving || hand ? 12 : 32;
    if (!last || now - last >= interval) {
      draw(dt);
      last = now;
    }
    if (scene.moving || game.moving || tail.length || sparks.length ||
        (!options.paused && !reduced.matches)) frame = requestAnimationFrame(tick);
    else last = 0;
  }
  function run() {
    if (!usable()) return;
    if (reduced.matches && !show && !scene.moving) draw(0);
    else if (!frame) frame = requestAnimationFrame(tick);
  }
  function send(id: AnimalSlug) {
    if (show || !usable()) return;
    options.onPlay();
    game.send([id]);
    run();
  }
  function cancel() {
    if (!hand) return;
    hand = undefined;
    run();
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = frame = 0;
    hand = undefined;
    audio.stop();
    if (reduced.matches) {
      tail.length = 0;
      sparks = [];
    }
    run();
  }
  function resize() {
    const width = root.clientWidth, height = root.clientHeight;
    if (!width || !height) return;
    size = { width, height };
    game.resize(size);
    hand = undefined;
    sparks = [];
    tail.length = 0;
    const ratio = Math.min(1.5, devicePixelRatio || 1);
    canvas.width = Math.ceil(width * ratio);
    canvas.height = Math.ceil(height * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    sprite.style.width = game.radius * 2 + "px";
    run();
  }
  const point = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY });
  function down(e: PointerEvent) {
    if (show || !usable() || !e.isPrimary || e.button || hand) return;
    const start = point(e);
    root.setPointerCapture(e.pointerId);
    const onBall = distance(start, game.ball) <= Math.max(22, game.radius);
    hand = { id: e.pointerId, start, tip: start, order: onBall ? [] : crossed(scene.players(), start, start),
      dragged: false, onBall };
  }
  function move(e: PointerEvent) {
    if (hand?.id !== e.pointerId) return;
    const to = point(e);
    if (!hand.dragged && distance(hand.start, to) < tapSlop) return;
    hand.dragged = true;
    for (const slug of crossed(scene.players(), hand.tip, to)) {
      if (!hand.order.includes(slug)) {
        hand.order.push(slug);
        if (options.audible) audio.play("bubble");
      }
    }
    hand.tip = to;
    run();
  }
  function up(e: PointerEvent) {
    if (hand?.id !== e.pointerId) return;
    move(e);
    options.onPlay();
    const { order, tip, dragged, onBall } = hand;
    hand = undefined;
    if (onBall && !dragged && options.court !== "all") game.passAlong(options.court, options.order);
    else game.send(order.length ? order : [tip], dragged);
    run();
  }
  function key(e: KeyboardEvent) {
    if (!usable() || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
    if (options.court !== "all" && e.target === root && (e.key === " " || e.key === "Enter")) {
      e.preventDefault();
      if (!e.repeat) {
        options.onPlay();
        game.passAlong(options.court, options.order);
        run();
      }
      return;
    }
    if (!e.key.startsWith("Arrow")) return;
    const buttons = Array.from(root.nextElementSibling!.querySelectorAll("button")).filter(b => b.offsetWidth);
    const i = buttons.findIndex(b => b === document.activeElement);
    const forward = e.key === "ArrowRight" || e.key === "ArrowDown";
    const target = i < 0 ? (forward ? 0 : buttons.length - 1) : (i + (forward ? 1 : -1) + buttons.length) % buttons.length;
    buttons[target]?.focus({ preventScroll: true });
    e.preventDefault();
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
  window.addEventListener("blur", cancel, opts);
  document.addEventListener("keydown", key, opts);
  document.addEventListener("visibilitychange", sync, opts);
  reduced.addEventListener("change", sync, opts);
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  return {
    send,
    configure(next: PitchOptions) {
      const reset = next.dialog !== options.dialog || next.paused !== options.paused;
      options = next;
      if (!options.audible) audio.stop();
      if (reset) sync();
    },
    dispose() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      audio.dispose();
    },
  };
}
