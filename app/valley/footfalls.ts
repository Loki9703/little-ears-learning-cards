// Linear measurements in the 128-unit drawing, times in stride cycles.
export type Gait = {
  span: number;
  lift: number;
  bob: number;
  swing: number;
  // Delay from a hind foot to the forefoot on the same side. Omit for bipeds.
  lead?: number;
};
export type WalkPath = { dx: number; dy: number; turn: boolean };
const unit = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function planSteps(gait: Gait, path: WalkPath) {
  // Shorten the stride into the picture to keep the supporting leg in reach.
  const length = Math.hypot(path.dx, path.dy * 1.75);
  return Math.max(1, Math.ceil(length / gait.span + .36));
}

export const turnTime = .28;

export function walkSeconds(trip: { path?: WalkPath; cycles: number }, cadence: number) {
  return trip.path ? trip.cycles / cadence + (trip.path.turn ? turnTime : 0) : 0;
}

// Accelerate for about one step, maintain an even pace, then brake symmetrically.
function distanceAt(t: number, end: number, ramp: number) {
  if (t <= 0) return 0;
  if (t >= end) return 1;
  const near = Math.min(t, end - t);
  const distance = near < ramp ? near * near / (2 * ramp) : near - ramp / 2;
  const fraction = distance / (end - ramp);
  return t <= end / 2 ? fraction : 1 - fraction;
}

export function sampleSteps(gait: Gait, path: WalkPath, cycles: number, t: number) {
  const { lead, swing } = gait;
  const last = .5 + (lead ?? 0);
  const end = cycles - 1 + last + swing;
  const ramp = Math.min(last, end / 2);
  const phase = unit(t) * end;
  const along = distanceAt(phase, end, ramp);
  const effort = Math.min(1, Math.hypot(path.dx, path.dy) / (gait.span * .55));
  const moving = smooth(unit(Math.min(phase, end - phase) / ramp)) * effort;

  function foot(delay: number) {
    const index = Math.max(0, Math.min(cycles - 1, Math.floor(phase - delay)));
    const start = index + delay;
    const f = phase === end ? 1 : unit((phase - start) / swing);
    const support = (1 - swing) / 2;
    // Place the foot at the midpoint of the next stance. Only a swinging
    // foot changes its world coordinates, including the first and last step.
    const from = index === 0 ? 0 : distanceAt(start - support, end, ramp);
    const to = index === cycles - 1 ? 1 : distanceAt(start + swing + support, end, ramp);
    const reach = smooth(f);
    const offset = (f === 1 ? to : from + (to - from) * reach) - along;
    const arc = f > 0 && f < 1 ? Math.sin(f * Math.PI) ** 2 : 0;
    const lift = arc * gait.lift * effort;
    // Change from the resting stance to the walking stance during swing only.
    const stance = cycles === 1 ? arc * effort : index === 0 ? reach : index === cycles - 1 ? 1 - reach : 1;
    return { x: path.dx * offset, y: path.dy * offset - lift, lift, stance, roll: 12 * arc * effort * (1 - 2 * f) };
  }

  // Far hind, far front, near hind, near front, or just the two feet.
  const feet = lead == null ? [foot(0), foot(.5)] : [foot(0), foot(lead), foot(.5), foot(.5 + lead)];
  const weight = Math.sin((phase - swing / 2) * Math.PI * 4) * moving;
  return { feet, phase, along, moving, weight, bob: gait.bob * weight };
}

export type Footfalls = ReturnType<typeof sampleSteps>;
