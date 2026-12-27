import type { AnimalSlug } from "../animalMotion";
import { trunkDrop } from "../animals/joints";
import { clamp, project, type Journey, type Step, type View } from "../valley/motion";
import type { DuckStep } from "./duckDive";
import type { bindZooFigure } from "./figure";
import { nectarFlower } from "./garden";
import { drawGooseGesture } from "./gooseEffects";
import { frogPads, hopRoute, inAirOrWater } from "./motion";
import { takeOff, touchdown } from "./sheep";
import { hold } from "./playPose";
import { lily, oval, path, place, stroke, type Brush } from "./paint";

type Box = ReturnType<typeof project>;
type Figure = ReturnType<ReturnType<typeof bindZooFigure>["draw"]>;
const tau = 2 * Math.PI;
const ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };

export function ball(c: Brush, yarn: boolean, angle: number) {
  c.rotate(angle);
  oval(c, 0, 0, 13, 13, yarn ? "#cd4381" : "#e54d3a");
  if (yarn) {
    for (let i = 0; i < 5; i++) {
      c.rotate(1.38);
      stroke(c, "M-11 4Q-3 -12 11 -3M-10 7Q-3 -8 12 0", i % 2 ? "#ff99b4" : "#ff73a3", 1.8);
    }
  } else {
    path(c, "M-12 -5Q-2 -1 9 -9Q17 0 9 9Q-3 1 -12 5Z", "#ffcf42");
    path(c, "M-12 -4Q2 0 12 -5Q14 0 12 5Q2 0 -12 4Z", "#36afa1");
    oval(c, -10, 0, 3, 6, "#fff3be");
  }
  oval(c, -3, -8, 5, 2.5, "#fff8c89c", -.3);
}

function carrot(c: Brush) {
  path(c, "M0 -13Q-18 -30 -12 -32Q-8 -35 -2 -21Q-4 -38 1 -38Q7 -38 4 -21Q11 -35 16 -30Q18 -25 0 -13", "#389754");
  path(c, "M-9 -10Q-13 -23 0 -21Q13 -23 9 -10L3 11Q0 18 -3 11Z", "#f6792e");
  path(c, "M-9 -10Q-12 -22 0 -20L-2 9Z", "#ffac3a");
  stroke(c, "M8 -11H3M-6 -6H-2M5 1H1", "#d65e31", 1.7);
}

function ripple(c: Brush, x: number, y: number, size: number, elapsed: number) {
  place(c, x, y, size, () => {
    for (let i = 0; i < 3; i++) {
      const f = (elapsed * .65 + i / 3) % 1;
      c.strokeStyle = "rgba(220,255,248," + ((1 - f) * .92) + ")";
      c.lineWidth = 1.7 - f;
      c.beginPath();
      c.ellipse(0, 0, 31 + 47 * f, 5 + 11 * f, 0, 0, Math.PI);
      c.stroke();
    }
  });
}

function scatter(c: Brush, x: number, y: number, f: number, water: boolean) {
  if (f <= 0 || f >= 1) return;
  c.save();
  c.globalAlpha *= 1 - f;
  for (let i = -5; i <= 5; i++) {
    const height = (7 + Math.sin(i * 7) ** 2 * 11) * (water ? 1.6 : .58);
    const r = water ? 1.8 : 2 + 2 * f;
    oval(c, x + i * 5 * f, y - height * 4 * f * (1 - f), r, water ? 3.3 : r,
      water ? i % 2 ? "#81eaf8" : "#dcfffa" : "#f6d989", i * .18);
  }
  c.restore();
}

// The hurdle runs across the path, from the far post to the near post.
function hurdle(c: Brush) {
  function upright(x: number, y: number) {
    place(c, x, y, 1, () => {
      oval(c, 0, 0, 9, 2.4, "#51301f45");
      path(c, "M-4 0V-21L0-25L4-21V0Z", "#ac592e");
      path(c, "M-4-1V-21L0-25L2-21V-1Z", "#ffcf86");
      path(c, "M-4-21L0-25L4-21H2L0-23L-2-21Z", "#fff1ba");
      stroke(c, "M-2-20V-4", "#ffe7ab", 1);
      for (const dy of [-18,-8]) oval(c, -.5, dy, 1.18, 1.18, "#75412d");
      path(c, "M-3 1Q-6-5-10-4L-5-3Q-6-8-3-6L-1 0Q2-6 5-6L2-1Z", "#6c993e");
    });
  }
  oval(c, 0, 0, 25, 3.2, "#67402136", -.36);
  upright(15, -6);
  for (const h of [8,18]) {
    place(c, 0, -h, 1, () => {
      stroke(c, "M-15 1H15", "#98502b", 5.2);
      stroke(c, "M-15 0H15", "#e8914d", 4.5);
      stroke(c, "M-15-1.5H15", "#ffd392", 1.4);
      c.fillStyle = "#fff2c7";
      for (const x of [-10, 7]) c.fillRect(x, -2, 4, 4.5);
    }, -Math.atan2(6, 15));
  }
  upright(-15, 6);
}

function diveWater(c: Brush, t: number) {
  // The entrance, resurfacing and little fish landing have separate ripples.
  for (const [start, x, radius] of [[.19, -31, 37], [.5, -5, 47], [.907, -56, 22]]) {
    const f = (t - start) / (start > .9 ? .093 : .165);
    if (f <= 0 || f >= 1) continue;
    place(c, x, 0, radius / 40, () => {
      c.strokeStyle = `rgba(219,255,252,${1 - f})`;
      c.lineWidth = 2.5 - f;
      c.beginPath();
      c.ellipse(0, 0, 14 + 30 * f, 3 + 7 * f, 0, 0, tau);
      c.stroke();
      scatter(c, 0, 0, f, true);
    });
  }
  if (t > .26 && t < .57) {
    for (let i = 0; i < 8; i++) {
      const f = (t - .26 - i * .023) / .15;
      if (f <= 0 || f >= 1) continue;
      const x = -12 + 23 * Math.sin(i * 4.8) + 4 * Math.sin(f * tau);
      const y = -f * (33 + i % 3 * 9);
      const r = (3 + i % 4) * Math.sin(Math.PI * f) ** .5;
      oval(c, x, y, r, r, "#c3ffff5c");
      c.strokeStyle = "#b4f5ff";
      c.lineWidth = 1.1;
      c.stroke();
      oval(c, x - r * .32, y - r * .4, r * .32, r * .2, "#fff", -.55);
    }
  }
  if (t > .59 && t < .79) {
    const glow = Math.sin((t - .59) * Math.PI / .2);
    place(c, -55, -68 - 6 * glow, glow, () => {
      path(c, "M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z", "#FFF6A0");
      oval(c, -6, 10, 2.4, 2.4, "#fffce5");
    });
  }
}

export function drawPondWater(c: Brush, x: number, y: number, size: number, time: number, step: Step | DuckStep | null) {
  const u = size / 128;
  ripple(c, x, y - u, u, time);
  if (!step) return;
  place(c, x, y, u, () => {
    if ("dive" in step && step.dive) {
      c.scale(-step.point.direction, 1);
      diveWater(c, step.dive.t);
      return;
    }
    if (step.walking) {
      c.globalAlpha = step.walking * .72;
      c.scale(-step.point.direction, 1);
      stroke(c, "M29 3Q58 6 82 16M38 -3Q57 -6 71 -4", "#d4fffb", 1.6);
      c.scale(-step.point.direction, 1);
    }
    if (step.action) {
      c.globalAlpha = Math.sin(Math.PI * step.action);
      scatter(c, -34, -4, (step.action * 4) % 1, true);
      scatter(c, 34, -4, (step.action * 4 + .5) % 1, true);
    }
  });
}

function frogWater(c: Brush, box: Box, view: View, trip: Journey | null, step: Step | null, time: number) {
  const u = box.size / 128;
  const fixed = frogPads.map(point => project(view, point, false));
  function pad(x: number, y: number, opacity: number, splash: number) {
    if (opacity <= 0) return;
    c.save();
    c.globalAlpha = opacity;
    ripple(c, x, y - 4 * u, u, time);
    if (!fixed.some(p => Math.abs(p.cx - x) < 36 * u && Math.abs(p.base - y) < 17 * u)) {
      lily(c, x, y - 4 * u, 64 * u, false);
    }
    if (splash > 0 && splash < 1) place(c, x, y, u, () => {
      scatter(c, -46, -3, splash, true);
      scatter(c, 46, -3, splash, true);
    });
    c.restore();
  }
  if (!trip || !step) return pad(box.cx, box.base, 1, 0);
  // Pads stay in world space while the frog travels through the air.
  const { index, count, cycle, flight } = hopRoute("frog", trip, step.progress);
  const start = project(view, trip.from, false), end = project(view, trip.to, false);
  const dx = (end.cx - start.cx) / count, dy = (end.base - start.base) / count;
  const x = start.cx + index * dx, y = start.base + index * dy;
  pad(x, y, 1 - ease((flight - .24) / .65), (cycle - .18) / .21);
  pad(x + dx, y + dy, ease((cycle - .04) / .36), (cycle - .8) / .2);
}

// Props set down on the ground use world coordinates. The other props move
// with a joint in the same 128-unit space as the animal.
export function drawZooEffects(c: Brush, slug: AnimalSlug, step: Step | null, box: Box,
  view: View, trip: Journey | null, frame: Figure, lift: number, time: number) {
  if (slug === "bird") return false;
  const { cx, base, size } = box;
  const u = size / 128;
  const t = step?.action ?? 0;
  const { mirror, pose } = frame;
  if (slug === "goose") {
    drawPondWater(c, cx, base - lift, size, time, pose.goose ? null : step);
    if (pose.goose) drawGooseGesture(c, pose.goose, cx, base - lift, size, mirror);
    return true;
  }
  if (slug === "frog") {
    frogWater(c, box, view, trip, step, time);
    return true;
  }
  if (!step || !trip || !t) return false;
  const toward = trip.to.direction;
  // Keep ordinary footsteps clear. Only the chase and gallop kick up dust.
  if ((slug === "horse" || slug === "dog") && step.walking && lift < 5 * u) {
    place(c, cx - toward * 43 * u, base, u * .55, () => {
      c.globalAlpha *= .55 * step.walking;
      scatter(c, 0, -2, step.phase * 2 % 1, false);
    });
  }
  c.save();
  c.globalAlpha = Math.min(1, t * 9, (1 - t) * 9);
  const end = project(view, trip.to, inAirOrWater(slug));
  if (slug === "cat") {
    const start = project(view, trip.from, false);
    const progress = ease((t - .09) / .56);
    const radius = Math.max(11, size * .114);
    // Roll in front of the muzzle, then let the paw catch up on landing.
    const reach = .5 - .22 * ease((t - .53) / .22);
    const lead = cx + toward * (size * reach + radius * Math.sin(progress * Math.PI));
    const bat = toward * ease((t - .77) / .18) * radius * 1.1;
    const x = clamp(lead - bat, radius + 4, view.width - radius - 4);
    const y = start.base + (end.base - start.base) * progress;
    const bounce = (1 - progress) * Math.abs(Math.sin(progress * Math.PI * 3)) * radius * .68;
    oval(c, x, y, radius, radius * .27, "#5b473d42");
    place(c, x, y, radius / 13, () => stroke(c, "M1 -4Q-9 3 -18 -1T-31 2", "#e3568a", 1.5));
    place(c, x, y - radius - bounce, radius / 13, () => ball(c, true, toward * progress * tau * 1.35));
  } else if (slug === "sheep") {
    place(c, view.width / 2, end.base, u, () => {
      c.globalAlpha = hold(t, 0, .13, .86, 1);
      c.scale(-toward, 1);
      hurdle(c);
    });
    place(c, end.cx, end.base, u, () => {
      scatter(c, (view.width - 2 * end.cx) / u - toward * 37, 0, (t - takeOff) / .105, false);
      scatter(c, toward * 22, 0, (t - touchdown) / .13, false);
    });
  } else if (slug === "butterfly" || slug === "bee") {
    const { x, y, radius } = nectarFlower(view, toward);
    place(c, x, y, radius, () => {
      c.globalAlpha *= ease((t - (slug === "bee" ? .44 : .66)) / .14);
      for (let i = 0; i < 7; i++) {
        const f = (t * 2 + i / 7) % 1;
        const r = .115 * (1 - f);
        oval(c, (f + .36) * Math.sin(i * 5 + f), -.18 - f * 1.85, r, r, "#fff087");
      }
    });
  }
  c.translate(cx, base - lift);
  if (slug !== "pig" && slug !== "cow" && slug !== "rabbit") c.rotate(frame.angle);
  c.scale(mirror * u, u);
  const ground = lift / u;
  if (slug === "panda" && "gesture" in step && step.gesture === "rest") {
    const sleep = ease((t - .37) / .11) * ease((.85 - t) / .12);
    for (let i = 0; i < 3; i++) {
      const f = (t * 1.65 + i / 3) % 1;
      place(c, toward * (6 + f * 21), -77 - f * 32, .48 + f * .65, () => {
        c.globalAlpha *= sleep * Math.sin(Math.PI * f);
        stroke(c, "M-5-5H5L-5 5H5", "#355a69", 4.2);
        stroke(c, "M-5-5H5L-5 5H5", "#eafffc", 2.55);
      }, -.16);
    }
  } else if (slug === "panda" && "gesture" in step && step.gesture === "roll") {
    if (t > .18 && t < .83) scatter(c, -toward * 22, -2, ((t - .18) * 6) % 1, false);
  } else if (slug === "bear" && "gesture" in step && step.gesture === "honey") {
    for (const [x, y, start] of [[32,-71,.32],[43,-62,.36],[34,-75,.66],[45,-65,.7]]) {
      const flash = Math.sin(Math.PI * clamp((t - start) / .13));
      if (flash > .01) place(c, x, y, flash, () =>
        path(c,"M0-7Q.5-1 5 0Q1 .5 0 7Q-1 1-5 0Q-1-1 0-7", "#fff49e"));
    }
  } else if (slug === "pig" || slug === "rabbit") {
    const pig = slug === "pig";
    const f = ease((t - (pig ? .54 : .55)) / .26);
    const x = pig ? -32 : 6;
    oval(c, x, ground - 1, 18, 4, "#976543");
    // The root is hidden in the soil until lifted free.
    c.save();
    c.beginPath();
    c.rect(-128, ground - 256, 256, 256);
    c.clip();
    place(c, x + (pig ? -12 : -10) * f, ground - 3 - f * (pig ? 18 : 37) - (pig ? Math.sin(f * Math.PI) * 9 : 0),
      .76, () => carrot(c), (pig ? -1.4 : .7) * f);
    c.restore();
    scatter(c, x, ground, (t - .52) * 4, false);
  } else if (slug === "cow") {
    for (let i = 0; i < 10; i++) {
      const len = 24 + 10 * Math.sin(i * 3) - 10 * ease((t - .38) / .39);
      oval(c, -30 + i * 2, -len / 2, 2.7, len / 2, i % 2 ? "#478142" : "#82ba34", (4 - i) * .17);
    }
  } else if (slug === "elephant") {
    const a = -pose.accent * Math.PI / 2;
    const x = -10 - 47 * Math.cos(a) - 11 * Math.sin(a);
    const y = 56 + trunkDrop(pose) - view.bounds.bottom * 128 - 47 * Math.sin(a) + 11 * Math.cos(a);
    for (let i = 0; i < 26; i++) {
      const f = ((t - .14) * 2.7 - i / 27 + 1) % 1;
      if (t < .17 || t > .87) continue;
      oval(c, x - 25 * f + Math.sin(i * 11) * 21 * f, y - 65 * f + 78 * f ** 2, 1.5, 2.6, i % 3 ? "#46cdec" : "#c3f9ff", f - .7);
    }
  } else if (slug === "lion" || slug === "rooster") {
    const lion = slug === "lion";
    c.globalAlpha *= pose.mouth;
    for (let i = 0; i < 3; i++) {
      const d = 10 + i * 6 + (t * 6 % 1) * 3;
      c.strokeStyle = i % 2 ? "#ffd768" : "#fff6bb";
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(lion ? -37 : -45, (lion ? 57 : 47) - view.bounds.bottom * 128, d, 2.55, 3.67);
      c.stroke();
    }
  } else if (slug === "fish") {
    // Let bubbles clear the curved cheek before they rise past the eye.
    c.globalAlpha *= 1 - Math.sin(Math.PI * pose.turn);
    for (let i = 0; i < 5; i++) {
      const f = (t * 1.8 + i / 5) % 1;
      const drift = 1 - (1 - f) ** 10;
      const x = -52 - (13 + Math.sin(f * tau + i) * 2) * drift;
      const y = 75 - view.bounds.bottom * 128 - f * 72;
      c.strokeStyle = "#ddfffe";
      c.lineWidth = .9;
      c.beginPath();
      c.arc(x, y, 1.8 + f * 4, 0, tau);
      c.stroke();
      oval(c, x - 1, y - 2, 1.1, .72, "#fffdf1");
    }
  }
  c.restore();
  return true;
}
