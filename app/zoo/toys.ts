import { bloom, gradient, oval, path, place, stroke, type Brush } from "./paint";

export function leaf(c: Brush, x: number, y: number, angle: number, size = 1) {
  place(c, x, y, size, () => {
    path(c, "M-12 0Q-3-16 15-3Q5 11-12 0Z", "#459953");
    path(c, "M-12 0Q-3-16 15-3Q2-4-12 0Z", "#abe05c");
    stroke(c, "M-15 2Q-8-2 7-3", "#d8ef77", 1.6);
  }, angle);
}

export function apple(c: Brush) {
  stroke(c, "M0-7Q-2-13 2-17", "#704126", 3);
  leaf(c, 6, -13, -.3, .48);
  path(c, "M0-9C-16-18-19 4-7 11Q-4 13 0 11C12 16 20-15 0-9Z", gradient(c, -11, 12, "#ff9a49", "#f24543", "#bf3744"));
  oval(c, -6, -4, 2.6, 4, "#ffefaf", .55);
}

export function bubble(c: Brush, x: number, y: number, r: number) {
  if (r < .2) return;
  place(c, x, y, r / 15, () => {
    oval(c, 0, 0, 15, 15, gradient(c, -15, 15, "#b1fffcca", "#9bdaff45", "#efceffad"));
    stroke(c, "M0-15A15 15 0 1 0 .01-15Z", "#c5fffa", 1.2);
    oval(c, -6, -8, 5.6, 2.7, "#fffdf5", -.59);
    oval(c, 8, 8, 3, 1.7, "#ffebf3", -.82);
  });
}

export function grass(c: Brush, bend: number, width = 1) {
  c.scale(width, 1);
  for (let i = -4; i <= 4; i++) {
    const h = (23 + 4 * Math.sin(12 * i)) * (1 - bend * .47);
    oval(c, i * 3, 10 - .46 * h, 2.9, h / 2, ["#3c9649", "#a7db40", "#7cbd36"][(i + 4) % 3], i * .21);
  }
}

export function bush(c: Brush, rustle: number) {
  oval(c, 0, 16, 42, 6, "#25502e56");
  for (let i = -3; i <= 3; i++) {
    const y = 1 + i * i + Math.cos(i) * rustle;
    oval(c, i * 11, y, 14, 14, "#28775a");
    oval(c, i * 11, y - 4, 12, 11, i % 2 ? "#56b557" : "#77c850");
    oval(c, i * 11 - 3, y - 9, 5, 2.4, "#ace465", -.51);
  }
  bloom(c, -24, 6, 3.5, "#fff2a3");
  bloom(c, 18, 2, 4, "#ffb7ac");
}

export function boxOpening(c: Brush) {
  oval(c, 0, 17, 55, 6, "#7b42364f");
  path(c, "M-51-16L-40-25H40L51-16Z", "#905031");
}

export function box(c: Brush, open: number) {
  path(c, "M-51-16H51L49 14Q49 17 45 17H-45Q-49 17-49 14Z", gradient(c, -16, 17, "#f4b05f", "#dc7d40"));
  for (const side of [-1, 1]) place(c, side * 51, -16, 1, () => {
    c.scale(side, 1);
    path(c, "M0 0L-11-9H1L11-2Q13 0 10 0Z", "#ffda8c");
  }, open * side);
  path(c, "M-6-15H6V-3L2-6L-2-3L-6-6Z", "#ffda94");
  oval(c, 0, 9, 5, 3.4, "#a75435");
  for (let i = -1; i <= 1; i++) oval(c, i * 4, 3 + Math.abs(i), 1.6, 1.9, "#a75435");
}

export function tree(c: Brush, shake: number) {
  oval(c, 0, 37, 29, 6, "#2e553f52");
  path(c, "M-26 37Q-9 28-12-50H11Q6 26 23 37Q9 41 0 37Q-12 42-26 37Z", "#905333");
  path(c, "M-15 35Q-5 19-8-49H4Q-3 9 7 35L-2 29Z", "#be7842");
  stroke(c, "M0-9Q-1-20 21-34M0-3Q-14-6-22-20", "#a96136", 8);
  place(c, shake, -45, 1, () => {
    for (const [x,y,r] of [[-19,5,25],[20,2,26],[0,-13,29],[-6,7,18]]) {
      oval(c, x, y, r, r * .9, "#277d57");
      oval(c, x - 2, y - 5, r * .94, r * .8, "#55ad58");
      oval(c, x - r * .4, y - r * .6, 7, 3.5, "#99d660", -.57);
    }
  });
}

export function nest(c: Brush) {
  stroke(c, "M-37 3Q3 10 102-10M51-1L74-22", "#804632", 9);
  stroke(c, "M-36 1Q4 7 99-12", "#ca8142", 3);
  leaf(c, 60, -13, -2.6);
  leaf(c, 43, 8, .55, .85);
  oval(c, 0, -9, 32, 8, "#804331");
  path(c, "M-32-10Q-28 10 3 8Q29 6 32-10Q0-1-32-10", "#d1843e");
  stroke(c, "M-30-7Q-13 4 23 2M-21 3Q1 5 34-9M-20-11L3 2", "#ffd379", 2.5);
}

export function hive(c: Brush) {
  stroke(c, "M0-26L-2-35M-22-31Q2-40 86-30", "#92552f", 6);
  leaf(c, -16, -37, .48);
  leaf(c, 14, -33, .74, .8);
  for (let i = -2; i <= 2; i++) {
    const w = 25 - i * i * 2.2;
    oval(c, 0, i * 9, w, 10, "#cc7127");
    oval(c, 0, i * 9 - 2, w, 8.3, i % 2 ? "#efa22d" : "#ffc43d");
    oval(c, -w / 2, i * 9 - 4, 5, 2, "#ffe689");
  }
  oval(c, -6, 5, 8, 9, "#985223");
  oval(c, -6, 6, 6, 7, "#522e27");
}

export function pool(c: Brush, mud: boolean, phase: number) {
  oval(c, 0, 1, 39, 11, mud ? "#995533" : "#47aecb");
  oval(c, -1, -2, 35, 9, mud ? "#bf7e49" : "#78dde6");
  stroke(c, "M-30-2Q-26-6-13-6M16 2L27 1", mud ? "#fac681" : "#e3ffff", 2);
  if (!phase) return;
  for (let i = 0; i < 8; i++) {
    const t = (phase * 4 + i * .03) % 1;
    oval(c, (i % 2 ? -1 : 1) * (14 + t * (22 + i)), -Math.sin(t * Math.PI) * (13 + 2 * i),
      3 - t, 4 - t, mud ? "#99552d" : "#8ee6ef", t);
  }
}

export function notes(c: Brush, t: number) {
  for (let i = 0; i < 3; i++) {
    const v = (t * 2 + i / 3) % 1;
    place(c, 10 * Math.sin(v * 5), -35 * v, Math.sin(Math.PI * v), () => {
      const fill = ["#fff3a9", "#ff9a90", "#83f2ed"][i];
      oval(c, 0, 0, 4, 3, fill, -.5);
      stroke(c, "M3 0V-13L10-11", fill, 2.5);
    });
  }
}
