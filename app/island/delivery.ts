import type { AnimalSlug } from "../animalMotion";
import { clamp, type Position } from "../valley/motion";
import { oval, path, place, type Brush } from "../zoo/paint";
import { blend, hold } from "../zoo/playPose";
import type { Character } from "./effects";
import { acceptsDrop, type Stop } from "./post";
import { greeting } from "./stories";
import type { Camera, Point, Screen } from "./world";

// Offsets from the centre, measured in body widths, facing left. The hat,
// crown and bow follow the head, while the nest and lily stay on the ground.
const anchors: Record<AnimalSlug, [x: number, y: number, size: number]> = {
  duck: [0, .19, .99], goose: [-.27, .01, .27], frog: [0, .49, .81], turtle: [.1, -.46, .66],
  fish: [-.55, .05, .41], bird: [0, .35, .82], elephant: [-.51, .42, .31], lion: [-.11, -.47, .45],
  panda: [-.14, .14, .42], bear: [.03, .23, .45], monkey: [.09, .17, .39],
  cow: [-.34, .23, .42], horse: [-.46, .04, .29], pig: [-.16, -.39, .57],
  sheep: [-.16, .12, .39], rooster: [-.34, .34, .37], dog: [-.35, .39, .35],
  cat: [-.36, .36, .39], rabbit: [-.15, .26, .42], butterfly: [-.18, .42, .39], bee: [-.24, .41, .48],
};

export function arrival(slug: AnimalSlug, t: number, facing: number, headLift: number) {
  let [x, y, size] = anchors[slug];
  let turn = 0;
  const playing = hold(t, .46, .88, 1.68, 2.65);
  if (slug === "dog" || slug === "cat") {
    x += .17 * playing * Math.cos(6 * t);
    y -= .17 * playing * Math.abs(Math.sin(6 * t));
    turn = (x + .35) * 6;
  } else if (slug === "fish") {
    y -= .5 * blend(t, .6, 3);
    size *= 1 - blend(t, 2.5, 3.2);
  } else if (slug === "elephant" || slug === "panda") {
    // Hand the seedling to the flower layer and the cane to the bear's paws.
    size *= 1 - blend(t, .56, .92);
  } else if (["horse", "cow", "monkey", "rooster", "rabbit"].includes(slug)) {
    const bite = blend(t, .9, 3);
    y -= playing * (.04 + .04 * Math.sin(t * 13));
    size *= 1 - bite;
    turn = -.16 * playing * Math.sin(t * 6);
  } else if (slug === "lion" || slug === "pig" || slug === "goose") {
    y -= headLift * 1.25;
    turn = -.08;
  }
  return { x: x * facing, y, size, turn: turn * facing };
}

export function deliveryStep(slug: AnimalSlug, point: Position, age: number) {
  const step = greeting(slug, point, clamp((age - .32) / 3));
  if (slug === "bear") return { ...step, gesture: "honey" as const };
  if (slug === "frog") step.walking = .72 * Math.sin(blend(age, .44, 1.1) * Math.PI);
  return step;
}

export const stillTime = (slug: AnimalSlug) => slug === "turtle" ? 2.78 : 1.54;

export function dress(sprite: HTMLElement, a: Character, slug: AnimalSlug, lift: number, angle: number) {
  const pose = arrival(slug, 5.4, a.facing, a.headLift);
  const x = pose.x * Math.cos(angle) - pose.y * Math.sin(angle);
  const y = pose.y * Math.cos(angle) + pose.x * Math.sin(angle) - lift;
  sprite.style.transform = "translate(" + x * 100 + "%," + y * 100 + "%) scale(" + pose.size
    + ") rotate(" + (pose.turn + angle) + "rad)";
}

export type Parcel = {
  stop: Stop;
  age: number;
  hand?: Point;
  from: Point;
  assist: boolean;
  sprite: HTMLElement;
};

export function screenPosition(point: Point, view: Camera, screen: Screen) {
  return { x: screen.width / 2 + (point.x - view.x) * view.scale, y: screen.height / 2 + (point.y - view.y) * view.scale };
}

export function inReach(p: Point, a: Character, view: Camera, screen: Screen) {
  return acceptsDrop(p, screenPosition(a.center, view, screen), a.size * view.scale);
}

function hearts(c: Brush, x: number, y: number, width: number, t: number) {
  for (let i = 0; i < 7; i++) {
    const f = (t - .32 - i * .12) / 1.46;
    if (f < 0 || f > 1) continue;
    const s = i % 2 === 0 ? 1 : -1;
    const dx = s * (width * .3 + Math.sin(f * Math.PI) * (22 + i % 3 * 9));
    const size = Math.sin(f * Math.PI) * clamp(width / 95, .84, 1.4);
    place(c, x + dx, y - f * (width * .57 + 45), size, () => {
      if (i % 3 === 0) path(c, "M0-13Q1-2 10 0Q2 2 0 13Q-2 2-10 0Q-2-2 0-13", "#fff5a8");
      else {
        path(c, "M0 10C-20-3-6-14 0-6C6-14 20-3 0 10", i % 2 ? "#ff627f" : "#ff9464");
        c.lineWidth = 1.7;
        c.strokeStyle = "#fffbe5";
        c.stroke();
      }
    }, s * .26);
  }
}

// Draw in CSS pixels after the map effects pass. The loose SVG is the very
// same art as the tray item and remains sharp when the pointer lifts.
export function drawDelivery(c: Brush, parcel: Parcel, a: Character, view: Camera, screen: Screen, time: number) {
  const { age, from, hand, sprite } = parcel;
  const pos = screenPosition(a.center, view, screen);
  const body = a.size * view.scale;
  const highlight = hand && inReach(hand, a, view, screen);
  const start = hand ?? from;
  if (age < 0 && (hand || parcel.assist)) {
    const dx = pos.x - start.x, dy = pos.y - start.y;
    const count = Math.ceil(Math.hypot(dx, dy) / 18);
    for (let i = 1; i < count; i++) {
      const f = (i + (time * 1.72) % 1) / count;
      if (f > 1 - (body * .48) / (count * 18)) continue;
      oval(c, start.x + dx * f, start.y + dy * f - 54 * f * (1 - f), 4.8, 4.8, "#fffde8");
      c.lineWidth = 1.35;
      c.strokeStyle = "#cb7831";
      c.stroke();
    }
    c.beginPath();
    c.arc(pos.x, pos.y, Math.max(body * .57, 30) + 3 * Math.sin(time * 4), 0, Math.PI * 2);
    c.lineWidth = highlight ? 7 : 4;
    c.strokeStyle = highlight ? "#72fff6" : "#fffab0";
    c.stroke();
  }
  const hide = !hand && age < 0;
  if (sprite.hidden !== hide) sprite.hidden = hide;
  if (hide) return;
  if (parcel.stop.slug === "duck") sprite.style.clipPath = age > .46
    ? "polygon(0 0, 10% 0, 24% 50%, 76% 50%, 90% 0, 100% 0, 100% 100%, 0 100%)" : "";
  else if (sprite.style.clipPath) sprite.style.clipPath = "";
  const f = blend(age, 0, .53);
  const pose = arrival(parcel.stop.slug, age, a.facing, a.headLift);
  const x = start.x + (pos.x + pose.x * body - start.x) * f;
  const lift = clamp(Math.hypot(pos.x - start.x, pos.y - start.y) * .23, 12, 88);
  const y = start.y + (pos.y + pose.y * body - start.y) * f - 4 * f * (1 - f) * lift;
  const scale = (hand ? highlight ? .59 : .66 : .6) * (1 - f) + pose.size * body / 100 * f;
  const rotation = pose.turn + .26 * Math.sin(2 * Math.PI * f);
  sprite.style.transform = "translate3d(" + x + "px," + y + "px,0) scale(" + scale + ") rotate(" + rotation + "rad)";
  if (age >= 0) hearts(c, pos.x, pos.y, body, age);
}
