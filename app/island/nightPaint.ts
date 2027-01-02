import { clamp } from "../valley/motion";
import { gradient, oval, type Brush } from "../zoo/paint";
import { blend } from "../zoo/playPose";
import { flightTime } from "./fireworkAudio";
import { designs, shapes, type lightTargets } from "./lights";
import type { Region } from "./places";
import type { Point, Screen } from "./world";

type Star = ReturnType<typeof lightTargets>[number];
export type Burst = Point & { radius: number; age: number; area: Region; shape?: Point[] };
const tau = 2 * Math.PI;
const rainbow = ["#ff708d", "#ff9d47", "#ffef72", "#77ffc3", "#6cdfff", "#d38cff", "#ff84d6"];

function glow(c: Brush, x: number, y: number, radius: number, color: string) {
  const shine = c.createRadialGradient(x, y, 0, x, y, radius);
  shine.addColorStop(0, color);
  shine.addColorStop(1, color.slice(0, 7) + "00");
  oval(c, x, y, radius, radius, shine);
}

function glint(c: Brush, x: number, y: number, r: number, ink: string) {
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r * .76, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r * .76, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fillStyle = ink;
  c.fill();
}

function path(c: Brush, points: Point[], color: string, width: number) {
  if (points.length < 2) return;
  c.beginPath();
  for (const p of points) c.lineTo(p.x, p.y);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function uncover(c: Brush, p: Point, radius: number) {
  const mask = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
  mask.addColorStop(0, "#000");
  mask.addColorStop(.51, "#000000f0");
  mask.addColorStop(1, "#00000000");
  oval(c, p.x, p.y, radius, radius, mask);
}

// The real map stays visible through the evening sky. Cut soft windows in
// this canvas, leaving the animal rigs, shading and river intact underneath.
export function twilight(c: Brush, size: Screen, time: number, show: boolean, on: Star[], off: Star[], line: Point[]) {
  const { width, height } = size;
  c.clearRect(0, 0, width, height);
  c.lineCap = c.lineJoin = "round";
  c.fillStyle = show
    ? gradient(c, 0, height, "#11134b", "#251557eb", "#202064a8", "#373898ec", "#171550")
    : gradient(c, 0, height, "#1e1859e8", "#162761a8", "#242070a8", "#20145fe0");
  c.fillRect(0, 0, width, height);
  if (show) {
    glow(c, width * .18, height * .23, width * .52, "#bd4aff62");
    glow(c, width * .87, height * .8, width * .55, "#00f5e84a");
  }
  const count = show ? 120 : 63;
  for (let i = 1; i <= count; i++) {
    const x = (width * ((i * 173) % 223) / 223) + Math.cos(time * .56 + i) * 9;
    const y = (height * ((i * i * 57) % 239) / 239) + Math.sin(time * .7 + i) * 5;
    const r = 1.3 + .8 * Math.sin(time * 2 + i * 7.7);
    if (i % 5 === 0) glint(c, x, y, 2.9 * r, "#fffbd0");
    else oval(c, x, y, r, r, i % 2 ? "#ffe69ab8" : "#bbf9ffb8");
  }
  if (!show) {
    c.save();
    path(c, on, "#ae7632a1", 6);
    c.setLineDash([2, 9]);
    path(c, on, "#fff7ad", 3);
    c.restore();
    c.globalCompositeOperation = "destination-out";
    for (const p of on) uncover(c, p, Math.max(44, p.size * .98));
    const tip = line.at(-1);
    if (tip) uncover(c, tip, 94);
    c.globalCompositeOperation = "source-over";
    for (const p of off) {
      const dx = p.x - p.star.x, dy = p.y - p.star.y;
      const ratio = Math.min(1, p.size * .31 / (Math.hypot(dx, dy) || 1));
      const point = { x: p.x - ratio * dx, y: p.y - ratio * dy };
      path(c, [point, p.star], "#fff1a292", 2);
      glow(c, p.star.x, p.star.y, p.diameter, "#ffdd617d");
    }
    for (const p of on) {
      const r = Math.max(22, p.size * .55);
      for (let i = 0; i < 6; i++) {
        const a = tau * i / 6 + time * .52;
        glint(c, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r,
          5 + Math.sin(i + time * 3) * 2, i % 2 ? "#fffbc3" : "#ffda3a");
      }
    }
  }
  if (!line.length) return;
  path(c, line, "#ffb13552", 17);
  path(c, line, "#ffcd5f", 7);
  path(c, line, "#fffce4", 3);
  const tip = line.at(-1)!;
  glow(c, tip.x, tip.y, 31, "#fff663aa");
  glint(c, tip.x, tip.y, 19, "#fff");
}

function ascent(c: Brush, { x, y, age, area }: Burst, size: Screen) {
  const t = 1 + age / flightTime;
  const height = size.height - (size.height <= 480 ? 68 : 90) - y;
  const drift = (size.width * .5 - x) * .22;
  const point = (s: number) => ({
    x: x + drift * (1 - s) + Math.sin(s * tau * 2) * (1 - s) * 4,
    y: y + height * (1 - s) * (1 - .36 * s),
  });
  const head = point(t);
  c.save();
  let end = head;
  for (let i = 1; i <= 16; i++) {
    const s = Math.max(0, t - i * .022);
    const p = point(s), f = 1 - i / 17;
    c.globalAlpha = f;
    path(c, [end, p], i < 5 ? "#fffaab" : "#ffad46", 4 * f);
    if (i % 2 === 0) {
      const dx = Math.sin(s * 74 + i) * i * .65;
      oval(c, p.x + dx, p.y, 2 * f, 2 * f, designs[area].color);
    }
    if (!s) break;
    end = p;
  }
  c.globalAlpha = 1;
  glow(c, head.x, head.y, 23, "#ffb538cf");
  glint(c, head.x, head.y, 11, "#fffdeb");
  c.restore();
}

export function fireworks(c: Brush, burst: Burst, size: Screen) {
  const { x, y, age, radius, shape, area } = burst;
  if (age < -flightTime || age > 2.36) return;
  if (age < 0) return ascent(c, burst, size);
  const points = shape ?? shapes.get(area)!;
  const tint = designs[area].color;
  const expansion = 1 - (1 - clamp(age / .81)) ** 3;
  const fade = 1 - blend(age, 1.35, 2.36);
  const gravity = Math.max(0, age - .84) ** 2 * radius * .31;
  const r = expansion * radius;
  c.save();
  c.translate(x, y + gravity);
  c.globalAlpha = fade;
  glow(c, 0, 0, radius * 1.42, tint + "64");
  const edge = points.map(p => ({ x: p.x * r, y: p.y * r }));
  const unit = clamp(radius / 87, .72, 1.65);
  c.globalAlpha = fade * blend(age, .24, .66) * (1 - blend(age, 1.14, 1.86));
  path(c, edge, tint + "99", unit * 10);
  path(c, edge, "#fff9c4", unit * 2);
  c.globalAlpha = fade;
  edge.forEach((p, i) => {
    const a = i * 2.4;
    const f = i % 3 ? .78 : 1;
    const color = shape ? rainbow[Math.floor(i / 4) % rainbow.length] : i % 3 ? tint : "#ffef95";
    const x = p.x + Math.sin(a) * gravity * .5, y = p.y + Math.cos(a) * gravity * .41;
    if (age < .72 && i % 2 === 0) {
      const k = .4 + age * .8;
      path(c, [{ x: x * k, y: y * k }, { x, y }], color + "98", 2 * unit);
    }
    const spark = unit * f * (1 + .2 * Math.sin(10 * age + a));
    oval(c, x, y, 5 * spark, 5 * spark, color + "8a");
    oval(c, x, y, 2.2 * spark, 2.2 * spark, "#fffce5");
    if (!(i % 4)) glint(c, x, y, 9 * spark, "#fff");
    const reach = (1.12 + i % 4 * .069) * r;
    if (!(i % 2)) glint(c, reach * Math.cos(a), reach * Math.sin(a), spark * 5.5, color);
  });
  if (!shape && area === "farm") {
    for (const sign of [-1, 1]) oval(c, r * .26 * sign, r * .23, 4 * unit, 5 * unit, "white");
    glint(c, 0, r * .43, 8 * unit, "#ffea7b");
  }
  c.restore();
}
