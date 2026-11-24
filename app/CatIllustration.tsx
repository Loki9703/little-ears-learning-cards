import { useId } from "react";
import { animalPose, animalProfiles } from "./animalMotion";
import { bindPetLegs, createPetStride, outline, petGait, PetLegs, petView, restingStride, sides,
  type PetPose, type PetStride } from "./petGait";

// Corresponding points carry the cheekbones, shoulders and haunches around each turn.
const skullFront = [
  0,-20, -13,-21,-21,-16,-25,-9, -29,-3,-29,3,-24,9,
  -19,16,-9,20,0,20, 9,20,19,16,24,9, 29,3,29,-3,25,-9, 21,-16,13,-21,0,-20,
];
const skullProfile = [
  0,-19, -12,-20,-18,-15,-21,-8, -22,-3,-24,-1,-27,2,
  -31,6,-28,13,-22,14, -17,16,-13,15,-9,17, 5,22,23,13,23,0, 23,-12,13,-19,0,-19,
];
const bodyFront = [
  0,-24, 13,-24,19,-17,21,-9, 25,1,21,10,15,14, 9,18,5,15,0,16,
  -6,17,-12,15,-16,10, -21,4,-23,-7,-18,-15, -15,-21,-9,-24,0,-24,
];
const bodyProfile = [
  -19,-22, -8,-23,3,-17,13,-20, 27,-24,38,-18,39,-7, 42,4,35,14,27,14,
  17,14,15,6,6,7, -5,8,-16,18,-23,11, -32,3,-32,-18,-19,-22,
];
const muzzleFront = [
  0,0, -11,-5,-17,4,-10,10, -6,14,-2,11,0,12,
  4,13,11,13,13,7, 16,0,8,-4,0,0,
];
const muzzleProfile = [
  0,0, -3,1,-5,5,-2,8, 0,12,6,11,9,10,
  14,10,19,7,18,4, 15,-1,6,0,0,0,
];

function catFrame(pose: PetPose, stride: PetStride) {
  const { view, limbs, bob, weight, nearSide } = petGait("cat", pose, stride);
  const look = petView(pose.gaze);
  const sideView = Math.abs(view.sin);
  const faceSide = Math.abs(look.sin);
  const direction = view.sin > 0 ? -1 : 1;
  const faceDirection = look.sin > 0 ? -1 : 1;
  const trunk = `translate(64 ${77 + bob + 2 * pose.stretch + 4 * pose.crouch})
    scale(${direction * pose.scaleX} ${pose.scaleY}) rotate(${weight * .6 - 10 * pose.stretch})`;

  // Project the long tail in the same space as the rump, including its curled tip.
  const tailPoint = (rear: number, lateral: number, height: number) => {
    const point = view.point(-rear, lateral, height);
    return `${direction * (point.x - 64)} ${point.y - 77}`;
  };
  const sway = pose.tail * 85;
  const curl = tailPoint(47, 14 + sway, 75 - 9 * pose.crouch);
  const tip = `Q${tailPoint(38, 16 + sway, 79 - 9 * pose.crouch)} ${tailPoint(36, 16 + sway, 72 - 9 * pose.crouch)}`;
  const tail = `M${tailPoint(24, 1, 36)} C${tailPoint(41, 4, 36)} ${tailPoint(53, 7, 44)} ${tailPoint(52, 8, 58)}
    S${tailPoint(56, 10 + sway, 72 - 9 * pose.crouch)} ${curl}`;

  const neck = view.point(26 + 9 * pose.stretch, 0,
    73 - 6 * faceSide - bob * .56 - 13 * pose.stretch - 9 * pose.crouch);
  const head = `translate(${neck.x} ${neck.y}) rotate(${faceDirection * (pose.head * 48 + pose.lean * 68 + weight)})`;
  const features = sides.map(side => {
    const far = Math.max(0, side * look.sin);
    const eyeX = 14 * look.sin + side * 12 * look.cos;
    const earX = side * 15 * look.cos - 6 * look.sin + far * look.sin * 13;
    const flick = pose.accent * (side === 1 ? 60 : -24);
    return {
      eye: `translate(${eyeX} ${-2 - 2 * faceSide}) scale(${1 - .82 * far} ${1 - .92 * pose.blink})`,
      visible: Math.max(0, Math.min(1, (.89 - far) / .2)),
      ear: `translate(${earX} ${-13 + far * 2}) rotate(${side * (3 + 9 * pose.crouch) + flick})
        scale(${side * (1 - .28 * far)} ${1 - .16 * far})`,
      whiskers: `translate(${14 * look.sin + side * 13 * look.cos} ${8 - 2 * far})
        scale(${side * look.cos - .88 * look.sin} 1)`,
    };
  });
  return {
    limbs, nearSide, trunk, tail, tailTip: `M${curl}${tip}`, head, features,
    nearEar: look.sin > 0 ? 0 : 1,
    body: outline(bodyFront, bodyProfile, sideView),
    stripes: `translate(${13 * (1 - sideView)} 0) scale(${.35 + .65 * sideView} 1)`,
    stripeOpacity: Math.min(1, 1.5 * sideView),
    skull: outline(skullFront, skullProfile, faceSide), mirror: `scale(${faceDirection} 1)`,
    brow: `translate(${10 * look.sin} -14) scale(${faceDirection * (1 - .30 * faceSide)} 1)`,
    snout: `translate(${25 * look.sin} ${6 - faceSide * 2}) scale(${faceDirection} 1)`,
    muzzle: outline(muzzleFront, muzzleProfile, faceSide), farSmile: 1 - faceSide, mouth: pose.mouth,
  };
}

const rest = catFrame(animalPose(animalProfiles.小猫, 0, 0, 0, 0), restingStride);

export default function CatIllustration() {
  const id = useId();
  return (
    <svg className="flat-illustration cat-illustration" viewBox="0 0 128 128" aria-hidden="true">
      <defs><clipPath id={`${id}-coat`}><use href={`#${id}-body`} /></clipPath></defs>
      <g data-tail="" transform={rest.trunk} fill="none" strokeLinecap="round">
        <path d={rest.tail} stroke="#EDA449" strokeWidth="7.4" />
        <path d={rest.tailTip} stroke="#CD813C" strokeWidth="6" />
      </g>
      <PetLegs species="cat" limbs={rest.limbs} />
      <g data-trunk="" transform={rest.trunk}>
        <path id={`${id}-body`} d={rest.body} fill="#F4AD4F" />
        <g clipPath={`url(#${id}-coat)`}>
          <path data-stripes="" transform={rest.stripes} opacity={rest.stripeOpacity} fill="#CF813B"
            d="M0-30H7C8-19 8-9 4-6C1-4 2-10 1-14Z M12-29H20C20-19 19-9 15-5C12-3 13-10 13-14Z M25-28H31C31-19 29-12 26-10Q24-10 25-17Z" />
        </g>
      </g>
      <g data-head="" transform={rest.head}>
        <g data-ears="">
          {sides.map((side, i) => <g key={side} data-ear={side} transform={rest.features[i].ear}>
            <path fill="#EBA047" d="M-11 3Q-5-10 4-19Q7-23 8-18Q11-7 10 4Q0 7-11 3Z" />
            <path fill="#F6B3A0" d="M-5 0Q0-9 5-13Q7-14 7-11L7 2Z" />
          </g>)}
        </g>
        <path data-skull="" transform={rest.mirror} d={rest.skull} fill="#F8BA65" />
        <path data-brow="" transform={rest.brow} fill="#CF813B"
          d="M-8-3Q-6-4-5-2L-3 3Q-3 5-5 3Z M-2-4Q0-5 2-4L1 2Q0 6-1 2Z M5-2Q7-4 8-3L5 3Q3 5 3 3Z" />
        {sides.map((side, i) => <g key={side} data-eye={side} transform={rest.features[i].eye} opacity={rest.features[i].visible}>
          <path fill="#B2BF91" stroke="#66523B" strokeWidth="1.15"
            d="M-5.4 0Q-4-4.2-.1-4.5Q3.7-4.5 5.3-.6Q4 3.8.7 4.1Q-3.5 4.4-5.4 0Z" />
          <ellipse rx="2.55" ry="4.05" fill="#373429" /><circle cx="-1" cy="-1.6" r=".95" fill="#FFF6D9" />
        </g>)}
        <g data-snout="" transform={rest.snout}>
          <path data-muzzle="" fill="#FFE6BA" d={rest.muzzle} />
          <path data-mouth="" opacity={rest.mouth} fill="#A86458" d="M-2 4Q2 7 7 4Q6 12 2 11Q-1 10-2 4Z" />
          <g fill="none" stroke="#604337" strokeWidth="1.5" strokeLinecap="round">
            <path d="M0 1.8V4Q3 8 7 4" />
            <path data-far-smile="" opacity={rest.farSmile} d="M0 4Q-3 8-7 4" />
          </g>
          <path data-nose="" fill="#A96654" d="M-4.4-1.5Q-4-3 0-2.8Q4-3 4.4-1.6Q4-.2 1.1 2.1Q0 3-.9 2.3Q-4.1.3-4.4-1.5Z" />
        </g>
        {sides.map((side, i) => <path key={side} data-whisker={side} transform={rest.features[i].whiskers}
          opacity={rest.features[i].visible} fill="none" stroke="#986948" strokeWidth="1.2" strokeLinecap="round"
          d="M0 0Q7-2.3 15-2.5M0 3Q7 3.1 13.5 5.8" />)}
      </g>
    </svg>
  );
}

export function createCatAnimator(svg: SVGSVGElement) {
  const part = (selector: string) => svg.querySelector<SVGElement>(selector)!;
  const drawLegs = bindPetLegs(svg);
  const step = createPetStride();
  const tail = part("[data-tail]");
  const trunk = part("[data-trunk]");
  const stripes = part("[data-stripes]");
  const head = part("[data-head]");
  const skull = part("[data-skull]");
  const brow = part("[data-brow]");
  const snout = part("[data-snout]");
  const muzzle = part("[data-muzzle]");
  const mouth = part("[data-mouth]");
  const farSmile = part("[data-far-smile]");
  const earLayer = part("[data-ears]");
  const ears = sides.map(side => part(`[data-ear="${side}"]`));
  const eyes = sides.map(side => part(`[data-eye="${side}"]`));
  const whiskers = sides.map(side => part(`[data-whisker="${side}"]`));

  return (pose: PetPose, advance: number, depth: number, delta: number, cycle: number) => {
    const frame = catFrame(pose, step(pose.heading, advance, depth, delta, cycle));
    drawLegs(frame.limbs, frame.nearSide);
    tail.setAttribute("transform", frame.trunk);
    tail.children[0].setAttribute("d", frame.tail);
    tail.children[1].setAttribute("d", frame.tailTip);
    trunk.setAttribute("transform", frame.trunk);
    trunk.children[0].setAttribute("d", frame.body);
    stripes.setAttribute("transform", frame.stripes);
    stripes.setAttribute("opacity", String(frame.stripeOpacity));
    head.setAttribute("transform", frame.head);
    skull.setAttribute("d", frame.skull);
    skull.setAttribute("transform", frame.mirror);
    brow.setAttribute("transform", frame.brow);
    snout.setAttribute("transform", frame.snout);
    muzzle.setAttribute("d", frame.muzzle);
    mouth.setAttribute("opacity", String(frame.mouth));
    farSmile.setAttribute("opacity", String(frame.farSmile));
    if (earLayer.lastElementChild !== ears[frame.nearEar]) earLayer.appendChild(ears[frame.nearEar]);
    frame.features.forEach((feature, i) => {
      eyes[i].setAttribute("transform", feature.eye);
      eyes[i].setAttribute("opacity", String(feature.visible));
      ears[i].setAttribute("transform", feature.ear);
      whiskers[i].setAttribute("transform", feature.whiskers);
      whiskers[i].setAttribute("opacity", String(feature.visible));
    });
  };
}
