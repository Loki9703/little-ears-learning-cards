import type { PetPose } from "../petGait";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// With 32 drawing units per stride, the gripping hand stays at a constant
// height on the trunk. Only the free hand reaches for the next hold.
function hold(phase: number) {
  const t = phase % 1;
  const reach = Math.max(0, (t - .56) / .44);
  const step = reach * reach * (3 - 2 * reach);
  return { y: 32 * (t - step - .28), away: Math.sin(Math.PI * reach) };
}

export function monkeyFrame(p: PetPose) {
  const walk = p.rise, climb = p.stretch, fruit = p.pawTap;
  const upright = walk + climb;
  const hip = 100 - 11 * upright;
  const bob = p.footfalls?.bob ?? 24 * (p.footAY + p.footBY) * walk;
  const limbs = [-1, 1].map((side, i) => {
    const left = side < 0, offset = left ? 0 : .5;
    const step = p.footfalls?.feet[i];
    const stride = step ? step.x * (p.turn > .5 ? -1 : 1) : 128 * (left ? p.feet : p.footBX);
    const lift = step?.y ?? 185 * (left ? p.footAY : p.footBY);
    const hand = hold(p.accent + offset), foot = hold(p.accent + offset + .5);
    const ankleX = mix(58 + side * (19 - 6 * (step?.stance ?? walk)) + stride, (left ? 19 : 24) + 8 * foot.away, climb);
    const ankleY = mix(114 + lift, (left ? 92 : 108) + foot.y, climb);
    const hipX = 58 + side * (14 - 6 * upright) - climb * 6;
    const kneeX = (hipX + ankleX) / 2 + side * (6 - 4 * upright) - 6 * walk;
    const kneeY = (hip + ankleY) / 2 - 3 - climb * (9 + 5 * foot.away);
    const leg = `M${hipX} ${hip+bob}Q${kneeX} ${kneeY} ${ankleX} ${ankleY - 2}`;
    const toe = `translate(${ankleX} ${ankleY}) rotate(${climb * 64 + (step?.roll ?? lift * .8)}) scale(${side} 1)`;
    const shoulderX = 58 + side * 17 - climb * (left ? 2 : 14);
    const shoulderY = 78 + bob - 3 * climb;
    const grasp = p.grasp ?? 0, wave = p.wave ?? 0, peel = p.peel ?? 0;
    const restX = left ? 12 + fruit * 17 - 6 * grasp : 84 + wave * 23 + 9 * p.accent * wave - 38 * peel;
    const restY = left ? 76 + 4 * Math.sin(p.tail * 18) + fruit * 12 - 38 * grasp : 94 - 53 * wave - 17 * peel;
    const wristX = mix(mix(restX, 58 + side * 31 - stride * 1.45, walk), (left ? 5 : 20) + 7 * hand.away, climb);
    const wristY = mix(mix(restY, 97 - Math.abs(stride) * .7, walk), (left ? 50 : 73) + hand.y, climb);
    const elbowX = (shoulderX + wristX) / 2 + side * (10 * walk + (left ? 0 : 12) * (1 - upright));
    const elbowY = (shoulderY + wristY) / 2 + mix(left ? 23 : -6, 4, walk) + (left ? -8 : 26) * climb;
    const arm = `M${shoulderX} ${shoulderY}Q${elbowX} ${elbowY} ${wristX} ${wristY}`;
    const fingers = left ? -25 + p.tail * 190 - walk * 109 + climb * 4 + fruit * 10 : 142 * (1 - climb);
    const palm = `translate(${wristX} ${wristY}) rotate(${fingers}) scale(1 ${1 - .26 * upright})`;
    return { leg, arm, toe, palm };
  });
  return {
    limbs,
    torso: `translate(0 ${bob + upright * 17}) scale(1 ${1 - upright * .25})`,
    tail: `translate(0 ${bob - 12 * upright})`,
    fruit: `scale(${fruit})`,
  };
}

export function bindMonkey(svg: SVGSVGElement) {
  const torso = svg.querySelector("[data-monkey-body]")!;
  const tail = svg.querySelector("[data-monkey-tail]")!;
  const banana = svg.querySelector("[data-banana]")!;
  const peel = svg.querySelector("[data-peel]");
  const limbs = Array.from(svg.querySelectorAll("[data-monkey-limb]"), (g, i) => ({
    leg: g.children[0], toe: g.children[1], arm: g.children[2], palm: svg.querySelector(`[data-monkey-palm="${i}"]`)!,
  }));
  return (pose: PetPose) => {
    const frame = monkeyFrame(pose);
    torso.setAttribute("transform", frame.torso);
    tail.setAttribute("transform", frame.tail);
    banana.setAttribute("transform", frame.fruit);
    peel?.setAttribute("transform", `scale(${pose.peel ?? 0})`);
    limbs.forEach(({ leg, toe, arm, palm }, i) => {
      const part = frame.limbs[i];
      leg.setAttribute("d", part.leg);
      toe.setAttribute("transform", part.toe);
      arm.setAttribute("d", part.arm);
      palm.setAttribute("transform", part.palm);
    });
  };
}
