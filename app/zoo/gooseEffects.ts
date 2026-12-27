import { billPoint, easeBetween, gooseFrame, type GooseFrame } from "../animals/gooseMotion";
import { clamp } from "../valley/motion";
import { gooseActions, type GooseStep, type GooseVisitor } from "./goose";
import { oval, path, place, stroke, type Brush } from "./paint";

const tau = Math.PI * 2;
const waterline = 104;

function ring(c: Brush, x: number, t: number, radius: number) {
  if (t <= 0 || t >= 1) return;
  c.save();
  c.globalAlpha = 1 - t * t;
  c.strokeStyle = "#EDFFFA";
  c.lineWidth = .93;
  c.beginPath();
  c.ellipse(x, waterline, 2 + radius * t, 1 + radius * t * .19, 0, 0, tau);
  c.stroke();
  c.restore();
}

// Once a drop separates it keeps the bill's position at release, even
// while the goose is lifting its head to swallow.
const drops = [[.611, 1], [.656, .71]].map(([release, radius]) => {
  const tip = billPoint(gooseFrame("drink", release), -31, 7);
  const height = waterline - tip.y - 2.9 * radius;
  return { release, radius, tip, height, duration: Math.sqrt(height / 1960) / gooseActions.drink.seconds };
});
const dropShape = "M0-3.1C-.41-1.25-1.85-.65-1.85 1C-1.85 3.1 1.85 3.1 1.85 1C1.85-.5 .45-1.25 0-3.1Z";

function drink(c: Brush, frame: GooseFrame) {
  const { t } = frame;
  ring(c, -27, (t - .328) / .28, 19);
  ring(c, -27, (t - .424) / .26, 26);
  if (t <= .536) return;
  for (const { release, radius, tip, height, duration } of drops) {
    const { x, y } = t < release ? billPoint(frame, -31, 7) : tip;
    const fall = (t - release) / duration;
    if (fall >= 1) {
      ring(c, x - 1.1, (t - release - duration) / .145, radius * 14);
      continue;
    }
    place(c, x - 1.1, y + 2.9 * radius + height * clamp(fall) ** 2, radius * easeBetween(t, .536, .582), () => {
      path(c, dropShape, "#50CADF");
      stroke(c, dropShape, "#EFFFFB", .44);
      oval(c, -.64, .68, .52, .85, "#FFF", .46);
    });
  }
}

function feather(c: Brush, t: number) {
  const f = (t - .661) / .31;
  if (f <= 0 || f >= 1) return;
  c.globalAlpha = 1 - easeBetween(f, .65, 1);
  place(c, 97 + 27 * f + 3 * Math.sin(f * tau), 56 - 31 * Math.sin(f * Math.PI * .86), .94 * easeBetween(f, 0, .22), () => {
    path(c, "M0 0C-5-4-7-12 3-17Q9-17 7-10L4-7L7-8Q6-1 0 0Z", "#FFFEF2");
    stroke(c, "M0 2Q-2-4 3-12M.4-6L-1-9M.4-6L4-8", "#ABD5EB", .85);
  }, .5 + f * 1.65 + .34 * Math.sin(f * tau));
}

function butterfly(c: Brush, visitor: GooseVisitor) {
  const { x, y, roll, width, opacity } = visitor;
  c.globalAlpha = opacity;
  place(c, x, y, 1.04, () => {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side * width, 1);
      path(c, "M0-1C.8-5 5-15 11-12C16-10 11-3 7-2C12-1 11 6 6 6C3 6 .6 3 0-1Z", "#763DA5");
      path(c, "M1-1C2-6 7-13 10-11C14-9 9-3 6-2C10-1 9 4 6 4C3 4 2 2 1-1Z", "#D079EB");
      path(c, "M1-1Q3-6 7-7Q9-5 6-3L2-1Q7-2 7 1Q6 4 1-1Z", "#FFAFD8");
      oval(c, 9, -8, 1.6, 1.85, "#FFF3A6", .6);
      oval(c, 6.7, -5.6, .67, .96, "#FFF");
      oval(c, 5.9, 1.5, .89, .89, "#FFF3A6");
      c.restore();
    }
    stroke(c, "M-.5-4Q-1-7-3.5-8M.5-4Q1-7 3.5-8", "#40204D", .7);
    oval(c, -3.5, -8, .7, .7, "#502358");
    oval(c, 3.5, -8, .7, .7, "#502358");
    oval(c, 0, -.5, 1.35, 3.64, "#542357");
    oval(c, 0, -4.3, 1.86, 1.85, "#542357");
    oval(c, -.67, -4.9, .56, .5, "#FFF4C6");
  }, roll);
}

export function drawGooseGesture(c: Brush, frame: NonNullable<GooseStep["goose"]>, cx: number,
  base: number, size: number, mirror: number) {
  place(c, cx, base, size / 128, () => {
    c.scale(mirror, 1);
    c.translate(-64, -waterline);
    if (frame.action === "drink") drink(c, frame);
    else if (frame.action === "preen") feather(c, frame.t);
    else if (frame.visitor) butterfly(c, frame.visitor);
  });
}
