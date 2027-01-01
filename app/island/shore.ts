import { clamp } from "../valley/motion";
import { hold } from "../zoo/playPose";
import { gradient, oval, path, place, stroke, type Brush } from "../zoo/paint";
import { regionCamera, toys } from "./places";
import { bridge, riverX } from "./scenery";
import type { Story } from "./stories";
import { constrain, type Camera, type Point, type Screen } from "./world";

const tau = Math.PI * 2;
export type Shore = "sail" | "ocean" | "fall" | "shade";
export const onShore = (id: string): id is Shore =>
  id === "sail" || id === "ocean" || id === "fall" || id === "shade";

// Positions are shared by the drawing, hit test and moving keyboard targets.
export function paperPose(time: number) {
  const t = clamp((time - .32) / 8.6);
  const y = 277 + 913 * (t - .42 * Math.sin(t * tau) / tau);
  // Pass to the west of the goldfish, keeping inside the actual river banks.
  const x = riverX(y) - 70 * hold(y, 431, 539, 720, 800) + 5 * Math.sin(time * 3);
  return { x, y, tilt: Math.sin(time * 4.3) * .1 + .12 * Math.sin((y - 225) / 117) };
}

export function paperCamera(screen: Screen, time: number) {
  const { scale } = regionCamera(screen, "pond", "fall");
  const p = paperPose(time);
  return constrain(screen, { x: Math.min(1364, p.x), y: p.y, scale: Math.max(1.08, scale) });
}

export function sailPose(id: "sail" | "ocean", time: number) {
  const home = toys[id];
  const f = Math.sin(Math.PI * clamp(time / 6.4)) ** 2;
  return id === "sail"
    ? { x: home.x - 47 * Math.sin(f * Math.PI / 2), y: home.y + 52 * f }
    : { x: home.x - 223 * f, y: home.y + 43 * Math.sin(f * Math.PI / 2) };
}

function crabPose(t: number) {
  const emerge = hold(t, .55, 1.84, 4.58, 5.54);
  return { x: 877 - (98 + 26 * Math.sin(t * 4.4)) * emerge, y: 1115 - 4 * Math.sin(t * 14) ** 2, emerge };
}

function leap(id: "sail" | "ocean", time: number) {
  const south = id === "ocean";
  const back = time > 3.17;
  const k = clamp((time - (back ? 3.38 : 1.38)) / 1.72);
  const facing = back ? -1 : 1;
  const x = (south ? 1932 : 171) + facing * (k - .5) * (south ? 152 : 102);
  const base = south ? 1168 : 182;
  const y = base - 4 * k * (1 - k) * (south ? 111 : 62);
  return { x, y, base, facing, k };
}

export function shoreFocus(s: Story) {
  if (s.id === "sail" || s.id === "ocean") return sailPose(s.id, s.elapsed);
  if (s.id === "fall") return paperPose(s.elapsed);
  if (s.id === "shade") return crabPose(s.elapsed);
}

export function shoreHit(s: Story, p: Point, reach: number) {
  if (!onShore(s.id)) return false;
  const near = (at: Point, size: number) => Math.hypot(p.x - at.x, p.y - at.y) < Math.max(reach, size);
  if (s.id === "fall") {
    const at = paperPose(s.elapsed);
    return !underBridge(at.y) && near(at, 47);
  }
  if (s.id === "shade") return near(crabPose(s.elapsed), 51);
  const d = leap(s.id, s.elapsed);
  return near(sailPose(s.id, s.elapsed), 64) || (d.k > 0 && d.k < 1 && near(d, 53));
}

function splash(c: Brush, x: number, y: number, radius: number, f: number) {
  if (f < 0 || f >= 1) return;
  place(c, x, y, radius, () => {
    c.globalAlpha *= 1 - f;
    oval(c, 0, 0, .4 + f, .1 + .28 * f, "#a5fffe6b");
    c.lineWidth = .074;
    c.strokeStyle = "#e9ffff";
    c.stroke();
    for (let i = -3; i <= 3; i++) {
      oval(c, i * (.15 + f * .36), -4 * f * (1 - f) * (.5 + (i * 7 % 3) ** 2 * .15),
        .072, .14, "#f2ffff", i * .24);
    }
  });
}

function dolphin(c: Brush, id: "sail" | "ocean", time: number, kick: number) {
  const { x, y, k, base, facing } = leap(id, time);
  if (k <= 0 || k >= 1) return;
  const up = Math.sin(Math.PI * k), size = Math.min(1, up * 3);
  splash(c, x, base, 36, k < .5 ? k * 2.6 : (k - .67) * 3);
  place(c, x, y - 14 * kick, size * (id === "sail" ? .84 : 1), () => {
    c.scale(facing, 1);
    place(c, -30, 5, 1, () => {
      path(c, "M8 0Q-10-21-30-13Q-28-4-17 1Q-31 8-25 17Q-4 19 8 0", "#2978be");
    }, .4 * Math.sin(k * tau * 2));
    path(c, "M-22-12Q-20-23-27-31Q-11-34 0-18Z", "#276cab");
    path(c, "M-39 8Q-23-26 12-23Q33-24 37-6Q57-7 51 3Q37 18 10 17Q-13 17-24 10L-39 10Z",
      gradient(c, -24, 16, "#7adefc", "#408ece", "#2774ae"));
    path(c, "M-28 4Q-1 13 30 2Q41 2 50 3Q37 19 8 17Q-11 17-28 4", "#eaffff");
    path(c, "M-3 3Q-9 14-18 23Q0 28 11 9", "#287cb9");
    stroke(c, "M26 4Q32 9 39 5", "#234967", 2.1);
    oval(c, 19, -8, 5.4, 6, "#183d61"); oval(c, 21, -10, 2.3, 2.3, "#fff");
    oval(c, 16, 1, 5, 2.7, "#ffa3a5");
  }, (k - .5) * 2.54 * facing);
}

const sails = ["#ff6b52", "#9171f6", "#f7a526", "#05c8b7"];
function boat(c: Brush, id: "sail" | "ocean", time: number, age: number, taps: number, kick: number) {
  const { x, y } = sailPose(id, age);
  const breeze = Math.sin(time * 2.5 + x * .02);
  const travel = Math.sin(Math.PI * clamp(age / 6.4));
  const tint = sails[(taps + (id === "ocean" ? 1 : 0)) % sails.length];
  const scale = id === "sail" ? .95 : 1.13;
  const base = y + 45 * scale + breeze * 3 - kick * 14;
  if (age > 0 && age < 6.4) {
    for (let i = 0; i < 7; i++) {
      const at = age - .14 * i;
      if (at < 0) continue;
      const pos = sailPose(id, at);
      oval(c, pos.x, pos.y + scale * 47, 52 + i * 3, 9 + i, "#afffff21");
    }
    splash(c, x, base, 56, kick ? 1 - kick : (age % .85) / .85);
  }
  place(c, x, base, scale, () => {
    oval(c, 0, 4, 65, 9, "#148ab675");
    path(c, "M-56-19H55Q46-4 30 2H-32Q-47-3-56-19", "#a75735");
    stroke(c, "M-55-18H55M0-18V-106", "#ffd066", 6);
    stroke(c, "M-42-11H43", "#f39041", 4);
    for (const x of [-23, 0, 23]) oval(c, x, -7, 3.5, 3.5, "#fff4bb");
    path(c, "M-5-98Q-37-72-51-28L-5-30Z", tint);
    path(c, "M5-91Q43-67 51-28L5-31Z", "#fffcec");
    path(c, "M-5-73Q-27-60-35-49L-41-41Q-27-54-5-60Z", "#fff8df");
    oval(c, 25, -49, 8, 8, tint);
    place(c, 0, -106, 1, () => path(c, "M1 0L30 6L1 14Z", "#ffde36"), .14 * breeze);
    stroke(c, "M-62 3Q-40 9-18 3M30 5H66", "#c2fffd", 5);
  }, .045 * breeze - .09 * Math.sin(age * 2.7) * travel - kick * .15);
  dolphin(c, id, age, kick);
}

function umbrella(c: Brush, age: number, taps: number, kick: number) {
  const turn = hold(age, 0, .36, 4.89, 5.8);
  const tint = sails[taps % sails.length];
  place(c, 865, 1131, 1, () => {
    oval(c, 8, 0, 52, 11, "#7c573042");
    stroke(c, "M0 0L23-83", "#ac6637", 9);
    place(c, 23, -83, 1, () => {
      path(c, "M-69 0Q-10-91 69 0Q57 11 43 1Q27 15 0 1Q-23 14-41 0Q-52 12-69 0", tint);
      path(c, "M-41 0Q-29-31-1-41Q-19-19-13 6Q-30 10-41 0M12 6Q17-14-1-41Q30-27 43 1Q28 11 12 6", "#fff5dd");
      oval(c, 0, -45, 6, 6, "#ffd358");
    }, .23 + turn * Math.sin(age * 5.5) * .36 - kick * .44);
  });
  const { x, y, emerge } = crabPose(age);
  if (!emerge) return;
  oval(c, x, y + 16, 47 * emerge, 8, "#57311b50");
  place(c, x, y - 26 * kick, emerge, () => {
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      for (let i = 0; i < 3; i++) {
        place(c, 12 + i * 5, 8 - i * 4, 1, () => {
          stroke(c, "M0 0Q8-3 13 9", "#c6412d", 5);
        }, .36 * Math.sin(age * 16 + i + side));
      }
      place(c, 23, -2, 1, () => {
        stroke(c, "M0 0Q12 3 15-13", "#c6412d", 5);
        path(c, "M14-8Q-2-12 8-30L16-20L25-29Q34-10 14-8", "#ff4f32");
        oval(c, 10, -20, 2, 4, "#ffb654", .38);
      }, .3 * Math.sin(age * 10 + side) - kick * .36);
      c.restore();
    }
    oval(c, 0, 2, 27, 17, "#e44d31");
    oval(c, 0, -1, 26, 16, "#ff794d");
    for (const side of [-1, 1]) {
      oval(c, side * 11, -13, 9, 10, "#fffcee");
      oval(c, side * 10, -12, 4.2, 5, "#472e30");
      oval(c, side * 10 + 1, -14, 1.8, 1.8, "white");
      oval(c, side * 15, 1, 4, 2, "#ffa98f");
    }
    stroke(c, "M-5 2Q0 9 5 2", "#803928", 3);
  });
}

function underBridge(y: number) {
  return [388, 883].some(h => y < h + 20 && y > h - 73);
}

function river(c: Brush, time: number, age: number, taps: number, kick: number) {
  for (let i = 0; i < 8; i++) {
    const f = (time * 1.24 + i / 8) % 1;
    const x = 1204 + (i * 13 % 76);
    oval(c, x, 216 + f * 65, 2.4, 5 + f * 6, "#eeffffa3");
    oval(c, 1178 + i * 19, 290 - Math.sin((f + i) * tau) * 4, 16, 11, "#f4ffffcd");
  }
  if (age <= 0 || age >= 9.4) return;
  const { x, y, tilt } = paperPose(age);
  const f = hold(age, 0, .45, 8.83, 9.4);
  splash(c, x, y + 6, 42, (age % .9) / .9);
  place(c, x, y - kick * 12, f * .88, () => {
    const color = sails[taps % sails.length];
    oval(c, 0, 14, 54, 11, "#1e91ae70");
    stroke(c, "M-52 15H-29M26 14L49 14", "#e1ffff", 4);
    path(c, "M-44-10L0-41L44-10L25 14H-23Z", "#c97823");
    path(c, "M-29-5L0-41L28-5L0 2Z", "#fff7c9");
    path(c, "M0-39L0 1L27-4Z", "#ffdb65");
    path(c, "M-45-12L27 14H-25Z", color);
    path(c, "M46-12L26 14H-26Z", "#fffce2");
    path(c, "M5 2L34-7L28 1Z", color);
  }, tilt);
  // Repaint the same span in front of the paper, including its curved rails.
  for (const y0 of [388, 883]) if (Math.abs(y - y0) < 128) bridge(c, y0);
}

export function drawShore(c: Brush, view: Camera, halfW: number, halfH: number, time: number, s: Story | null) {
  const age = (id: Shore) => s?.id === id ? s.elapsed : 0;
  const taps = s && onShore(s.id) ? s.taps : 0;
  const kick = s && taps ? Math.sin(Math.PI * clamp((s.elapsed - s.nudged) / .62)) : 0;
  if (view.x - halfW < 316 && view.y - halfH < 389)
    boat(c, "sail", time, age("sail"), age("sail") ? taps : 0, age("sail") ? kick : 0);
  if (view.x + halfW > 1510 && view.y + halfH > 945)
    boat(c, "ocean", time, age("ocean"), age("ocean") ? taps : 0, age("ocean") ? kick : 0);
  if (Math.abs(view.x - 880) < halfW + 205 && view.y + halfH > 940)
    umbrella(c, age("shade"), age("shade") ? taps : 0, age("shade") ? kick : 0);
  if (age("fall") || (Math.abs(view.x - 1240) < halfW + 95 && view.y - halfH < 330))
    river(c, time, age("fall"), taps, kick);
}
