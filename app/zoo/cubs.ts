import { climbStride, trunkCenter } from "../animals/cubClimb";
import type { PetPose } from "../petGait";
import { clamp, planTrip, project, sampleTrip, type Destination, type Journey, type Performance,
  type Position, type Step, type View } from "../valley/motion";

export type Cub = "bear" | "panda";
export const isCub = (slug: string): slug is Cub => slug === "bear" || slug === "panda";
export const cubActions = {
  wave:  { label: "站立招手", icon: "👋", seconds: 4.2 },
  honey: { label: "尝蜂蜜", icon: "🍯", seconds: 5 },
  tree:  { label: "爬大树", icon: "🌳", seconds: 7.2 },
  sniff: { label: "闻一闻", icon: "🌼", seconds: 3.8 },
  eat:   { label: "抱竹啃食", icon: "🎋", seconds: 5.6 },
  roll:  { label: "打个滚", icon: "🐾", seconds: 3.2 },
  cane:  { label: "爬竹竿", icon: "🌿", seconds: 6.1 },
  rest:  { label: "趴下休息", icon: "💤", seconds: 5.4 },
};
export type CubAction = keyof typeof cubActions;
export const choices: Record<Cub, CubAction[]> = {
  bear: ["wave", "honey", "tree", "sniff"], panda: ["eat", "roll", "cane", "rest"],
};

// Play a different gesture each time until all four have been seen.
export function cubPlaylist(slug: Cub) {
  let remaining = choices[slug].slice(1);
  let last = choices[slug][0];
  let first = true;
  return () => {
    if (first) { first = false; return last; }
    if (!remaining.length) remaining = choices[slug].slice();
    const pool = remaining.filter(key => key !== last);
    last = pool[Math.floor(Math.random() * pool.length)];
    remaining.splice(remaining.indexOf(last), 1);
    return last;
  };
}

const roots = { x: .296, depth: .73 };
const jar = { x: .692, depth: .825 };
const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const blend = (t: number, a: number, b: number) => ease((t - a) / (b - a));

// All prop offsets are in the same 128 units as the paws in the SVG.
export function cubLandmarks(view: View) {
  const tree = project(view, roots, false);
  const pot = project(view, jar, false);
  const u = tree.size / 128;
  const height = Math.min((tree.top - view.ceiling) / u - 6, (view.floor - view.ceiling) * .43 / u);
  return { u, trunkX: tree.cx - (64 - trunkCenter) * u, base: tree.base, climb: Math.max(0, height),
    jarX: pot.cx + 43 * u, jarY: pot.base };
}

export function cubHit(slug: Cub, view: View, x: number, y: number): CubAction | undefined {
  const m = cubLandmarks(view);
  if (y <= m.base + 8 * m.u && y > view.ceiling &&
      Math.abs(x - m.trunkX) < Math.max(22, m.u * (slug === "panda" ? 18 : 24))) {
    return slug === "panda" ? "cane" : "tree";
  }
  if (slug === "bear" && Math.abs(x - m.jarX) < Math.max(22, 24 * m.u)
      && Math.abs(y - m.jarY + 15 * m.u) < Math.max(22, 22 * m.u)) return "honey";
}

type CubPoint = Position & { height?: number };
type CubTrip = Journey & {
  approach: Journey;
  descend: number;
  from: CubPoint;
  gesture?: CubAction;
  seconds: number;
};

export function cubStill(trip: CubTrip) {
  const moment = trip.gesture === "roll" ? .18 : trip.gesture === "honey" ? .39 : .6;
  return trip.duration - (1 - moment) * trip.seconds;
}

export type CubStep = Step & {
  point: CubPoint;
  gesture?: CubAction;
  lift?: number;
  grip?: number;
  dx?: number;
  dy?: number;
};

export function planCubTrip(slug: Cub, act: Performance, view: View, from: CubPoint,
  kind: Journey["kind"], target: Destination, auto: boolean, action?: CubAction, visit?: Destination): CubTrip {
  const gesture = kind === "perform" ? action ?? choices[slug][0] : undefined;
  const descending = from.height ?? 0;
  const descend = descending ? .35 + descending * 1.6 : 0;
  const start = project(view, from, false);
  const sign = start.cx < view.width * .5 ? 1 : -1;
  const goal = gesture === "cane" || gesture === "tree" ? roots : gesture === "honey" ? jar
    : visit ?? (gesture === "roll" ? { x: (start.cx + sign * start.size * 1.63) / view.width, depth: from.depth }
    : gesture ? from : target);
  const approach = planTrip(act, false, view, from, kind === "call" ? "call" : "walk", goal, auto);
  const end = project(view, approach.to, false);
  const distance = Math.hypot(end.cx - start.cx, end.base - start.base) / start.size;
  // Distinct crossing speeds even when a long walk reaches the stage's time limit.
  if (approach.stride < .001 || gesture === "roll") approach.duration = 0;
  else if (kind !== "call") approach.duration = Math.min(slug === "panda" ? 5.6 : 4.9, (.72 + 1.46 * distance) / act.pace);
  approach.cycles = Math.max(1, Math.round(distance / (slug === "panda" ? .30 : .38)));
  const climbing = gesture === "tree" || gesture === "cane";
  // The climb always ends facing the trunk, including approach from the left.
  const to = climbing ? { ...approach.to, direction: -1 as const } : approach.to;
  const seconds = gesture ? cubActions[gesture].seconds : 0;
  return { ...approach, from, to, approach, gesture, descend, seconds, kind,
    duration: Math.max(.01, descend + approach.duration + seconds) };
}

export function sampleCubTrip(view: View, act: Performance, position: CubPoint,
  journey: Journey | CubTrip | null, elapsed: number): CubStep | null {
  const trip = journey && "approach" in journey ? journey : null;
  const still: Step = { point: position, walking: 0, phase: 0, stride: 0, progress: 0, action: 0 };
  function onTrunk(height: number, grip: number, progress: number): CubStep {
    return { ...still, point: { ...roots, height, direction: -1 }, progress,
      grip, lift: height * cubLandmarks(view).climb };
  }
  if (!trip) return position.height ? onTrunk(position.height, 1, 0) : null;
  const progress = clamp(elapsed / trip.duration);
  const { descend, approach, gesture, seconds } = trip;
  if (elapsed < descend) {
    return onTrunk((trip.from.height ?? 0) * (1 - blend(elapsed, 0, descend - .32)),
      1 - blend(elapsed, descend - .32, descend), progress);
  }
  const after = elapsed - descend - approach.duration;
  if (after < 0 || !gesture) {
    if (!approach.duration) return { ...still, point: trip.to, progress };
    const a = project(view, approach.from, false), b = project(view, approach.to, false);
    const unit = 128 / (a.size * approach.cycles);
    return { ...sampleTrip(act, approach, elapsed - descend), progress,
      dx: (b.cx - a.cx) * unit, dy: (b.base - a.base) * unit };
  }
  const t = clamp(after / seconds);
  if (gesture === "tree" || gesture === "cane") {
    // Use a short acceleration at each end. Each planted pair supports one
    // pull, decelerating while the opposite pair reaches for a higher hold.
    const panda = gesture === "cane";
    const height = cubLandmarks(view).climb;
    const pulls = Math.max(2, Math.round(2 * height / climbStride));
    const pull = (v: number) => {
      const f = v < .12 ? v * v / .24 : v > .88 ? .88 - (1 - v) ** 2 / .24 : v - .06;
      const cycle = f / .88 * pulls;
      return (cycle - .36 * Math.sin(cycle * Math.PI * 2) / (Math.PI * 2)) / pulls;
    };
    const up = pull(clamp((t - .12) / (panda ? .45 : .39)));
    const down = panda ? blend(t, .69, .89) : pull(clamp((t - .625) / .27));
    const grip = blend(t, 0, .12) * (1 - blend(t, .895, 1));
    return { ...onTrunk(clamp(up - down), grip, progress), gesture, action: t };
  }
  const point = { ...trip.to };
  if (gesture === "roll") {
    point.x = approach.from.x + (trip.to.x - approach.from.x) * blend(t, .18, .83);
    point.depth = approach.from.depth + (trip.to.depth - approach.from.depth) * blend(t, .18, .83);
  }
  return { ...still, point, progress, gesture, action: t };
}

export type CubPose = PetPose & {
  stepPhase?: number; walking?: number; strideX?: number; strideY?: number;
  honey?: number; lick?: number; tumble?: number; tuck?: number; climbing?: number; slide?: number;
};

// The old small-card animation also calls the rig, without these stage cues.
export function poseCub(p: CubPose, step: CubStep | null, panda: boolean) {
  const t = step?.action ?? 0, move = step?.walking ?? 0;
  const phase = step?.phase ?? 0;
  const gesture = step?.gesture ?? (panda ? "eat" : "wave");
  const pulse = (a: number, b: number, c: number, d: number) => blend(t, a, b) * (1 - blend(t, c, d));
  const beat = (n: number) => Math.sin(t * Math.PI * 2 * n);
  p.stepPhase = phase;
  p.walking = move;
  p.strideX = step?.dx ?? 0;
  p.strideY = step?.dy ?? 0;
  p.travelY = -(step?.lift ?? 0) / 128;
  p.stretch = step?.grip ?? 0;
  // A panda loosens its grip to slide down. The bear steps down paw by paw.
  p.climbing = (step?.lift ?? 0) / climbStride;
  p.slide = gesture === "cane" ? blend(t, .59, .69) : 0;
  p.head += Math.sin(phase * Math.PI * 2) * move * (panda ? .051 : .026);
  if (p.stretch) {
    p.head += (.018 * Math.sin(p.climbing * Math.PI * 2) - .03) * p.stretch
      + .098 * pulse(.49,.57,.61,.73) + .12 * p.slide * p.stretch;
    p.blink = Math.max(p.blink, .9 * pulse(.8,.87,.9,.96));
    p.mouth = .7 * pulse(.51,.57,.65,.72);
  } else if (gesture === "wave") {
    p.rise = pulse(.025,.26,.76,.99);
    p.accent = beat(3.4) * p.rise;
    p.head += .091 * p.accent;
    p.mouth = .63 * p.rise;
  } else if (gesture === "eat") {
    p.rise = pulse(.015,.22,.83,.99);
    p.accent = beat(4) * pulse(.25,.32,.73,.8);
    p.head += p.accent * .028;
    p.mouth = pulse(.23,.31,.72,.82) * (.5 - .5 * Math.cos(t * Math.PI * 18));
    p.blink = Math.max(p.blink, pulse(.48,.52,.57,.61));
  } else if (gesture === "honey") {
    p.rise = p.honey = pulse(0,.17,.84,1);
    p.lick = pulse(.22,.36,.42,.53) + pulse(.56,.7,.76,.83);
    p.head -= .085 * p.rise;
    p.mouth = .88 * p.lick;
    p.blink = Math.max(p.blink, pulse(.34,.39,.43,.47) + pulse(.68,.73,.77,.81));
  } else if (gesture === "roll") {
    p.tuck = pulse(.01,.2,.81,.99);
    p.tumble = blend(t,.18,.83) * 360 * (step?.point.direction ?? 1);
    p.blink = Math.max(p.blink, p.tuck);
  } else if (gesture === "sniff") {
    p.crouch = pulse(.02,.25,.62,.79);
    p.headLift = .023 * beat(6) * p.crouch + .056 * pulse(.69,.79,.86,1);
    p.head += .14 * pulse(.68,.8,.88,1);
    p.mouth = .52 * pulse(.75,.82,.91,.98);
  } else if (gesture === "rest") {
    p.crouch = pulse(.01,.26,.82,.99);
    p.blink = Math.max(p.blink, pulse(.33,.42,.7,.78));
    p.mouth = 1.6 * pulse(.24,.39,.47,.61);
    p.head += .11 * p.crouch;
  }
}
