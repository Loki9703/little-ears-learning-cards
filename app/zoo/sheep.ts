import { clamp, planTrip, project, sampleTrip, type Journey, type Performance, type Position, type Step, type View } from "../valley/motion";
import { hold } from "./playPose";
import type { PetPose } from "../petGait";
import { walkSeconds } from "../valley/footfalls";

// Action time is local to the jump. The walk to the start is separate so
// even a lamb standing over the fence has room for take-off and landing.
export const takeOff = .31;
export const touchdown = 1 - takeOff;
const run = .095;
const flight = touchdown - takeOff;
const runFraction = run * .5 / (flight + run);
const crossing = (t: number) => {
  if (t < takeOff) return runFraction * clamp(1 + (t - takeOff) / run) ** 2;
  if (t > touchdown) return 1 - runFraction * clamp(1 - (t - touchdown) / run) ** 2;
  return .5 + (t - .5) / (flight + run);
};

export type SheepJump = Journey & { runIn: Journey; runUp: number };
export const isSheepJump = (trip: Journey): trip is SheepJump => "runIn" in trip;

export function planSheepJump(act: Performance, view: View, from: Position, auto: boolean): SheepJump {
  const direction = from.x < .47 ? 1 : from.x > .53 ? -1 : from.direction;
  const { cx, size } = project(view, { x: 0, depth: 0 }, false);
  const radius = Math.min(.5 - cx / view.width, size * .85 / view.width);
  const start = { x: .5 - direction * radius, depth: .8 };
  const runIn = planTrip(act, false, view, from, "walk", start, auto);
  if (runIn.stride < .001) runIn.duration = 0;
  else runIn.duration = Math.max(clamp(runIn.duration * .65, .6, 2.6), walkSeconds(runIn, 2.8));
  const runUp = 2 * radius * view.width / size * 128 * runFraction;
  return { ...runIn, kind: "perform", runIn, runUp, duration: runIn.duration + act.seconds,
    to: { x: 1 - start.x, depth: start.depth, direction } };
}

export function sampleSheepJump(act: Performance, trip: SheepJump, elapsed: number): Step & { runUp: number } {
  const progress = clamp(elapsed / trip.duration);
  const { runIn, to, runUp } = trip;
  if (elapsed < runIn.duration) return { ...sampleTrip(act, runIn, elapsed), progress, runUp };
  const action = clamp((elapsed - runIn.duration) / act.seconds);
  const x = runIn.to.x + (to.x - runIn.to.x) * crossing(action);
  return { point: { ...to, x }, walking: 0, phase: 0, stride: 0, progress, action, runUp };
}

export function poseSheep(p: PetPose, step: (Step & { runUp?: number }) | null) {
  const t = step?.action ?? 0;
  if (!t) return;
  // Subtracting the run-in time can put a contact a few ulps into flight.
  const f = t <= takeOff + 1e-12 ? 0 : t >= touchdown - 1e-12 ? 1 : (t - takeOff) / flight;
  p.travelY = -34 / 128 * 4 * f * (1 - f);
  p.lambJump = t;
  // Ground displacement since the last planted step, in the drawing's units.
  p.lambStride = (step?.runUp ?? 0) * clamp(crossing(Math.min(t, 1 - t)) / runFraction);
  const load = hold(t, .14, .225, .235, .31);
  const land = hold(t, .68, .745, .756, .88);
  p.crouch = load + land;
  p.headLift += .026 * hold(t, .24, .32, .43, .55) - .03 * p.crouch;
  p.head += .09 * hold(t, .26, .37, .41, .56) - .105 * hold(t, .53, .65, .7, .8);
  p.tail += .064 * hold(t, .24, .32, .49, .69) - .04 * land;
  p.blink = Math.max(p.blink, .88 * hold(t, .69, .72, .734, .77));
}
