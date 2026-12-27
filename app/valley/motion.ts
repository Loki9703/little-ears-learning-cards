import { dinosaurFootstep, dinosaurPose, dinosaurRigs, type DinosaurSlug } from "../dinosaurMotion";
import { planSteps, sampleSteps, turnTime, walkSeconds, type Gait, type WalkPath } from "./footfalls";

export type Performance = {
  label: string;
  seconds: number;
  pace: number;
  gait?: Gait;
  route?: "flyby";
  // Some gestures finish at permanent landmarks on either side of the scene.
  stops?: readonly [left: Destination, right: Destination];
  // Window of the gesture in which the feet travel to a new point.
  travel?: [number, number];
};

export const performances: Record<DinosaurSlug, Performance> = {
  tyrannosaurus: { label: "大步奔跑", seconds: 3.5, pace: 1.1, travel: [.09, .79] },
  triceratops: { label: "低头冲刺", seconds: 3.2, pace: .95, travel: [.26, .76] },
  brachiosaurus: { label: "伸颈吃叶", seconds: 4.4, pace: .76 },
  stegosaurus: { label: "摆尾扫草", seconds: 3.8, pace: .82 },
  velociraptor: { label: "疾跑跨跳", seconds: 2.9, pace: 1.54, travel: [.06, .9] },
  ankylosaurus: { label: "挥动尾锤", seconds: 3.6, pace: .74 },
  parasaurolophus: { label: "仰头吹号", seconds: 4, pace: .95 },
  spinosaurus: { label: "河边戏水", seconds: 4.6, pace: .89, travel: [0, .39],
    stops: [{ x: .32, depth: 0 }, { x: .68, depth: 0 }] },
  pteranodon: { label: "盘旋滑翔", seconds: 6.6, pace: 1.35, travel: [0, 1], route: "flyby" },
  brontosaurus: { label: "轮流跺脚", seconds: 4.3, pace: .72 },
  diplodocus: { label: "长尾画圈", seconds: 4.1, pace: .81 },
  allosaurus: { label: "俯身扑跳", seconds: 3.1, pace: 1.22, travel: [.3, .78] },
  dilophosaurus: { label: "摇摇双冠", seconds: 3.3, pace: 1.12 },
  carnotaurus: { label: "扬角快跑", seconds: 3, pace: 1.27, travel: [.16, .78] },
  iguanodon: { label: "抬爪摘叶", seconds: 3.9, pace: .88 },
  pachycephalosaurus: { label: "圆头顶果", seconds: 4.1, pace: 1.03 },
  therizinosaurus: { label: "长爪拨枝", seconds: 4.5, pace: .85 },
  hadrosaurus: { label: "扁嘴啄食", seconds: 3.8, pace: .88 },
  deinonychus: { label: "跳过石头", seconds: 3.2, pace: 1.42, travel: [.13, .86] },
  argentinosaurus: { label: "巨步巡游", seconds: 5.2, pace: .63, travel: [.03, .97] },
};

export type Bounds = {
  left: number; right: number; top: number; bottom: number;
  above?: number; below?: number; scale?: number;
};
export type Camera = {
  groundOffset: number; skyCenter: number; widthFraction: number; flightBottom?: number;
};
export type View = { width: number; height: number; ceiling: number; floor: number; bounds: Bounds; camera?: Camera };
export type Destination = { x: number; depth: number };
export type Position = Destination & { direction: -1 | 1 };
export const entrance: Destination = { x: .5, depth: .68 };
export type Journey = {
  kind: "walk" | "call" | "perform";
  setup?: Journey;
  from: Position;
  to: Position;
  duration: number;
  cycles: number;
  path?: WalkPath;
  stride: number;
  auto: boolean;
};
export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(v, hi));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const between = (t: number, start: number, end: number) => ease((t - start) / (end - start));
const arc = (t: number, start: number, end: number) => {
  const f = clamp((t - start) / (end - start));
  return 4 * f * (1 - f);
};
const tau = 2 * Math.PI;

// The scene and touch map share the same shoreline in every aspect ratio.
export const shoreline = (width: number, height: number) =>
  mix(.402, .32, clamp((height / width - .95) / 1.16));

const valleyCamera: Camera = { groundOffset: .024, skyCenter: .15, widthFraction: .27 };
function travelArea(view: View, flying: boolean) {
  const { width, height, ceiling, floor, bounds, camera = valleyCamera } = view;
  const bw = bounds.right - bounds.left, bh = bounds.bottom - bounds.top;
  const ground = flying ? Math.min(floor - Math.min(38, height * .055), height * (camera.flightBottom ?? 1)) : floor;
  const span = Math.max(1, ground - ceiling);
  // Keep the same share of the field across phones, split panes and tablets.
  // In landscape the available height can limit the figure first.
  const size = Math.min(width * camera.widthFraction / bw, span * .39 / bh) * (bounds.scale ?? 1);
  const bodyWidth = size * bw, bodyHeight = size * bh;
  const edge = bodyWidth / 2 + width * .016;
  const near = ground - (bounds.below ?? 0) * size;
  const horizon = flying ? height * camera.skyCenter + bodyHeight / 2 : height * (shoreline(width, height) + camera.groundOffset);
  const far = Math.min(near, Math.max(ceiling + bodyHeight + (bounds.above ?? .045) * size, horizon));
  return { near, far, size, bodyWidth, bodyHeight, edge };
}

export function project(view: View, point: Destination, flying: boolean) {
  const { near, far, size, bodyWidth, bodyHeight, edge } = travelArea(view, flying);
  const base = mix(far, near, clamp(point.depth));
  const cx = clamp(point.x * view.width, edge, view.width - edge);
  return { size, bodyWidth, bodyHeight, cx, base, left: cx - bodyWidth / 2, top: base - bodyHeight };
}

export function destinationAt(view: View, x: number, y: number, flying: boolean): Destination {
  const { near, far, bodyHeight } = travelArea(view, flying);
  // Ground taps place the feet, while air and underwater taps place the centre.
  const base = y * view.height + (flying ? bodyHeight / 2 : 0);
  return { x: clamp(x), depth: clamp((base - far) / Math.max(1, near - far)) };
}

export function nextStop(from: Position, step: number, random: number): Destination {
  // Criss-cross the open meadow and occasionally return to the foreground.
  if (step % 3 === 2) return { x: .5, depth: .91 + random * .08 };
  const side = from.x < .48 || (from.x <= .52 && from.direction === 1) ? 1 : -1;
  return {
    x: .5 + side * (.31 + .14 * random),
    depth: from.depth < .45 ? .65 + .21 * random : .035 + .19 * random,
  };
}

export function planJourney(slug: DinosaurSlug, view: View, from: Position, kind: Journey["kind"], target: Destination, auto: boolean): Journey {
  const profile = performances[slug], flying = dinosaurRigs[slug].kind === "winged";
  if (kind !== "perform" || flying) return planTrip(profile, flying, view, from, kind, target, auto);

  // Walk into the clearing first if the jump, fruit or branch would meet the toolbar.
  const clearance = slug === "pachycephalosaurus" ? .26 : slug === "deinonychus" ? .17
    : slug === "brachiosaurus" ? .14 : 0;
  const start = project(view, from, false);
  let setup: Journey | undefined;
  if (clearance && start.top - view.ceiling < clearance * start.size) {
    const base = view.ceiling + start.bodyHeight + clearance * start.size;
    const destination = destinationAt(view, from.x, base / view.height, false);
    setup = planTrip(profile, false, view, from, "walk", destination, auto);
  }
  const ready = setup?.to ?? from;
  const trip = planTrip(profile, false, view, ready, kind, target, auto);
  if (slug === "deinonychus") {
    // The rock and both landings lie on one level path.
    trip.to.depth = ready.depth;
  } else if (!profile.travel) {
    const head = ["brachiosaurus", "iguanodon", "therizinosaurus", "hadrosaurus", "parasaurolophus"].includes(slug);
    const tail = ["stegosaurus", "diplodocus", "ankylosaurus"].includes(slug);
    if ((head || tail) && Math.min(start.left, view.width - start.left - start.bodyWidth) < .3 * start.size) {
      trip.to.direction = (start.cx < view.width / 2) === head ? 1 : -1;
    }
  }
  if (setup) {
    trip.setup = setup;
    trip.duration += setup.duration;
  }
  return trip;
}

export function planTrip(profile: Performance, flying: boolean, view: View, from: Position, kind: Journey["kind"], target: Destination, auto: boolean): Journey {
  const start = project(view, from, flying);
  const source = { ...from, x: start.cx / view.width };
  if (kind === "perform") {
    const side = source.x < .47 ? 1 : source.x > .53 ? -1 : from.direction;
    if (profile.stops) target = profile.stops[side === -1 ? 0 : 1];
    else target = profile.travel ? {
      x: .5 + side * .38,
      depth: from.depth > .47 ? .19 : .76,
    } : source;
  }
  const end = project(view, target, flying);
  const dx = end.cx - start.cx;
  const relative = Math.hypot(dx, (end.base - start.base) * 1.5) / start.size;
  const duration = kind === "perform" ? profile.seconds : kind === "call" ? clamp(.6 + relative * .48, .65, 1.44)
    : clamp((.78 + relative * 1.66) / profile.pace, .82, 5.2);
  // Limit the number of strides to the time actually spent moving the feet.
  const travel = kind === "perform" ? profile.travel : undefined;
  const movingSeconds = duration * (travel ? travel[1] - travel[0] : 1);
  const maxCycles = Math.floor(movingSeconds * clamp(profile.pace * 2.2, 1.55, 3));
  const direction = Math.abs(dx) < 10 ? from.direction : dx < 0 ? -1 : 1;
  const path = profile.gait && relative > .001
    ? { dx: dx * 128 / start.size, dy: (end.base - start.base) * 128 / start.size, turn: from.direction !== direction }
    : undefined;
  const cycles = path && profile.gait ? planSteps(profile.gait, path)
    : Math.max(1, Math.min(maxCycles, Math.round(relative / (profile.pace > 1.2 ? .215 : .16))));
  const seconds = kind === "perform" ? duration
    : Math.max(duration, walkSeconds({ path, cycles }, kind === "call" ? 3.15 : 2.45));
  return {
    kind, from: source, auto, duration: seconds, path,
    to: { x: end.cx / view.width, depth: target.depth, direction },
    cycles, stride: Math.min(.146, .6 * relative / cycles),
  };
}

export function sampleJourney(slug: DinosaurSlug, journey: Journey, elapsed: number) {
  const { setup } = journey;
  if (!setup) return sampleTrip(performances[slug], journey, elapsed);
  const step = elapsed < setup.duration
    ? sampleTrip(performances[slug], setup, elapsed)
    : sampleTrip(performances[slug], { ...journey, duration: journey.duration - setup.duration }, elapsed - setup.duration);
  return { ...step, progress: clamp(elapsed / journey.duration) };
}

export function sampleTrip(profile: Performance, journey: Journey, elapsed: number) {
  const t = clamp(elapsed / journey.duration);
  const { from, to, kind, cycles, stride } = journey;
  const special = kind === "perform";
  const [a, b] = special ? profile.travel ?? [0, 1] : [0, 1];
  const start = !special && journey.path?.turn ? turnTime / journey.duration : a;
  const footfalls = journey.path && profile.gait
    ? sampleSteps(profile.gait, journey.path, cycles, (t - start) / (b - start)) : undefined;
  const p = footfalls?.along ?? between(t, a, b);
  const point: Position = {
    x: mix(from.x, to.x, p), depth: mix(from.depth, to.depth, p), direction: to.direction,
  };
  if (special && profile.route === "flyby") {
    // Three curved passes through the valley, changing heading at each bank.
    const sign = to.x > from.x ? 1 : -1;
    const turn1 = to.x, turn2 = 1 - to.x;
    point.x = t < .28 ? mix(from.x, turn1, between(t, 0, .28))
      : t < .69 ? mix(turn1, turn2, between(t, .28, .69)) : mix(turn2, to.x, between(t, .69, 1));
    point.direction = t < .28 || t >= .69 ? sign : sign === 1 ? -1 : 1;
    point.depth = t < .31 ? mix(from.depth, .02, between(t, 0, .31))
      : t < .64 ? mix(.02, .73, between(t, .31, .64)) : mix(.73, to.depth, between(t, .64, 1));
  }
  const walking = stride < .001 ? 0 : Math.min(1, (p * 12) ** .5, ((1 - p) * 12) ** .5);
  return { point, progress: t, action: special ? t : 0, phase: footfalls?.phase ?? p * cycles,
    walking: footfalls?.moving ?? walking, stride, ...(footfalls && { footfalls }) };
}

export type Step = ReturnType<typeof sampleJourney>;

// All offsets are measured in fractions of the texture. Keep the front and
// back feet on opposite phases and rotate the body around the planted feet.
export function valleyPose(slug: DinosaurSlug, time: number, step: Step | null, voice?: number) {
  const rig = dinosaurRigs[slug];
  const t = step?.action ?? 0;
  const facing = rig.facing ?? -1;
  const flying = rig.kind === "winged";
  const light = rig.kind === "nimble";
  const walking = step?.walking ?? 0;
  const phase = step?.phase ?? 0;
  const wave = Math.sin(phase * tau);
  const stride = step?.stride ?? 0;
  const pose = { ...dinosaurPose(rig, time, 1, 0, voice != null, 0, voice ?? 0), accent: 0 };
  const foot = (offset: number) => dinosaurFootstep(phase + offset, stride, light ? .058 : .041);
  const a = foot(0), b = foot(.5);
  pose.feet = flying ? 0 : -a.x * facing * walking;
  pose.footBX = flying ? 0 : -b.x * facing * walking;
  pose.footAY = flying ? 0 : a.y * walking;
  pose.footBY = flying ? 0 : b.y * walking;
  pose.head += .024 * wave * walking;
  pose.tail = flying ? 0 : Math.sin(time * 1.7) * .021 + wave * walking * .067;
  pose.wings = flying ? Math.sin(time * 4.3) * (.062 + walking * .084) : 0;
  let lift = flying ? .013 * Math.sin(time * 1.7) : Math.abs(wave) * walking * (light ? .014 : .007);
  let tilt = 0, jaw = 0;
  const hump = (center: number, half: number) => arc(t, center - half, center + half);
  const envelope = Math.sin(t * Math.PI) ** 2;
  if (t > 0) {
    switch (slug) {
      case "tyrannosaurus":
        pose.head += .125 * hump(.865, .135) - .074 * walking;
        lift += .017 * Math.abs(wave) * walking;
        tilt = -.034 * walking;
        jaw = .78 * hump(.875, .12);
        break;
      case "triceratops":
        pose.footAY -= .048 * hump(.135, .11);
        pose.head -= .196 * between(t, .05, .24) * (1 - between(t, .71, .92));
        tilt = -.042 * hump(.57, .37);
        pose.tail += .18 * hump(.72, .23);
        break;
      case "brachiosaurus":
        pose.headLift += .038 * envelope;
        pose.head += .096 * envelope - .045 * Math.sin(t * tau * 3) * envelope;
        jaw = hump(.4, .105) + hump(.65, .1);
        break;
      case "stegosaurus":
        pose.tail += .28 * Math.sin(t * tau * 2.5) * envelope;
        pose.head -= .098 * envelope;
        tilt = .015 * Math.sin(t * tau * 2.5) * envelope;
        break;
      case "velociraptor":
        lift += .115 * hump(.55, .19);
        tilt = .09 * (hump(.44, .145) - hump(.66, .145));
        pose.tail -= .16 * hump(.52, .23);
        pose.footBY -= .04 * hump(.58, .16);
        break;
      case "ankylosaurus":
        pose.tail -= .31 * hump(.4, .34) - .34 * hump(.656, .13);
        pose.head += .105 * hump(.66, .21);
        tilt = .019 * hump(.66, .14);
        break;
      case "parasaurolophus":
        pose.head += .176 * envelope;
        pose.headLift += .028 * envelope;
        jaw = envelope * (.8 + .18 * Math.sin(t * tau * 6));
        break;
      case "spinosaurus":
        pose.head -= .18 * (hump(.54, .13) + hump(.8, .15));
        pose.tail += .16 * Math.sin(t * tau * 3) * envelope;
        pose.footAY -= .049 * (hump(.48, .08) + hump(.72, .08));
        tilt = -.048 * envelope;
        break;
      case "pteranodon":
        lift += .10 * hump(.22, .22) + .055 * hump(.84, .16);
        tilt = .13 * (hump(.285, .12) - hump(.69, .12));
        pose.wings = .17 * Math.sin(t * 8 * tau) * (1 - .88 * hump(.5, .22));
        break;
      case "brontosaurus":
        pose.footAY -= .07 * hump(.24, .155);
        pose.footBY -= .072 * hump(.64, .155);
        pose.head -= .092 * (hump(.41, .11) + hump(.81, .11));
        tilt = .031 * (hump(.24, .15) - hump(.64, .15));
        break;
      case "diplodocus":
        pose.tail += .32 * Math.sin(t * tau * 1.65) * envelope;
        pose.head += .075 * Math.cos(t * tau * 1.65) * envelope;
        tilt = .028 * Math.sin(t * tau * 1.65) * envelope;
        break;
      case "allosaurus":
        pose.head -= .13 * hump(.24, .22);
        pose.footAY -= .065 * hump(.55, .2);
        pose.footBY -= .041 * hump(.56, .2);
        lift += .136 * hump(.535, .193);
        tilt = -.062 * hump(.29, .23) + .086 * hump(.47, .16) - .09 * hump(.66, .1);
        jaw = .76 * hump(.575, .18);
        break;
      case "dilophosaurus":
        pose.head += .15 * Math.sin(t * tau * 3.5) * envelope;
        pose.headLift += .02 * (hump(.34, .15) + hump(.64, .155));
        tilt = .027 * Math.sin(t * tau * 2) * envelope;
        break;
      case "carnotaurus":
        pose.head += .135 * hump(.14, .14) - .12 * walking + .19 * hump(.815, .13);
        pose.tail -= .15 * walking;
        tilt = -.044 * walking + .048 * hump(.8, .13);
        break;
      case "iguanodon":
        pose.accent = -.29 * hump(.44, .31);
        pose.head -= .107 * hump(.72, .21);
        jaw = .54 * hump(.75, .11);
        tilt = .04 * hump(.35, .28);
        break;
      case "pachycephalosaurus":
        pose.head += .13 * (hump(.34, .14) + hump(.71, .14));
        lift += .04 * (hump(.32, .11) + hump(.69, .11));
        break;
      case "therizinosaurus":
        pose.accent = .22 * Math.sin(t * tau * 2.5) * envelope;
        pose.head -= .086 * envelope;
        tilt = -.029 * Math.sin(t * tau * 2.5) * envelope;
        break;
      case "hadrosaurus":
        pose.head -= .205 * (hump(.28, .135) + hump(.52, .11) + hump(.765, .115));
        pose.headLift -= .022 * envelope;
        jaw = .7 * (hump(.24, .09) + hump(.48, .09) + hump(.725, .09));
        tilt = -.049 * envelope;
        break;
      case "deinonychus":
        lift += .147 * hump(.505, .228);
        tilt = .093 * (hump(.385, .17) - hump(.625, .17));
        pose.footAY -= .081 * hump(.465, .18);
        pose.footBY -= .072 * hump(.555, .17);
        pose.tail += .129 * hump(.635, .22);
        break;
      case "argentinosaurus":
        pose.headLift += .03 * envelope;
        pose.head += .115 * hump(.76, .22);
        tilt = .022 * Math.sin(t * tau * 3) * envelope;
        pose.tail += .083 * envelope;
        break;
    }
  }
  pose.head *= -facing;
  pose.mouth = voice ?? jaw;
  return { pose, lift, tilt: tilt * facing };
}
