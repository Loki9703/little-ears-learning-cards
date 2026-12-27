import { animalPose, animalProfiles, type AnimalSlug } from "../animalMotion";
import type { PetPose } from "../petGait";
import { clamp, sampleTrip, type Journey, type Performance, type Step } from "../valley/motion";
import type { MonkeyStep } from "./monkey";
import { isPlayStep, posePlay } from "./playPose";
import { cubActions, poseCub, type CubStep } from "./cubs";
import { poseDuckDive, type DuckStep } from "./duckDive";
import { flowerStops } from "./garden";
import { isSheepJump, poseSheep, sampleSheepJump } from "./sheep";
import { gooseActions, isGooseTrip, sampleGooseTrip, type GooseStep } from "./goose";

export type Habitat = "meadow" | "pond" | "savanna" | "bamboo" | "aquarium" | "sky" | "garden" | "forest" | "grove";
type Act = Performance & { habitat: Habitat };

const gait = (span: number, lift: number, bob: number, swing: number, lead?: number) =>
  ({ span, lift, bob, swing, lead });

export const frogPads = [{ x: 0, depth: .24 }, { x: 1, depth: .86 }] as const;

export const zooActs: Record<AnimalSlug, Act> = {
  dog:       { label: "追彩球",   habitat: "meadow",   seconds: 4.2, pace: 1.25, travel: [.17, .79], gait: gait(46, 8, 1.2, .38, .24) },
  cat:       { label: "扑毛线球", habitat: "meadow",   seconds: 4.3, pace: 1.13, travel: [.26, .69], gait: gait(42, 6.5, .72, .38, .23) },
  duck:      { label: "拍翅戏水", habitat: "pond",     seconds: 4.1, pace: .89, travel: [.11, .86] },
  goose:     { ...gooseActions.spread, habitat: "pond", pace: .84, travel: [.17, .86] },
  cow:       { label: "低头吃草", habitat: "meadow",   seconds: 4.5, pace: .73, gait: gait(33, 5, .9, .34, .22) },
  sheep:     { label: "跳过栅栏", habitat: "meadow",   seconds: 2.2, pace: .92, gait: gait(34, 6, 1.2, .38, .23) },
  bird:      { label: "展翅俯冲", habitat: "sky",      seconds: 4.6, pace: 1.32, travel: [0, 1] },
  rooster:   { label: "昂首打鸣", habitat: "meadow",   seconds: 3.7, pace: 1.03, gait: gait(29, 7, 1.4, .43) },
  pig:       { label: "拱出萝卜", habitat: "meadow",   seconds: 4.2, pace: .96, gait: gait(31, 5.4, 1, .36, .22) },
  horse:     { label: "扬蹄飞奔", habitat: "meadow",   seconds: 3.6, pace: 1.42, travel: [.17, .87], gait: gait(46, 8, 1.55, .4, .22) },
  frog:      { label: "跳上荷叶", habitat: "pond",     seconds: 3.9, pace: 1.03, travel: [.04, .84], stops: frogPads },
  elephant:  { label: "长鼻喷水", habitat: "savanna",  seconds: 4.5, pace: .7, gait: gait(34, 4, .8, .31, .2) },
  lion:      { label: "仰头吼叫", habitat: "savanna",  seconds: 3.9, pace: 1.04, gait: gait(38, 6.5, 1, .36, .22) },
  rabbit:    { label: "拔萝卜",   habitat: "meadow",   seconds: 4.3, pace: 1.12, travel: [.09, .58] },
  turtle:    { label: "缩头探脑", habitat: "meadow",   seconds: 4.6, pace: .58, gait: gait(21, 3, .43, .29, .29) },
  fish:      { label: "吐泡泡",   habitat: "aquarium", seconds: 4.3, pace: 1.08, travel: [.03, .87] },
  monkey:    { label: "爬树摘蕉", habitat: "bamboo",   seconds: 3.8, pace: 1.18, gait: gait(27, 7, 1.3, .43) },
  bear:      { ...cubActions.wave, habitat: "forest", pace: 1.04, gait: gait(44, 7, 1.1, .37, .23) },
  panda:     { ...cubActions.eat, habitat: "grove", pace: .79, gait: gait(35, 5.8, .95, .34, .21) },
  butterfly: { label: "绕花飞舞", habitat: "garden",   seconds: 5.6, pace: .96, travel: [.1, .96], stops: flowerStops.butterfly },
  bee:       { label: "采花蜜",   habitat: "garden",   seconds: 4.6, pace: 1.34, travel: [.04, .57], stops: flowerStops.bee },
};

type Profile = typeof animalProfiles[string];
const profiles = new Map(Object.values(animalProfiles).map(p => [p.slug, p]));
export const isAnimal = (slug: string): slug is AnimalSlug => Object.hasOwn(zooActs, slug);
const freeFlight = (p: Profile) => p.gait === "flutter" || p.gait === "swim";
export const inAirOrWater = (slug: AnimalSlug) => freeFlight(profiles.get(slug)!);
const tau = Math.PI * 2;
const ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const arc = (t: number, start: number, end: number) => {
  const x = clamp((t - start) / (end - start));
  return 4 * x * (1 - x);
};
const pulse = (t: number, a: number, b: number, c: number, d: number) =>
  ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

// A jump begins and ends with both feet planted. Use elapsed time, not the
// walking stride, so a long tap produces distinct jumps instead of fast steps.
export function hopRoute(slug: "frog" | "rabbit", trip: Journey, progress: number) {
  const performing = trip.kind === "perform";
  const count = performing ? 2 : Math.max(1, Math.round(trip.duration / (slug === "frog" ? 1.12 : .7)));
  const [a, b] = performing ? zooActs[slug].travel! : [0, 1];
  const phase = clamp((progress - a) / (b - a)) * count;
  const index = Math.min(count - 1, Math.floor(phase));
  const cycle = phase - index;
  const flight = clamp((cycle - .18) / .62);
  const along = (index + flight) / count;
  return { count, index, phase, cycle, flight, along };
}

export function sampleZooTrip(slug: AnimalSlug, journey: Journey, elapsed: number): Step {
  if (slug === "goose" && isGooseTrip(journey)) return sampleGooseTrip(journey, elapsed);
  const act = zooActs[slug];
  if (slug === "sheep" && isSheepJump(journey)) return sampleSheepJump(act, journey, elapsed);
  const step = sampleTrip(act, journey, elapsed);
  const p = step.point, t = step.action;
  if (slug === "frog" || slug === "rabbit") {
    const { from, to } = journey;
    const { phase, flight, along } = hopRoute(slug, journey, step.progress);
    step.phase = phase;
    step.walking = 4 * flight * (1 - flight);
    p.x = from.x + (to.x - from.x) * along;
    p.depth = from.depth + (to.depth - from.depth) * along;
    return step;
  }
  if (slug === "bird") {
    // Climb, tuck the wings for a dive, then pull up into level flight.
    // Ordinary trips bank gently without moving either endpoint.
    const { from, to } = journey;
    if (journey.kind === "perform") {
      p.depth = from.depth + (.06 - from.depth) * ease(t / .31)
        + .84 * ease((t - .31) / .34) + (to.depth - .9) * ease((t - .65) / .35);
    } else {
      const bank = Math.sin(Math.PI * step.progress) ** 2 * Math.abs(to.x - from.x);
      p.depth += (.33 - p.depth) * bank;
    }
    return step;
  }
  if (t > 0 && t < 1) {
    const envelope = Math.sin(t * Math.PI) ** 2;
    if (slug === "butterfly") {
      const side = journey.to.direction;
      p.x = clamp(p.x + side * .31 * Math.sin(t * tau * 1.5) * envelope);
      p.depth = clamp(p.depth + .39 * Math.sin(t * tau * 2) * envelope);
    } else if (slug === "fish") {
      p.depth = clamp(p.depth + .16 * Math.sin(t * tau * 2) * envelope);
    } else if (slug === "bee") {
      if (t < .48 && Math.abs(journey.to.x - journey.from.x) > .01) {
        p.direction = journey.to.x < journey.from.x ? -1 : 1;
      }
      p.depth = clamp(p.depth - .24 * arc(t, 0, .55));
    }
  }
  return step;
}

// The outdoor stage moves the entire animal. Only local joints, posture and
// altitude are animated here. One unit is the width of the 128-unit SVG.
export function zooPose(slug: AnimalSlug, time: number, step: Step | DuckStep | MonkeyStep | CubStep | GooseStep | null, turn: number, soundTime?: number) {
  const profile = profiles.get(slug)!;
  const p: PetPose & Pick<GooseStep, "goose"> = animalPose(profile, time, 0, 0, 0);
  const t = step?.action ?? 0;
  const move = step?.walking ?? 0;
  const phase = step?.phase ?? 0;
  const wave = Math.sin(phase * tau);
  const envelope = Math.sin(t * Math.PI) ** 2;
  const beats = (n: number) => Math.sin(t * tau * n);
  const open = (n: number) => envelope * (.35 + .65 * beats(n) ** 2);
  const bounce = Math.sin(phase * Math.PI) ** 2 * move;
  if (step?.footfalls) p.footfalls = step.footfalls;
  p.turn = turn;
  p.heading = (turn * 2 - 1) * (.54 + .46 * move);
  p.gaze = (turn * 2 - 1) * move;
  p.feet = p.footAY = p.footBX = p.footBY = 0;
  p.travelY = 0;
  if (p.footfalls) {
    p.tail += .034 * Math.sin(tau * phase - .7) * move;
    p.head += .012 * Math.sin(2 * tau * phase - .5) * move;
  }
  if (profile.gait === "flutter") {
    p.travelY = -(.014 + .006 * move) * Math.sin(time * 3);
    p.wings *= 1 + move * .7 + envelope * .55;
  }
  switch (slug) {
    case "dog": {
      const bow = pulse(t, .01, .11, .16, .26) + pulse(t, .71, .82, .9, 1);
      p.lean = -.175 * bow;
      p.scaleY -= .095 * bow;
      p.tail = Math.sin(time * 9.5) * (.06 + .18 * envelope);
      p.travelY -= .092 * arc(t, .49, .72);
      p.mouth = .93 * envelope;
      break;
    }
    case "cat":
      p.crouch = pulse(t, .03, .17, .24, .36) + .52 * arc(t, .57, .73);
      p.stretch = pulse(t, .68, .78, .83, .99);
      p.pawTap = arc(t, .68, .81) + arc(t, .83, .96);
      p.travelY -= .145 * arc(t, .27, .64);
      p.lean = -.1 * p.crouch + .05 * envelope;
      p.tail += .124 * beats(3) * envelope;
      p.accent += .15 * p.crouch;
      break;
    case "duck":
      p.lean = wave * .023 * move + .065 * beats(3) * envelope;
      p.tail += .04 * wave * move;
      p.head += .018 * wave * move;
      p.wings += .21 * beats(6) * envelope;
      p.travelY = -.014 * Math.sin(time * 3.4);
      p.headLift = .032 * envelope;
      p.mouth = open(3);
      if (step && "dive" in step && step.dive) poseDuckDive(p, step.dive);
      break;
    case "goose": {
      p.lean = 0;
      p.travelY = -.006 * (1 + Math.sin(time * 2.8));
      if (step && "goose" in step && step.goose) {
        const frame = step.goose;
        p.goose = frame;
        p.turn = step.point.direction === 1 ? 1 : 0;
        p.wings = frame.wing + .008 * Math.sin(time * 3.2);
        p.tail = .022 * Math.sin(time * 3) + .022 * Math.sin(time * 8) * frame.stroke;
        p.blink = Math.max(p.blink, frame.blink);
        p.mouth = frame.mouth;
        break;
      }
      const bow = pulse(t, .02, .14, .18, .33);
      const stretch = pulse(t, .19, .35, .72, .93);
      const flap = stretch * (.5 + .5 * Math.cos((t - .49) * tau * 5));
      p.stretch = .58 * stretch + .42 * flap;
      p.wings = -.25 * stretch - .24 * flap + .012 * Math.sin(time * 3.1);
      p.tail = .023 * Math.sin(time * 2.3) + .03 * wave * move;
      p.headLift = .042 * stretch - .061 * bow + .007 * wave * move;
      p.head += .22 * bow - .14 * stretch;
      p.travelY -= .015 * flap;
      p.mouth = .9 * flap;
      break;
    }
    case "cow":
    case "pig": {
      const pig = slug === "pig";
      const dip = pulse(t, .04, .24, .61, .83);
      p.headLift = -.115 * dip + .032 * arc(t, .72, .92);
      p.head += (.115 + .036 * beats(pig ? 5 : 3)) * dip;
      p.mouth = open(pig ? 5 : 4);
      p.lean = -.09 * dip;
      p.tail += (pig ? .13 : .085) * beats(pig ? 4 : 2) * envelope;
      break;
    }
    case "sheep":
      poseSheep(p, step);
      break;
    case "bird": {
      const glide = pulse(t, .29, .39, .54, .66);
      const flap = Math.sin(time * 13.5 + .44 * Math.sin(time * 3));
      const bank = (turn * 2 - 1) * move;
      p.wings = .09 + (.26 + .065 * move) * flap * (1 - .9 * glide) - .12 * glide;
      p.travelY = -.022 * Math.sin(time * 3.4) - .013 * flap * (1 - glide);
      p.lean = bank * (.095 + .13 * glide) + .024 * Math.sin(time * 3.4);
      p.head = .031 * bank + .016 * flap;
      p.tail = .052 * Math.sin(time * 4) - .09 * glide;
      break;
    }
    case "rooster":
      p.headLift = .078 * envelope + .009 * move * Math.sin(phase * tau * 2 - .9);
      p.head -= .17 * envelope;
      p.wings += .24 * beats(4) * envelope;
      p.tail += .084 * envelope;
      p.mouth = pulse(t, .09, .22, .34, .39) + pulse(t, .4, .5, .79, .93);
      break;
    case "horse":
      p.footAY -= .095 * arc(t, .02, .24);
      p.footBY -= .057 * arc(t, .08, .27);
      p.lean = .115 * arc(t, 0, .27) + .027 * wave * move * envelope;
      p.travelY -= .048 * bounce * envelope;
      p.tail += .13 * envelope;
      p.head -= .115 * arc(t, .78, 1);
      break;
    case "frog": {
      const cycle = phase % 1;
      p.crouch = pulse(cycle, 0, .14, .17, .26) + .8 * pulse(cycle, .75, .83, .86, 1);
      p.stretch = pulse(cycle, .19, .38, .52, .73);
      p.pawTap = pulse(cycle, .53, .67, .72, .81);
      p.travelY = -(t > .44 ? .42 : .39) * move;
      p.headLift = .014 * move - .032 * p.crouch;
      p.head = .008 * Math.sin(time * 1.9) - .018 * p.stretch;
      p.tail = 0;
      p.mouth = Math.max(.52 * move, arc(t, .01, .15), arc(t, .77, .99));
      break;
    }
    case "elephant":
      p.accent -= .58 * envelope;
      p.head -= .07 * envelope;
      p.wings += .123 * beats(3) * envelope;
      p.mouth = open(2);
      break;
    case "lion":
      p.headLift = .042 * envelope;
      p.head -= .16 * envelope;
      p.mouth = pulse(t, .15, .32, .59, .69) + arc(t, .71, .91);
      p.tail += .125 * envelope * beats(2);
      break;
    case "rabbit": {
      const cycle = phase % 1;
      p.crouch = pulse(cycle, 0, .14, .17, .27) + .72 * pulse(cycle, .74, .83, .87, 1);
      p.stretch = pulse(cycle, .17, .27, .31, .52);
      p.pawTap = pulse(cycle, .38, .51, .64, .79);
      p.travelY = -(t > .33 ? .168 : .136) * move;
      p.tail += .126 * beats(4) * envelope;
      p.headLift = -.066 * arc(t, .55, .8) - .028 * p.crouch + .009 * p.stretch;
      p.mouth = t > .64 ? beats(6) ** 2 * arc(t, .64, 1) : 0;
      break;
    }
    case "turtle":
      p.crouch = pulse(t, .05, .32, .53, .82);
      p.headLift = .05 * arc(t, .73, .95);
      p.blink = Math.max(p.blink, p.crouch);
      p.footAY -= .06 * p.crouch;
      p.footBY -= .06 * p.crouch;
      p.tail -= .112 * p.crouch;
      break;
    case "fish": {
      const stroke = .046 + .072 * move + .077 * envelope;
      p.tail = Math.sin(time * 6.5) * stroke;
      p.accent = Math.sin(time * 6.5 - .95) * stroke;
      p.lean = Math.sin(time * 3.25) * (.048 + .078 * move);
      p.travelY = -.019 * Math.sin(time * 2.8);
      p.mouth = open(3);
      break;
    }
    case "monkey": {
      const tree = step && "tree" in step ? step.tree : undefined;
      if (p.footfalls) {
        p.footAY = -p.footfalls.feet[0].lift / 128;
        p.footBY = -p.footfalls.feet[1].lift / 128;
      }
      p.rise = move;
      p.stretch = tree?.grip ?? 0;
      p.accent = phase;
      p.pawTap = tree?.fruit ?? 0;
      p.travelY = -(tree?.lift ?? 0) / 128;
      p.headLift += .018 * (move + p.stretch);
      p.head += .05 * p.stretch - .054 * envelope;
      p.tail = .034 * Math.sin(time * 3) + .064 * wave * (move + p.stretch);
      p.mouth = .52 * open(2);
      break;
    }
    case "bear":
    case "panda":
      poseCub(p, step, slug === "panda");
      break;
    case "butterfly":
      p.lean = .14 * beats(2) * envelope + .033 * wave * move;
      p.wings = .66 * p.wings + .085 * beats(4) * envelope;
      p.head = .07 * beats(3) * envelope;
      break;
    case "bee":
      p.headLift = -.056 * arc(t, .57, .99);
      p.lean = -.19 * arc(t, .49, .96);
      p.tail += .07 * beats(7) * envelope;
      p.wings = Math.sin(time * 22) * (.12 + .11 * move);
      break;
  }
  if (isPlayStep(step)) posePlay(p, step);
  if (soundTime != null) {
    // Follow the two short calls and the two longer replies in goose.mp3.
    p.mouth = slug === "goose"
      ? pulse(soundTime, .11, .19, .32, .42) + pulse(soundTime, .44, .52, .64, .74)
        + pulse(soundTime, 1.07, 1.18, 1.4, 1.52) + pulse(soundTime, 1.78, 1.91, 2.03, 2.15)
      : .24 + .74 * Math.sin(soundTime * 10) ** 2;
    p.headLift += p.mouth * .018;
  }
  return p;
}
