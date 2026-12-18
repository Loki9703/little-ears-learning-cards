export const FORKLIFT_ACTION_SECONDS = 8.7;

// x and depth span the usable yard from -1 to 1. Lift is measured in artwork units.
const pickup = { x: 1, depth: -.9 };
const delivery = { x: .83, depth: .96 };
const home = { x: 0, depth: 0 };
const route = [
  { at: 0, ...home, lift: 0 },
  { at: 1.55, ...pickup, lift: 0 },
  { at: 2.45, ...pickup, lift: 21 },
  { at: 4.7, x: -1, depth: .05, lift: 21 },
  { at: 6.6, ...delivery, lift: 21 },
  { at: 7.4, ...delivery, lift: 0 },
  { at: FORKLIFT_ACTION_SECONDS, ...home, lift: 0 },
];

export function forkliftPose(seconds: number) {
  const age = Math.max(0, Math.min(FORKLIFT_ACTION_SECONDS, seconds));
  const next = Math.max(1, route.findIndex(beat => beat.at >= age));
  const start = route[next - 1], end = route[next];
  const fraction = (age - start.at) / (end.at - start.at);
  const t = fraction * fraction * (3 - 2 * fraction);
  const x = start.x + (end.x - start.x) * t;
  const depth = start.depth + (end.depth - start.depth) * t;
  const lift = start.lift + (end.lift - start.lift) * t;
  const cargo = age < 1.55 ? pickup : age >= 7.4 ? delivery : { x, depth };
  return { x, depth, lift, cargoX: cargo.x, cargoDepth: cargo.depth };
}
