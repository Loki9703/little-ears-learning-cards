import type { AnimalSlug } from "../animalMotion";
import { createCatAnimator } from "../CatIllustration";
import { createDogAnimator } from "../DogIllustration";
import { bindJoints } from "../animals/joints";
import { restingStride } from "../petGait";
import { turnTime, type Footfalls } from "../valley/footfalls";
import { clamp, type Position, type Step } from "../valley/motion";
import { zooBounds } from "./framing";
import { zooPose } from "./motion";

// A second tap can arrive with several paws in the air. Ease those offsets
// into the new stride without delaying the destination change.
function redirect(from: Footfalls, to: Footfalls, progress: number): Footfalls {
  const mix = (a: number, b: number) => a + (b - a) * progress;
  return {
    ...to, moving: mix(from.moving, to.moving), bob: mix(from.bob, to.bob), weight: mix(from.weight, to.weight),
    feet: to.feet.map((next, i) => {
      const prev = from.feet[i];
      return { x: mix(prev.x, next.x), y: mix(prev.y, next.y), lift: mix(prev.lift, next.lift),
        stance: mix(prev.stance, next.stance), roll: mix(prev.roll, next.roll) };
    }),
  };
}

export function bindZooFigure(svg: SVGSVGElement, slug: AnimalSlug) {
  const pet = slug === "dog" ? createDogAnimator(svg) : slug === "cat" ? createCatAnimator(svg) : null;
  const render = pet ?? bindJoints(svg);
  const facesCamera = !pet && !svg.querySelector("[data-view]");
  let last = 0, turn = 0;
  let previous: Footfalls | undefined, settling: Footfalls | undefined, changed = 0;
  return {
    bounds: zooBounds(slug),
    draw(time: number, step: Step | null, point: Position, audioTime?: number, asleep = false) {
      const dt = clamp(time - last, 0, .1);
      const target = point.direction === 1 ? 1 : 0;
      // Look into the turn before the paws change sides.
      turn += time === 0 ? target - turn : clamp(target - turn, -dt / turnTime, dt / turnTime);
      if (step?.progress === 0 && previous?.moving) {
        settling = previous;
        changed = time;
      }
      const progress = (time - changed) / .16;
      if (settling && step?.footfalls && progress < 1) {
        const footfalls = redirect(settling, step.footfalls, progress * progress * (3 - 2 * progress));
        step = { ...step, footfalls, walking: footfalls.moving };
      } else settling = undefined;
      previous = step?.footfalls;
      const pose = zooPose(slug, time, step, turn * turn * (3 - 2 * turn), audioTime);
      if (asleep) {
        pose.blink = 1;
        pose.headLift -= .046 + Math.sin(time * 1.9) * .008;
        pose.crouch = .48;
        pose.tail *= .15;
      }
      // The trip already sampled all four paws, including the final rest pose.
      render(pose, 0, 0, 0, restingStride.cycle);
      last = time;
      const mirror = !facesCamera && pose.turn > .5 ? -1 : 1;
      return {
        pose, mirror, lift: -pose.travelY,
        angle: pet ? 0 : pose.lean * mirror,
      };
    },
  };
}
