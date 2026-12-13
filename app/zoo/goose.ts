import { billPoint, easeBetween, gooseFrame, type GooseFrame, type GooseGesture } from "../animals/gooseMotion";
import { clamp, type Journey, type Position, type Step } from "../valley/motion";

export const gooseActions = {
  drink: { label: "低头喝水", seconds: 4, still: .48 },
  preen: { label: "回头梳羽", seconds: 4.2, still: .41 },
  butterfly: { label: "蝴蝶来了", seconds: 4.4, still: .49 },
  spread: { label: "曲颈展翅", seconds: 4.6, still: .49 },
};
export type GooseAction = keyof typeof gooseActions;
const taps: GooseAction[] = ["drink", "preen", "butterfly", "spread"];
const roaming: GooseAction[] = ["preen", "drink", "spread"];

// An idle gesture doesn't consume the child's next tap. Only skip it if
// the same gesture just played. A butterfly visit is always intentional.
export function goosePlaylist() {
  let next = 0, idle = 0, last: GooseAction | undefined;
  return (input: "tap" | "auto" | "spread" | "butterfly"): GooseAction => {
    if (input === "tap") {
      if (taps[next % taps.length] === last) next++;
      last = taps[next++ % taps.length];
    } else if (input === "auto") {
      if (roaming[idle % roaming.length] === last) idle++;
      last = roaming[idle++ % roaming.length];
    } else last = input;
    return last;
  };
}

export type GooseVisitor = { x: number; y: number; t: number; width: number; roll: number; opacity: number };
export type GooseTrip = Journey & { gooseAction: GooseGesture; recall?: GooseVisitor };
export type GooseStep = Step & { goose?: GooseFrame & { visitor?: GooseVisitor } };
export const isGooseTrip = (trip: Journey | null): trip is GooseTrip => !!trip && "gooseAction" in trip;

const returnSeconds = 1.36;
const landing = .48;

export function planGooseTrip(from: Position, action: GooseGesture, auto: boolean, recall?: GooseVisitor): GooseTrip {
  // Face open water before stretching beyond the normal 128-unit silhouette.
  // At maximum scale each half of the pond spans 136 artwork units.
  const margin = action === "butterfly" ? .5 : action === "drink" ? .39 : 0;
  const direction = from.x < margin ? 1 : from.x > 1 - margin ? -1 : from.direction;
  const seconds = gooseActions[action].seconds;
  const duration = recall ? returnSeconds + (1 - landing) * seconds
    : seconds + (direction !== from.direction ? .32 : 0);
  return { kind: "perform", gooseAction: action, from, to: { ...from, direction },
    duration, auto, cycles: 0, stride: 0, recall };
}

export function gooseStill(trip: GooseTrip) {
  const { seconds, still } = gooseActions[trip.gooseAction];
  return trip.duration - seconds * (1 - (trip.recall ? .575 : still));
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function visitorAt(frame: GooseFrame, elapsed: number, start?: GooseVisitor): GooseVisitor {
  const { t } = frame;
  const tip = billPoint(frame, -30, 2.15);
  const approach = 1 - easeBetween(t, .016, .457), depart = easeBetween(t, .683, .979);
  const settle = easeBetween(t, .424, .491) - easeBetween(t, .67, .73);
  const flick = .5 + .5 * Math.sin(2 * Math.PI * (t * 16 - 2.22 * easeBetween(t, .461, .682)));
  const visitor = {
    t, x: mix(tip.x - 2.05, -54, depart) - 49 * approach,
    y: mix(tip.y - 3.7, 6, depart) + 12 * approach - 16 * Math.sin(approach * Math.PI * 1.9) - 6 * Math.sin(depart * Math.PI),
    width: mix(.2 + .83 * flick, .86 + .14 * Math.sin(t * 31), settle),
    roll: .22 * (1 - settle) * Math.sin(t * 15) + .06,
    opacity: easeBetween(t, .01, .12) - easeBetween(t, .87, .98),
  };
  if (start && elapsed < returnSeconds) {
    // Fly a fresh arc from the exact place touched, including mid-return taps.
    const f = easeBetween(elapsed, 0, returnSeconds);
    const arc = Math.sin(f * Math.PI);
    // A bounded Bézier curve also keeps rapid taps from pushing the
    // butterfly farther beyond the edge on each new flight.
    visitor.x = mix(mix(start.x, -54, f), mix(-54, tip.x - 2.05, f), f);
    visitor.y = mix(mix(start.y, 0, f), mix(0, tip.y - 3.7, f), f);
    visitor.width = mix(mix(start.width, visitor.width, f), .62 + .37 * Math.cos(elapsed * 23), arc);
    visitor.roll = mix(start.roll, visitor.roll, f) - arc * .25;
    visitor.opacity = mix(start.opacity, 1, easeBetween(elapsed, 0, .18));
  }
  // Leave space for the wing tips below the controls at the far bank.
  visitor.y = Math.max(5, visitor.y);
  return visitor;
}

export function sampleGooseTrip(trip: GooseTrip, elapsed: number): GooseStep {
  const { duration, to, gooseAction: action, recall } = trip;
  const t = recall && elapsed < returnSeconds
    ? mix(recall.t, landing, easeBetween(elapsed, 0, returnSeconds))
    : clamp(1 - (duration - elapsed) / gooseActions[action].seconds);
  const step = { point: to, progress: clamp(elapsed / duration), action: t, phase: 0, walking: 0, stride: 0 };
  if (t <= 0 || t >= 1) return step;
  const frame = gooseFrame(action, t);
  // Reopen the eyes to follow the returning visitor instead of playing
  // the landing blink backwards in slow motion.
  if (recall && elapsed < returnSeconds) frame.blink *= 1 - easeBetween(elapsed, 0, .18);
  const visitor = action === "butterfly" ? visitorAt(frame, elapsed, recall) : undefined;
  return { ...step, goose: { ...frame, visitor } };
}

// The canvas is pointer-transparent. Give the moving wings a finger-sized
// target in scene coordinates and test them before the bill underneath.
export function butterflyTarget(visitor: GooseVisitor | undefined, cx: number, water: number, size: number, mirror: number) {
  if (!visitor || visitor.opacity < .15) return null;
  const u = size / 128;
  return { visitor, x: cx + (visitor.x - 64) * u * mirror, y: water + (visitor.y - 107) * u, radius: Math.max(26, u * 16) };
}
