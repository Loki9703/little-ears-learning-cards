import { animalFootstep } from "../animalMotion";

// The centre of the support is x=30 in the cub's 128-unit drawing.
// The far paws curl behind the support. The near ones press on its face.
export const trunkCenter = 30;
export const climbStride = 32;

type Point = { x: number; y: number };

// Solve a bent joint using the two bone lengths and the two contact points.
// The elbow points down, the knee towards the chest. Neither can turn inside out.
function hinge(root: Point, tip: Point, upper: number, lower: number, bend: number) {
  const dx = tip.x - root.x, dy = tip.y - root.y;
  const distance = Math.hypot(dx, dy);
  const along = (distance * distance + upper * upper - lower * lower) / (2 * distance);
  // Stay slightly flexed even at maximum reach to avoid a snapping joint.
  const across = bend * Math.sqrt(Math.max(16, upper * upper - along * along));
  return {
    x: root.x + (dx * along - dy * across) / distance,
    y: root.y + (dy * along + dx * across) / distance,
  };
}

export function climbFrame(panda: boolean, phase: number, slide: number) {
  const hold = 1 - slide;
  const swing = Math.sin(phase * Math.PI * 2) * hold;
  const press = Math.cos(phase * Math.PI * 4) * hold;
  const radius = panda ? 12.4 : 19;
  const edge = trunkCenter + radius;
  const back = edge + (panda ? 28 : 25);
  const hips = { x: back + 2.1 * swing, y: 96 + press * 1.9 + slide * 3 };
  const shoulder = { x: back - 5 - 1.6 * swing, y: 67 - press * 1.4 };
  const head = { x: back + (panda ? 1 : -1) - 1.5 * swing, y: 41 - press * 1.3 + slide * 3 };

  function limb(hind: boolean, far: boolean) {
    // In stance the local paw moves down by exactly the lift of the cub.
    // Only the swinging paw changes its world-space grip.
    const offset = (far ? .5 : 0) + (hind ? .74 : 0);
    const stride = animalFootstep(phase + offset, climbStride * .6, 5);
    const reach = -stride.y * hold;
    const gripX = far ? edge - (panda ? 3 : 5)
      : hind ? edge - 1 : trunkCenter + (panda ? 0 : 3);
    const gripY = hind ? (far ? 97 : 109) : (far ? 50 : 60);
    const paw = {
      x: gripX + (far ? .7 : 1) * reach,
      y: gripY + stride.x * hold + (hind ? 3 : -5) * slide,
    };
    const anchor = hind ? hips : shoulder;
    const start = { x: anchor.x - (far ? 11 : 0), y: anchor.y };
    const elbow = far ? { x: edge + 6, y: paw.y + (hind ? -8 : 9) }
      : hind ? hinge(start, paw, 19, 19, 1) : hinge(start, paw, 19, 20, -1);
    const angle = (hind ? 68 : 82) + stride.x * .8 * hold;
    return { start, elbow, paw, angle, scale: far ? .74 : .91 };
  }

  return { head, hips, shoulder, swing, press, edge, limb };
}
