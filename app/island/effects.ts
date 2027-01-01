import type { AnimalSlug } from "../animalMotion";
import { trunkDrop } from "../animals/joints";
import type { Settings } from "../play/useFamily";
import { blend, hold } from "../zoo/playPose";
import { oval, path, place, stroke, type Brush } from "../zoo/paint";
import { drawDelivery, type Parcel } from "./delivery";
import { toys } from "./places";
import { pads, paintRotor } from "./scenery";
import { drawShore } from "./shore";
import { applePose, ballPose, type Story, type StoryId } from "./stories";
import { drawWonders, moonlight, type Wonders } from "./wonders";
import type { Camera, Point, Screen } from "./world";

export type Character = {
  center: Point; size: number; bottom: number; asleep: boolean; riding: boolean;
  accent: number; mouth: number; facing: number; action: number; headLift: number;
};
export type IslandLight = { night: boolean; weather: Settings["weather"]; rainbow: number; relay?: boolean };
const tau = Math.PI * 2;
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const landing = (a: Character) => a.center.y + a.size * (a.bottom - .5);

function ring(c: Brush, x: number, y: number, radius: number, f: number) {
  if (f < 0 || f >= 1) return;
  c.save();
  c.globalAlpha *= (1 - f) * .84;
  c.strokeStyle = "#eeffff";
  c.lineWidth = 4 - 2 * f;
  c.beginPath();
  c.ellipse(x, y, 12 + radius * f, 5 + radius * .43 * f, 0, 0, tau);
  c.stroke();
  c.restore();
}

function flower(c: Brush, x: number, y: number, open: number, pink: boolean) {
  place(c, x, y, 1, () => {
    path(c, "M-4 4L-3 36H4V4Z", "#328251");
    path(c, "M1 35Q-36 33-32 16Q-4 13 1 35M1 35Q13 12 32 15Q32 34 1 35", "#479849");
    for (let j = -2; j <= 2; j++) {
      place(c, 0, 0, 1, () => {
        path(c, "M0 0Q-27-8 0-44Q26-7 0 0", pink ? j % 2 ? "#ff76aa" : "#ffbecf" : j % 2 ? "#fa7542" : "#ffba48");
        path(c, "M-4-11Q-11-20 0-37Q-4-23-4-11", "#fff8d8a8");
      }, j * (.21 + .5 * open));
    }
    oval(c, 0, -5, 11, 7, "#fff19a");
  });
}

function apple(c: Brush, x: number, y: number, size: number) {
  place(c, x, y, size, () => {
    stroke(c, "M0 -10Q0-23 6-26", "#77422e", 4);
    path(c, "M2-17Q-1-31-17-27Q-17-15 2-17", "#93da4b");
    path(c, "M0-12C-30-26-24 20-6 18Q0 16 7 18C22 20 29-24 0-12", "#bc4136");
    path(c, "M0-12C-30-26-23 14-6 14Q0 11 7 14C18 15 28-24 0-12", "#ff6250");
    oval(c, -10, -6, 3, 5, "#ffdfbd", .44);
  });
}

function garden(c: Brush, age: (key: StoryId) => number, story: Story | null, hasBall: boolean) {
  const t = age("apple");
  const { x, y, bite } = applePose(story);
  const sway = Math.sin(t * 18) * hold(t, 0, .07, .4, .75);
  apple(c, 651 + 4 * sway, 739, .81);
  apple(c, 721 + 3 * sway, 726, .72);
  apple(c, x, y, (1 - bite) * 1.15);
  if (bite > 0) apple(c, 684, 765, 1.15 * blend(t, 3.72, 4.54));
  flower(c, toys.bloom.x, toys.bloom.y + 11, .56 + .51 * hold(age("bloom"), 0, .8, 3, 4), true);
  if (hasBall) return;
  const ball = ballPose(story);
  oval(c, ball.x, ball.base + 25, 23, 6, "#76543249");
  place(c, ball.x, ball.y, 1, () => {
    oval(c, 0, 0, 26, 26, "#f35646");
    path(c, "M-25-8Q-2-24 24-10L26 4Q3-11-26 5Z", "#fff9d2");
    path(c, "M-24 7Q0-6 25 7Q16 25 2 25Q-15 26-24 7", "#36b5d2");
    oval(c, -9, -16, 7, 4, "#ffffffa3", -.3);
  }, ball.turn);
}

function bamboo(c: Brush, age: (key: StoryId) => number) {
  const banana = age("banana"), t = age("bamboo");
  const bunch = 1 - hold(banana, 2.35, 2.85, 4.51, 4.98);
  stroke(c, "M1810 486Q1776 504 1785 548T1782 611", "#628536", 9);
  stroke(c, "M1810 486Q1776 504 1785 548T1782 611", "#b5cf54", 4);
  place(c, toys.banana.x, toys.banana.y, bunch, () => {
    for (let j = 0; j < 3; j++) {
      place(c, 0, -15, 1, () => {
        path(c, "M0 -6Q6 35-38 29Q-12 17-10-7Z", "#d59528");
        path(c, "M-2 -6Q2 30-38 29Q-15 18-10-7Z", "#ffe04e");
        stroke(c, "M-6-5L-7-11", "#775333", 5);
      }, j * -.48);
    }
  }, .37);
  for (let i = 0; i < 9; i++) {
    const f = (t - i * .14) / 1.6;
    if (f < 0 || f > 1) continue;
    place(c, mix(1850, 1745, f) + 52 * Math.sin(f * 5 + i), 243 + 211 * f + i * 3,
      1 - blend(f, .65, 1), () => path(c, "M-22 1Q-2-19 22-1Q3 14-22 1", i % 2 ? "#31964a" : "#bee74e"), 3 * f + i);
  }
}

function spray(c: Brush, e: Character, time: number, seedling: boolean) {
  const f = seedling ? blend(time, 1, 2.05) : hold(time, 1, 2.05, 4.72, 5.35);
  const end = seedling ? { x: e.center.x - e.size * .51 * e.facing, y: e.center.y + e.size * .42 } : toys.bud;
  place(c, end.x, end.y + 8, seedling ? blend(time, .53, .94) : 1, () => flower(c, 0, 0, f, false));
  if (time > 3.2) return;
  // Match the very same pivot and trunk joint as the elephant SVG.
  const angle = -e.accent * Math.PI / 2, u = e.size / 128;
  const x = e.center.x + (-10 - 47 * Math.cos(angle) - 11 * Math.sin(angle)) * u * e.facing;
  const y = e.center.y + (56 + trunkDrop(e) - 64 - 47 * Math.sin(angle) + 11 * Math.cos(angle)) * u;
  for (let i = 0; i < 38; i++) {
    const v = (time - .39 - i * .054) / .78;
    if (v < 0 || v > 1) continue;
    const arc = 96 + 20 * Math.sin(i * 21);
    const dx = end.x + 18 * Math.cos(i * 18) - x;
    const dy = end.y - 9 - y;
    oval(c, x + dx * v, y + dy * v - 4 * v * (1 - v) * arc, 5, 9,
      i % 3 ? "#4dcaf2" : "#e5ffff", Math.atan2(-dx, dy - 4 * arc * (1 - 2 * v)));
  }
}

export function ducklings(duck: Character, time: number) {
  if (time > 5.1) return [];
  const k = hold(time, 0, .7, 4.26, 5.1);
  return [0, 1].map(i => ({
    x: mix(1012 + 72 * i, duck.center.x + 97 + i * 66, k),
    y: landing(duck) + 6 + 7 * Math.sin(time * 4 + i) - i * 14, k,
  }));
}

function pond(c: Brush, duck: Character, goose: Character, time: number, story: Story | null) {
  const lotus = story?.id === "lotus" ? story.elapsed : 100;
  for (const swimmer of [duck, goose]) {
    if (swimmer.riding) continue;
    for (let i = 0; i < 2; i++) {
      const f = (time * .69 + i * .5) % 1;
      const w = swimmer.size * .35;
      c.save();
      c.globalAlpha = (1 - f) * .63;
      c.strokeStyle = "#e2fffa";
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(swimmer.center.x, landing(swimmer), w + 42 * f, 9 + 16 * f, 0, .06, Math.PI - .06);
      c.stroke();
      c.restore();
    }
  }
  if (story?.id === "parade") {
    for (const { x, y, k } of ducklings(duck, story.elapsed)) {
      place(c, x, y, .61 * k, () => {
        oval(c, 0, 1, 49, 10, "#dffff9b3");
        path(c, "M-32-3Q-45-41 9-29L41-42Q39-3 18-2Z", "#ffd945");
        oval(c, 4, -15, 24, 10, "#ffb92e", -.24);
        oval(c, -20, -45, 25, 24, "#ffe462");
        oval(c, -42, -38, 13, 6, "#f37f25");
        oval(c, -29, -46, 5, 6, "#523728");
        oval(c, -30, -49, 2, 2, "#fff");
      });
    }
  }
  place(c, toys.lotus.x, 581, 1, () => {
    const open = .52 + .29 * hold(lotus, 0, .74, 1.5, 2.95);
    for (let i = -2; i <= 2; i++) place(c, 0, 0, 1, () =>
      path(c, "M0 3Q-24-13 0-41Q24-10 0 3", i % 2 ? "#ff74a5" : "#ffbedc"), i * open);
    oval(c, 0, -4, 13, 7, "#ffe479");
  });
  if (story?.id !== "lotus") return;
  const pad = pads[story.actors.get("frog")!.from.x];
  for (let i = 0; i < 3; i++) {
    ring(c, 872, 582, 82, (lotus - i * .15) / 1.12);
    const v = (lotus - .68 - .15 * i) / .79;
    ring(c, mix(950, pad.x, v), mix(680, pad.y, v), 41, v);
    const target = pads[pad === pads[0] ? 1 : 0];
    ring(c, target.x, target.y, 74, (lotus - 2.1 - i * .14) / .96);
  }
}

function landscape(c: Brush, time: number, light: IslandLight) {
  if (light.night) {
    for (const [cx, cy] of [[295, 227], [871, 289], [165, 679]]) {
      const glow = c.createRadialGradient(cx, cy, 6, cx, cy, 61);
      glow.addColorStop(0, "#ffe178b8"); glow.addColorStop(1, "#ffd95000");
      oval(c, cx, cy, 61, 61, glow);
      oval(c, cx, cy, 12, 12, "#fff5a4");
    }
    for (let i = 0; i < 38; i++) {
      const cx = 230 + (i * 631) % 1655 + Math.cos(time * .71 + i) * 24;
      const cy = 311 + (i * 293) % 741 + Math.sin(time * .91 + i) * 22;
      const r = 1.5 + .88 * Math.sin(time * 2 + i);
      oval(c, cx, cy, r * 5, r * 5, "#fff76542");
      oval(c, cx, cy, r * 1.7, r * 1.7, "#fff7a9");
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const cx = (time * 14 + i * 837 + 580) % 2450 - 180, cy = i === 1 ? 1181 : 88;
      for (let j = -2; j <= 2; j++) oval(c, cx + j * 39, cy + j * j * 6, 49, 35 - j * j * 4, "#ffffff99");
    }
  }
  for (const [tx, ty] of [[614, 189], [677, 766], [1804, 517], [1529, 174], [1854, 729], [1056, 1058], [192, 789]]) {
    const swing = Math.sin(time * 1.4 + tx);
    for (let i = -1; i <= 1; i++) {
      const snow = light.weather === "snow";
      oval(c, tx + i * 19 + swing * 3, ty + i * i * 7, snow ? 17 : 12, snow ? 8 : 5,
        snow ? "#efffff" : i ? "#b6e555" : "#78c658", i * .48 + swing * .23);
    }
  }
  if (light.weather === "rain") {
    for (let i = 0; i < 10; i++) ring(c, 845 + (i * 91) % 345, 586 + (i * 73) % 154, 22, (time * 1.3 + i * .33) % 1);
  }
}

// Only a viewport-sized transparent canvas is cleared. The detailed terrain
// stays cached, and coordinates follow the same pan/pinch as the SVG rigs.
export function islandEffects(canvas: HTMLCanvasElement, residents: Map<AnimalSlug, Character>, wonders: Wonders) {
  const c = canvas.getContext("2d")!;
  const rainbow = canvas.parentElement!.querySelector<SVGSVGElement>(".island-rainbow")!;
  const blades = canvas.parentElement!.querySelector<HTMLCanvasElement>(".island-rotor")!;
  paintRotor(blades);
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  return (view: Camera, screen: Screen, time: number, light: IslandLight, story: Story | null, parcel: Parcel | null) => {
    const width = Math.ceil(screen.width * ratio), height = Math.ceil(screen.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width; canvas.height = height;
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, width, height);
    const scale = view.scale * ratio;
    c.setTransform(scale, 0, 0, scale, width / 2 - view.x * scale, height / 2 - view.y * scale);
    const age = (id: StoryId) => story?.id === id ? story.elapsed : 100;
    if (!light.night && light.rainbow > 0) {
      const unit = Math.min(screen.width * .32, screen.height * .19) / (100 * view.scale);
      const left = view.x - 120 * unit;
      const top = view.y - screen.height * .12 / view.scale - 108 * unit;
      rainbow.style.transform = `translate(${left}px,${top}px) scale(${unit})`;
      rainbow.style.opacity = String(hold(light.rainbow, 0, 1.4, 8, 10) * .91);
    } else if (rainbow.style.opacity) rainbow.style.opacity = "";
    landscape(c, time, light);
    if (Math.abs(view.x - toys.mill.x) < screen.width / (2 * view.scale) + 110) {
      const angle = time * (light.weather === "rain" ? .54 : .26) + tau * 2 * blend(age("mill"), 0, 3.75);
      blades.style.rotate = angle + "rad";
    }
    const bell = age("bell");
    place(c, toys.bell.x, toys.bell.y, 1, () => {
      oval(c, 0, 14, 14, 14, "#934623"); oval(c, 0, -24, 10, 12, "#e89b23");
      path(c, "M-25 6Q-18 0-18-11Q-18-29 0-29Q18-29 18-11Q18 0 25 6Z", "#ffc632");
      oval(c, -7, -14, 5, 9, "#fff39e", .3); oval(c, 0, 7, 28, 6, "#ffad17");
    }, .56 * Math.sin(bell * 14) * hold(bell, 0, .16, 1.81, 2.5));
    const halfW = screen.width / (2 * view.scale), halfH = screen.height / (2 * view.scale);
    drawShore(c, view, halfW, halfH, time, story);
    if (view.x - halfW < 830 && view.y + halfH > 640) garden(c, age, story, !!light.relay || parcel?.stop.slug === "dog");
    if (view.x + halfW > 1650 && view.y - halfH < 650) bamboo(c, age);
    if (Math.abs(view.x - 1015) < halfW + 350 && Math.abs(view.y - 670) < halfH + 240)
      pond(c, residents.get("duck")!, residents.get("goose")!, time, story);
    if (view.x + halfW > 1340 && view.y + halfH > 564) {
      const watering = parcel?.stop.slug === "elephant";
      spray(c, residents.get("elephant")!, watering ? parcel.age : age("bud"), watering);
    }
    for (const [slug, a] of residents) {
      if (a.riding) continue;
      const { x, y } = a.center;
      if (a.asleep) {
        place(c, x + a.size * .34, y - a.size * .42 + 5 * Math.sin(time * 1.6), .88, () => {
          for (const [line, color] of [[7, "#284966"], [4, "#fff9d9"]] as const)
            stroke(c, "M-11-9H5L-11 8H5M10-22H22L10-11H22", color, line);
        }, -.18);
      } else if ((slug === "lion" || slug === "rooster") && a.mouth > .15) {
        place(c, x - a.facing * a.size * .32, y - a.size * .06, -a.facing * a.size / 128, () => {
          c.globalAlpha = a.mouth;
          stroke(c, "M12-10Q20 0 12 10M21-16Q33 0 21 16", "#fffaaf", 4);
        });
      } else if ((a.action > 0 || story?.actors.has(slug)) && (slug === "cow" || slug === "pig")) {
        const role = story?.actors.get(slug)?.role;
        const progress = story && role ? (story.elapsed - role.delay) / role.seconds : a.action;
        const f = hold(progress, 0, .23, .65, 1);
        place(c, x - a.facing * a.size * .28, landing(a), f, () => {
          path(c, "M0 2Q-17-5-21-27L-4-13L2-34L7-14L26-24Q19-8 11 1Z", "#4b9c43");
          if (slug === "pig") oval(c, 4, -2, 15, 8, "#f58d38", -.34);
        });
      }
    }
    drawWonders(c, wonders);
    if (light.night && wonders.moon) {
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      moonlight(c, screen, wonders.moon);
    }
    if (parcel) {
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawDelivery(c, parcel, residents.get(parcel.stop.slug)!, view, screen, time);
    }
  };
}
