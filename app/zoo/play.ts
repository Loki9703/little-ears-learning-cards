import { clamp, planTrip, project, type Destination, type Journey, type Position, type View } from "../valley/motion";
import { walkSeconds } from "../valley/footfalls";
import { flowerStops, nectarFlower } from "./garden";
import { monkeyTree, planMonkeyTrip, sampleMonkeyTrip, type MonkeyStep } from "./monkey";
import { frogPads, inAirOrWater, sampleZooTrip, zooActs } from "./motion";
import { playbook, tricks, type PlayAnimal, type Trick } from "./playbook";
import { blend, hold } from "./playPose";

export type Spot = {
  x: number; y: number; radius: number; stop: Destination; reach?: number;
  companion?: { x: number; y: number; radius: number };
  rect?: { centerY: number; halfWidth: number; halfHeight: number };
};
export type PropHit = { index: number };
export function hitSpot(spots: Spot[], x: number, y: number): PropHit | undefined {
  const index = spots.findIndex(s => {
    const other = s.companion;
    if (other && Math.hypot(x - other.x, y - other.y) <= other.radius + 6) return true;
    const dx = Math.abs(x - s.x);
    if (s.rect) return dx <= s.rect.halfWidth && Math.abs(y - s.rect.centerY) <= s.rect.halfHeight;
    const dy = y - s.y;
    const reach = s.reach ?? 0;
    // Extend along the prop without capturing taps on the ground next to it.
    return Math.hypot(dx, dy - clamp(dy, Math.min(0, reach), Math.max(0, reach))) <= Math.max(25, s.radius * 1.16);
  });
  if (index >= 0) return { index };
}

// Resolve the child's tap and the artist's contact point from the same camera.
// The offsets below are in the 128-unit artwork, measured from ground level.
export function sceneSpots(slug: PlayAnimal, view: View): Spot[] {
  const air = inAirOrWater(slug);
  const { size } = project(view, { x: .5, depth: .5 }, air);
  const u = size / 128;
  function spot(side: number, depth: number, dx: number, dy: number, r: number): Spot {
    const radius = clamp(u * r, 18, 78);
    const margin = Math.max(radius + 10, Math.min(view.width * .145, size * .7));
    const x = side > 0 ? view.width - margin : margin;
    const home = project(view, { x: (x - side * dx * u) / view.width, depth }, air);
    const stop = { x: home.cx / view.width, depth };
    return { x: dx ? x : home.cx, y: home.base - dy * u, radius, stop };
  }
  switch (slug) {
    case "duck": return []; // The three waterlines use their own projection.
    case "frog": return frogPads.map(stop => {
      const { cx, base } = project(view, stop, false);
      return { x: cx, y: base - u, radius: 43 * u, stop };
    });
    case "butterfly": return ([-1, 1] as const).map(side => {
      const flower = nectarFlower(view, side);
      const stop = { x: flower.x / view.width, depth: 0 };
      const far = project(view, stop, true), near = project(view, { ...stop, depth: 1 }, true);
      stop.depth = clamp((flower.y - flower.radius * .56 - far.base) / Math.max(1, near.base - far.base));
      return { ...flower, stop };
    });
    case "monkey": {
      const tree = monkeyTree(view);
      return [{ x: view.width * .69, y: tree.branch - 48 * u, radius: clamp(19 * u, 22, 52), reach: -35 * u, stop: { x: .321, depth: .63 } }];
    }
    case "dog": {
      const s = spot(-1, .84, 42, 13, 14);
      s.y = project(view, s.stop, false).base - s.radius;
      return [s];
    }
    case "cat": {
      // The flaps extend up to -25 and the base to +17. Centre the 44px
      // minimum hit area on that outline so taps below the box still move the cat.
      const box = spot(1, .76, 0, 17, 22);
      return [{ ...box, rect: { centerY: box.y - 4 * u, halfWidth: Math.max(22, 62 * u), halfHeight: Math.max(22, 21 * u) } }];
    }
    case "elephant": return [spot(-1, .8, 67, 29, 15)];
    case "fish": {
      const s = spot(-1, .41, 62, 59, 16);
      s.companion = { x: s.x + s.radius, y: s.y - s.radius * 1.3, radius: s.radius * .46 };
      return [s];
    }
    case "cow": return [spot(-1, .83, 32, 13, 20)];
    case "sheep": return [{ ...spot(-1, .6, 48, 39, 25), reach: -39 * u }];
    case "rooster": return [spot(-1, .78, 42, 5, 22)];
    case "pig": return [spot(1, .79, 0, 2, 37)];
    case "horse": return [{ ...spot(1, .6, 75, 75, 25), reach: 52 * u }];
    case "bird": return [spot(1, .88, 0, -4, 31)];
    case "turtle": return [spot(-1, .76, 68, 8, 22)];
    case "bee": return [
      spot(1, .11, 79, 44, 25),
      { ...nectarFlower(view, -1), stop: flowerStops.bee[0] },
      { ...nectarFlower(view, 1), stop: flowerStops.bee[1] },
    ];
    case "rabbit": return [spot(1, .75, 0, 19, 34)];
    case "lion": return [spot(-1, .64, 27, 22, 36)];
    case "bear": return [spot(1, .39, 52, 28, 21)];
    case "panda": return [{ ...spot(1, .75, 55, 64, 20), reach: 52 * u }];
  }
}

// The mouth must face the chosen petals even when the approach started
// between that flower and the edge of the screen.
export function planNectar(view: View, from: Position, side: -1 | 1) {
  const stop = flowerStops.bee[side === -1 ? 0 : 1];
  const act = { ...zooActs.bee, stops: [stop, stop] as const };
  const trip = planTrip(act, true, view, from, "perform", stop, false);
  trip.to.direction = side;
  return trip;
}

export type PlayTrip = Journey & {
  trick: Trick; index: number; approach: Journey; seconds: number; route?: Journey;
  ballOrigin?: { x: number; y: number };
};
export type PlayStep = MonkeyStep & { trick: Trick; index: number; t: number; approach: number; along: number };
export const isPlayTrip = (j: Journey | null): j is PlayTrip => !!j && "trick" in j;

const crossing = new Set<Trick>(["arch", "hurdle", "hill", "glide", "tumble", "fetch"]);

export function planPlay(slug: PlayAnimal, view: View, from: Position, trick: Trick, auto: boolean, index = 0): PlayTrip {
  const act = zooActs[slug], air = inAirOrWater(slug);
  const seconds = tricks[trick][1];
  const spot = sceneSpots(slug, view)[index];
  const visit = playbook[slug].response === trick || trick === "sing";
  const goal = { ...(visit ? spot.stop : from) };
  const across = crossing.has(trick);
  const direction = from.x < .5 ? 1 : -1;
  if (trick === "fetch") Object.assign(goal, { x: .73, depth: .78 });
  else if (trick === "arch") {
    // Clear both pillars before the arch appears, including after a tap near
    // the centre. The crown and the foot rocks must fit above the controls.
    if (Math.abs(from.x - .5) < .24) goal.x = .5 - .24 * direction;
    const far = project(view, { x: .5, depth: 0 }, true);
    const near = project(view, { x: .5, depth: 1 }, true);
    const u = far.size / 128, span = Math.max(1, near.base - far.base);
    goal.depth = clamp(goal.depth, clamp((view.ceiling + 128 * u - far.base) / span),
      clamp((view.floor - 22 * u - far.base) / span));
  } else if (across && Math.abs(from.x - .5) < .155) goal.x = .5 - .21 * direction;
  else if (trick === "eight" || trick === "circle") Object.assign(goal, { x: .5, depth: .5 });
  else if (trick === "weeds") goal.depth = Math.max(.64, from.depth);
  else if (trick === "tongue") goal.x = clamp(from.x, .39, .61);
  if (trick === "hurdle" || trick === "hill") {
    // Leave enough room for the jump before starting a level crossing.
    const far = project(view, { x: .5, depth: 0 }, false);
    const near = project(view, { x: .5, depth: 1 }, false);
    const rise = far.size * (trick === "hurdle" ? .29 : .17);
    goal.depth = Math.max(goal.depth, clamp((view.ceiling + rise - far.top) / Math.max(1, near.base - far.base)));
  }
  const approach = slug === "monkey"
    ? planMonkeyTrip(act, view, from, "perform", goal, auto)
    : planTrip(act, air, view, from, "walk", goal, auto);
  if (slug === "monkey") approach.duration = Math.max(0, approach.duration - 1.65);
  else if (trick === "fetch") approach.duration = clamp(approach.duration, 1.35, 2.45);
  else if (approach.stride < .001 && trick !== "pad") approach.duration = 0;
  else approach.duration = clamp(approach.duration * (trick === "flag" ? .56 : .8), .72, 2.65);
  if (approach.duration && slug !== "monkey") {
    const minimum = trick === "fetch" ? walkSeconds(approach, 3.15) / .69 : walkSeconds(approach, 2.8);
    approach.duration = Math.max(approach.duration, minimum);
  }
  // Face the prop once the walk is complete, even if it is behind the actor.
  const arrival = { ...approach.to };
  if (visit && !across && slug !== "monkey") {
    arrival.direction = spot.x > view.width / 2 ? 1 : -1;
  }
  if (["apple", "graze", "fruit", "drink", "chew", "swat"].includes(trick)) {
    const faceOpen = trick === "swat" ? -direction : direction;
    arrival.direction = faceOpen === 1 ? 1 : -1;
  }
  const route = across ? planTrip(act, air, view, approach.to, "walk", trick === "fetch" ? spot.stop
    : { x: .5 + .31 * direction, depth: trick === "glide" ? .65 : approach.to.depth }, auto) : undefined;
  const to = route?.to ?? arrival;
  if (trick === "circle" || trick === "eight") to.direction = 1;
  return { ...approach, from, to, kind: "perform", trick, index, approach, route, seconds,
    duration: approach.duration + seconds };
}

export function playStill(trip: PlayTrip) {
  const moments: Partial<Record<Trick, number>> = { box: .68, hedge: .62, tongue: .435, plunge: .68,
    nest: .36, water: .65, arch: .68, lick: .34, fetch: .39, bubbles: .72, swing: .51, tumble: .32 };
  return trip.approach.duration + trip.seconds * (moments[trip.trick] ?? .5);
}

// An orientation change can move a nest, flower or box while it is being
// approached. Recompute the contact point without replaying the gesture.
export function resizePlay(slug: PlayAnimal, view: View, old: PlayTrip, elapsed: number) {
  const trip = planPlay(slug, view, old.from, old.trick, old.auto, old.index);
  trip.ballOrigin = old.ballOrigin;
  const offset = elapsed - old.approach.duration;
  const time = offset < 0 ? trip.approach.duration * elapsed / old.approach.duration : trip.approach.duration + offset;
  return { trip, time };
}

export function samplePlay(slug: PlayAnimal, view: View, trip: PlayTrip, elapsed: number): PlayStep {
  const { trick, index, approach, route, seconds } = trip;
  const t = clamp((elapsed - approach.duration) / seconds);
  const arrival = approach.duration ? clamp(elapsed / approach.duration) : 1;
  let along = 0;
  let step: MonkeyStep = { point: { ...trip.to }, phase: 0, stride: 0, action: 0, progress: 0, walking: 0 };
  if (slug === "monkey") {
    step = sampleMonkeyTrip(zooActs.monkey, view, trip.from, approach, Math.min(elapsed, approach.duration)) ?? step;
    if (trick === "swing" && t) {
      const travel = hold(t, .09, .45, .58, .94);
      step.point.x += .38 * travel;
      if (step.tree) step.tree.lift = Math.max(0, step.tree.lift - 34 * Math.sin(Math.PI * travel));
    }
  } else if (arrival < 1) {
    // The ball rolls past the puppy first. It then follows and turns to pick it up.
    const chase = trick === "fetch" ? clamp((arrival - .31) / .69) : arrival;
    step = sampleZooTrip(slug, approach, chase * approach.duration);
  } else if (route) {
    const travel = trick === "fetch" ? clamp((t - .29) / .5) : clamp((t - .06) / .88);
    step = sampleZooTrip(slug, route, travel * route.duration);
    const dx = route.to.x - route.from.x;
    along = dx ? clamp((step.point.x - route.from.x) / dx) : travel;
    if (trick === "fetch" && t < .245) step.point.direction = 1;
    if (trick === "tumble") {
      step.walking = 0;
      step.footfalls = undefined;
    }
  } else if (trick === "circle" || trick === "eight") {
    const a = Math.PI * 2 * blend(t, 0, 1);
    step.point.x = .5 + .22 * Math.sin(a);
    step.point.depth = .5 + (trick === "eight" ? .305 * Math.sin(2 * a) : .23 * (1 - Math.cos(a)));
    step.point.direction = Math.cos(a) < 0 ? -1 : 1;
  }
  return { ...step, action: 0, progress: clamp(elapsed / trip.duration), trick, index, t, approach: arrival, along };
}
