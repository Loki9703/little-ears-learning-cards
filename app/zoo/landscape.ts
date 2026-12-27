import { shoreline, type View } from "../valley/motion";
import type { Habitat } from "./motion";
import { paintWoods } from "./woodland";
import { paintGarden } from "./garden";
import type { TreeLayout } from "./monkey";
import { paintMonkeyTree } from "./monkeyTree";
import { bloom, gradient, lily, oval, path, place, stroke, type Brush } from "./paint";

// Split the sky into two shallow layers, so its bright landmarks can fade
// independently without repainting the landscape on each animation frame.
export function paintZoo(layers: HTMLCanvasElement[], view: View, night: boolean, habitat: Habitat,
  climbTree?: TreeLayout) {
  const { width, height: h } = view;
  const high = habitat === "sky";
  const w = width * 1.08, horizon = high ? h : h * shoreline(width, h);
  const px = Math.min(2, window.devicePixelRatio || 1, 2048 / w, 2048 / h);
  const unit = Math.min(w / 745, horizon / 234, h / 510);
  const pond = habitat === "pond", dry = habitat === "savanna", grove = habitat === "bamboo";
  const color = (day: string, dusk: string) => night ? dusk : day;
  let seed = 913;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function plane(i: number, height = h) {
    const canvas = layers[i];
    canvas.width = Math.round(w * px);
    canvas.height = Math.round(height * px);
    canvas.style.height = height + "px";
    const c = canvas.getContext("2d")!;
    c.scale(px, px);
    return c;
  }
  const skyHeight = Math.ceil(horizon + 2);
  const sky = plane(0, habitat === "aquarium" ? h : skyHeight);
  const landmarks = plane(1, habitat === "aquarium" ? 1 : skyHeight);
  const field = plane(2), front = plane(3);
  const draw = (c: Brush, x: number, y: number, scale: number, fn: () => void) => place(c, w * x, y, scale * unit, fn);
  function bank(c: Brush, y: number, height: number, d: string, fill: string | CanvasGradient) {
    c.save();
    c.translate(0, y);
    c.scale(w / 1000, height / 100);
    path(c, d + " V110 H-10Z", fill);
    c.restore();
  }
  function shrub(c: Brush, x: number, y: number, scale: number, base: string, tip: string) {
    draw(c, x, y, scale, () => {
      for (let i = 0; i < 7; i++) {
        const dy = 16 * Math.sin(i / 6 * Math.PI);
        const r = 13 + random() * 11;
        oval(c, i * 14 - 42, -dy, r, r, base);
        oval(c, i * 14 - 42, -dy - r * .24, r * .8, r * .7, tip);
      }
    });
  }
  function reeds(c: Brush, x: number, y: number, scale: number, aqua = false) {
    draw(c, x, y, scale, () => {
      for (let i = 0; i < 8; i++) {
        const turn = (i - 3.5) * .29 + random() * .2;
        const a = aqua ? color("#249c94", "#167887") : color("#38875a", "#246258");
        const b = aqua ? color("#6dd4a4", "#53b4a4") : color("#86bd47", "#499064");
        place(c, 0, 0, .5 + random() * .65, () => {
          path(c, "M0 0Q-30 -38 -3 -90Q17 -45 0 0", i % 2 ? a : b);
          path(c, "M0 0Q-10 -41 -3 -90Q17 -45 0 0", i % 2 ? b : a);
        }, turn);
      }
    });
  }
  function twigs(c: Brush, x: number, y: number, scale: number) {
    draw(c, x, y, scale, () => {
      for (let i = -2; i < 3; i++) {
        const base = i * 16;
        place(c, base, 0, .81 + random() * .39, () => {
          stroke(c, "M0 0V-206", color("#438b51", "#185651"), 10);
          stroke(c, "M-2 0V-206", color("#a5cf65", "#58976e"), 3);
          for (let k = 1; k <= 5; k++) {
            const dy = -39 * k;
            stroke(c, `M-5 ${dy}h10`, color("#d2de79", "#84b271"), 2.4);
            if ((i + k) % 2) {
              for (let n = 0; n < 5; n++) {
                const a = (i % 2 ? 3.2 : -.7) + .28 * n;
                oval(c, Math.cos(a) * 27, dy + Math.sin(a) * 21, 24, 4.8, n % 2 ? color("#8ac749", "#408368") : color("#407e46", "#1d6154"), a);
              }
            }
          }
        }, i * .1);
      }
    });
  }
  function tree(c: Brush, x: number, y: number, scale: number) {
    draw(c, x, y, scale, () => {
      path(c, "M-24 2Q-6 -34 -13 -79L-49 -115L-43 -119L-8 -98L0 -150L13 -145L11 -96L42 -125L48 -116L14 -76Q9 -28 26 2Z", color("#915939", "#473447"));
      path(c, "M-22 1Q-6 -35 -13 -79L-47 -116L-6 -86Q5 -62 -7 0Z", color("#bf8350", "#685059"));
      const leaf = dry ? ["#818c40", "#aabb4c", "#d4d364"] : ["#318552", "#69ae4d", "#a2d35b"];
      if (dry) c.scale(1.22, .6);
      for (const [dx, dy, size] of [[0,-140,1.43],[-54,-114,.88],[49,-113,.85],[-14,-113,1.05]]) {
        shrub(c, dx / w, dy - (dry ? 69 : 0), size / unit, color(leaf[0], "#20534e"), color(leaf[1], "#357366"));
      }
      if (!dry) for (let i = 0; i < 20; i++) {
        oval(c, random() * 113 - 57, -175 + random() * 66, 4, 2, color(leaf[2], "#588861"), random() * 3);
      }
    });
  }

  if (habitat === "aquarium") {
    sky.fillStyle = gradient(sky, 0, h, color("#9cefe5", "#2486a2"), color("#39bad5", "#125785"), color("#2269a3", "#112e59"));
    sky.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      const x = random() * w, b = random() * w * .1;
      path(sky, `M${x} 0h${b}L${x - .23 * h + b * 2} ${h}h${-b * 2}Z`, gradient(sky, 0, h * .77, "#dbffed33", "#dbffed00"));
    }
    for (let i = 0; i < 76; i++) {
      const x = random() * w, y = random() * h, r = unit * (1 + random() * 6);
      if (y < h * .18) oval(sky, x, y, r * 8, 1.3, "#ecfff970");
      else {
        oval(sky, x, y, r, r, "#dbffff27");
        oval(sky, x - r * .28, y - r * .42, r * .36, r * .18, "#e8ffffa3", -.5);
      }
    }
    bank(field, h * .64, h * .36, "M-10 26Q214 15 309 46T640 50Q849 36 1010 20", color("#19949f", "#105574"));
    bank(field, h * .71, h * .29, "M-10 47Q195 15 436 38T1010 27", color("#eac783", "#57768b"));
    for (let i = 0; i < 70; i++) oval(field, random() * w, (.88 + random() * .12) * h, random() * 7, 1.7, "#fffcd64d");
    for (const x of [.046, .905, .972, .11]) {
      reeds(field, x, h * .87, 1.66, true);
      draw(field, x, h * .89, 1.18, () => {
        const branch = "M0 0Q-18 -34 -8 -70M-6 -20Q23 -24 23 -53M-9 -39Q-41 -39 -35 -60";
        stroke(field, branch, "#c35063", 12);
        stroke(field, branch, "#ff9882", 7);
      });
      reeds(front, x, h * 1.04, 1.16, true);
    }
    return;
  }

  // Sky and distant hills.
  sky.fillStyle = gradient(sky, 0, horizon, color(dry ? "#ffcc86" : "#77d8ee", "#1d355d"),
    color(dry ? "#ffdfa3" : "#b6ebf4", "#506e95"), color("#fff6cf", dry ? "#eb966b" : "#d7aac1"));
  sky.fillRect(0, 0, w, h);
  if (night) for (let i = 0; i < 38; i++) {
    oval(sky, random() * w, random() * horizon * .81, random() * 1.4 + .55, 1.2, "#fffccbba");
  }
  const tall = h > width * 1.2;
  const discY = high ? h * (h < 600 || tall ? .285 : .215)
    : tall ? Math.max(144, horizon * .54) : horizon * (h < 480 ? .56 : .43);
  draw(landmarks, high ? .788 : habitat === "grove" ? .576 : grove ? .694 : tall ? .719 : .704, discY, high ? .97 : tall && h < 640 ? .69 : .84, () => {
    const glow = landmarks.createRadialGradient(0, 0, 18, 0, 0, 100);
    glow.addColorStop(0, "#fff49480");
    glow.addColorStop(1, "#fff5c000");
    oval(landmarks, 0, 0, 100, 100, glow);
    oval(landmarks, 0, 0, 32, 32, "#fffac833");
    oval(landmarks, 0, 0, 26, 26, gradient(landmarks, -26, 26, "#fffee2", color("#ffdc69", "#ffc480")));
    if (night) {
      if (high) landmarks.globalCompositeOperation = "destination-out";
      oval(landmarks, 9, -4, 22.5, 22.5, "#40597f");
    }
  });
  if (high) {
    // The bird flies above the distant ridges. Only the lower clouds and
    // treetops share the faster foreground parallax.
    const cloud = (c: Brush, x: number, y: number, scale: number, alpha: number) => {
      draw(c, x, h * y, scale, () => {
        c.globalAlpha = alpha;
        path(c, "M-77 3Q-77-9-53-8Q-51-25-29-21C-17-55 29-51 33-21Q60-24 63-6Q86-4 80 4Q57 10 0 9Q-66 10-77 3Z",
          gradient(c,-43,10,color("#fffdf3","#ffebcd"),color("#fffef9","#bcc5e2"),color("#d7f0ff","#99abd2")));
        oval(c, -52, 15, 21, 1.6, color("#ffffff","#d6e0ff"));
        oval(c, 56, 12, 9, 1.3, color("#ffffff","#d6e0ff"));
      });
    };
    cloud(sky, .17, .265, .91, .64);
    cloud(sky, .59, .34, .48, .36);
    cloud(sky, .87, .47, .83, .53);
    cloud(sky, .31, .55, .52, .37);
    cloud(field, .063, .605, 1.37, .8);
    cloud(field, .94, .69, 1.5, .84);
    cloud(field, .55, .742, .91, .71);
    if (night) for (const [x, y, s] of [[.29,.35,.74],[.65,.2,.5],[.75,.57,.65],[.13,.45,.42]]) {
      draw(sky, x, h * y, s, () => path(sky, "M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9", "#fff4ca"));
    }
    bank(field, 0, h, "M-10 82Q89 72 190 78T371 79Q471 72 602 80T806 79Q926 71 1010 78", color("#93cfc4","#5e719d"));
    bank(field, 0, h, "M-10 77Q98 79 203 86T490 84Q666 75 766 82T1010 81", color("#64b9ac","#405b82"));
    bank(front, 0, h, "M-10 86Q108 80 257 89T583 92Q716 92 860 85T1010 87", color("#489885","#294c65"));
    for (let i = 0; i <= 23; i++) {
      const x = i / 23;
      const y = h * (.92 + .062 * Math.sin(Math.PI * x));
      shrub(front, x, y, .72 + random() * .58, color("#377f64","#203e50"), color("#61ac68","#2f605a"));
    }
    bank(front, 0, h, "M-10 91Q510 101 1010 91", color("#377f64","#203e50"));
    return;
  }
  for (const [x, y, s] of [[.17,.46,.88],[.34,.32,.48],[.9,.5,.64]]) {
    draw(sky, x, horizon * y, s, () => {
      path(sky,"M-67 3Q-66 -8 -46 -7Q-42 -24 -21 -19C-13 -50 36 -39 37 -16Q63 -16 62 -2Q89 8 50 7H-55Z", color("#fffdf2e0", "#ffffff29"));
      oval(sky, 46, 14, 23, 1.9, color("#fffef6ce", "#ffffff26"));
    });
  }
  bank(sky, 0, horizon, "M-10 75Q100 40 254 77T530 75Q637 60 734 72Q851 47 1010 57", color(dry ? "#eab16c" : "#8ec6ae", "#526388"));
  bank(sky, 0, horizon, "M-10 76Q139 60 307 83Q498 97 604 80T1010 78", color(dry ? "#db9b54" : "#78bb79", "#37596a"));
  for (let i = 0; i < 27; i++) shrub(sky, i / 26, horizon * (.945 - .039 * Math.sin(i)), .46 + random() * .43, color(dry ? "#9b9942" : "#5ba86b","#28595a"), color(dry ? "#bfb749" : "#86c169","#387261"));
  if (habitat === "meadow") {
    // Timber pavilion with a striped canopy and tiny pennant.
    draw(landmarks, .155, horizon * .949, .64, () => {
      landmarks.globalAlpha = .83;
      stroke(landmarks, "M0 -66V-107", color("#915c42", "#513e52"), 3);
      path(landmarks, "M1 -106L26 -99L1 -91Z", "#f7ae39");
      path(landmarks,"M-42 -3V-54H42V-3Z",color("#ffd386","#b77a53"));
      path(landmarks,"M-11 -3V-28a11 11 0 0 1 22 0V-3",color("#975d3b","#523e4a"));
      for (const x of [-28,28]) {
        oval(landmarks, x, -25, 8, 10, "#ffe3a2");
        oval(landmarks, x, -25, 6, 8, color("#7acac8","#ffbd52"));
      }
      for (let i = 0; i < 7; i++) {
        const x = i * 15 - 52.5;
        path(landmarks,`M${x} -51L${x * .14} -86H${(x + 15) * .14}L${x + 15} -51Q${x + 7.5} -37 ${x} -51Z`,
          i % 2 ? color("#fff8d5","#f0bf80") : color("#e96b4b","#b55150"));
      }
      oval(landmarks, 0, -86, 8, 4, "#e89740");
    });
  }
  if (habitat === "forest" || habitat === "grove") {
    paintWoods(field, front, view, w, horizon, night, habitat === "grove");
    return;
  }
  if (habitat === "garden") {
    for (const x of [.03, .97]) tree(field, x, horizon + unit * 10, .88);
    paintGarden(field, front, view, w, horizon, night);
    return;
  }
  field.fillStyle = pond
    ? gradient(field, horizon, h, color("#60cabc","#367f91"),color("#91e3e3","#49789a"),color("#47afce","#254f79"))
    : gradient(field, horizon, h, color(dry ? "#e6bd69" : "#9ace60","#477b59"),color(dry ? "#f9da85" : "#d5e782","#658c59"),color(dry ? "#daab58" : "#8fcb61","#305848"));
  field.fillRect(0, horizon - 2, w, h);
  if (pond) {
    for (let i = 0; i < 78; i++) {
      oval(field, random() * w, horizon + random() * (h - horizon), random() * 35 + 3, .6 + random(), "#ecfff96e");
    }
    for (const [x, y, scale] of [[.12,.26,.85],[.9,.17,.6],[.15,.78,1.4],[.84,.69,1.16],[.77,.81,.69],[.82,.12,.43]]) {
      const base = horizon + y * (h - horizon), r = scale * unit * 40;
      lily(field, x * w, base, r, !night);
      if (scale > .74) bloom(field, x * w - r * .23, base - r * .28, r * .17, "#ffb7cd");
    }
  } else {
    bank(field, horizon, h - horizon, "M-10 26Q201 26 432 11Q554 3 477 0H597Q685 5 534 14Q435 21 702 25Q881 26 1010 18V75Q809 62 659 84Q463 99 237 77Q81 65 -10 78", gradient(field, 0, 100, color("#e8cd80", "#8a8058"),color("#ffe6ae", "#ab9167"),color("#f3d58d", "#887851")));
    for (let i = 0; i < 136; i++) {
      const x = random(), y = random();
      oval(field, x * w, horizon + y * (h - horizon), (1 + y) * random() * 7, y * 1.5, i % 2 ? "#fffae45c" : "#8b6b322c");
    }
    for (let i = 0; i < 67; i++) {
      const x = random(), y = random();
      if (x > .16 && x < .84 && y < .76) continue;
      draw(field, x, horizon + y * (h - horizon), .55 + y * .64, () =>
        path(field,"M0 0Q-7 -8 -11 -7Q-8 -9 -3 -7L-5 -12Q2 -9 0 -3Q6 -10 9 -9L4 0Z",color("#6caa4b9c","#2c654983")));
    }
  }
  if (grove) {
    for (const x of [.03,.12,.89,.965]) twigs(field,x,horizon + unit * 3,.76 + random() * .33);
  } else {
    tree(field, .048, horizon + unit * 8, .9);
    tree(field, .943, horizon + unit * 8, 1.02);
    if (dry) tree(field,.205,horizon - unit * 12,.48);
  }
  if (!dry && !pond && !grove) {
    const bark = color("#b17843","#67505a");
    for (const [a,b] of [[.068,.208],[.792,.932]]) {
      for (const y of [-18,-7]) {
        stroke(field,`M${w * a} ${horizon + y * unit}H${w * b}`,bark,6 * unit);
        stroke(field,`M${w * a} ${horizon + (y - 1) * unit}H${w * b}`,color("#efbd79","#a57661"),2 * unit);
      }
      for (let i = 0; i <= 4; i++) draw(field, a + i * (b - a) / 4, horizon + 2, .9, () => {
        path(field,"M-5 0V-25L0 -31L5 -25V0Z",bark);
        path(field,"M-5 -2V-25L0 -31V-2Z",color("#e4a567","#90685c"));
      });
    }
  }
  for (const side of [0,1]) {
    for (let i = 0; i < 4; i++) {
      const x = Math.abs(side - .045 * i);
      shrub(field, x, horizon + .008 * h, .92 - .13 * i, color("#408951","#205344"), color("#84ba44","#397555"));
      shrub(front, x, h * (.929 + .036 * i), 1.19 - .08 * i, color("#2f885d","#163e3d"), color("#63a94a","#285d47"));
    }
    for (let i = 0; i < 6; i++) {
      const x = Math.abs(side - .04 * i);
      reeds(front, x, h * (.971 + .025 * i), 1.19 - .095 * i, pond);
      draw(front, x, h * (.892 + .024 * i), .85 + random() * .38, () => {
        bloom(front, 0, 0, 7.5, i % 2 ? "#ff9c9f" : "#fff9cf");
        bloom(front, 13, 11, 5.4, "#ffcb70");
      });
    }
  }
  if (climbTree) {
    field.translate((w - width) / 2, 0);
    paintMonkeyTree(field, climbTree, night);
  }
}
