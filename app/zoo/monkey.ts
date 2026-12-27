import { clamp, planTrip, project, sampleTrip, type Destination, type Journey, type Performance,
  type Position, type Step, type View } from "../valley/motion";

// A position on the trunk uses the same ground coordinates as the roots.
// Store height as a fraction so resizing and redirecting a climb keep its place.
const roots: Position = { x: .321, depth: .63, direction: -1 };
type MonkeyPoint = Position & { height?: number };
type MonkeyTrip = Journey & {
  walk: Journey;
  climb: number;
  grab: number;
  from: MonkeyPoint;
  to: MonkeyPoint;
};
export type MonkeyStep = Step & {
  point: MonkeyPoint;
  tree?: { lift: number; grip: number; fruit: number };
};
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

export type TreeLayout = ReturnType<typeof monkeyTree>;

export function monkeyTree(view: View) {
  const { cx, base, bodyHeight, size } = project(view, roots, false);
  const u = size / 128;
  const branch = Math.max(view.ceiling + bodyHeight + 10 * u, base - .45 * (view.floor - view.ceiling));
  // The tree and the climbing pose use the same 128-unit coordinate system.
  return { left: cx - size / 2, branch, u, height: Math.max(0, (base - branch) / u) };
}

export function hitsTree(view: View, x: number, y: number) {
  const { left, branch, u, height } = monkeyTree(view);
  const dx = (x - left) / u, dy = (y - branch) / u;
  const pad = Math.max(6, 12 / u);
  return (Math.abs(dx - 11) < 16 + pad && dy >= -112 && dy <= height + pad)
    || (dx >= 8 && dx < 107 + pad && Math.abs(dy - 3) < 9 + pad)
    || ((dx - 8) / 83) ** 2 + ((dy + 124) / 48) ** 2 < 1;
}

export function planMonkeyTrip(act: Performance, view: View, from: MonkeyPoint,
  kind: Journey["kind"], destination: Destination, auto: boolean): MonkeyTrip {
  const up = kind === "perform", start = from.height ?? 0;
  const walk = planTrip(act, false, view, start ? roots : from, kind === "call" ? "call" : "walk",
    up ? roots : destination, auto);
  if (walk.stride < .001) walk.duration = 0;
  const distance = Math.abs((up ? 1 : 0) - start) * monkeyTree(view).height;
  const climb = distance / (up ? 58 : 74);
  const grab = distance ? .32 : 0;
  const duration = Math.max(.01, walk.duration + climb + 2 * grab + (up ? 1.65 : 0));
  return { ...walk, walk, kind, from, to: up ? { ...roots, height: 1 } : walk.to, duration, grab, climb };
}

// Walk before climbing up, and after climbing down. Reversing midway starts
// at the last height, with the same hand and foot still gripping the bark.
export function sampleMonkeyTrip(act: Performance, view: View, position: MonkeyPoint,
  trip: Journey | MonkeyTrip | null, elapsed: number): MonkeyStep | null {
  const route = trip && "walk" in trip ? trip : null;
  if (!route && !position.height) return null;
  const up = route?.kind === "perform";
  const climbStart = up ? route.walk.duration : 0;
  const progress = route ? clamp(elapsed / route.duration) : 1;
  const since = elapsed - climbStart;
  const after = since - (route ? route.climb + 2 * route.grab : 0);
  if (route && (since < 0 || (!up && after >= 0))) {
    if (!route.walk.duration) return null;
    const step = sampleTrip(act, route.walk, up ? elapsed : after);
    return { ...step, progress };
  }

  const start = (route ? route.from.height : position.height) ?? 0;
  const end = route ? (up ? 1 : 0) : start;
  const climb = route?.climb ? clamp((since - route.grab) / route.climb) : 1;
  const height = start + (end - start) * climb;
  const grip = route?.grab
    ? (start > 0 && start < 1 ? 1 : ease(since / route.grab)) * ease(-after / route.grab)
    : +(height > 0 && height < 1);
  const lift = height * monkeyTree(view).height;
  const action = up ? clamp(after / 1.65) : 0;
  const fruit = up && start < 1 ? ease((action - .15) / .27) : (height === 1 ? 1 - grip : 0);
  return { point: { ...roots, height }, progress, phase: lift / 32, action, stride: 0, walking: 0,
    tree: { lift, grip, fruit } };
}
