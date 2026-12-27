import { legSection, type PetPose } from "../petGait";
import { blend, hold } from "../zoo/playPose";
import { takeOff, touchdown } from "../zoo/sheep";

export const lambLegs = [
  { x: 35, hind: false, near: false }, { x: 80, hind: true, near: false },
  { x: 54, hind: false, near: true }, { x: 99, hind: true, near: true },
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Work in the left-facing artwork. The body pitches around the rib cage,
// leaving the hoof targets in ground coordinates even during compression.
export function lambFrame(p?: PetPose) {
  const t = p?.lambJump ?? 0;
  const push = hold(t, .23, takeOff, .35, .52);
  const reach = hold(t, .48, .65, touchdown, .815);
  const angle = 13 * push - 11 * reach;
  const drop = 8 * (p?.crouch ?? 0) - 4 * push - 3 * reach + (p?.footfalls?.bob ?? 0);
  const sin = Math.sin(angle * Math.PI / 180), cos = Math.cos(angle * Math.PI / 180);
  const legs = lambLegs.map(({ x, hind, near }) => {
    const y = near ? 81 : 77;
    const root = {
      x: 65 + cos * (x - 65) - sin * (y - 70),
      y: 70 + sin * (x - 65) + cos * (y - 70) + drop,
    };
    const step = near === hind ? p?.footBX : p?.feet;
    const rise = near === hind ? p?.footBY : p?.footAY;
    const stride = p?.lambStride ?? 0;
    let dx = (step ?? 0) * 128, dy = (rise ?? 0) * 110, roll = -(step ?? 0) * 260;
    // A small lead between the two sides keeps the pairs distinct in profile.
    const lag = near ? .014 : 0;
    const foot = p?.footfalls?.feet[(near ? 2 : 0) + (hind ? 0 : 1)];
    if (foot && p) {
      dx = foot.x * (p.turn > .5 ? -1 : 1);
      dy = foot.y;
      roll = foot.roll;
    } else if (t && hind) {
      const kick = blend(t, takeOff, .4);
      const gather = blend(t, .485 + lag, .62 + lag);
      const plant = blend(t, .68 + lag, .77 + lag);
      dx = mix(mix(mix(stride, 21, kick), -11, gather), 0, plant);
      dy = -9 * kick - 5 * gather + 14 * plant;
      roll = -47 * kick + 26 * gather + 21 * plant;
    } else if (t) {
      const fold = blend(t, .209 + lag, .32 + lag);
      const extend = blend(t, .46 + lag, touchdown + lag);
      dx = mix(7 * fold, -stride, extend);
      dy = -17 * (fold - extend) + 7 * hold(t, .365, .49, .56, .67);
      roll = -64 * fold + 88 * extend - 24 * blend(t, .65 + lag, touchdown + lag);
    }
    const hoof = { x: x + (hind ? 2 : -1) + dx, y: y + 31 + dy };
    // Both bones meet at a bent carpus (front) or hock (rear). The front
    // knees point forwards and the hocks fold back against the flank.
    const vx = hoof.x - root.x, vy = hoof.y - root.y;
    const length = Math.max(.01, Math.hypot(vx, vy));
    const bend = Math.sqrt(Math.max(2, (hind ? 17 : 16) ** 2 - length ** 2 / 4)) * (hind ? 1 : -1);
    const joint = {
      x: (root.x + hoof.x) / 2 + vy * bend / length,
      y: (root.y + hoof.y) / 2 - vx * bend / length,
    };
    const outline = (inset: number) => legSection(root, (hind ? 10 : 8) - inset, joint, 5.6 - inset)
      + legSection(joint, 5.6 - inset, hoof, 4.3 - inset);
    return { hoof, joint, root, roll, shade: outline(0), coat: outline(1.2),
      transform: `translate(${hoof.x} ${hoof.y}) rotate(${roll})` };
  });
  return { body: `translate(0 ${drop}) rotate(${angle} 65 70)`, legs };
}

export function bindLamb(svg: SVGSVGElement) {
  const body = svg.querySelector("[data-lamb-body]")!;
  const legs = Array.from(svg.querySelectorAll("[data-lamb-leg]"), leg => ({
    shade: leg.querySelector("[data-shade]")!, coat: leg.querySelector("[data-coat]")!,
    hoof: leg.querySelector("[data-hoof]")!,
  }));
  return (pose: PetPose) => {
    const frame = lambFrame(pose);
    body.setAttribute("transform", frame.body);
    legs.forEach(({ shade, coat, hoof }, i) => {
      const limb = frame.legs[i];
      shade.setAttribute("d", limb.shade);
      coat.setAttribute("d", limb.coat);
      hoof.setAttribute("transform", limb.transform);
    });
  };
}
