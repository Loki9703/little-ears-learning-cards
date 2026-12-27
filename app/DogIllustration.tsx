import { useId } from "react";
import { animalPose, animalProfiles } from "./animalMotion";
import { bindPetLegs, createPetStride, outline, petGait, PetLegs, petView, RaisedPaw, restingStride, sides,
  type PetPose, type PetStride } from "./petGait";

// Draw the left profile, then mirror the whole head when the puppy looks right.
// The cream blaze and the coat share the same cheek contour throughout the turn.
const chinFront = [
  34, 4, 35, 21, 19, 31, 0, 31, -19, 31, -35, 21, -34, 4,
];
const chinProfile = [
  28, 3, 27, 20, 9, 27, -8, 25, -21, 24, -37, 21, -36, 5,
];
const skullFront = [
  ...chinFront,
  -34, -4, -32, -12, -28, -17, -23, -26, -13, -31, 0, -31,
  13, -31, 23, -26, 28, -17, 32, -12, 34, -4, 34, 4,
];
const skullProfile = [
  ...chinProfile,
  -36, 0, -28, 1, -26, -8, -23, -21, -13, -28, 0, -28,
  11, -28, 20, -24, 25, -16, 28, -11, 29, -4, 28, 3,
];
const blazeFront = [
  ...chinFront,
  -29, 12, -22, 15, -12, 10, -1, 5, -8, -21, 0, -21,
  8, -21, 1, 5, 12, 10, 22, 15, 29, 12, 34, 4,
];
const blazeProfile = [
  ...chinProfile,
  -36, 0, -28, 1, -26, -8, -25, -12, -23, -15, -22, -15,
  -22, -9, -23, 5, -13, 8, -2, 12, 19, 12, 28, 3,
];

const bodyFront = [
  0, -25, 17, -25, 26, -13, 26, 0, 26, 12, 20, 21, 12, 22,
  4, 23, -4, 23, -12, 22, -20, 21, -26, 12, -26, 0, -26, -13, -17, -25, 0, -25,
];
const bodyProfile = [
  -17, -25, 1, -24, 7, -20, 21, -21, 50, -24, 53, 16, 29, 20,
  14, 22, 10, 14, -8, 20, -27, 26, -34, 11, -34, 0, -34, -15, -29, -26, -17, -25,
];

function dogFrame(pose: PetPose, stride: PetStride) {
  const { view, weight, bob, limbs, nearSide } = petGait("dog", pose, stride);
  const bodySide = Math.abs(view.sin);
  const look = petView(pose.gaze);
  const turn = Math.abs(look.sin);
  const facing = look.sin > 0 ? -1 : 1;
  const neck = view.point(25, 0, 78 - turn * 11 - bob * .58 + pose.lean * 48 + pose.breath * 68);
  const tilt = -6 * (1 - turn) + facing * (pose.head * 75 + pose.lean * 112 + weight * 1.5);
  const earSwing = 3 - 4 * weight - 54 * pose.travelY + 5 * pose.mouth;
  const features = sides.map(side => {
    // The far ear rolls out of sight before the eye reaches the edge of the cheek.
    const far = side < 0 ? turn : 0;
    const earWidth = Math.max(0, 1 - 1.8 * far);
    const visible = Math.max(0, Math.min(1, (.65 - far) / .22));
    return {
      eye: `translate(${side * 14 - turn * 28 + far * 8} ${-turn * 4}) scale(${(1 - far * .62) * visible} 1)`,
      visibility: visible,
      ear: `translate(${side * 24 - turn * 16 + far * 6} ${-22 + turn * 4 + far * 12})
        rotate(${-side * earSwing * earWidth}) scale(${side * earWidth} ${1 - far})`,
    };
  });

  const trunk = `translate(64 ${78 + bob + 9 * (pose.sit ?? 0)}) scale(${nearSide * pose.scaleX} ${pose.scaleY}) rotate(${weight * .85 + 18 * (pose.sit ?? 0)})`;
  return {
    limbs, nearSide, trunk, features,
    tail: `${trunk} translate(${29 * bodySide} -3) rotate(${pose.tail * 224}) scale(${bodySide} 1)`,
    body: outline(bodyFront, bodyProfile, bodySide),
    bib: `translate(${-27 * bodySide} -1) scale(${1 - .18 * bodySide} 1)`,
    scarf: `translate(${-22 * bodySide} ${-10 - pose.lean * 25}) rotate(${-14 * bodySide + weight * 2}) scale(${1 - .18 * bodySide} .86)`,
    head: `translate(${neck.x} ${neck.y}) rotate(${tilt}) scale(${facing * .96} .96)`,
    skull: outline(skullFront, skullProfile, turn),
    blaze: outline(blazeFront, blazeProfile, turn),
    tuft: `translate(${-3 * turn} ${-28 + 3 * turn})`,
    eyelid: `scale(1 ${1 - pose.blink})`,
    blink: pose.blink ** 2,
    snout: `translate(${-32 * turn} ${7 - turn * 4})`,
    nose: `scale(${1 - turn * .32} ${1 - turn * .12})`,
    mouth: `translate(${turn * 11} 6) scale(${1 - .1 * turn} ${1 + pose.mouth * .32 + pose.lean * 1.6})`,
    lip: `M0 3 Q0 5 ${turn * 3} 6`,
    smile: `M-9 0Q-4 3 0 ${turn * 2}Q6 3 9 -1`,
  };
}

const rest = dogFrame(animalPose(animalProfiles.小狗, 0, 0, 0, 0), restingStride);

export default function DogIllustration() {
  const id = useId();
  return (
    <svg className="flat-illustration dog-illustration" viewBox="0 0 128 128" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-honey`} x2="0" y2="1">
          <stop stopColor="#FFC16C" /><stop offset="1" stopColor="#EC8833" />
        </linearGradient>
        <linearGradient id={`${id}-ear`} x2=".25" y2="1">
          <stop stopColor="#AD5B30" /><stop offset="1" stopColor="#74341F" />
        </linearGradient>
        <linearGradient id={`${id}-cream`} x2="0" y2="1">
          <stop offset=".55" stopColor="#FFFBEF" /><stop offset="1" stopColor="#FFE4BC" />
        </linearGradient>
        <clipPath id={`${id}-coat`}><use href={`#${id}-body`} /></clipPath>
      </defs>
      <g data-tail="" transform={rest.tail}>
        <path fill="#E98736" d="M-6-5C9-7 16-13 15-25L32-24C34-7 23 8 0 9Z" />
        <path fill="#FFF9E7" stroke="#EEB16B" strokeWidth="1"
          d="M15-21C15-33 4-39 11-42C19-45 32-36 32-20Q26-23 23-19Q19-23 15-21Z" />
      </g>
      <PetLegs limbs={rest.limbs} species="dog" />
      <g data-trunk="" transform={rest.trunk}>
        <path id={`${id}-body`} data-body="" fill={`url(#${id}-honey)`} d={rest.body} />
        <g clipPath={`url(#${id}-coat)`}>
          <path data-bib="" transform={rest.bib} fill={`url(#${id}-cream)`}
            d="M-29-21Q0-32 29-21C23-13 15 0 18 10C20 15 31 16 37 28H-37C-31 16-20 15-18 10C-15 0-23-13-29-21Z" />
        </g>
        <g data-scarf="" transform={rest.scarf}>
          <path fill="#17786B" d="M-24-5Q-26-10-18-10H18Q27-10 24-3C20 6 9 19 2 23Q0 24-3 22C-13 16-21 5-24-5Z" />
          <path fill="#20AE93" d="M-24-5Q-4 5 24-5C21 3 9 16 2 20Q0 22-3 20Q-18 11-24-5Z" />
          <path fill="#FFE37C" d="M0 10C-3 6-8 11 0 16C8 11 3 6 0 10Z" />
        </g>
      </g>
      <g data-head="" transform={rest.head}>
        <path data-skull="" fill={`url(#${id}-honey)`} d={rest.skull} />
        <path data-tuft="" transform={rest.tuft} fill="#FFC16C"
          d="M-10 0Q-7-7 1-8Q3-8 1-6L-1-4Q4-7 10-4Q6-2 6 1Z" />
        <path data-blaze="" fill={`url(#${id}-cream)`} d={rest.blaze} />
        {sides.map((side, i) => (
          <g key={side} data-eye={side} transform={rest.features[i].eye} opacity={rest.features[i].visibility}>
            <ellipse fill="#FFF0C6" cy="-11" rx="4.1" ry="2" transform={`rotate(${side * 14} 0 -11)`} />
            <ellipse fill="#FF9180" cx={side * 3} cy="10" rx="5.4" ry="2.9" opacity=".8" />
            <g data-eyelid="" transform={rest.eyelid}>
              <ellipse fill="#392224" rx="5.7" ry="6.6" />
              <path fill="#945030" d="M-4 2Q0 5 4 2C3 7-3 7-4 2Z" />
              <circle cx="-1.7" cy="-2.4" r="1.9" fill="white" />
              <circle cx="2" cy="1.1" r=".85" fill="#FFEABD" />
            </g>
            <path data-blink="" opacity={rest.blink} d="M-4.6 1Q0-3.6 4.6 1"
              fill="none" stroke="#392224" strokeWidth="2.1" strokeLinecap="round" />
          </g>
        ))}
        <g data-snout="" transform={rest.snout}>
          <path data-lip="" d={rest.lip} fill="none" stroke="#492721" strokeWidth="2.2" />
          <g data-mouth="" transform={rest.mouth}>
            <path fill="#602C29" d="M-9 0Q-4 2 0 0Q5 2 9-1C7 6 4 9 0 9S-7 6-9 0Z" />
            <path fill="#FF7580" d="M-5 4Q0 2 5 4V7C5 14-5 14-5 7Z" />
            <path fill="#D74760" d="M-1 3Q0 2.8 1 3Q0 10-1 3Z" />
            <path data-smile="" d={rest.smile} fill="none" stroke="#492721" strokeWidth="2.1" strokeLinecap="round" />
          </g>
          <g data-nose="" transform={rest.nose}>
            <path fill="#392224" d="M-7-2C-7-6 7-6 7-2C7 1 3 5 0 5S-7 1-7-2Z" />
            <ellipse cx="-2" cy="-2" rx="2.6" ry="1.1" fill="#976557" transform="rotate(-10)" />
          </g>
        </g>
        {sides.map((side, i) => (
          <g key={side} data-ear={side} transform={rest.features[i].ear}>
            <path fill={`url(#${id}-ear)`} d="M-4 0C-2-8 11-5 17 4C24 14 23 33 14 37C5 41 2 31 1 21C0 12-6 6-4 0Z" />
            <path fill="#CB7541" d="M1 0C6-4 17 5 17 14C14 8 10 5 4 5Q-1 4 1 0Z" />
          </g>
        ))}
      </g>
      <RaisedPaw />
    </svg>
  );
}

export function createDogAnimator(svg: SVGSVGElement) {
  const part = (selector: string) => svg.querySelector<SVGElement>(selector)!;
  const drawLegs = bindPetLegs(svg);
  const step = createPetStride();
  const ears = sides.map(side => part(`[data-ear="${side}"]`));
  const eyes = sides.map(side => part(`[data-eye="${side}"]`));
  const lids = svg.querySelectorAll("[data-eyelid]");
  const blinks = svg.querySelectorAll("[data-blink]");
  const transforms = ["tail", "trunk", "bib", "scarf", "head", "tuft", "snout", "nose", "mouth"] as const;
  const paths = ["body", "skull", "blaze", "lip", "smile"] as const;
  const moving = transforms.map(name => ({ name, node: part(`[data-${name}]`) }));
  const curves = paths.map(name => ({ name, node: part(`[data-${name}]`) }));
  return (pose: PetPose, advance: number, depth: number, delta: number, cycle: number) => {
    const frame = dogFrame(pose, step(pose.heading, advance, depth, delta, cycle));
    drawLegs(frame.limbs, frame.nearSide, pose.liftPaw);
    for (const { name, node } of moving) node.setAttribute("transform", frame[name]);
    for (const { name, node } of curves) node.setAttribute("d", frame[name]);
    frame.features.forEach((feature, i) => {
      eyes[i].setAttribute("transform", feature.eye);
      eyes[i].setAttribute("opacity", String(feature.visibility));
      lids[i].setAttribute("transform", frame.eyelid);
      blinks[i].setAttribute("opacity", String(frame.blink));
      ears[i].setAttribute("transform", feature.ear);
    });
  };
}
