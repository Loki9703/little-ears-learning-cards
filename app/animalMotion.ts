import type { ArtworkRig } from "./dinosaurRenderer";
import type { MouthRig } from "./dinosaurMotion";

export const ANIMAL_ACTION_SECONDS = 6.4;
export const dogWalk = {
  outward: { start: .82, end: 2.34 },
  across: { start: 2.94, end: 5.50 },
  home: { start: 6.10, end: 7.58 },
};
export const DOG_ACTION_SECONDS = dogWalk.home.end + .48;
// The kitten pauses at the far end to play before making the same trip home.
export const catPlayEnd = dogWalk.across.end + 1.16;
export const catWalk = {
  outward: dogWalk.outward,
  across: dogWalk.across,
  home: { start: catPlayEnd + .60, end: catPlayEnd + .60 + (dogWalk.home.end - dogWalk.home.start) },
};
export const CAT_ACTION_SECONDS = catWalk.home.end + .48;
export const CAT_POUNCE_HEIGHT = .23;
export const PET_REST_HEADING = -.54;
export const bearWalk = { distance: .26, steps: 2 };

type AnimalProfile = {
  slug: string;
  gait: "walk" | "waddle" | "amble" | "hop" | "flutter" | "swim" | "crawl";
  distance: number;
  steps: number;
  facing: -1 | 1;
};

const profiles = {
  小狗: { slug: "dog", gait: "walk", distance: .94, steps: 4, facing: -1 },
  小猫: { slug: "cat", gait: "walk", distance: .94, steps: 3, facing: -1 },
  小鸭: { slug: "duck", gait: "waddle", distance: .21, steps: 3, facing: -1 },
  大白鹅: { slug: "goose", gait: "waddle", distance: .2, steps: 2, facing: -1 },
  小牛: { slug: "cow", gait: "amble", distance: .15, steps: 2, facing: -1 },
  小羊: { slug: "sheep", gait: "hop", distance: .19, steps: 2, facing: -1 },
  小鸟: { slug: "bird", gait: "flutter", distance: .23, steps: 3, facing: -1 },
  大公鸡: { slug: "rooster", gait: "walk", distance: .17, steps: 3, facing: -1 },
  小猪: { slug: "pig", gait: "walk", distance: .18, steps: 3, facing: -1 },
  小马: { slug: "horse", gait: "walk", distance: .24, steps: 4, facing: -1 },
  小青蛙: { slug: "frog", gait: "hop", distance: .22, steps: 2, facing: -1 },
  大象: { slug: "elephant", gait: "amble", distance: .13, steps: 2, facing: -1 },
  狮子: { slug: "lion", gait: "walk", distance: .19, steps: 3, facing: -1 },
  小兔子: { slug: "rabbit", gait: "hop", distance: .23, steps: 2, facing: -1 },
  小乌龟: { slug: "turtle", gait: "crawl", distance: .11, steps: 2, facing: -1 },
  小鱼: { slug: "fish", gait: "swim", distance: .24, steps: 3, facing: -1 },
  小猴子: { slug: "monkey", gait: "walk", distance: .19, steps: 2, facing: -1 },
  小熊: { slug: "bear", gait: "amble", ...bearWalk, facing: -1 },
  大熊猫: { slug: "panda", gait: "amble", ...bearWalk, facing: -1 },
  蝴蝶: { slug: "butterfly", gait: "flutter", distance: .25, steps: 4, facing: -1 },
  小蜜蜂: { slug: "bee", gait: "flutter", distance: .25, steps: 4, facing: -1 },
} as const satisfies Record<string, AnimalProfile>;
export type AnimalSlug = (typeof profiles)[keyof typeof profiles]["slug"];
export const animalProfiles: Record<string, AnimalProfile & { slug: AnimalSlug }> = profiles;

// Reference measurements for the original 128 × 128 artwork in public/illustrations.
// The card illustrations now carry their own SVG joints.
export const animalRigs: Record<string, ArtworkRig> = {
  duck: {
    head: [.36, .21, .28, .26], neck: [.392, .405],
    tail: [.83, .485, .15, .2], tailPivot: [.7, .65],
    feet: [.42, .9, .558, .955], eye: [.367, .155, .032, .035],
    wing: { region: [.6, .56, .24, .16], pivot: [.455, .45] },
  },
  cow: {
    head: [.215, .335, .26, .2], neck: [.38, .49],
    tail: [.913, .62, .074, .195], tailPivot: [.899, .435],
    feet: [.563, .914, .781, .875], farFeet: [.44, .894, .723, .867],
    eye: [.222, .303, .025, .025],
  },
  sheep: {
    head: [.286, .395, .31, .275], neck: [.455, .58],
    tail: [.89, .457, .11, .12], tailPivot: [.83, .36],
    feet: [.44, .954, .778, .879], farFeet: [.273, .904, .637, .855],
    eye: [.386, .371, .03, .038], secondEye: [.204, .337, .026, .033],
  },
  elephant: {
    head: [.32, .34, .37, .37], neck: [.38, .5],
    tail: [.89, .495, .13, .22], tailPivot: [.83, .37],
    feet: [.36, .824, .73, .77], farFeet: [.26, .789, .589, .801],
    eye: [.315, .392, .03, .035],
    wing: { region: [.52, .31, .17, .19], pivot: [.415, .25] },
    accent: { region: [.166, .586, .105, .24], pivot: [.245, .44] },
  },
};

export const animalMouths: Record<string, MouthRig> = {
  duck: { line: [.056, .198, .255, .216], curve: .018, depth: .065, opening: .06 },
  cow: { line: [.055, .443, .15, .443], curve: .012, depth: .05, opening: .028 },
  sheep: { line: [.207, .518, .303, .536], curve: .01, depth: .065, opening: .034 },
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => { const x = clamp(value); return x * x * (3 - 2 * x); };
const gesture = (time: number, start: number, rise: number, hold: number, fall: number) =>
  smooth((time - start) / rise) * (1 - smooth((time - start - rise - hold) / fall));

export function animalFootstep(phase: number, stride: number, lift: number) {
  const cycle = ((phase % 1) + 1) % 1;
  if (cycle < .6) return { x: stride * (cycle / .6 - .5), y: 0 };
  const swing = (cycle - .6) / .4;
  return { x: stride * (.5 - smooth(swing)), y: -lift * Math.sin(Math.PI * swing) ** 2 };
}

// The two sides are half a cycle apart. On each side the hind paw leads the front.
export const petLegs = [
  { name: "right-hind", side: -1, phase: 0, hind: true },
  { name: "right-front", side: -1, phase: .75, hind: false },
  { name: "left-hind", side: 1, phase: .5, hind: true },
  { name: "left-front", side: 1, phase: .25, hind: false },
];

// In stance the paw moves backward by exactly the distance the body advances.
// Distances are measured in artwork widths so a smaller meadow takes fewer steps.
export function petFootstep(distance: number, offset: number, cycleLength = .46) {
  return animalFootstep(distance / cycleLength + offset, cycleLength * .6, Math.min(.082, cycleLength * .22));
}

// Ease only the first and last fifth of each crossing. The middle is an even walk.
function walkProgress(age: number, leg: { start: number; end: number }) {
  const t = clamp((age - leg.start) / (leg.end - leg.start));
  if (t < .2) return t * t / .32;
  if (t > .8) return 1 - (1 - t) ** 2 / .32;
  return (t - .1) / .8;
}

export function animalPose(profile: AnimalProfile, time: number, energy: number, variant: number, actionAge: number,
  start?: { x: number; depth: number }) {
  const activity = clamp(energy);
  // A click has one complete beginning and ending, even during longer audio.
  const age = Math.max(0, actionAge);
  const outward = smooth((age - 1.05) / 1.25);
  const returning = smooth((age - 2.85) / 1.25);
  const legAge = age < 2.6 ? age - 1.05 : age - 2.85;
  const moving = gesture(legAge, 0, .12, 1.01, .12) * activity;
  const phase = legAge / 1.25 * profile.steps;
  const stride = profile.gait === "amble" || profile.gait === "crawl" ? .045 : .07;
  const footA = animalFootstep(phase, stride, .042);
  const footB = animalFootstep(phase + .5, stride, .042);
  const flourish = gesture(age, 4.8, .3, .55, .75) * activity;
  const greeting = gesture(age, .14, .18, .42, .25);
  const farewell = gesture(age, 4.95, .2, .35, .4);
  const call = Math.max(greeting, farewell) * activity;
  const rhythm = .6 + .4 * Math.cos(age * Math.PI * 4) ** 2;
  const hopping = profile.gait === "hop" || (profile.slug === "horse" && variant === 2);
  const flying = profile.gait === "flutter";
  const swimming = profile.gait === "swim" || (profile.gait === "waddle" && variant === 1 && age >= 2.6);
  const walking = !flying && !swimming;
  const bounce = Math.sin(phase * Math.PI) ** 2 * moving;
  const turn = (smooth((age - 2.38) / .35) - smooth((age - 4.25) / .35)) * activity;
  const flapping = flying || profile.slug === "rooster" || profile.gait === "waddle";
  const beat = profile.slug === "bee" ? 18 : profile.slug === "butterfly" ? 8 : 12;

  const pose = {
    head: Math.sin(time * 1.8) * .012 - call * .055,
    headLift: call * .008,
    tail: Math.sin(time * 2.4) * (.022 + moving * .05 + flourish * .04),
    feet: walking ? footA.x * moving : 0,
    footAY: walking ? footA.y * moving : 0,
    footBX: walking ? footB.x * moving : 0,
    footBY: walking ? footB.y * moving : 0,
    breath: Math.sin(time * 1.65) * .008,
    blink: gesture(time % 5.7, 4.5, .09, .03, .13),
    mouth: call * rhythm,
    wings: flapping ? Math.sin(time * beat) * ((flying ? .11 : .02) + moving * .12 + flourish * .17 + call * .04)
      : profile.slug === "elephant" ? Math.sin(time * 6) * (.025 + flourish * .08) : 0,
    accent: profile.slug === "elephant" ? -.24 * call + Math.sin(time * 2.2) * .025
      : profile.slug === "cat" ? Math.sin(time * 5) * (.025 + call * .08) : 0,
    travelX: profile.facing * profile.distance * (outward - returning) * activity,
    groundY: 0,
    travelY: flying ? -moving * .13 - bounce * .025
      : swimming ? Math.sin(phase * Math.PI) * moving * .022
      : -bounce * (hopping ? .115 : .012),
    turn,
    heading: 0,
    gaze: 0,
    lean: profile.gait === "waddle" && !swimming ? Math.sin(phase * Math.PI * 2) * moving * .065
      : (flying || swimming) ? Math.sin(phase * Math.PI) * moving * .065 : 0,
    scaleX: 1 + (hopping ? bounce * .025 : 0),
    scaleY: 1 - (hopping ? bounce * .02 : 0),
    stretch: 0, crouch: 0, pawTap: 0, rise: 0,
  };

  if (profile.slug === "monkey") pose.rise = moving;

  if (profile.slug === "frog") {
    // The small card has less clearance under the feet than the pond.
    pose.stretch = .44 * bounce;
    pose.crouch = .65 * (moving - bounce);
    pose.headLift -= .032 * pose.crouch;
  }

  if (profile.slug === "bear" || profile.slug === "panda") {
    // Plant the hind paws to stand for the greeting and again after the walk.
    pose.rise = Math.max(gesture(age, .04, .35, .26, .38), gesture(age, 4.62, .45, .62, .54)) * activity;
    pose.accent = Math.sin(age * 13) * pose.rise;
    pose.travelY = 0;
  }

  const isCat = profile.slug === "cat";
  if (profile.slug === "dog" || isCat) {
    const { outward, across, home } = isCat ? catWalk : dogWalk;
    const left = walkProgress(age, outward);
    const right = walkProgress(age, across);
    const back = walkProgress(age, home);
    pose.travelX = (start?.x ?? 0) * (1 - left) + (-profile.distance * (left - right) + .85 * (right - back)) * activity;
    pose.groundY = (start?.depth ?? 0) * (1 - left) + (-.42 * (left - right) + .32 * (right - back)) * activity;

    // The nose leads the shoulders through the turn while the body is still.
    const pivot = (delay: number) => smooth((age - outward.end - delay) / .42)
      - smooth((age - (isCat ? catPlayEnd : across.end) - delay) / .42);
    const facing = smooth((age - .39) / .36) * (1 - smooth((age - home.end) / .44)) * activity;
    const looking = smooth((age - .24) / .36) * (1 - smooth((age - home.end) / .32)) * activity;
    pose.turn = pivot(.08) * activity;
    const walkingHeading = 2 * pivot(.08) - 1;
    pose.heading = PET_REST_HEADING * (1 - facing) + walkingHeading * facing;
    pose.gaze = looking * (2 * pivot(0) - 1);

    if (isCat) {
      const tap = (departure: number) => gesture(age, departure - .29, .19, .02, .22);
      pose.pawTap = variant === 0 ? (tap(across.start) + tap(home.start)) * activity : 0;
      pose.stretch = variant === 1 ? gesture(age, across.end - .12, .34, .46, .42) * activity : 0;
      const hunt = variant === 2 ? activity : 0;
      const flight = clamp((age - (across.end - .79)) / .80);
      const pounce = Math.sin(Math.PI * flight) ** 2 * (flight < 1 ? hunt : 0);
      pose.crouch = (gesture(age, across.end - 1.22, .20, .15, .18)
        + .45 * gesture(age, across.end - .04, .14, .04, .24)) * hunt;
      pose.travelY = -CAT_POUNCE_HEIGHT * pounce;
      pose.lean = -.13 * pose.stretch - .10 * pose.crouch + .09 * pounce;
      pose.scaleX += .085 * pose.stretch;
      pose.scaleY -= .06 * pose.stretch + .09 * pose.crouch;
      pose.tail = Math.sin(time * 2.5) * (.05 + .04 * activity) + .05 * pose.stretch;
      return pose;
    }

    const bound = gesture(age, home.start + .12, .31, 0, .35) + gesture(age, home.start + .85, .23, 0, .31);
    const sniff = variant === 2 ? gesture(age, 1.99, .26, .16, .30) : 0;
    const bow = variant === 1 ? gesture(age, .13, .24, .10, .28) : 0;
    const dip = (sniff * (.78 + .22 * Math.cos(age * 13)) + bow) * activity;
    const lift = bound * (variant === 0 ? .22 : variant === 1 ? .10 : 0) * activity;
    pose.travelY = -lift;
    pose.lean = -.16 * dip + lift * .30;
    pose.scaleX += dip * .055;
    pose.scaleY -= dip * .095;
  }
  return pose;
}
