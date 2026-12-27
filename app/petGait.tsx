import { petFootstep, petLegs, PET_REST_HEADING, type animalPose } from "./animalMotion";
import type { Footfalls } from "./valley/footfalls";

export type PetPose = ReturnType<typeof animalPose> & {
  sit?: number; liftPaw?: number; wash?: number; earLift?: number; lickNose?: number;
  grasp?: number; peel?: number; wave?: number;
  lambJump?: number; lambStride?: number;
  footfalls?: Footfalls;
};
export type PetSpecies = "dog" | "cat";
type Leg = (typeof petLegs)[number];
type Point = { x: number; y: number };
export const sides = [-1, 1];

export function outline(front: number[], profile: number[], amount: number) {
  const p = front.map((v, i) => v + (profile[i] - v) * amount);
  return `M${p[0]} ${p[1]}C${p.slice(2).join(" ")}Z`;
}

export const restingStride = { phase: 0, cycle: .46, walking: 0, striding: 0, slope: 0 };
export type PetStride = typeof restingStride;

export function createPetStride() {
  let phase = 0;
  let lastHeading = PET_REST_HEADING;
  return (heading: number, advance: number, depth: number, delta: number, cycle: number): PetStride => {
    const pivot = delta ? Math.abs(heading - lastHeading) * .18 : 0;
    lastHeading = heading;
    const distance = advance + pivot;
    phase += distance / cycle;
    const walking = delta > 0 ? Math.min(1, distance / (delta * .30)) : 0;
    const striding = distance > 0 ? walking * advance / distance : 0;
    const slope = advance > .0001 ? Math.max(-1, Math.min(1, depth / advance)) : 0;
    return { phase, cycle, walking, striding, slope };
  };
}

// Forward follows the spine, lateral runs between the paws, height is above the lawn.
// An upright body keeps its width even while turning to face the reader.
export function petView(heading: number) {
  const angle = heading * Math.PI / 2;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  return {
    sin, cos,
    point(forward: number, lateral: number, height: number): Point {
      return {
        x: 64 + forward * sin + lateral * cos,
        y: 115 - height + .21 * (forward * cos - lateral * sin),
      };
    },
  };
}

type View = ReturnType<typeof petView>;

// Intersect the two bones in the leg's plane, with elbows back and hind knees forward.
function bentJoint(reach: number, drop: number, upper: number, lower: number, bend: number) {
  const distance = Math.max(.01, Math.hypot(reach, drop));
  const along = (upper * upper - lower * lower + distance * distance) / (2 * distance);
  const offset = bend * Math.sqrt(Math.max(0, upper * upper - along * along));
  return {
    forward: (reach * along + drop * offset) / distance,
    down: (drop * along - reach * offset) / distance,
  };
}

// Tangents between round joints keep a folded hock as full as a straight shin.
export function legSection(start: Point, startRadius: number, end: Point, endRadius: number) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy);
  if (length <= Math.abs(startRadius - endRadius)) {
    const center = startRadius >= endRadius ? start : end;
    const radius = Math.max(startRadius, endRadius);
    const arc = `a${radius} ${radius} 0 1 0`;
    return `M${center.x - radius} ${center.y}${arc} ${2 * radius} 0${arc} ${-2 * radius} 0Z`;
  }
  const angle = Math.atan2(dy, dx);
  const spread = Math.acos((startRadius - endRadius) / length);
  const left = { x: Math.cos(angle + spread), y: Math.sin(angle + spread) };
  const right = { x: Math.cos(angle - spread), y: Math.sin(angle - spread) };
  // Avoid server/browser differences in the last digits of the trig results during hydration.
  const tangent = (center: Point, radius: number, normal: Point) =>
    `${(center.x + normal.x * radius).toFixed(3)} ${(center.y + normal.y * radius).toFixed(3)}`;
  const startLeft = tangent(start, startRadius, left);
  return `M${startLeft} L${tangent(end, endRadius, left)}
    A${endRadius} ${endRadius} 0 ${endRadius > startRadius ? 1 : 0} 0 ${tangent(end, endRadius, right)}
    L${tangent(start, startRadius, right)}
    A${startRadius} ${startRadius} 0 ${startRadius > endRadius ? 1 : 0} 0 ${startLeft}Z`;
}

// Shorter bones keep the puppy's elbows nearly straight under its shoulders at rest.
const legProportions = {
  dog: {
    width: 1.52, stance: 1.1, inset: .62,
    front: { socket: 20, upper: 17.5, lower: 18.3 },
    hind: { socket: -25, upper: 14, lower: 12.5 },
  },
  cat: {
    width: 1.32, stance: .96, inset: .6,
    front: { socket: 19, upper: 17.8, lower: 18.3 },
    hind: { socket: -25, upper: 14.2, lower: 12.5 },
  },
};

function petLimb(leg: Leg, view: View, step: Point, bob: number, airborne: number, pose: PetPose, species: PetSpecies,
  foot?: Footfalls["feet"][number]) {
  const { hind, side } = leg;
  const isCat = species === "cat";
  // Shoulders and hips sit inboard of the paws. This leaves room for the
  // entire rounded upper joint under the coat in three-quarter views.
  const proportions = legProportions[species];
  const { socket: standingSocket, upper, lower } = hind ? proportions.hind : proportions.front;
  const lateral = side * (hind ? 12 : 13) * proportions.stance;
  const socketLateral = lateral * proportions.inset;
  const sit = pose.sit ?? 0;
  // The sitting kitten tucks the hocks under its coat and draws its mittens together.
  const tuck = isCat ? sit : 0;
  const socket = standingSocket + (hind ? 14 : -4) * tuck;
  const liftPaw = !hind && side * view.sin < 0 ? pose.liftPaw ?? 0 : 0;
  const height = (hind ? 38 : 43) - bob + (hind ? 2 : -8) * pose.stretch - 7 * pose.crouch
    - (hind ? (isCat ? 8 : 22) : 3) * sit;
  const tap = !hind && side * view.sin < 0 ? pose.pawTap : 0;
  const pounceReach = isCat && !hind ? airborne : 0;
  const pawSit = foot && isCat ? (1 - foot.stance) ** 2 * Math.min(1, Math.abs(pose.heading / PET_REST_HEADING)) : sit;
  const stanceForward = hind ? -27 + 18 * pawSit : 22 - (isCat ? 5 * pawSit : 0);
  const pawLift = (isCat ? 50 : 25) * liftPaw;
  // Above the mouth the kitten sweeps its paw out to the cheek, clear of the nose.
  const pawReach = isCat ? -3 * liftPaw - Math.max(0, pawLift - 43) : 29 * liftPaw;
  let pawForward = stanceForward - step.x * 128 + (hind ? -5 : 7) * airborne
    + (hind ? -2 : 13) * pose.stretch + 12 * tap + 13 * pounceReach + pawReach;
  // Draw the rear mittens into the kitten's haunches only as it settles.
  let pawHeight = 3 - step.y * 128 + (hind ? 9 : 5) * airborne + 15 * pounceReach + 8 * tap
    + pawLift + (hind && isCat ? 8 * pawSit ** 3 : 0);
  let pawLateral = lateral;
  if (foot) {
    // Each paw turns into profile on its own first step. The shoulders can
    // already be turning while the remaining paws still support the body.
    const heading = (pose.turn * 2 - 1) * (.54 + .46 * foot.stance);
    const target = petView(heading).point(pawForward, lateral, pawHeight);
    const current = view.point(pawForward, lateral, pawHeight);
    const shift = (target.x - current.x + foot.x) * (1 - airborne);
    pawForward += shift * view.sin;
    pawLateral += shift * view.cos;
    pawHeight += (current.y - target.y - foot.y) * (1 - airborne);
  }
  const ankleForward = pawForward - (hind ? 5.3 : 1.6);
  const ankleHeight = pawHeight + (hind ? 11 : 4.5) - (isCat ? 10 * liftPaw : 0);
  const joint = bentJoint(ankleForward - socket, height - ankleHeight, upper, lower, hind ? 1 : -1);
  const hip = view.point(socket, socketLateral, height);
  const knee = view.point(socket + joint.forward, (socketLateral + pawLateral) / 2, height - joint.down);
  const ankle = view.point(ankleForward, pawLateral, ankleHeight);
  const paw = view.point(pawForward, pawLateral, pawHeight);
  if (isCat && liftPaw) {
    // The elbow turns out of the walking plane as the wrist passes the chest.
    const fold = Math.max(0, Math.min(1, (liftPaw - .5) / .35));
    knee.x += (ankle.x + side * 2 - knee.x) * fold;
    knee.y += (hip.y + 2 - knee.y) * fold;
  }
  const width = proportions.width - (isCat ? .13 * liftPaw : 0);
  const kneeRadius = (hind ? 6.4 : 5.7) * width;
  const path = legSection(hip, (hind ? 8 : 7.5) * width, knee, kneeRadius)
    + legSection(knee, kneeRadius, ankle, 4 * width)
    + legSection(ankle, 4 * width, paw, 4.3 * width);
  const nearness = (1 - side * view.sin) / 2;
  const color = isCat
    ? hind ? `rgb(${127 + 55 * nearness}, ${105 + 52 * nearness}, ${96 + 49 * nearness})`
      : nearness > .5 ? "#F8E9DD" : "#EFDDD0"
    : `rgb(${197 + 48 * nearness}, ${112 + 50 * nearness}, ${52 + 23 * nearness})`;
  const roll = (foot ? -view.sin * foot.roll : view.sin * (step.y / .082) * (step.x / .14) * 13)
    + (isCat ? view.sin * 28 * liftPaw : 0);
  const facing = view.sin > 0 ? -1 : 1;
  const scale = isCat ? `scale(${facing * 1.12} 1.08)` : `scale(${facing} 1)`;
  return { path, color, paw: `translate(${paw.x} ${paw.y}) rotate(${roll}) ${scale}` };
}

export function petGait(species: PetSpecies, pose: PetPose, stride: PetStride) {
  const view = petView(pose.heading);
  const airborne = Math.min(1, Math.max(0, -pose.travelY / .20));
  const walk = pose.footfalls;
  const weight = (walk?.weight ?? Math.sin(stride.phase * Math.PI * 4) * stride.walking) * (1 - airborne);
  const bob = (walk ? walk.bob * (1 - airborne) : weight * (species === "cat" ? .65 : 1.1)) + (1 - pose.scaleY) * 24;
  const limbs = petLegs.map((leg, i) => {
    if (walk) return petLimb(leg, view, { x: 0, y: 0 }, bob, airborne, pose, species, walk.feet[i]);
    const step = petFootstep(stride.phase * stride.cycle, leg.phase, stride.cycle);
    const x = step.x * stride.striding * (1 - airborne);
    const y = step.y * stride.walking * (1 - airborne) * (species === "cat" ? .78 : 1) - x * stride.slope;
    return petLimb(leg, view, { x, y }, bob, airborne, pose, species);
  });
  return { view, weight, bob, limbs, nearSide: view.sin > 0 ? -1 : 1 };
}

type Gait = ReturnType<typeof petGait>;

export function PetLegs({ limbs, species, pair }: {
  limbs: Gait["limbs"]; species: PetSpecies; pair?: "front" | "hind";
}) {
  const cat = species === "cat";
  return <g data-legs="">
    {sides.map(side => <g data-side={side} key={side}>
      {petLegs.map((leg, i) => leg.side === side && (!pair || leg.hind === (pair === "hind")) && (
        <g key={leg.name} data-leg={leg.name} fill={limbs[i].color}>
          <path d={limbs[i].path} />
          <g transform={limbs[i].paw}>
            {cat ? <>
              <path fill="#D0BAB6" d="M-9.5.1Q-8-4 0-4Q6-4 6 1Q6 6.2 1.3 6Q-1 7-3.6 6Q-10 6-9.5.1Z" />
              <path fill="#FFFDFB" d="M-5.2-5.6Q-3-7.5-1.5-6Q1.4-8 3.9-6L5.4-2C8 2 4.6 5.8 1 4.8Q-1 6.6-4.1 5C-11 6-12-2-5.5-3.9Z" />
              <path fill="none" stroke="#DECCC7" strokeWidth="1" strokeLinecap="round" d="M-4.6 1.6Q-5.4 3-4.3 4.7M.8 2Q.1 3.6 1 4.7" />
            </> : <>
              <path fill="#FFFAE9" d="M-6-5Q-3-7 1-5T6-5L7-1Q9 6 2 6H-5C-13 6-11-2-6-4Z" />
              <path fill="#EAB889" d="M-10 2Q-8 4-4 4H2Q6 4 7 1Q8 6.7 2 6.7H-5Q-10 6.7-10 2Z" />
              <path fill="none" stroke="#E5B384" strokeWidth="1.15" strokeLinecap="round" d="M-6 2Q-7 3-6.8 5M-1.5 2Q-2.4 3-2 5" />
            </>}
          </g>
        </g>
      ))}
    </g>)}
  </g>;
}

// The raised foreleg passes in front of the bib and cheek. Its endpoints
// come from the same joint solver as the four weight-bearing legs.
export function RaisedPaw({ species = "dog" }: { species?: PetSpecies }) {
  const cat = species === "cat";
  return <g data-raised-paw="" opacity="0">
    <path />
    <g>
      {cat ? <>
        <path fill="#D7C4BD" d="M-9 2Q-9-5 0-6Q8-6 9 2Q9 9 .5 9Q-8.5 9-9 2Z" />
        <path fill="#FFFCF9" d="M-8.9.5Q-10-6-5.3-6Q-4-6-3.5-5.4Q0-11 3.6-5.5Q9-7 9 0Q9.4 7.8 0 8Q-9 7.8-8.9.5Z" />
        <g fill="#F7A5A4">
          <ellipse cx="-5" cy="-2.2" rx="1.45" ry="1.9" />
          <ellipse cy="-3.9" rx="1.5" ry="1.9" />
          <ellipse cx="5" cy="-2.2" rx="1.45" ry="1.9" />
          <path d="M-4 3Q0-3.4 4 3Q5 5.6 2 5.3Q0 4.7-2 5.3Q-5 5.6-4 3Z" />
        </g>
      </> : <>
        <ellipse rx="10" ry="7.6" fill="#fff6df" />
        <path d="M-4 2l-1 3M1 3v3" stroke="#e6ba90" strokeWidth="1.4" strokeLinecap="round" />
      </>}
    </g>
  </g>;
}

export function bindPetLegs(svg: SVGSVGElement) {
  const raised = svg.querySelector("[data-raised-paw]");
  const pairs = Array.from(svg.querySelectorAll("[data-legs]"), group => ({
    group, layers: sides.map(side => group.querySelector(`[data-side="${side}"]`)!),
  }));
  const joints = petLegs.map(leg => {
    const group = svg.querySelector(`[data-leg="${leg.name}"]`)!;
    return { group, shin: group.children[0], paw: group.children[1] };
  });
  return (limbs: Gait["limbs"], nearSide: number, lift = 0) => {
    if (raised) {
      raised.setAttribute("opacity", String(Math.min(1, 2 * lift)));
      if (lift) {
        const limb = limbs[petLegs.findIndex(leg => !leg.hind && leg.side === nearSide)];
        raised.setAttribute("fill", limb.color);
        raised.children[0].setAttribute("d", limb.path);
        raised.children[1].setAttribute("transform", limb.paw);
      }
    }
    for (const { group, layers } of pairs) {
      const near = layers[nearSide === 1 ? 1 : 0];
      if (group.lastElementChild !== near) group.appendChild(near);
    }
    joints.forEach(({ group, shin, paw }, i) => {
      group.setAttribute("fill", limbs[i].color);
      shin.setAttribute("d", limbs[i].path);
      paw.setAttribute("transform", limbs[i].paw);
    });
  };
}
