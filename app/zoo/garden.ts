import { project, type View } from "../valley/motion";
import { bloom, gradient, oval, path, place, stroke, type Brush } from "./paint";

// The butterfly hovers above the same two flowers that the bee dips into.
// Both the background and the pollen use the bee's projected mouth position.
export const flowerStops = {
  bee: [{ x: .31, depth: .78 }, { x: .69, depth: .65 }],
  butterfly: [{ x: .25, depth: .59 }, { x: .75, depth: .46 }],
} as const;

export function nectarFlower(view: View, side: -1 | 1) {
  const { cx, base, size } = project(view, flowerStops.bee[side === -1 ? 0 : 1], true);
  // Keep the garden at its original scale and meet the dipping bee at the top petals.
  const radius = .114 * size / (view.bounds.scale ?? 1);
  const petalTop = base - .164 * size;
  return { x: cx + side * .31 * size, y: petalTop + radius, radius };
}

const petals = {
  rose: ["#e34e7b", "#ff81a2", "#ffcccb"],
  daisy: ["#ffba65", "#fff3cf", "#ffffff"],
  gold: ["#f28029", "#ffbd31", "#ffec79"],
  lilac: ["#8457be", "#bd95f6", "#f2dfff"],
  coral: ["#ec5642", "#ff8660", "#ffcf8a"],
} as const;
type Flower = keyof typeof petals;
const mix: Flower[] = ["daisy", "gold", "rose", "lilac", "coral"];
const tau = 2 * Math.PI;

function blossom(c: Brush, kind: Flower) {
  const [edge, main, light] = petals[kind];
  const count = kind === "daisy" ? 10 : kind === "gold" ? 9 : kind === "lilac" ? 5 : 7;
  const width = count > 8 ? .233 : .333;
  for (let i = 0; i < count; i++) {
    const a = (i + .25) * tau / count;
    const dx = Math.cos(a), dy = Math.sin(a);
    oval(c, dx * .57, dy * .57 + .055, .45, width, edge, a);
    oval(c, dx * .57, dy * .57, .44, width, main, a);
    oval(c, dx * .725 + dy * width * .42, dy * .725 - dx * width * .42, .19, width * .18, light, a);
    oval(c, dx * .415, dy * .415, .18, width * .15, edge, a);
  }
  oval(c, 0, .03, .415, .41, edge);
  oval(c, 0, 0, .352, .352, kind === "gold" ? "#ba562d" : "#f69328");
  oval(c, -.022, -.06, .31, .267, kind === "gold" ? "#eb7a27" : "#ffcf39");
  for (const [x, y] of [[-.16,-.09],[0,-.183],[.13,-.04],[-.02,.06]]) oval(c, x, y, .05, .05, "#fff4a6");
}

function leaf(c: Brush, x: number, y: number, size: number, angle: number, night: boolean) {
  place(c, x, y, size, () => {
    path(c, "M0 0Q-1.1-.44-.16-1.82Q.81-.89 0 0", night ? "#176650" : "#33894e");
    path(c, "M0 0Q-.03-1-.16-1.82Q.81-.89 0 0", night ? "#459663" : "#88c843");
  }, angle);
}

// A clump is arranged in flower radii, with the largest blossom at (0, 0).
// Draw every stem before the petals so no stem cuts across a flower face.
function clump(c: Brush, night: boolean, main: Flower, small: boolean) {
  const flowers: [number, number, number, Flower][] = small ? [
    [-2.8, .16, .64, main], [-1.4, .38, .54, "daisy"], [-.92, -.79, .56, main],
    [1.17, -.22, .67, "daisy"], [1.97, 1.06, .4, main], [-1.99, 1.36, .49, main],
    [.64, 1.36, .46, main], [-.62, 1.7, .36, "daisy"], [0, .42, .81, main],
  ] : [
    [-2.48, -.41, .58, "daisy"], [-1.23, -.92, .48, "lilac"], [-1.73, .63, .73, "gold"],
    [1.12, .8, .56, "daisy"], [1.92, 1.4, .36, "lilac"], [-.89, 1.49, .49, "coral"],
    [.32, 1.81, .36, "gold"], [-2.73, 1.44, .47, "rose"], [0, 0, 1, main],
  ];
  oval(c, -.45, 2.58, 3.26, .42, "#174d3e40");
  oval(c, -.45, 2.17, 2.82, .62, night ? "#246347" : "#509937");
  for (let i = 0; i < 15; i++) {
    leaf(c, -2.94 + i * .34, 2.56 + .2 * Math.sin(i * 2), .55 + (i * .37) % .82, Math.sin(i * 7) * .94, night);
  }
  // Tall spikes tucked behind the broad flowers.
  if (!small) {
    for (const [x, angle] of [[-1.74, -.23], [-1.17, .15]]) {
      place(c, x, 1.95, angle < 0 ? 1 : .83, () => {
        stroke(c, "M0 0Q.13-2.1 0-4.15", night ? "#428a5a" : "#59a54a", .082);
        for (let i = 0; i < 9; i++) {
          const sign = i % 2 ? 1 : -1;
          const s = .25 - i * .017;
          oval(c, sign * s * .58, -2.51 - i * .21, s, s * .65,
            i > 5 ? "#efd2ff" : i % 2 ? "#c595f1" : "#9670d7", -sign * .88);
        }
      }, angle);
    }
  }
  for (const [x, y, r] of flowers) {
    place(c, x, y, 1, () => {
      const h = 2.57 - y;
      const bend = x < 0 ? .22 : -.18;
      stroke(c, `M0 0Q${bend * h} ${h * .45} ${bend} ${h}`, night ? "#237653" : "#4a963b", .08 + r * .053);
      leaf(c, bend, h * .72, .33 + r * .32, -1.02, night);
      leaf(c, bend, h * .86, .42 + r * .38, 1, night);
    });
  }
  for (const [x, y, r, kind] of flowers) {
    place(c, x, y, r, () => blossom(c, kind), x * .8);
  }
  for (let i = 0; i < 9; i++) leaf(c, -2.67 + i * .56, 2.68 + .16 * Math.sin(i * 4), .33, i % 2 ? -.78 : .89, night);
}

// Cached landscape layers. Keep the two sides distinct and stable across redraws.
export function paintGarden(field: Brush, front: Brush, view: View, w: number, horizon: number, night: boolean) {
  const { width, height: h, floor } = view;
  const span = h - horizon;
  const r = nectarFlower(view, -1).radius;
  let seed = 351;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const tint = (day: string, dusk: string) => night ? dusk : day;

  // Low waves of wildflowers recede towards the hills.
  for (let row = 0; row < 3; row++) {
    const curve = (x: number) => horizon + span * (-.024 + row * .089 + (.022 + row * .012) * Math.sin(x * 7 + row * 2.4));
    const count = Math.round(w / r * .92);
    field.fillStyle = row === 2
      ? gradient(field, horizon + .1 * span, h, tint("#91d256", "#508967"), tint("#80c955", "#3e7e62"), tint("#46ad64", "#21584b"))
      : row === 0 ? tint("#b7de62", "#639368") : tint("#a4d755", "#578c60");
    field.beginPath();
    field.moveTo(0, h);
    for (let i = 0; i <= 60; i++) field.lineTo(w * i / 60, curve(i / 60));
    field.lineTo(w, h);
    field.fill();
    field.save();
    field.globalAlpha = .59 + row * .1;
    for (let i = 0; i < count; i++) {
      const x = random(), y = curve(x) + random() * span * .075;
      const s = r * (.048 + .028 * row) * (.65 + random() * .65);
      const kind = mix[(row + Math.floor(x * 7)) % mix.length];
      for (let j = 0; j < 5; j++) {
        const a = x * w + (random() - .5) * r * 1.6, b = y + random() * s * 4;
        oval(field, a, b + s, s * 1.5, s * .7, "#3575357a");
        if (row === 2) bloom(field, a, b, s * .59, petals[kind][1]);
        else oval(field, a, b, s, s * .81, petals[kind][j % 2 ? 1 : 2]);
      }
    }
    field.restore();
  }
  // Small pockets leave a quieter space behind the flying insect.
  for (let i = 0; i < w / r * 2; i++) {
    const x = random() * w, y = horizon + span * (.24 + random() * .69);
    const s = (.11 + random() * .12) * r;
    oval(field, x + 5 * s, y + s * 1.9, 1.47 * s, .16 * s, "#d6ed8b33");
    if (Math.abs(x / w - .5) < .21 && y < horizon + .68 * span && i % 2) continue;
    oval(field, x, y, 3 * s, .48 * s, "#34794752");
    for (let k = -1; k <= 1; k++) {
      leaf(field, x, y, s, k * .93, night);
      if (i % 3 === 0) bloom(field, x + k * s, y - (1.54 - Math.abs(k) * .65) * s,
        s * .4, petals[mix[i % mix.length]][2]);
    }
  }
  // Smaller side beds behind the two flowers within reach.
  const bed = (x: number, y: number, scale: number, side: number, kind: Flower) => {
    place(field, x, y, scale * r, () => {
      field.scale(-side, 1);
      clump(field, night, kind, scale < 1);
    });
  };
  for (const side of [-1, 1] as const) {
    const { x, y } = nectarFlower(view, side);
    const edge = side < 0 ? 0 : w;
    bed(edge - side * (side < 0 ? .145 : .19) * w, horizon + span * (side < 0 ? .29 : .226),
      side < 0 ? .59 : .45, side, side < 0 ? "coral" : "rose");
    bed(edge - side * .057 * w, y - r * .81, .86, -side, side < 0 ? "lilac" : "gold");
    bed(x + (w - width) / 2, y, 1, side, side < 0 ? "rose" : "coral");
  }

  // A lower ribbon of leaves and flowers slides in front of the field,
  // below the insects' flight area, even on a short landscape screen.
  const bank = (x: number) => Math.max(floor + r, h - r * (1.55 + 1.5 * Math.cos(tau * x)));
  const count = Math.ceil(w / (r * .52));
  front.fillStyle = tint("#469d52", "#205e4c");
  front.beginPath();
  front.moveTo(0, h);
  for (let i = 0; i <= count; i++) front.lineTo(i / count * w, bank(i / count));
  front.lineTo(w, h);
  front.fill();
  for (let i = 0; i <= count; i++) {
    const x = i / count, y = bank(x);
    leaf(front, x * w, y + .85 * r, (.6 + .46 * random()) * r, (random() - .5) * 2.3, night);
  }
  for (let i = 0; i <= count; i++) {
    const x = i / count, y = bank(x);
    const s = (.43 + random() * .32) * r;
    leaf(front, x * w, y + r * 1.4, s, (random() - .5) * 1.7, night);
    if (i % 3 === 1) {
      place(front, x * w, y + random() * .72 * r, s, () => blossom(front, mix[i % mix.length]), i);
    }
  }
}
