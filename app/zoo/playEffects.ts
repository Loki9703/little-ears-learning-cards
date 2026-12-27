import { trunkDrop } from "../animals/joints";
import { project, type Journey, type Step, type View } from "../valley/motion";
import type { CubStep } from "./cubs";
import { ball } from "./effects";
import type { bindZooFigure } from "./figure";
import { monkeyTree } from "./monkey";
import { bloom, lily, oval, path, place, stroke, type Brush } from "./paint";
import { isPlayTrip, sceneSpots, type PlayStep, type Spot } from "./play";
import { arc, blend, fetchFacing, hold, isPlayStep } from "./playPose";
import { playbook, type PlayAnimal } from "./playbook";
import { apple, box, boxOpening, bubble, bush, grass, hive, leaf, nest, notes, pool, tree } from "./toys";

type Box = ReturnType<typeof project>;
type Figure = ReturnType<ReturnType<typeof bindZooFigure>["draw"]>;
const tau = Math.PI * 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function dogBall(c: Brush, s: Spot, frame: Box, step: Step | null, view: View, trip: Journey | null) {
  let { x, y } = s;
  const r = s.radius, u = frame.size / 128;
  let spin = 0, ground = s.y + r;
  if (isPlayStep(step) && step.trick === "fetch" && isPlayTrip(trip)) {
    const { t, approach } = step;
    if (trip.ballOrigin) {
      x = trip.ballOrigin.x * view.width;
      ground = trip.ballOrigin.y * view.height + r;
    }
    const end = project(view, trip.approach.to, false);
    const roll = blend(approach, 0, .65);
    const carry = hold(t, .025, .155, .8, .94);
    const drop = blend(t, .82, 1);
    const facing = Math.sin(fetchFacing(t) * Math.PI / 2);
    const grip = frame.cx + u * 46 * facing;
    const pickup = end.cx + u * 46;
    x = mix(mix(x, pickup, roll), grip, carry);
    if (t > .7) x = mix(grip, s.x, drop);
    ground = t > 0 ? frame.base : mix(ground, end.base, roll);
    y = mix(ground - r - Math.abs(Math.sin(roll * tau)) * r * 1.5, frame.base - u * (54 - 4 * Math.abs(facing)), carry);
    spin = roll * tau - drop * 2;
  } else if (step?.action && trip) {
    // Chase the ball already on the field, then bat it back to its resting spot.
    const t = step.action, side = trip.to.direction;
    const roll = blend(t, 0, .79), active = hold(t, 0, .17, .8, 1);
    const reach = frame.size * (.5 - .22 * blend(t, .53, .75));
    const lead = frame.cx + side * (reach + r * Math.sin(roll * Math.PI));
    x = mix(s.x, Math.max(r, Math.min(view.width - r, lead)), active);
    ground = mix(ground, frame.base, active);
    const bounce = (1 - roll) * Math.abs(Math.sin(roll * Math.PI * 3)) + .42 * arc(t, .8, 1);
    y = ground - r - bounce * r * 2.1;
    spin = (x - s.x) / r;
  }
  oval(c, x, ground, r, r * .23, "#5a402b44");
  place(c, x, y, r / 13, () => ball(c, false, spin));
  Object.assign(s, { x, y });
}

function frogScene(back: Brush, c: Brush, frame: Box, spots: Spot[], play: PlayStep | null, time: number) {
  const u = frame.size / 128;
  spots.forEach((s, i) => {
    const active = play?.trick === "pad" && play.index === i;
    const wave = active ? Math.sin(play.t * 2 * tau) * (1 - play.t) : 0;
    const occupied = Math.abs(frame.cx - s.x) < frame.size * .23 && Math.abs(frame.base - s.y) < frame.size * .16;
    place(back, s.x, s.y + wave * u * 4, u, () => {
      lily(back, 0, 0, occupied ? 60 : 43);
      bloom(back, i ? 25 : -25, -6, 5.2, i ? "#ff9aaf" : "#fffdee");
    }, wave * .12);
  });
  if (!play) return;
  const { t, trick } = play;
  place(c, frame.cx, frame.base, u, () => {
    if (trick === "plunge") {
      const f = t < .51 ? arc(t, .26, .52) : arc(t, .53, .88);
      oval(c, 0, 1, 51 + f * 13, 6 + 2 * f, "#80e2e7b3");
      for (let i = -4; i <= 4; i++) {
        oval(c, i * (11 + 4 * f), -f * (19 + 9 * Math.cos(i * 3)), 2.4 * f, 4.3 * f, "#bcf5ef", i * .2);
      }
    } else if (trick !== "pad") {
      lily(back, frame.cx, frame.base - 3 * u, 63 * u, false);
    }
    if (trick === "tongue") {
      const reach = hold(t, .31, .42, .46, .6);
      const x = 78 + 4 * Math.cos(time * 5), y = -81 + 5 * Math.sin(time * 7);
      if (reach > 0) stroke(c, `M0-54Q${reach * 34} -50 ${reach * x} ${mix(-54, y, reach)}`, "#ff7081", 6);
      if (t < .6) place(c, t < .46 ? x : x * reach, t < .46 ? y : mix(-54, y, reach), 1 - blend(t, .51, .59), () => {
        oval(c, 0, -4, 3, 6, "#e3fff5", -.6);
        oval(c, 4, -4, 3, 6, "#acdbed", .6);
        oval(c, 0, 0, 5.6, 4, "#684453");
        oval(c, -2, -1, 1.3, 1.3, "#fff");
      });
    }
    if (trick === "croak") place(c, -48, -72, 1, () => notes(c, t));
  });
}

function elephantScene(c: Brush, frame: Box, s: Spot, sample: Figure, play: PlayStep | null) {
  const u = frame.size / 128;
  const { pose, mirror } = sample;
  const a = -pose.accent * Math.PI / 2;
  const x = frame.cx + mirror * u * (-10 - 47 * Math.cos(a) - 11 * Math.sin(a));
  const y = frame.base + u * (-65 + trunkDrop(pose) - 47 * Math.sin(a) + 11 * Math.cos(a));
  const t = play?.trick === "water" ? play.t : 0;
  const open = hold(t, .4, .73, .91, 1);
  place(c, s.x, s.y, u, () => {
    stroke(c, "M0 28Q4 15 0 1", "#438343", 3);
    leaf(c, 9, 16, -.47, .68);
    leaf(c, -6, 19, -2.58, .55);
    oval(c, 0, -2, 9, 13, "#ec5e75");
    oval(c, -3, -2, 6, 11, "#ffa48a", -.35);
    if (open) bloom(c, 0, -3, open * 10, "#ff8694");
  });
  if (play?.trick === "fruit") {
    place(c, x, y - 7 * u, u * hold(play.t, 0, .14, .84, 1), () => apple(c), a);
  }
  if (t > .27 && t < .83) for (let i = 0; i < 22; i++) {
    const f = ((t - .27) * 3.4 - i / 22 + 1) % 1;
    if (f > (t - .27) * 4 || f < (t - .61) * 4.6) continue;
    const px = mix(x, s.x, f) + Math.sin(i * 11) * 6 * u * f;
    const py = mix(y, s.y - 7 * u, f) - 36 * u * Math.sin(Math.PI * f);
    oval(c, px, py, 1.7 * u, 2.8 * u, i % 2 ? "#6edfff" : "#c6ffff", -.22);
  }
}

function vine(c: Brush, view: View, frame: Box, s: Spot, sample: Figure, play: PlayStep | null, lift: number) {
  const { u, branch } = monkeyTree(view);
  const grasp = sample.pose.grasp ?? 0;
  const x = mix(s.x, frame.cx - 58 * u, grasp);
  const y = mix(s.y, frame.base - lift - 82 * u, grasp);
  const anchor = view.width * .49;
  const stem = `M${anchor} -6Q${x} ${y - 62 * u} ${x} ${y}`;
  stroke(c, stem, "#387242", 5 * u);
  stroke(c, stem, "#94cb4e", 2 * u);
  leaf(c, x - 8 * u, y - 14 * u, -2.37, u * .84);
  leaf(c, x + 9 * u, y - 26 * u, -.38, u * .94);
  place(c, x, y, u, () => {
    stroke(c, "M0-3C-24-6-13 21 0 11C12 1-2-9-7 0", "#68b347", 4);
  });
  Object.assign(s, { x, y });
  if (play?.trick === "swing") place(c, view.width * .71, branch + 3 * u, u, () => {
    const end = view.width * .3 / u;
    stroke(c, `M-38 0Q12 7 ${end} -11`, "#78422b", 10);
    stroke(c, `M-38 -3Q12 4 ${end} -14`, "#bd7848", 4);
    leaf(c, 36, -6, -.67);
  });
}

function garden(c: Brush, s: Spot, frame: Box, play: PlayStep | null, sample: Figure) {
  const u = frame.size / 128;
  place(c, s.x, s.y, u, () => hive(c));
  if (play?.trick !== "hive" && play?.trick !== "pollen") return;
  const t = play.t;
  const home = play.trick === "hive";
  const drop = home ? blend(t, .21, .6) : 0;
  for (const side of [-1, 1]) {
    const x = frame.cx + sample.mirror * u * (-22 + side * (8 + 3 * Math.sin(4 * tau * t)));
    const y = frame.base - 18 * u;
    const r = 7 * u * (home ? 1 - drop : hold(t, .02, .31, .85, 1));
    place(c, mix(x, s.x, drop), mix(y, s.y, drop), r, () => {
      oval(c, 0, 0, 1, 1, "#ffa020");
      oval(c, -.13, -.2, .8, .76, "#ffdc3a");
      oval(c, -.32, -.49, .26, .2, "#fff3b2");
    });
  }
}

function farm(back: Brush, c: Brush, slug: PlayAnimal, s: Spot, frame: Box, t: number) {
  const u = frame.size / 128;
  const shake = Math.sin(t * tau * 3) * Math.sin(t * Math.PI);
  if (slug === "cow") {
    place(c, s.x, s.y, u, () => grass(c, arc(t, .13, .72) - .21 * arc(t, .72, .91)));
  } else if (slug === "sheep") {
    place(back, s.x, s.y, u, () => tree(back, shake * 2));
    if (t > .23) {
      const f = blend(t, .23, .93);
      leaf(c, s.x + u * (16 + 21 * Math.sin(f * 8)), s.y + u * (-22 + 57 * f), 5 * f, u * .75 * (1 - blend(t, .86, 1)));
    }
  } else if (slug === "rooster") {
    place(c, s.x, s.y, u, () => {
      for (let i = 0; i < 12; i++) {
        const f = 1 - hold(t, .15 + .33 * (i % 3), .2 + .33 * (i % 3), .95, 1);
        oval(c, Math.sin(i * 11) * 16, Math.sin(i * 4) * 5, f * 3.7, f * 2.3, i % 2 ? "#ffd759" : "#fff5b7", i);
      }
    });
  } else if (slug === "pig") {
    place(t ? c : back, s.x, s.y, u, () => pool(t ? c : back, true, t));
  } else if (slug === "horse") {
    place(back, s.x, s.y, u, () => {
      stroke(back, "M0 75V-17", "#87562e", 3.5);
      path(back, "M0-16Q-14-21-31-12L-23-4L-29 6Q-17 0 0 4Z", "#fa6153");
      oval(back, -11, -7, 4, 4, "#ffec8c");
      oval(back, 0, -17, 3, 3, "#ffcf4d");
    }, .05 * shake);
  }
}

// The fish passes in front of the far post and behind the nearer one.
function stoneArch(c: Brush, near: boolean) {
  const stones = near
    ? [[-40, 5], [-42, -15], [-41, -36], [-39, -57], [-35, -78], [-25, -97], [-8, -109]]
    : [[41, -6], [42, -27], [40, -49], [37, -69], [30, -89], [17, -104], [3, -111]];
  if (!near) oval(c, 0, 5, 57, 11, "#16597945", -.09);
  stroke(c, near ? "M-40 5C-46-41-40-94-8-109" : "M41-6C47-57 36-107 3-111",
    near ? "#375479" : "#294d6c", 26);
  stones.forEach(([x, y], i) => {
    const shade = near ? (i % 2 ? "#6e97b7" : "#85abc1") : (i % 2 ? "#477694" : "#58839b");
    oval(c, x, y, i === 0 ? 17 : 13, 13, shade, i * .4);
    oval(c, x - 3, y - 6, 7, 3.5, near ? "#c2e4dc" : "#83b6be", -.36);
  });
  if (near) {
    path(c, "M-38 12Q-49 7-46-11Q-35-4-38 12Q-34-7-23-5Q-25 8-38 12", "#29ad88");
    oval(c, -48, 14, 9, 5, "#44849c");
    oval(c, -33, 15, 8, 4, "#81b9c2");
  }
}

// Transient obstacles stay in the world as the actor travels past them.
function crossing(back: Brush, c: Brush, view: View, trip: Journey | null, play: PlayStep) {
  if (!isPlayTrip(trip) || !trip.route) return;
  const { trick, t } = play;
  const a = project(view, trip.route.from, trick === "arch");
  const b = project(view, trip.route.to, trick === "arch");
  const u = a.size / 128;
  const x = (a.cx + b.cx) / 2;
  if (trick === "hill") place(back, x, a.base, u, () => {
    back.globalAlpha = hold(t, 0, .17, .8, 1);
    const w = Math.abs(a.cx - b.cx) / (2 * u);
    path(back, `M${-w} 1Q0-42 ${w} 1Q0 12 ${-w} 1`, "#72b44a");
    oval(back, 0, -17, w * .35, 4, "#96ce54");
  });
  if (trick === "hurdle") place(back, x, a.base, u * hold(t, 0, .15, .84, 1), () => {
    path(back, "M-11-20H11V0H-11Z", "#994f29");
    stroke(back, "M-6-18V-3M2-11V0", "#cc8044", 3);
    oval(back, 0, -19, 11, 4.4, "#ffcb80");
    oval(back, 0, -19, 6, 2.1, "#d79658");
  });
  if (trick === "arch") {
    for (const layer of [back, c]) place(layer, x, a.base, u, () => {
      layer.globalAlpha = hold(t, 0, .13, .87, 1);
      layer.scale(b.cx > a.cx ? 1 : -1, 1);
      stoneArch(layer, layer === c);
    });
  }
}

function local(c: Brush, play: PlayStep) {
  const { t, trick } = play;
  const e = hold(t, 0, .19, .82, 1);
  c.globalAlpha *= e;
  switch (trick) {
    case "weeds":
      for (let i = -4; i <= 4; i++) {
        const x = i * 11, y = -53 - Math.cos(i * 3) * 19, bend = Math.sin(t * 12 + i) * 9;
        stroke(c, `M${x} 5Q${x + 15} -30 ${x + bend} ${y}`, i % 2 ? "#1d9383" : "#46c689", 8);
        leaf(c, x + bend, y, -1.3, .8);
      }
      break;
    case "bubbles":
      for (let i = 0; i < 6; i++) {
        const f = (t * 1.6 + i / 6) % 1;
        bubble(c, -51 - 11 * f + 3 * Math.sin(9 * f), -37 - 80 * f, 3 + 5 * f);
      }
      break;
    case "swat": {
      const f = blend(t, .52, .96);
      const x = 59 + Math.cos(t * 15) * 6 + 25 * f, y = -48 + Math.sin(t * 19) * 10 - 60 * f;
      oval(c, x - 2, y - 4, 2, 4, "#deeffc", -.45);
      oval(c, x + 2, y - 4, 2, 4, "#daf4ff", .45);
      oval(c, x, y, 4, 3, "#664439");
      break;
    }
    case "chew":
      leaf(c, -29, -49 + 3 * Math.sin(t * 25), -2.67, .94 - .85 * t);
      break;
    case "graze":
      place(c, -32, -12, 1.25, () => grass(c, arc(t, .36, .85)));
      break;
    case "apple":
      place(c, -28, -15, 1.19, () => apple(c), .09 * Math.sin(t * 18));
      break;
    case "drink":
      place(c, -37, 0, .93, () => pool(c, false, 0));
      for (const f of [0, .5]) oval(c, -46, -5, 12 * ((3 * t + f) % 1), 1, "#dcfcff");
      break;
    case "scratch":
    case "hoof":
      for (let i = 0; i < 6; i++) {
        const f = (t * 3 + i * .07) % 1;
        oval(c, -25 + f * (29 + 5 * i), -3 - (8 + i) * Math.sin(f * Math.PI), 2, 1.7, "#d89b5d");
      }
      break;
    case "wool":
    case "fluff":
    case "mane":
    case "shake":
    case "ears":
    case "listen":
      for (const side of [-1, 1]) place(c, side * (trick === "ears" ? 30 : 49), trick === "ears" ? -101 : -69, 1, () => {
        c.scale(side, 1);
        stroke(c, "M4-6L12-10M4 1L14 1M4 8L12 12", "#fff2a9", 2.5);
      }, Math.sin(t * 19) * .16);
      break;
    case "sing":
      place(c, -38, -65, 1.2, () => notes(c, t));
      break;
    case "sun":
      oval(c, 37, -87, 11, 11, "#ffda57");
      for (let i = 0; i < 8; i++) place(c, 37, -87, 1, () => stroke(c, "M0-15V-19", "#fff0a0", 2.7), i * tau / 8 + t);
      break;
    case "yawn":
      bubble(c, -42, -46, arc(t, .28, .79) * 8);
      break;
  }
}

export function drawPlay(back: Brush, c: Brush, slug: PlayAnimal, view: View, frame: Box,
  step: Step | null, trip: Journey | null, sample: Figure, lift: number, time: number) {
  const spots = sceneSpots(slug, view);
  const s = spots[0];
  if (!s) return spots;
  const play = isPlayStep(step) ? step : null;
  const u = frame.size / 128;
  const t = play?.trick === playbook[slug].response ? play.t : 0;
  const cub = step as CubStep | null;
  switch (slug) {
    case "dog":
      dogBall(c, s, frame, step, view, trip);
      break;
    case "cat": {
      // Keep the inside behind the kitten so its face peeks over the front rim.
      place(back, s.x, s.y, u, () => boxOpening(back));
      const layer = t && t < .92 ? c : back;
      place(layer, s.x, s.y, u, () => box(layer, .47 * Math.sin(t * tau * 3) * arc(t, .02, .75)));
      break;
    }
    case "frog": frogScene(back, c, frame, spots, play, time); break;
    case "elephant": elephantScene(c, frame, s, sample, play); break;
    case "fish": {
      const f = 1 - hold(t, 0, .074, .7, 1);
      bubble(c, s.x, s.y, s.radius * f);
      if (s.companion) bubble(c, s.companion.x, s.companion.y, s.companion.radius * f);
      if (f < .15) spots.length = 0;
      const pop = arc(t, 0, .18);
      for (let i = 0; i < 8; i++) {
        const r = s.radius * (1 + pop * .75);
        oval(c, s.x + r * Math.cos(i * tau / 8), s.y + r * Math.sin(i * tau / 8), 2 * pop, 3 * pop, "#c6fffb", i);
      }
      break;
    }
    case "cow": case "sheep": case "rooster": case "pig": case "horse":
      farm(back, c, slug, s, frame, t);
      break;
    case "bird": {
      place(back, s.x, s.y, u, () => nest(back));
      if (play?.trick === "nest") {
        const drop = blend(t, .24, .52);
        const x = mix(frame.cx - 5 * u, s.x, drop);
        const y = mix(frame.base - lift - (53 + 160 * sample.pose.headLift) * u, s.y - 6 * u, drop);
        place(c, x, y, u, () => {
          c.globalAlpha *= 1 - blend(t, .9, 1);
          stroke(c, "M-22-3Q-2 4 23-4", "#f6ce68", 3);
          leaf(c, 14, -5, -.32, .62);
        }, -.35 * (1 - drop));
      }
      break;
    }
    case "turtle":
      place(c, s.x, s.y, u, () => {
        const bite = hold(t, .37, .48, .9, 1);
        path(c, `M-19 7Q-25-16-5-14Q14-18 19-7Q${21 - bite * 23} 0 18 7Q-3 21-19 7`, "#97d54d");
        stroke(c, "M-24 10L8-3M-7 3L-7-7M-6 3L3 6", "#e4ef87", 2.5);
      });
      break;
    case "butterfly": {
      if (t && play) {
        const flower = spots[play.index];
        for (let i = 0; i < 6; i++) {
          const f = (2 * t + i / 6) % 1;
          oval(c, flower.x + Math.sin(i * 11) * f * 25 * u, flower.y - (6 + f * 34) * u, 2 * u, 2 * u, "#fff58b");
        }
      }
      break;
    }
    case "bee": garden(c, s, frame, play, sample); break;
    case "rabbit": {
      const layer = t && t < .77 ? c : back;
      place(layer, s.x, s.y, u, () => bush(layer, Math.sin(t * 24) * 3));
      break;
    }
    case "lion":
      oval(back, s.x + 9 * u, s.y + 17 * u, u * 53, 14 * u, "#2a573c69");
      place(back, s.x - 19 * u, s.y - 20 * u, u * 1.12, () => tree(back, 0));
      break;
    case "monkey": vine(back, view, frame, s, sample, play, lift); break;
    case "bear": {
      const sniff = cub?.gesture === "sniff" ? cub.action : 0;
      place(c, s.x, s.y + 32 * u, u, () => {
        place(c, 0, -10, 1, () => grass(c, 0));
        for (const side of [-1, 1, 0]) {
          const dx = side * 13 + 5 * Math.sin(tau * 2 * sniff);
          const dy = -29 + 8 * Math.abs(side);
          stroke(c, `M0 0Q0-20 ${dx} ${dy}`, "#468946", 2);
          bloom(c, dx, dy, side ? 4.5 : 6, side ? "#fff3a8" : "#ff93aa");
        }
      });
      break;
    }
    case "panda": {
      const eat = cub?.gesture === "eat" ? cub.action : 0;
      const take = hold(eat, .015, .22, .84, 1);
      place(back, s.x, s.y, u, () => {
        oval(back, 3, 64, 18, 4, "#284b3559");
        stroke(back, "M3 64L0 0", "#588245", 7);
        stroke(back, "M-2 51H6M-3 29H5M-4 9H4", "#bbe080", 2);
        leaf(back, 11, 16, -.38);
        leaf(back, 0, 0, -.86, 1.43);
      });
      // The sprig bends toward the paws as the existing feeding pose takes over.
      leaf(c, s.x - (12 + 25 * take) * u, s.y + 8 * take * u, -2.5, 1.12 * u * (1 - take));
      break;
      break;
    }
  }
  if (play?.t) {
    crossing(back, c, view, trip, play);
    place(c, frame.cx, frame.base - lift, u, () => {
      c.scale(sample.mirror, 1);
      local(c, play);
    });
  }
  return spots;
}
