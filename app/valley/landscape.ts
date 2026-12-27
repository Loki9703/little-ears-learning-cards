import { shoreline } from "./motion";

// Render the three planes once per resize. Only their transforms change while walking.
type Paint = string | CanvasGradient;
export function paintLandscape(layers: HTMLCanvasElement[], w: number, h: number, night: boolean,
  shallows?: { base: number; size: number }) {
  const C = (day: string, dusk: string) => night ? dusk : day;
  const px = Math.min(2, window.devicePixelRatio || 1, 2048 / (w * 1.08), 2048 / h), X = w * 1.08 / 1000, Y = h / 630;
  const waterline = h * shoreline(w, h);
  const skyY = waterline / 382, groundY = (h - waterline) / (630 - 382);
  const portrait = h > w;
  let scaleY = Y;
  let detailScale = Y;
  let ctx!: CanvasRenderingContext2D;
  let seed = 88034;
  const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  function layer(i: number) {
    const el = layers[i];
    el.width = Math.round(w * 1.08 * px);
    el.height = Math.round(h * px);
    ctx = el.getContext("2d")!;
    // Keep the trees with the mountains. Scale the clearing independently.
    scaleY = i === 2 ? Y : skyY;
    detailScale = i === 2 ? Y * .87 : skyY * 1.08;
    ctx.scale(X * px, scaleY * px);
  }
  function path(d: string, color: Paint) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  }
  function line(d: string, color: Paint, width: number) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.stroke(new Path2D(d));
  }
  function oval(x: number, y: number, a: number, b: number, color: Paint, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, a, b, angle, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function grad(a: number, b: number, ...values: string[]) {
    const g = ctx.createLinearGradient(0, a, 0, b);
    values.forEach((v, i) => g.addColorStop(i / (values.length - 1), v));
    return g;
  }
  function object(x: number, y: number, s: number, draw: () => void) {
    ctx.save();
    ctx.translate(x, y);
    const u = Math.min(detailScale, X * 1.4);
    ctx.scale(s * u / X, Math.abs(s) * u / scaleY);
    draw();
    ctx.restore();
  }
  function cloud(x: number, y: number, s: number) {
    object(x, y, s, () => {
      ctx.globalAlpha = night ? .28 : .83;
      path("M-96 12 Q-100 -4 -72 -3 Q-63 -32 -34 -23 C-19 -71 46 -68 56 -22 Q88 -24 91 1 Q123 3 111 13 Q16 23 -96 12", C("#fffef3", "#8ca2ba"));
      oval(-93, 26, 29, 3, C("#fffef3", "#8ca2ba"));
      oval(98, 24, 12, 2, C("#fffef3", "#8ca2ba"));
    });
  }
  function bush(x: number, y: number, s: number, base: string, tip: string) {
    object(x, y, s, () => {
      for (let j = 0; j < 5; j++) {
        const u = j / 4, r = 24 + random() * 10;
        oval((u - .5) * 82, 6 - 20 * Math.sin(u * 3.14), r, r * (.86 + random() * .3), base);
      }
      for (let j = 0; j < 12; j++) {
        const a = (random() - .5) * 78;
        oval(a, -35 + Math.abs(a) * .5 + random() * 9, 2 + random() * 2, 3 + random() * 6, tip, (random() - .5) * 1.65);
      }
    });
  }
  function palm(x: number, y: number, s: number, far: boolean) {
    object(x, y, s, () => {
      const dark = far ? C("#5a9f84", "#28485a") : C("#20695b", "#102e37");
      const top = far ? C("#87bd80", "#365b60") : C("#6baa53", "#27524b");
      const light = far ? C("#abd27e", "#487365") : C("#afd460", "#5e8146");
      const bark = far ? C("#729b73", "#244453") : C("#996139", "#463949");
      path("M-21 0 Q-26 -90 8 -204 L21 -206 Q-5 -95 21 0 Z", bark);
      path("M-8 -2 Q-18 -89 15 -205 L21 -206 Q-3 -88 21 0 Z", far ? C("#8ab27c", "#345665") : C("#d59755", "#694750"));
      for (let k = 0; k < 7; k++) {
        const f = k / 7, b = -3 - 8 * f + 22 * f * f;
        path("M" + (b - 17 + 11 * f) + " " + (-k * 26 - 8) + "q14 10 29 -1q-17 18 -29 1", bark);
      }
      ctx.translate(16, -201);
      for (const [a, l, d] of [[-2.53, .83, 1], [-1.55, .84, 1], [-.95, .88, 0], [-.38, 1, 0], [.39, 1, 1], [.9, .86, 1], [2.11, .89, 1], [2.87, .98, 0]]) {
        ctx.save();
        ctx.rotate(a);
        ctx.scale(l, l);
        path("M0 0 C32 -48 111 -50 154 19 Q128 4 99 5 L85 -6 L90 7 Q63 11 44 8 L30 -2 L34 8 Q20 9 0 0", d ? dark : top);
        path("M0 0 C29 -45 106 -51 154 19 Q94 -25 0 0", d ? top : light);
        ctx.restore();
      }
    });
  }
  function fern(x: number, y: number, s: number, back = false) {
    object(x, y, s, () => {
      const dark = back ? C("#438452", "#1e4646") : C("#115747", "#0a282c");
      const mid = back ? C("#77ad52", "#2b5750") : C("#23805b", "#164038");
      const lit = back ? C("#a8d167", "#477851") : C("#7cb644", "#376845");
      for (let j = 0; j < 8; j++) {
        ctx.save();
        const a = -1.32 + j * .38 + random() * .13;
        ctx.rotate(a);
        const len = .6 + random() * .7;
        ctx.scale(len, len);
        const base = j % 3 === 0 ? dark : mid;
        if (j % 3) {
          path("M0 0 Q-31 -47 0 -107 Q28 -51 0 0", base);
          path("M0 -2 Q-14 -53 0 -107 Q28 -51 0 -2", j % 3 === 1 ? lit : dark);
        }
        else {
          line("M0 0 Q-15 -64 0 -132", base, 3.4);
          for (let t = 1; t < 10; t++) {
            const b = t / 10;
            ctx.save();
            ctx.translate(-27 * b * (1 - b), -132 * b);
            for (const side of [-1, 1]) {
              ctx.save();
              ctx.scale(side * (1.25 - b * .9), 1);
              path("M0 0 Q7 -19 35 -25 Q23 -3 0 0", side === 1 ? base : lit);
              ctx.restore();
            }
            ctx.restore();
          }
          oval(-1, -133, 4, 14, lit, .23);
        }
        ctx.restore();
      }
    });
  }
  function rock(x: number, y: number, s: number) {
    object(x, y, s, () => {
      path("M-44 0 Q-33 -42 -8 -41 L22 -36 Q41 -31 45 -4 Q38 12 -44 0", C("#977a58", "#453d46"));
      path("M-44 0 Q-33 -42 -8 -41 L22 -36 L8 -14Z", C("#d4b77f", "#69575b"));
      path("M-23 -36 Q-1 -55 26 -36 L16 -29 Q-2 -27 -23 -36", C("#8fbb51", "#396255"));
    });
  }
  // Sky, volcano, mountains, lagoon and waterfall.
  layer(0);
  ctx.fillStyle = grad(0, 369, C("#88d8ee", "#23375e"), C("#c9eef0", "#4b6480"), C("#fff4cb", "#e1a178"));
  ctx.fillRect(0, 0, 1000, 630);
  // Leave the space between the mountains and the toolbar open on short screens.
  const sunX = portrait ? 580 : w < 800 ? 518 : 600;
  const sunY = portrait ? Math.max(155, (Math.min(24, h * .03) + 51) / skyY + 46) : 120;
  object(sunX, sunY, portrait && h < 700 ? .79 : 1, () => {
    const aura = ctx.createRadialGradient(0, 0, 37, 0, 0, 168);
    aura.addColorStop(0, C("#fffbc8ae", "#f9eecc42"));
    aura.addColorStop(1, C("#fffcd100", "#fffcd100"));
    oval(0, 0, 170, 170, aura);
    oval(0, 0, 61, 61, C("#fffad755", "#ffe9bf19"));
    oval(0, 0, 49, 49, grad(-49, 49, C("#fffcd9", "#fff2c5"), C("#ffe688", "#f5ceb5")));
    if (night)
      oval(16, -6, 42, 42, "#384d70");
  });
  if (night)
    for (let j = 0; j < 56; j++)
      oval(random() * 1000, random() * 238, random() * 1.6 + .4, 1.3, "#fff4cfa2");
  cloud(108, 157, .9);
  cloud(780, 171, .52);
  cloud(967, 108, 1.1);
  cloud(424, 93, .48);
  cloud(535, 213, .6);
  path("M-30 251 Q42 164 114 208 L195 243 Q298 287 364 237 Q448 143 527 218 Q591 256 640 194 Q694 132 766 238 Q812 288 888 178 Q933 104 1024 142 L1024 380 H-30Z", grad(160, 355, C("#8ac7c4", "#485d78"), C("#dfedbb", "#a38b83")));
  path("M-12 304 Q100 219 235 284 Q326 334 453 261 Q493 231 538 246 Q629 278 715 228 Q802 192 837 251 Q873 281 1016 191 L1015 383 L-10 386Z", grad(220, 360, C("#72b9af", "#384e69"), C("#b0d7a1", "#756f74")));
  object(portrait ? 285 : 222, 335, portrait ? .89 : .97, () => {
    const stone = C("#679e8f", "#414e66"), light = C("#99b695", "#806870");
    const plume = C("#fffdf1", "#a0a5b9");
    ctx.globalAlpha = .68;
    for (const [x, y, r] of [[-2, -146, 9], [8, -159, 12], [24, -170, 14], [47, -177, 20], [70, -167, 11]]) {
      oval(x, y, r, r * .76, plume);
    }
    ctx.globalAlpha = 1;
    path("M-184 0 Q-92 -26 -34 -126 Q-26 -136 2 -134 L24 -134 Q77 -44 182 0", stone);
    path("M-9 -130 L24 -134 Q77 -44 182 0 L36 -1 L10 -84 L4 -55 L-4 -83 L-38 -38 Z", light);
    path("M-60 -88 L-34 -128 Q-19 -139 27 -134 L52 -95 L30 -103 L21 -95 L1 -116 L-17 -97 L-21 -106Z", C("#f1dcb1", "#e29272"));
    oval(-3, -132, 29, 4, C("#b88564", "#8d554d"));
  });
  cloud(94, 241, .51);
  cloud(317, 251, .38);
  path("M0 308 Q140 281 294 315 Q406 349 530 284 Q627 239 754 301 Q879 340 1000 245 L1000 376 H0Z", grad(266, 374, C("#619e79", "#254b58"), C("#c2d98a", "#4c7061")));
  for (let i = 0; i < 25; i++)
    bush(i * 45, 334 + Math.sin(i * .8) * 15, .45 + random() * .45, C("#73b07c", "#33585d"), C("#a2cd7e", "#517669"));
  path("M0 341 Q532 329 1000 339 L1000 630 L0 630Z", grad(337, 414, C("#70cdc2", "#426c80"), C("#bcf1dc", "#667d91")));
  for (let i = 0; i < 78; i++)
    oval(1000 * random(), 346 + random() * 66, random() * 37, random() + .5, C("#e8f9dfb9", "#a3c3cea3"));
  path("M668 282 Q714 252 754 259 L814 246 L1020 221 V358 H683Z", C("#467963", "#243c48"));
  for (let j = 0; j < 11; j++) {
    const x = 685 + j * 31, y = 277 - random() * 14 - (x - 685) * .12;
    path("M" + x + " " + y + "q22 -12 49 0l-2 90q-18 15 -43 5Z", j % 2 ? C("#6b9979", "#355264") : C("#517f70", "#2c485a"));
  }
  for (let i = 0; i < 8; i++)
    bush(706 + i * 45, 268 - i * 6, .57 + random() * .42, C("#519b6b", "#245157"), C("#8ac777", "#477868"));
  path("M736 266 Q757 255 795 259 Q790 314 808 354 L727 354 Q741 303 736 266", grad(260, 353, C("#64c5c1", "#55839a"), C("#def9ec", "#94b3c6")));
  for (let i = 0; i < 8; i++)
    line("M" + (743 + i * 6) + " 265q0 49 " + (i - 4) * 2 + " " + (35 + random() * 48), C("#e7fbef", "#b8d1df"), 1 + random() * 4);
  for (let i = 0; i < 21; i++)
    oval(728 + random() * 85, 351 + random() * 6, 13, 4 + random() * 6, C("#ddf8e8", "#94b3c6"));
  // Tree line, shore and clearings.
  layer(1);
  palm(127, 353, -.75, true);
  palm(880, 337, .65, true);
  palm(949, 344, -1.04, false);
  palm(portrait ? 36 : 50, 369, portrait ? .98 : 1.12, false);
  for (let i = 0; i < 7; i++) {
    bush(32 * i, 364 + i * 2, 1.1 - i * .066, C("#439965", "#22504a"), C("#89c35c", "#518451"));
    bush(1000 - 32 * i, 358 + 5 * i, 1.24 - i * .092, C("#358565", "#1e4443"), C("#78bf65", "#456c4e"));
  }
  scaleY = groundY;
  detailScale = Y * .8;
  ctx.setTransform(X * px, 0, 0, groundY * px, 0, (waterline - 382 * groundY) * px);
  path("M-10 366 Q108 354 263 374 Q378 379 514 384 Q609 390 802 374 Q943 361 1020 371 V650 H-10Z", grad(365, 629, C("#abd573", "#477353"), C("#d2dc77", "#657e51"), C("#91bd50", "#365d43")));
  path("M-5 403 Q136 393 253 414 Q367 430 486 401 C582 383 677 390 613 401 Q545 419 795 425 Q911 428 1020 408 V568 Q864 529 683 578 Q477 627 91 601 L-10 572Z", grad(390, 617, C("#e2cc79", "#927852"), C("#fae19d", "#aa8e6c"), C("#edd087", "#786948")));
  path("M-10 464 Q167 426 313 466 Q123 441 -10 494Z", C("#d7d977", "#7c8051"));
  path("M1010 479 Q913 440 704 449 Q914 449 1010 507Z", C("#e0d57a", "#837c52"));
  path("M56 538 Q250 477 496 522 Q317 502 56 538", C("#f6d78eb0", "#8e754c5c"));
  path("M476 473 Q711 454 889 508 Q695 467 476 473", C("#ffe8a8b0", "#d7ba832b"));
  for (let j = 0; j < 213; j++) {
    const x = random() * 1000, y = random() * 224 + 388, z = (y - 345) / 280;
    oval(x, y, z * (1 + 13 * random()), .82 * z, random() > .5 ? C("#cc9d503d", "#513a3e4d") : C("#fff8cf78", "#f2c29149"));
  }
  for (let j = 0; j < 91; j++) {
    const x = 1000 * random(), y = x < 158 || x > 855 ? 371 + random() * 206 : 563 + random() * 90;
    object(x, y, .42 + random() * .55, () => {
      path("M-12 0 Q-10 -10 -18 -16 Q-8 -16 -3 -6 Q-5 -18 3 -22 L3 -6 Q6 -14 15 -12 L8 0Z", C("#68963c99", "#365b44ba"));
    });
  }
  rock(105, 382, .9);
  rock(152, 385, .48);
  rock(67, 398, .58);
  rock(906, 385, .83);
  rock(862, 389, .46);
  fern(60, 408, .78, true);
  fern(975, 413, .98, true);
  if (shallows) {
    // Extend the lagoon to the foot line, including on very short screens.
    ctx.save();
    ctx.setTransform(px, 0, 0, px, .04 * w * px, 0);
    const y = shallows.base + .06 * shallows.size;
    const shore = waterline * .962;
    const inlet = `M${.19*w} ${shore} Q${.24*w} ${y} ${.32*w} ${y}
      C${.46*w} ${y} ${.54*w} ${y-.035*shallows.size} ${.68*w} ${y}
      Q${.77*w} ${y} ${.81*w} ${shore}`;
    line(inlet, C("#ffe4a4", "#a8916e"), 8);
    path(inlet, grad(shore, y, C("#94dfce", "#526f86"), C("#56c5c8", "#416a83"), C("#abedda", "#678b9a")));
    line(inlet, C("#f3ffdf", "#accccf"), 2);
    for (let i = 0; i < 14; i++) {
      oval(w * (.29 + ((i * 7) % 15) * .03), shore + (y - shore) * (.1 + .57 * random()),
        w * (.005 + .018 * random()), 1.1, C("#e3ffeda6", "#c7ffff70"));
    }
    ctx.restore();
  }
  // Ferns nearest the viewer.
  layer(2);
  path("M-10 513 Q43 543 115 581 Q149 595 318 614 Q585 652 802 602 Q910 573 1010 510 L1010 650 H-10Z", C("#589343", "#244c42"));
  for (let j = 0; j < 11; j++) {
    const x = j * 31, y = 595 + j * 8;
    bush(x, y, 1.06 - j * .042, C("#3c874f", "#143935"), C("#6eb355", "#215344"));
    bush(1000 - x, y - 19, 1.22 - j * .043, C("#398755", "#173942"), C("#86bf53", "#32573b"));
  }
  fern(68, 621, 1.06);
  fern(154, 660, .87);
  fern(22, 594, 1.12);
  fern(941, 632, 1.22);
  fern(835, 660, .77);
  fern(1010, 610, 1.18);
  for (const [x, y, s] of [[157, 577, .82], [186, 598, .56], [88, 541, .71], [790, 599, .78], [865, 571, .65], [903, 552, .75], [926, 563, .55]]) {
    object(x, y, s, () => {
      line("M3 39 Q3 11 0 0", C("#62913e", "#275a46"), 4);
      for (let k = 0; k < 5; k++) {
        const a = k * 1.256;
        oval(10 * Math.sin(a), -10 * Math.cos(a), 7.4, 10, C("#fff0ad", "#e9b684"), a);
      }
      oval(0, 0, 7, 7, C("#ec9541", "#cb6643"));
    });
  }
}
