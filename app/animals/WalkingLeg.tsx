import type { ReactNode } from "react";
import { legSection, type PetPose } from "../petGait";
import type { Footfalls } from "../valley/footfalls";
import { Joint } from "./Details";

type Leg = {
  index: number; length: number; offset: number; upper: number; lower: number;
};

// The hip stays attached to the moving body. The ankle follows the ground,
// with the body's vertical motion removed even when the foot is planted.
function legFrame(leg: Leg, walk?: Footfalls, mirror = 1) {
  const { index, length, offset, upper, lower } = leg;
  const foot = walk?.feet[index];
  const ankle = {
    x: offset + (foot?.x ?? 0) * mirror,
    y: length + (foot?.y ?? 0) - (walk?.bob ?? 0),
  };
  const bend = (index % 2 ? -1 : 1) * (foot?.lift ?? 0) * .86;
  const knee = { x: ankle.x * .5 + bend, y: ankle.y * .51 - bend * ankle.x / length };
  const radius = lower + (upper - lower) * .35;
  return {
    shape: legSection({ x: 0, y: 0 }, upper, knee, radius) + legSection(knee, radius, ankle, lower),
    sole: `translate(${ankle.x} ${ankle.y}) rotate(${foot?.roll ?? 0})`,
  };
}

type Props = Omit<Leg, "offset"> & {
  part: "front" | "back"; x: number; y: number; offset?: number; coat: string; children: ReactNode;
};

export function WalkingLeg({ index, part, x, y, coat, length, offset = 0, upper, lower, children }: Props) {
  const rest = legFrame({ index, length, offset, upper, lower });
  return <Joint part={part} x={x} y={y}>
    <g data-walk-leg={index} data-length={length} data-offset={offset} data-upper={upper} data-lower={lower} fill={coat}>
      <path d={rest.shape} />
      <g transform={rest.sole}>{children}</g>
    </g>
  </Joint>;
}

export function bindWalkingLegs(svg: SVGSVGElement) {
  const legs = Array.from(svg.querySelectorAll<SVGGElement>("[data-walk-leg]"), group => {
    const { walkLeg, length, offset, upper, lower } = group.dataset;
    return {
      leg: { index: Number(walkLeg), length: Number(length), offset: Number(offset), upper: Number(upper), lower: Number(lower) },
      shin: group.children[0], paw: group.children[1],
    };
  });
  let active = false;
  return (pose: PetPose) => {
    if (!legs.length || (!active && !pose.footfalls)) return 0;
    active = !!pose.footfalls;
    for (const { leg, shin, paw } of legs) {
      const { shape, sole } = legFrame(leg, pose.footfalls, pose.turn > .5 ? -1 : 1);
      shin.setAttribute("d", shape);
      paw.setAttribute("transform", sole);
    }
    return pose.footfalls?.bob ?? 0;
  };
}
