import { oval, place, type Brush } from "../zoo/paint";
import { riverPath, riverX } from "./scenery";
import type { Point } from "./world";

// Only the reach between the two bridges needs a moving foreground.
export const riverWindow = { left: 1212, top: 440, width: 352, height: 344 };

function bubble(c: Brush, x: number, y: number, radius: number) {
  oval(c, x, y, radius, radius, "#c1faff42");
  c.strokeStyle = "#edffffe6";
  c.lineWidth = 1.4;
  c.stroke();
  oval(c, x - radius * .32, y - radius * .44, radius * .36, radius * .19, "#fff", -.46);
}

export function riverSurface(canvas: HTMLCanvasElement) {
  const { left, top, width, height } = riverWindow;
  const ratio = 1.5;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const c = canvas.getContext("2d")!;
  c.scale(ratio, ratio);
  c.translate(-left, -top);
  c.clip(new Path2D(riverPath(top, top + height, 14)));
  c.lineCap = "round";

  function glint(x: number, y: number, length: number, wave: number, line: number, color: string) {
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + length * .35, y - wave, x + length * .7, y + wave, x + length, y - 2);
    c.strokeStyle = color;
    c.lineWidth = line;
    c.stroke();
  }

  return (center: Point, size: number, time: number, turn: number, angle: number, action: number) => {
    c.clearRect(left, top, width, height);
    // Reflections drift independently of the fish and pass over its back.
    for (let i = 0; i < 7; i++) {
      const phase = time * .86 + i * 3.8;
      const y = top + 18 + i * 50 + 10 * Math.sin(phase);
      const x = riverX(y) - 88 + (i * 69) % 112 + 10 * Math.cos(phase);
      const length = 68 + 28 * Math.sin(phase);
      // Keep bright streaks away from the face and selection marker.
      const dy = (y - center.y) / size;
      c.globalAlpha = Math.min(1, Math.abs(dy) * 3, Math.abs(dy + .6) * 5) ** 2;
      glint(x, y, length, 8, 7, "#c8ffff30");
      glint(x + 7, y - 2, length * .44, 4, 2.1, "#f4ffff82");
      if (i % 2) glint(x + length * .76, y + 7, 18, 2, 2, "#ebffff77");
    }
    c.globalAlpha = 1;
    place(c, center.x, center.y, size / 128, () => {
      // The head moves towards the middle of the artwork during a turn.
      const pivot = Math.sin(Math.PI * turn);
      const side = turn > .5 ? 1 : -1;
      const nose = side * (64 - 17) * (1 - pivot) * (1 - .3 * pivot);
      const mouthX = nose * Math.cos(angle) - 9 * Math.sin(angle);
      const mouthY = nose * Math.sin(angle) + 9 * Math.cos(angle);
      // The lower fin dips into a broken wave. Its crest stays below the
      // mouth even when the swimmer pitches down into the next bend.
      const sway = Math.sin(time * 2.8);
      const crest = Math.max(26 + 3 * sway, mouthY + 14);
      glint(-77, crest, 136, 10, 10, "#80e4f561");
      glint(-72, crest - 1, 48 + 6 * sway, 5, 3, "#ebffffc7");
      glint(-5, crest + 6, 65, -5, 3, "#d6ffffbe");
      glint(49, crest - 4, 21 - 5 * sway, 3, 2, "#efffffad");

      for (let i = 0; i < 6; i++) {
        const f = action * 2.8 - i * .24 - (i >= 3 ? .6 : 0);
        if (f <= 0 || f >= 1) continue;
        const drift = (1 - (1 - f) ** 8) * (22 + 6 * Math.sin(6 * f + 3 * i));
        c.globalAlpha = Math.min(1, f * 12, (1 - f) * 5);
        bubble(c, mouthX + side * drift, mouthY - f * 87, 2 + (i * 2 % 3) + 4 * f);
      }
    });
  };
}
