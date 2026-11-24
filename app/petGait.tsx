import { petFootstep, petLegs, PET_REST_HEADING, type animalPose } from "./animalMotion";

export type PetPose = ReturnType<typeof animalPose>;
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
function legSection(start: Point, startRadius: number, end: Point, endRadius: number) {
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
  const tangent = (center: Point, radius: number, normal: Point) =>
    `${center.x + normal.x * radius} ${center.y + normal.y * radius}`;
  const startLeft = tangent(start, startRadius, left);
  return `M${startLeft} L${tangent(end, endRadius, left)}
    A${endRadius} ${endRadius} 0 ${endRadius > startRadius ? 1 : 0} 0 ${tangent(end, endRadius, right)}
    L${tangent(start, startRadius, right)}
    A${startRadius} ${startRadius} 0 ${startRadius > endRadius ? 1 : 0} 0 ${startLeft}Z`;
}

function petLimb(leg: Leg, view: View, step: Point, bob: number, airborne: number, pose: PetPose, species: PetSpecies) {
  const { hind, side } = leg;
  const isCat = species === "cat";
  // Shoulders and hips sit inboard of the paws. This leaves room for the
  // entire rounded upper joint under the coat in three-quarter views.
  const socket = hind ? -25 : 13;
  const lateral = side * (hind ? 12 : 13) * (isCat ? .83 : 1);
  const socketLateral = lateral * .38;
  const height = (hind ? 38 : 43) - bob + (hind ? 2 : -8) * pose.stretch - 7 * pose.crouch;
  const tap = !hind && side * view.sin < 0 ? pose.pawTap : 0;
  const pounceReach = isCat && !hind ? airborne : 0;
  const pawForward = (hind ? -27 : 22) - step.x * 128 + (hind ? -5 : 7) * airborne
    + (hind ? -2 : 13) * pose.stretch + 12 * tap + 13 * pounceReach;
  const pawHeight = 3 - step.y * 128 + (hind ? 9 : 5) * airborne + 15 * pounceReach + 8 * tap;
  const ankleForward = pawForward - (hind ? 5.3 : 1.6);
  const ankleHeight = pawHeight + (hind ? 11 : 4.5);
  const joint = bentJoint(ankleForward - socket, height - ankleHeight,
    hind ? 18 : 18.5, hind ? 16 : 22, hind ? 1 : -1);
  const hip = view.point(socket, socketLateral, height);
  const knee = view.point(socket + joint.forward, (socketLateral + lateral) / 2, height - joint.down);
  const ankle = view.point(ankleForward, lateral, ankleHeight);
  const paw = view.point(pawForward, lateral, pawHeight);
  const width = isCat ? .85 : 1;
  const kneeRadius = (hind ? 6.4 : 5.7) * width;
  const path = legSection(hip, (hind ? 8 : 7.5) * width, knee, kneeRadius)
    + legSection(knee, kneeRadius, ankle, 4 * width)
    + legSection(ankle, 4 * width, paw, 4.3 * width);
  const nearness = (1 - side * view.sin) / 2;
  const color = isCat
    ? `rgb(${201 + 43 * nearness}, ${129 + 44 * nearness}, ${61 + 18 * nearness})`
    : `rgb(${218 + 29 * nearness}, ${164 + 35 * nearness}, ${128 + 37 * nearness})`;
  const roll = view.sin * (step.y / .082) * (step.x / .14) * 13;
  return { path, color, paw: `translate(${paw.x} ${paw.y}) rotate(${roll}) scale(${view.sin > 0 ? -1 : 1} 1)` };
}

export function petGait(species: PetSpecies, pose: PetPose, stride: PetStride) {
  const view = petView(pose.heading);
  const airborne = Math.min(1, Math.max(0, -pose.travelY / .20));
  const weight = Math.sin(stride.phase * Math.PI * 4) * stride.walking * (1 - airborne);
  const bob = weight * (species === "cat" ? .65 : 1.1) + (1 - pose.scaleY) * 24;
  const limbs = petLegs.map(leg => {
    const step = petFootstep(stride.phase * stride.cycle, leg.phase, stride.cycle);
    const x = step.x * stride.striding * (1 - airborne);
    const y = step.y * stride.walking * (1 - airborne) * (species === "cat" ? .78 : 1) - x * stride.slope;
    return petLimb(leg, view, { x, y }, bob, airborne, pose, species);
  });
  return { view, weight, bob, limbs, nearSide: view.sin > 0 ? -1 : 1 };
}

type Gait = ReturnType<typeof petGait>;

export function PetLegs({ limbs, species }: { limbs: Gait["limbs"]; species: PetSpecies }) {
  const cat = species === "cat";
  return <g data-legs="">
    {sides.map(side => <g data-side={side} key={side}>
      {petLegs.map((leg, i) => leg.side === side && (
        <g key={leg.name} data-leg={leg.name} fill={limbs[i].color}>
          <path d={limbs[i].path} />
          <g transform={limbs[i].paw}>
            <path d={cat ? "M-3.4-3.8Q-4.5-1-6.7-.2C-10 1.7-7.7 4.7-4 4.7H2Q5.9 4.7 5.3 1.1L3.4-3.8Z"
              : "M-4-4.2Q-5-1.4-7-.2Q-9.3 1.4-8.6 3.1Q-8 5-4.8 5H2.8Q6.8 5 6 1.1L4.2-4Z"} />
            <path fill="none" stroke={cat ? "#C5894A" : "#C58A69"} strokeWidth={cat ? 1.1 : 1.45}
              strokeLinecap="round" d="m-5.3 2.1-.6 2.2m4.7-2.1-.4 2.2" />
          </g>
        </g>
      ))}
    </g>)}
  </g>;
}

export function bindPetLegs(svg: SVGSVGElement) {
  const legs = svg.querySelector<SVGGElement>("[data-legs]")!;
  const layers = sides.map(side => legs.querySelector(`[data-side="${side}"]`)!);
  const joints = petLegs.map(leg => {
    const group = legs.querySelector(`[data-leg="${leg.name}"]`)!;
    return { group, shin: group.children[0], paw: group.children[1] };
  });
  return (limbs: Gait["limbs"], nearSide: number) => {
    const near = layers[nearSide === 1 ? 1 : 0];
    if (legs.lastElementChild !== near) legs.appendChild(near);
    joints.forEach(({ group, shin, paw }, i) => {
      group.setAttribute("fill", limbs[i].color);
      shin.setAttribute("d", limbs[i].path);
      paw.setAttribute("transform", limbs[i].paw);
    });
  };
}
