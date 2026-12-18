import type { AnimalSlug } from "../animalMotion";
import { createCatAnimator } from "../CatIllustration";
import { createDogAnimator } from "../DogIllustration";
import { bindJoints } from "../animals/joints";
import { clamp, type Position, type Step, type project } from "../valley/motion";
import { zooBounds } from "./framing";
import { zooPose } from "./motion";

type Box = Pick<ReturnType<typeof project>, "cx" | "base" | "size">;

export function bindZooFigure(svg: SVGSVGElement, slug: AnimalSlug) {
  const pet = slug === "dog" ? createDogAnimator(svg) : slug === "cat" ? createCatAnimator(svg) : null;
  const render = pet ?? bindJoints(svg);
  const facesCamera = !pet && !svg.querySelector("[data-view]");
  let previous: Box | null = null;
  let last = 0, turn = 0;
  return {
    bounds: zooBounds(slug),
    draw(time: number, step: Step | null, point: Position, frame: Box, audioTime?: number) {
      const dt = clamp(time - last, 0, .1);
      const target = point.direction === 1 ? 1 : 0;
      // Look into the turn before the paws change sides.
      turn += time === 0 ? target - turn : clamp(target - turn, -dt * 3.2, dt * 3.2);
      const pose = zooPose(slug, time, step, turn, audioTime);
      const dx = previous ? frame.cx - previous.cx : 0;
      const dy = previous ? frame.base - previous.base : 0;
      const stride = dt ? Math.min(dt * 1.45, Math.hypot(dx, dy * .7) / frame.size) : 0;
      render(pose, stride, dy / frame.size, dt, .46);
      previous = frame;
      last = time;
      const mirror = !facesCamera && pose.turn > .5 ? -1 : 1;
      return {
        pose, mirror, lift: -pose.travelY,
        angle: pet ? 0 : pose.lean * mirror,
      };
    },
  };
}
