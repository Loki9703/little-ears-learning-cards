import { animalFootstep, bearWalk, petLegs } from "../animalMotion";
import { legSection } from "../petGait";
import { climbFrame } from "./cubClimb";
import type { CubPose } from "../zoo/cubs";

// Each crossing starts and ends with all paws planted. A paw advances in
// ground coordinates only while lifted, with hind paws leading the front.
function bearStep(progress: number, offset: number) {
  const swing = .4;
  const delay = (1 - offset) % 1;
  const phase = progress * (bearWalk.steps - 1 + .75 + swing) - delay;
  const completed = Math.max(0, Math.floor(phase));
  const t = Math.min(1, Math.max(0, (phase - completed) / swing));
  const position = (completed + t * t * (3 - 2 * t)) / bearWalk.steps;
  return {
    x: (position - progress) * 128 * bearWalk.distance,
    lift: 7 * Math.sin(Math.PI * t) ** 2,
  };
}

// Art coordinates run from 0 to 128 with the ground at y=124. Blend the
// sockets and the paws separately so a planted paw supports a moving shoulder.
export function bearFrame(p: CubPose, panda: boolean) {
  const { rise, accent, turn, travelX, stretch: climb, crouch: low,
    walking = 0, stepPhase: phase = 0, honey = 0, lick = 0, tuck = 0 } = p;
  const sit = panda ? rise : honey;
  const wave = rise - sit;
  const grip = climb ? climbFrame(panda, p.climbing ?? 0, p.slide ?? 0) : null;
  const mix = (ground: number, tree = ground, amount = climb) => ground + (tree - ground) * amount;
  const normal = 1 - rise - tuck;
  const facing = 2 * turn - 1;
  const sideView = facing * normal;
  const along = Math.min(1, Math.abs(travelX) / bearWalk.distance);
  const progress = turn > .5 ? 1 - along : along;
  const sway = Math.sin(phase * Math.PI * 2) * walking;
  const bounce = (1 - Math.cos(phase * Math.PI * 4)) * walking;
  const rock = sway * (panda ? 3.1 : 1.4);
  const torsoX = mix(64 - sideView * 5 + rock - honey * 8, grip ? (grip.hips.x + grip.shoulder.x) / 2 : undefined);
  const torsoY = mix((panda ? 76 : 78) + sit * (panda ? 15 : 12) + low * (panda ? 17 : 6) - bounce * .9,
    grip ? 81 + grip.press * .8 : undefined);
  const rx = mix((panda ? 49 : 46) - (panda ? 16 : 17) * rise - tuck * 9, panda ? 30 : 27);
  const ry = mix((panda ? 32 : 31) - (panda ? 7 : 2) * low + wave * 8 + tuck * 9 - (panda ? 0 : 2) * sit, 34);
  const tilt = mix(-3 * sideView + rock, -11 - (grip?.swing ?? 0) * 4);
  const torso = `translate(${torsoX} ${torsoY}) rotate(${tilt}) scale(${rx / 48} ${ry / 34})`;
  const headX = mix(64 + sideView * (panda ? 17 : 19) - rock * .66 + wave * accent * 2 - honey * 6, grip?.head.x);
  const headY = mix((panda ? 57 : 55) + (panda ? 30 : 34) * low - wave * 12
    - sit * (panda ? 3 : 5) + tuck * (panda ? 19 : 21)
    - bounce * (panda ? .75 : 1.7) + (panda ? accent * 1.35 : 0), grip?.head.y);
  const face = mix(sideView * (panda ? 4 : 6) + honey * 3, panda ? -9 : -10);
  const roll = `rotate(${p.tumble ?? 0} 64 80)`;
  const head = `translate(${headX} ${headY}) rotate(${mix(-3 * sideView, 8)})`;
  const caneY = headY + 15 + p.mouth * 1.5;
  const limbs = petLegs.map(({ side, hind, phase: offset }) => {
    const far = (1 - side) / 2;
    const lateral = 20 - Math.abs(facing) * 9;
    const drift = animalFootstep(phase + offset, .60, panda ? 6 : 8);
    const dx = -drift.x * (p.strideX ?? 0) * walking;
    const dy = (drift.y - drift.x * (p.strideY ?? 0)) * walking;
    const card = bearStep(progress, offset);
    const cardWalk = p.stepPhase == null;
    const foot = {
      x: 64 + facing * (hind ? -25 : 21) + side * lateral + (cardWalk ? card.x * facing : dx),
      y: 116 - far * 6 - (hind ? 1 : 0) + (cardWalk ? -card.lift * Math.abs(facing) : dy),
    };
    const gripLimb = grip?.limb(hind, side < 0);
    // Reach first, then tuck the hind feet off the ground. The same curve
    // runs backwards on dismount so the cub can land before letting go.
    const reach = hind ? Math.max(0, (climb - .4) / .6) : Math.min(1, climb / .65);
    const contact = reach * reach * (3 - 2 * reach);
    const tuckLift = hind ? 44 * contact * (1 - contact) : 0;
    const start = {
      x: mix(torsoX + (hind ? -21 : 17) * sideView + side * (13 + 4 * rise), gripLimb?.start.x),
      y: mix(torsoY + (hind ? 6 : -3) + (hind ? rock : -rock) + (hind ? 7 : -11) * rise, gripLimb?.start.y),
    };
    const greets = !hind && side === -1;
    const standX = hind ? 64 + side * 16 : greets ? 15 + 6 * accent : 94;
    const standY = hind ? 116 : greets ? 53 + 7 * accent : 89;
    // A single stalk crosses both paws. Bring the upper end to the mouth.
    const holdX = panda ? (side < 0 ? 54 : 86) : (side < 0 ? 38 : 107 - 38 * lick);
    const holdY = panda ? caneY + (side < 0 ? 14 : 17) : side < 0 ? 89 : 95 - 24 * lick;
    const sitX = hind ? torsoX + side * (panda ? 27 : 23) : holdX;
    const sitY = hind ? 111 : holdY;
    const paw = {
      x: mix(foot.x * normal + standX * wave + sitX * sit + (64 + side * (hind ? 22 : 25)) * tuck
        + low * (hind ? -4 * facing : side * 10), gripLimb?.paw.x, contact),
      y: mix(foot.y * normal + standY * wave + sitY * sit + (hind ? 101 : 89) * tuck
        + (hind ? 0 : far * 6 * low), gripLimb?.paw.y, contact) - tuckLift,
    };
    const elbow = {
      x: mix((start.x + paw.x) / 2 + (hind ? -4 : 2) * sideView + side * (hind ? 5 : 10) * rise, gripLimb?.elbow.x),
      y: mix((start.y + paw.y) / 2 + (hind ? -1 : 11) * rise, gripLimb?.elbow.y),
    };
    const path = legSection(start, hind ? 15 : 13, elbow, 10.6) + legSection(elbow, 10.6, paw, 8.4);
    // The visible haunch follows the knee, rather than bridging hip and foot.
    const hip = { x: start.x, y: start.y + 5 * (1 - climb) };
    const knee = {
      x: mix((hip.x + paw.x) / 2, elbow.x),
      y: mix((hip.y + paw.y) / 2, elbow.y),
    };
    const haunch = legSection(hip, mix(12, 16), knee, mix(10.25, 11.5)) + legSection(knee, mix(10.25, 11.5), paw, 8.5);
    const pad = hind ? sit : greets ? wave : 0;
    const angle = mix(hind ? side * 21 * sit : greets ? (-19 + accent * 25) * wave : -48 * lick, gripLimb?.angle, contact);
    const color = panda ? (far ? "#262535" : "#393746") : (far ? "#8b462b" : "#b96431");
    return { path, haunch, color, paw, pad,
      transform: `translate(${paw.x} ${paw.y}) rotate(${angle}) scale(${mix(1, gripLimb?.scale)})` };
  });
  return {
    head, face: `translate(${face} ${-2*climb}) scale(${1-.13*climb} 1)`, torso, roll, limbs,
    rear: Math.min(1, (sit + tuck) * 2),
    maskX: mix(-32, grip?.edge),
    farArm: Math.max(0, 1 - climb * 2.5),
    bib: `translate(${mix(sideView * 25, -22)} 0) scale(${mix(1 - .42 * Math.abs(sideView), .75)} 1)`,
    shoulders: `translate(${mix(sideView * 25, -14)} ${-24 * rise - 38 * climb}) rotate(${mix(-12 * sideView, 12)})`,
    bamboo: `translate(64 ${caneY}) scale(${rise})`,
    honey: `translate(${limbs[3].paw.x} ${limbs[3].paw.y - 6}) scale(${lick})`,
  };
}

export function bindBear(svg: SVGSVGElement, panda: boolean) {
  const parts = (["head", "face", "torso", "bib", "roll", "shoulders", "bamboo", "honey"] as const)
    .map(key => ({ key, node: svg.querySelector(`[data-cub="${key}"]`) }));
  const rear = svg.querySelector("[data-rear]");
  const mask = svg.querySelector("[data-grip-mask]");
  const frontCopies = svg.querySelectorAll("[data-front-copy]");
  const legs = petLegs.map(({ name }) => ({
    leg: svg.querySelector(`[data-leg="${name}"]`)!,
    paw: svg.querySelector(`[data-paw="${name}"]`)!,
    haunch: svg.querySelector(`[data-haunch="${name}"]`),
    pad: svg.querySelector(`[data-pad="${name}"]`),
  }));
  return (pose: CubPose) => {
    const frame = bearFrame(pose, panda);
    for (const { key, node } of parts) node?.setAttribute("transform", frame[key]);
    rear?.setAttribute("opacity", String(frame.rear));
    mask?.setAttribute("x", String(frame.maskX));
    frontCopies.forEach(copy => copy.setAttribute("opacity", String(frame.farArm)));
    legs.forEach(({ leg, paw, pad, haunch }, i) => {
      const limb = frame.limbs[i];
      leg.setAttribute("d", limb.path);
      haunch?.setAttribute("d", limb.haunch);
      paw.setAttribute("transform", limb.transform);
      pad?.setAttribute("transform", `scale(${limb.pad})`);
    });
  };
}
