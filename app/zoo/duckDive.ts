import type { PetPose } from "../petGait";
import { clamp, type Step } from "../valley/motion";

export const diveSeconds = 5.4;
export type DuckStep = Step & { dive: ReturnType<typeof duckDive> };

function ease(t: number, a: number, b: number) {
  const f = clamp((t - a) / (b - a));
  return f * f * (3 - 2 * f);
}

// Rotate around the belly (64, 80) inside a stationary clip at y = 105.
// The tail and paddling feet remain above the pond for a beat before the dip.
export function duckDive(t: number) {
  if (t <= 0 || t >= 1) return null;
  const look = ease(t, .035, .145) - ease(t, .18, .29);
  const tip = ease(t, .15, .29) - ease(t, .465, .61);
  const under = ease(t, .335, .41) - ease(t, .45, .535);
  const kick = ease(t, .2, .28) - ease(t, .5, .57);
  const pop = ease(t, .535, .61) - ease(t, .61, .71);
  const grip = ease(t, .43, .55) - ease(t, .79, .865);
  const release = ease(t, .795, .945);
  const peek = ease(t, .045, .165);
  const wriggle = Math.sin(t * Math.PI * 32);
  const angle = 108 * tip + 4 * wriggle * kick - 5 * pop;
  const sink = 37 * tip + 49 * under - 6 * pop;
  // The fish first breaks the surface ahead of the duck. On the way up it
  // rides in the bill, then springs out and falls through the same waterline.
  const fish = peek > 0 && peek < 1 ? {
    x: -55 + 20 * peek, y: 68 - 44 * Math.sin(Math.PI * peek),
    angle: -28 + 56 * peek, facing: -1,
  } : t >= .41 && release < 1 ? {
    x: -6 - 40 * release, y: 7 + 69 * release ** 2 - 14 * Math.sin(Math.PI * release),
    angle: 4 * wriggle + 28 * Math.sin(Math.PI * release) - 78 * release ** 2, facing: 1,
  } : null;
  return { t, look, tip, kick, pop, grip, wriggle, angle, sink, fish };
}

export function poseDuckDive(p: PetPose, dive: NonNullable<DuckStep["dive"]>) {
  const { look, tip, kick, pop, grip, wriggle, t } = dive;
  const side = p.turn > .5 ? -1 : 1;
  p.head += side * (.15 * look - .09 * pop + .025 * grip * wriggle);
  p.headLift += -.055 * look + .022 * grip;
  p.blink = Math.max(p.blink, tip);
  p.tail += .085 * kick * wriggle;
  p.wings += .12 * (pop - look) + .08 * kick * wriggle;
  p.feet = .067 * wriggle * kick;
  p.footBX = -p.feet;
  p.footAY = .05 * Math.cos(t * Math.PI * 32) * kick;
  p.footBY = -p.footAY;
  p.mouth = .7 * grip + .4 * (ease(t, .76, .8) - ease(t, .81, .87));
  p.travelY *= 1 - tip;
}
