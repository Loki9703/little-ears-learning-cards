import { animalPose, animalProfiles } from "./animalMotion";
import { bindPetLegs, createPetStride, outline, petGait, PetLegs, petView, restingStride, sides,
  type PetPose, type PetStride } from "./petGait";

// Matching cubic curves describe the same contour from the front and the side.
// The profile has a projecting muzzle, a level back and a tucked-up belly.
const skullFront = [
  0, -33,
  -19, -33, -32, -19, -32, -1,
  -32, 6, -31, 13, -28, 18,
  -23, 28, -12, 33, 0, 33,
  12, 33, 23, 28, 28, 18,
  31, 13, 32, 6, 32, -1,
  32, -19, 19, -33, 0, -33,
];
const skullProfile = [
  0, -27,
  -14, -27, -22, -17, -24, -7,
  -25, -1, -29, 0, -33, 2,
  -38, 4, -36, 12, -30, 15,
  -24, 18, -17, 16, -11, 20,
  2, 27, 23, 15, 23, -2,
  24, -16, 14, -27, 0, -27,
];
const torsoFront = [
  0, -24,
  9, -24, 16, -21, 20, -15,
  24, -10, 25, -4, 23, 2,
  21, 8, 18, 13, 14, 15,
  11, 17, 7, 16, 4, 17,
  1, 18, -3, 18, -6, 17,
  -12, 15, -16, 11, -19, 5,
  -23, -2, -23, -10, -18, -17,
  -14, -22, -7, -24, 0, -24,
];
const torsoProfile = [
  -19, -23,
  -10, -22, 2, -16, 12, -18,
  23, -21, 32, -20, 38, -13,
  45, -6, 44, 4, 38, 11,
  33, 17, 26, 16, 21, 12,
  17, 8, 13, 6, 7, 7,
  -1, 8, -8, 16, -15, 15,
  -22, 15, -26, 9, -27, 2,
  -29, -8, -31, -19, -19, -23,
];

// The saddle shares the upper rump curve with the coat at every viewing angle.
const saddleFront = [
  ...torsoFront.slice(6, 14),
  21, 7, 16, 6, 15, 3,
  14, -2, 18, -4, 17, -8,
  16, -11, 18, -14, 20, -15,
];
const saddleProfile = [
  ...torsoProfile.slice(6, 14),
  40, -7, 35, -2, 29, -2,
  22, -3, 23, 5, 16, 4,
  8, 3, 9, -10, 12, -18,
];
const muzzleFront = [
  0, -1,
  -5, -4, -11, -2, -13, 3,
  -15, 10, -8, 15, -2, 13,
  1, 12, 5, 15, 9, 13,
  16, 10, 15, 3, 11, 0,
  8, -3, 4, -3, 0, -1,
];
const muzzleProfile = [
  0, -1,
  -2, 0, -3, 2, -2, 5,
  -1, 10, 4, 13, 9, 12,
  15, 12, 20, 10, 21, 7,
  22, 3, 19, 2, 15, 2,
  9, 2, 4, -1, 0, -1,
];

function dogFrame(pose: PetPose, stride: PetStride) {
  const { view, weight, bob, limbs, nearSide } = petGait("dog", pose, stride);
  const look = petView(pose.gaze);
  const bodySide = Math.abs(view.sin);
  const faceSide = Math.abs(look.sin);
  const direction = view.sin > 0 ? -1 : 1;
  const faceDirection = look.sin > 0 ? -1 : 1;

  // The tail is drawn behind the rump in the trunk's own coordinates. Its
  // full root sits under the coat, even as the body rotates or bows.
  const tailPoint = (rear: number, sway: number, height: number) => {
    const point = view.point(-rear, sway, height);
    return { x: direction * (point.x - 64), y: point.y - 78 };
  };
  const base = tailPoint(28, 0, 38);
  const bend = tailPoint(46, pose.tail * 70, 43);
  const tip = tailPoint(56, pose.tail * 120, 64 + pose.tail * 65);
  const tail = `M${base.x} ${base.y - 4}
    C${bend.x} ${bend.y - 2} ${tip.x - 5} ${tip.y + 4} ${tip.x} ${tip.y}
    Q${tip.x + 2} ${tip.y - 2} ${tip.x + 1.8} ${tip.y + 2}
    C${tip.x} ${tip.y + 14} ${bend.x} ${bend.y + 9} ${base.x} ${base.y + 4}Z`;

  const neck = view.point(28, 0, 77 - faceSide * 11 - bob * .58 + pose.lean * 48);
  const headScale = .74 + .19 * faceSide;
  const pitch = faceDirection * (pose.head * 48 + pose.lean * 102 + weight * 1.3);
  const features = sides.map(side => {
    const far = Math.max(0, side * look.sin);
    const eyeX = 14 * look.sin + side * 14 * look.cos;
    const eyeY = 1 - faceSide * 5 - side * look.cos;
    const earX = -7 * look.sin + side * 24 * look.cos;
    const earY = -23 + faceSide * 7;
    return {
      visibility: Math.max(0, Math.min(1, (.86 - far) / .18)),
      eye: `translate(${eyeX} ${eyeY}) scale(${1 - far * .8} 1)`,
      ear: `translate(${earX} ${earY}) rotate(${side * (faceSide * 8 - weight * 3)}) scale(${-side * (1 - far * .42)} ${.98 - faceSide * .14})`,
    };
  });

  return {
    limbs, tail, features, nearSide, nearEar: look.sin > 0 ? 0 : 1,
    torso: outline(torsoFront, torsoProfile, bodySide),
    trunk: `translate(64 ${78 + bob}) scale(${direction * pose.scaleX} ${pose.scaleY}) rotate(${weight * .85})`,
    saddle: outline(saddleFront, saddleProfile, bodySide),
    saddleOpacity: Math.min(1, bodySide * 2),
    head: `translate(${neck.x} ${neck.y}) rotate(${pitch}) scale(${headScale})`,
    skull: outline(skullFront, skullProfile, faceSide),
    mirror: `scale(${faceDirection} 1)`,
    snout: `translate(${32 * look.sin} ${12 - faceSide * 8}) scale(${faceDirection} 1)`,
    muzzle: outline(muzzleFront, muzzleProfile, faceSide),
    nose: `scale(${1 - faceSide * .34} ${1 - faceSide * .10})`,
    smile: `M0 3Q-1 8 ${3 + faceSide * 2} 9Q${5 + faceSide * 4} ${11 + faceSide} ${9 + faceSide * 7} ${5 + faceSide * 2}`,
    farSmile: 1 - faceSide,
    eyelid: `scale(1 ${1 - pose.blink * .9})`,
    mouth: pose.mouth,
  };
}

const rest = dogFrame(animalPose(animalProfiles.小狗, 0, 0, 0, 0), restingStride);

export default function DogIllustration() {
  return (
    <svg className="flat-illustration dog-illustration" viewBox="0 0 128 128" aria-hidden="true">
      <path data-tail="" fill="#F7C7A5" d={rest.tail} transform={rest.trunk} />
      <PetLegs limbs={rest.limbs} species="dog" />
      <g data-trunk="" transform={rest.trunk}>
        <path fill="#F7C7A5" d={rest.torso} />
        <path data-saddle="" fill="#C88360" d={rest.saddle} opacity={rest.saddleOpacity} />
      </g>
      <g data-head="" transform={rest.head}>
        <path data-skull="" transform={rest.mirror} fill="#FFD2B1" d={rest.skull} />
        {sides.map((side, i) => (
          <g key={side} data-eye={side} transform={rest.features[i].eye} opacity={rest.features[i].visibility}>
            {side === 1 && <ellipse fill="#D27856" rx="9.2" ry="11.5" transform="rotate(-8)" />}
            <g transform={rest.eyelid}>
              <ellipse fill="#33241F" rx="4.1" ry="5" />
              <circle cx="-1.2" cy="-1.7" r="1" fill="#FFF4DB" />
            </g>
          </g>
        ))}
        <g data-snout="" transform={rest.snout}>
          <path data-muzzle="" fill="#FFE4C9" d={rest.muzzle} />
          <path data-mouth="" opacity={rest.mouth} fill="#94584B" d="M-3 6Q4 10 10 6Q8 15 3 14Q-1 13-3 6Z" />
          <g fill="none" stroke="#3D2922" strokeWidth="2.3" strokeLinecap="round">
            <path data-far-smile="" opacity={rest.farSmile} d="M0 3Q1 9-3 9Q-6 10-9 5" />
            <path data-smile="" d={rest.smile} />
          </g>
          <path data-nose="" transform={rest.nose} fill="#32231D" d="M-7-2.8Q-5-6 1-5.5Q7-5.3 7.4-2Q7.5.3 3 3.6Q.2 6-2.8 4.1Q-9.5.4-7-2.8Z" />
        </g>
        {sides.map((side, i) => (
          <path key={side} data-ear={side} fill="#865B52" transform={rest.features[i].ear}
            d="M4-5C-2-8-11-6-15 0C-20 8-17 23-13 30C-10 37-5 37-1 30C3 23 3 13 6 5Q8-2 4-5Z" />
        ))}
      </g>
    </svg>
  );
}

export function createDogAnimator(svg: SVGSVGElement) {
  const part = (selector: string) => svg.querySelector<SVGElement>(selector)!;
  const drawLegs = bindPetLegs(svg);
  const step = createPetStride();
  const ears = sides.map(side => part(`[data-ear="${side}"]`));
  const eyes = sides.map(side => part(`[data-eye="${side}"]`));
  const tail = part("[data-tail]");
  const trunk = part("[data-trunk]");
  const saddle = part("[data-saddle]");
  const head = part("[data-head]");
  const skull = part("[data-skull]");
  const snout = part("[data-snout]");
  const muzzle = part("[data-muzzle]");
  const mouth = part("[data-mouth]");
  const nose = part("[data-nose]");
  const smile = part("[data-smile]");
  const farSmile = part("[data-far-smile]");
  return (pose: PetPose, advance: number, depth: number, delta: number, cycle: number) => {
    const frame = dogFrame(pose, step(pose.heading, advance, depth, delta, cycle));
    drawLegs(frame.limbs, frame.nearSide);
    tail.setAttribute("d", frame.tail);
    tail.setAttribute("transform", frame.trunk);
    trunk.setAttribute("transform", frame.trunk);
    trunk.children[0].setAttribute("d", frame.torso);
    saddle.setAttribute("d", frame.saddle);
    saddle.setAttribute("opacity", String(frame.saddleOpacity));
    head.setAttribute("transform", frame.head);
    const farEar = ears[1 - frame.nearEar];
    if (head.firstElementChild !== farEar) {
      head.insertBefore(farEar, skull);
      head.appendChild(ears[frame.nearEar]);
    }
    skull.setAttribute("d", frame.skull);
    skull.setAttribute("transform", frame.mirror);
    snout.setAttribute("transform", frame.snout);
    muzzle.setAttribute("d", frame.muzzle);
    nose.setAttribute("transform", frame.nose);
    smile.setAttribute("d", frame.smile);
    farSmile.setAttribute("opacity", String(frame.farSmile));
    mouth.setAttribute("opacity", String(frame.mouth));
    frame.features.forEach((feature, i) => {
      eyes[i].setAttribute("transform", feature.eye);
      eyes[i].setAttribute("opacity", String(feature.visibility));
      eyes[i].lastElementChild!.setAttribute("transform", frame.eyelid);
      ears[i].setAttribute("transform", feature.ear);
    });
  };
}
