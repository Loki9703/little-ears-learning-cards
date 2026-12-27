import type { PetPose } from "../petGait";
import { clamp, type Step } from "../valley/motion";
import type { PlayStep } from "./play";

export const isPlayStep = (s: Step | null): s is PlayStep => !!s && "trick" in s;
export const blend = (t: number, a: number, b: number) => {
  const v = clamp((t - a) / (b - a));
  return v * v * (3 - 2 * v);
};
export const hold = (t: number, a: number, b: number, c: number, d: number) => blend(t, a, b) - blend(t, c, d);
export const arc = (t: number, a: number, b: number) => Math.sin(Math.PI * clamp((t - a) / (b - a)));
export const fetchFacing = (t: number) => 1 - 2 * blend(t, .17, .32);

const tau = Math.PI * 2;
export function hideDepth({ trick, t }: PlayStep) {
  if (trick === "box") return .54 * hold(t, .13, .33, .46, .76) + .19 * hold(t, .46, .76, .8, .97);
  if (trick === "hedge") return .51 * hold(t, .1, .33, .53, .74);
  if (trick === "plunge") return .91 * hold(t, .22, .42, .51, .73);
  return 0;
}

export function posePlay(p: PetPose, step: PlayStep) {
  const { trick, t } = step;
  if (!t) {
    if (trick === "flag") p.travelY -= .056 * Math.sin(Math.PI * step.phase) ** 2 * step.walking;
    if (trick === "fetch") {
      const watch = blend(step.approach, .08, .54);
      p.gaze = watch * step.point.direction;
      p.heading = (p.turn * 2 - 1) * (.54 + .46 * watch);
    }
    return;
  }
  const beat = (n: number) => Math.sin(t * tau * n);
  const e = hold(t, 0, .22, .76, 1);
  const nibble = (.5 - .5 * Math.cos(t * tau * 4)) * e;
  const close = (v = e) => { p.blink = Math.max(p.blink, v); };
  const dip = (v: number) => {
    p.head += .22 * v;
    p.headLift -= .158 * v;
    p.lean -= .11 * v;
  };
  switch (trick) {
    case "sit":
      p.sit = e; p.heading *= 1 - .52 * e; p.head += .265 * (arc(t, .15, .56) - arc(t, .55, .97));
      p.tail += .09 * e * beat(4); p.mouth = .65 * e;
      break;
    case "shake":
      p.sit = .72 * e; p.heading *= 1 + .5 * e;
      p.liftPaw = hold(t, .12, .34, .73, .92) * (.9 + .1 * beat(4));
      p.head = -.11 * e; p.mouth = e; p.tail += .12 * e * beat(5);
      break;
    case "fetch":
      p.lean = -.23 * (arc(t, 0, .23) + arc(t, .74, .94));
      p.tail += .12 * beat(5); p.mouth = 0;
      p.turn = (fetchFacing(t) + 1) / 2;
      p.gaze = fetchFacing(t) + blend(t, .87, .98);
      p.heading = p.gaze - .54 * blend(t, .87, .98);
      break;
    case "stretch":
      p.stretch = e; p.head = .13 * e; p.mouth = .9 * arc(t, .18, .7);
      p.tail += .17 * e; close(hold(t, .1, .29, .57, .78));
      break;
    case "groom":
      p.liftPaw = e * (.92 - .08 * beat(3)); p.crouch = .72 * e;
      p.head = -.21 * beat(3) * e; p.mouth = nibble; close();
      break;
    case "box":
      p.heading *= 1 - e; p.crouch = hold(t, .15, .32, .52, .69);
      p.travelY = -.18 * arc(t, 0, .17) - .1 * arc(t, .82, 1);
      p.accent = .18 * beat(5) * e; p.head += .16 * arc(t, .64, .9);
      break;
    case "croak":
      p.mouth = (.5 + .5 * beat(3)) * 1.16 * e; p.headLift += .045 * p.mouth;
      p.crouch = e * (1 - .8 * p.mouth);
      break;
    case "tongue":
      p.mouth = hold(t, .23, .37, .57, .7); p.head = -.08 * arc(t, .08, .38);
      p.crouch = arc(t, .08, .31); close(arc(t, .59, .78));
      break;
    case "plunge":
      p.stretch = arc(t, .09, .38); p.pawTap = arc(t, .55, .83);
      p.travelY = -.17 * arc(t, .04, .24) - .13 * arc(t, .7, .93);
      p.crouch = arc(t, .85, 1); close(hold(t, .24, .35, .54, .68));
      break;
    case "pad":
      p.crouch = .76 * arc(t, 0, .46); p.headLift -= .018 * p.crouch;
      p.mouth = arc(t, .23, .91);
      break;
    case "fan":
      p.wings = .27 * beat(4) * e; p.head += .06 * beat(2) * e; p.accent -= .15 * e;
      break;
    case "fruit":
    case "water":
      p.accent = -(trick === "fruit" ? .87 : .54) * hold(t, .05, .36, .67, .91);
      p.head = 0; p.tail = 0; p.wings = .097 * beat(3) * e; p.mouth = 0;
      break;
    case "circle":
    case "arch":
    case "weeds":
    case "bubbles":
      p.tail += .22 * beat(5) * e; p.accent += p.tail;
      p.lean += (trick === "circle" ? .29 : .09) * beat(2) * e;
      p.mouth = trick === "bubbles" ? nibble : 0;
      if (trick === "weeds") {
        p.head -= .09 * e;
        p.lean += .14 * e;
      }
      break;
    case "swat":
      p.tail = .32 * e * beat(3); p.head -= .12 * arc(t, .31, .9);
      break;
    case "chew":
      p.headLift = -.025 * nibble; p.head += .07 * beat(2) * e; p.mouth = nibble;
      break;
    case "lick":
      p.lickNose = arc(t, .13, .53) + arc(t, .55, .94); p.head -= .11 * p.lickNose;
      close(p.lickNose ** 3);
      break;
    case "bite":
    case "graze":
    case "drink":
    case "nibble":
      dip(e * (trick === "nibble" ? .69 : 1) + .095 * nibble);
      p.mouth = nibble; p.tail += .04 * beat(2) * e; close(arc(t, .32, .58));
      break;
    case "wool":
    case "fluff":
    case "mane":
      p.head += .165 * beat(5) * e; p.lean = -.044 * beat(5) * e;
      p.tail += .11 * beat(4) * e; p.wings = .31 * beat(5) * e;
      p.travelY -= .032 * nibble; close(arc(t, .22, .59));
      break;
    case "rub":
      p.head += .18 * beat(3) * e; p.lean = -.11 * e;
      p.headLift += .046 * beat(3) * e; close(e);
      break;
    case "scratch":
    case "hoof":
      p.feet = -.135 * e * beat(3); p.footAY = -.14 * Math.max(0, Math.cos(t * tau * 3)) * e;
      p.head += .087 * e; p.tail += .1 * beat(2) * e;
      break;
    case "peck": {
      const down = (.5 - .5 * Math.cos(t * tau * 3)) ** 1.6;
      p.head += .52 * down; p.headLift -= .19 * down; p.lean = -.32 * down;
      p.mouth = down; p.tail += .086 * down;
      break;
    }
    case "apple":
      dip(.77 * e + .12 * nibble); p.mouth = nibble; close(e);
      break;
    case "mud":
      p.travelY = -.105 * nibble; p.footAY = -.065 * nibble; p.footBY = -.05 * nibble;
      p.lean = .065 * beat(2) * e; p.mouth = e;
      break;
    case "tumble":
      p.footAY = p.footBY = -.13 * e; p.tail *= 1 - e;
      p.headLift = -.07 * e; p.travelY = -.055 * e; close(e);
      break;
    case "hurdle": {
      // A turn at the start changes the time of contact. Lift the front
      // hooves first, with the belly highest directly over the stump.
      const x = step.along;
      p.travelY -= .29 * arc(x, .12, .88); p.lean = .21 * (arc(x, .08, .5) - arc(x, .5, .92));
      p.footAY -= .12 * arc(x, .09, .6); p.footBY -= .12 * arc(x, .4, .91);
      break;
    }
    case "flag":
      p.tail += .195 * beat(2) * e; p.head -= .14 * arc(t, .15, .82);
      break;
    case "sing":
    case "nest":
      p.wings = p.wings * (1 - e) + .39 * e; p.travelY *= 1 - e;
      p.headLift = trick === "nest" ? -.12 * arc(t, .19, .59) : .038 * nibble;
      p.mouth = trick === "sing" ? nibble : .25 * e;
      p.travelY -= trick === "nest" ? .22 * arc(t, .58, 1) : 0;
      break;
    case "listen":
    case "ears":
      p.head += .2 * (arc(t, .06, .53) - arc(t, .53, .98));
      p.tail += .05 * beat(3) * e; p.earLift = e * (1 + .26 * beat(4));
      break;
    case "hill":
      // The hill is the quadratic curve from (0,1) through (.5,-42) to (1,1).
      p.travelY = -86 * step.along * (1 - step.along) / 128;
      p.lean = .13 * Math.sin(step.along * tau);
      break;
    case "sun":
      p.feet = -.083 * e; p.footBX = .083 * e; p.headLift += .033 * e;
      p.head -= .108 * e; close(e);
      break;
    case "fold":
      p.wings = .445 * hold(t, .04, .33, .76, .99) + .017 * beat(2); p.travelY *= 1 - e;
      break;
    case "glide":
      p.wings = .075 * beat(2); p.lean = .18 * beat(1);
      p.travelY -= .13 * arc(t, .12, .82);
      break;
    case "flutter":
      p.wings = (.22 - .22 * Math.cos(t * tau * 3)) * e; p.head = .055 * beat(2);
      break;
    case "pollen":
    case "hive":
      p.feet = .058 * beat(4) * e; p.footBX = -p.feet;
      p.head = .106 * nibble; p.lean = -.067 * e; p.travelY -= .036 * nibble;
      break;
    case "wash":
      p.wash = e * (.92 + .08 * beat(3)); p.headLift -= .056 * nibble; close(e);
      break;
    case "hedge":
      p.travelY = -.18 * arc(t, .71, .98); p.earLift = -.7 * beat(4) * e;
      break;
    case "bow":
      dip(e); p.feet -= .083 * e; p.tail += .12 * e; close(e);
      break;
    case "yawn":
      p.headLift = -.09 * e + .094 * arc(t, .21, .62); p.mouth = 1.74 * arc(t, .19, .64);
      p.head -= .15 * p.mouth; p.footAY = p.footBY = -.105 * e; close(hold(t, .25, .38, .81, .97));
      break;
    case "swing":
      p.grasp = hold(t, 0, .12, .91, 1); p.pawTap = 0;
      p.footAY = -.1 * e; p.footBY = -.073 * e; p.tail += .087 * beat(2) * e;
      break;
    case "peel":
      p.pawTap = blend(t, 0, .2); p.peel = hold(t, .16, .53, .8, 1);
      p.mouth = nibble; p.headLift -= .052 * nibble;
      break;
    case "hello":
      p.pawTap = 0; p.wave = e; p.accent = beat(3) * e; p.mouth = .8 * e;
      p.head += .083 * p.accent;
      break;
  }
}
