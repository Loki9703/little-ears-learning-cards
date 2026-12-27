import { useId } from "react";
import { Shade } from "./animals/Details";
import { bindJoints } from "./animals/joints";
import { animalPose, animalProfiles, PET_REST_HEADING } from "./animalMotion";
import { bindPetLegs, createPetStride, outline, petGait, PetLegs, petView, RaisedPaw, restingStride, sides,
  type PetPose, type PetStride } from "./petGait";

// Corresponding contours keep the features in place as the kitten turns.
const skullFront = [
  0,-25, -16,-25,-28,-18,-32,-5, -33,-2,-34,1,-35.5,2.2,
  -35,2.5,-34,2.6,-33.5,2.7, -35.5,7,-37,9,-38,9,
  -37,10,-35.6,11,-34,11, -34,15,-30,19,-26,19,
  -26.6,19.6,-27.5,20,-29,20, -21,25,-12,26,0,26,
  12,26,21,25,29,20, 27.5,20,26.6,19.6,26,19,
  30,19,34,15,34,11, 35.6,11,37,10,38,9,
  37,9,35.5,7,33.5,2.7, 34,2.6,35,2.5,35.5,2.2,
  34,1,33,-2,32,-5, 28,-18,16,-25,0,-25,
];
const skullProfile = [
  0,-25, -12,-25,-24,-18,-27,-6, -28,-3,-28,0,-28,2,
  -28,2,-28,2,-28,2, -30,4,-31,6,-31,9,
  -31,10,-31,11,-30,12, -29,16,-26,19,-22,20,
  -22,20,-22,20,-22,20, -17,24,-10,25,-3,25,
  8,25,17,23,25,20, 25,20,23,19,23,19,
  28,18,32,15,33,11, 34,11,36,10,37,9,
  35,8,35,5,32,3, 32,3,34,3,35,3,
  32,1,32,-4,29,-9, 24,-19,13,-25,0,-25,
];
const bodyFront = [
  0,-26, 14,-26,24,-19,26,-9, 31,3,27,16,16,21, 9,24,5,24,0,24,
  -7,24,-14,22,-19,18, -26,11,-28,-7,-21,-16, -17,-22,-9,-26,0,-26,
];
const bodyProfile = [
  -19,-28, -8,-23,2,-25,12,-26, 29,-28,42,-18,42,-5, 44,10,37,20,26,21,
  17,22,15,18,4,19, -4,20,-16,23,-25,15, -36,4,-36,-21,-19,-28,
];
const bodySeated = [
  -13,-32, 2,-31,15,-19,20,-5, 28,7,33,28,18,37, 10,41,0,39,-6,39,
  -12,39,-21,40,-28,39, -46,38,-49,23,-46,11, -42,-4,-35,-29,-13,-32,
];
const maskFront = [
  0,-25, -20,-25,-34,-18,-36,-3, -38,2,-40,6,-39,9,
  -34,12,-27,14,-19,12, -15,12,-8,20,0,20,
  8,20,15,12,19,12, 27,14,34,12,39,9,
  40,6,38,2,36,-3, 34,-18,20,-25,0,-25,
];
const maskProfile = [
  -8,-25, -22,-25,-28,-15,-32,-3, -35,2,-35,8,-31,12,
  -30,14,-27,15,-24,15, -20,15,-18,18,-13,18,
  -8,18,1,16,7,16, 12,16,19,12,20,9,
  23,4,22,-3,19,-9, 15,-18,6,-25,-8,-25,
];
// The white blaze opens into the cheeks below the eyes.
const muzzleFront = [
  0,-19, -4,-19,-5.3,-7.8,-10.5,-2,
  -15,3.7,-20,5,-26,5, -25,5.6,-23.4,6,-22,6, -29,7,-35,5,-40,0,
  -40,13,-21,21,0,21, 21,21,40,13,40,0,
  35,5,29,7,22,6, 23.4,6,25,5.6,26,5,
  20,5,15,3.7,10.5,-2, 5.3,-7.8,4,-19,0,-19,
];
const muzzleProfile = [
  2,-18, 0,-18,-.5,-7,-4,-2,
  -7,2,-10,3,-14,4, -14,4,-14,4,-14,4, -15,5,-15,6,-16,6,
  -16,13,-8,18,7,18, 20,18,42,14,50,-1,
  43,3,34,6,28,6, 30,6,33,5,34,4,
  28,5,20,4,15,0, 8,-5,6,-18,2,-18,
];

// Both outlines trace the inside of the curl first so the plume keeps its volume as it rises.
const tailDown = [
  10,9, 21,30,43,27,37,13, 35,9,32,6,34,0, 34,3,35,3,36,3,
  33,-8,45,-16,56,-6, 62,0,63,7,62,14, 62,14,63,12,63,11,
  65,31,52,41,36,42, 26,43,15,41,12,39, 6,34,7,23,10,9,
];
const tailUp = [
  21,-6, 34,-6,41,-9,42,-20, 43,-28,39,-32,36,-35, 36,-35,38,-35,38,-35,
  32,-41,39,-49,47,-47, 57,-45,63,-32,62,-20, 62,-17,61,-13,59,-10,
  59,-10,62,-12,62,-12, 61,-3,54,4,46,7, 37,12,27,11,17,8,
];

const sheenDown = [
  37,0, 35,-10,51,-16,59,5, 56,2,53,0,49,-1, 51,1,51,3,51,4, 45,0,41,4,37,0,
];
const sheenUp = [
  38,-37, 36,-52,58,-44,59,-25, 56,-30,53,-32,49,-33, 51,-31,52,-29,52,-27, 46,-35,43,-32,38,-37,
];

function tailLift(pose: PetPose) {
  // A grooming crouch keeps the haunches down, unlike the wind-up for a jump.
  return Math.min(1, Math.max(Math.abs(pose.gaze), pose.stretch, pose.crouch - (pose.liftPaw ?? 0)));
}

function catFrame(pose: PetPose, stride: PetStride, lift = tailLift(pose)) {
  // Tuck the hocks as the tail settles. Keep the front paws planted.
  const sit = (1 - lift) ** 2 * Math.min(1, Math.abs(pose.heading / PET_REST_HEADING));
  const { view, limbs, bob, weight, nearSide } = petGait("cat", { ...pose, sit }, stride);
  const look = petView(pose.gaze);
  const sideView = Math.abs(view.sin);
  const faceSide = Math.abs(look.sin);
  const direction = view.sin > 0 ? -1 : 1;
  const faceDirection = look.sin > 0 ? -1 : 1;
  const trunk = `translate(64 ${77 + bob + 2 * pose.stretch + 4 * pose.crouch})
    scale(${direction * pose.scaleX} ${pose.scaleY}) rotate(${weight * .6 - 10 * pose.stretch})`;

  const body = bodyFront.map((v, i) => v + (bodyProfile[i] - v) * sideView);
  const plume = outline(tailDown, tailUp, lift);
  const sheen = outline(sheenDown, sheenUp, lift);
  const spread = Math.min(1, sideView / .75);
  const tail = `translate(${24 * spread} 0) rotate(${pose.tail * 22})
    scale(${spread} ${1 - .17 * pose.crouch + .05 * sit}) translate(-24 0)`;

  // A little upward glance as the seated kitten breathes in.
  const perk = sit * Math.max(0, 1 - 2 * pose.crouch) * Math.max(0, pose.breath / .008) ** 2;
  const neck = view.point(22 - 9 * sit + 5 * pose.stretch, 0,
    68 - 5 * faceSide - bob * .56 - 13 * pose.stretch - 9 * pose.crouch + pose.breath * 55 + perk);
  const tilt = (-5 - 2.8 * perk) * (1 - faceSide) + faceDirection * (pose.head * 60 + pose.lean * 68 + weight);
  const head = `translate(${neck.x} ${neck.y}) rotate(${tilt}) scale(${1.23 - .12 * faceSide})`;
  const features = sides.map(side => {
    const far = Math.max(0, side * look.sin);
    // Keep the far eye visible in the three-quarter walking pose.
    const eyeWidth = 1 - .05 * faceSide - .25 * far;
    const eyeX = 11.9 * look.sin + side * (15 - 5.5 * faceSide);
    const earX = side * (18.4 - 2.7 * faceSide) - look.sin * 2 + far * look.sin * 4;
    const flick = pose.accent * (side === 1 ? 60 : -24);
    return {
      eye: `translate(${eyeX} ${4.2 - 1.9 * faceSide - .8 * perk}) rotate(${-side * 3}) scale(${eyeWidth} ${1 - .08 * far})`,
      pupil: `translate(${.9 * look.sin - .35 * side * look.cos} ${-.32 - .65 * perk + .65 * pose.crouch})`,
      whiskerOpacity: 1 - .8 * far,
      ear: `translate(${earX} ${-14 + far * 3}) rotate(${side * (1 + 9 * pose.crouch - 4 * perk) + flick})
        scale(${side * (1 - .28 * far)} ${1 - .16 * far})`,
      whiskers: `translate(${14 * look.sin + side * (21 - 9 * far)} ${16.4 - 2 * faceSide - .6 * perk})
        scale(${side * (.85 - .08 * faceSide - .67 * far)} 1)`,
    };
  });
  return {
    limbs, nearSide, trunk, tail, plume, sheen, head, features, sit,
    nearEar: look.sin > 0 ? 0 : 1,
    body: outline(body, bodySeated, sit),
    bib: `translate(${(-20 + 9 * sit) * sideView} -8) rotate(${(-10 + 11 * sit) * sideView})
      scale(${1 - .1 * sideView + .13 * sit} ${1 + sit * .075})`,
    skull: outline(skullFront, skullProfile, faceSide), mirror: `scale(${faceDirection} 1)`,
    forehead: `translate(${-12 * faceSide} 0) scale(${1 - .48 * faceSide} 1)`,
    mask: outline(maskFront, maskProfile, faceSide),
    blaze: `translate(${-16 * faceSide} ${8 - faceSide * 1.6 - .65 * perk})`,
    snout: `translate(${14.4 * look.sin} ${8.55 - faceSide * 1.75 - .65 * perk}) scale(${faceDirection} 1)`,
    muzzle: outline(muzzleFront, muzzleProfile, faceSide),
    farSmile: 1 - .24 * faceSide,
    mouth: `translate(${faceSide * .7} 3.8) scale(${1 - .14 * faceSide} ${Math.max((.56 + .22 * perk) * sit * (1 - (pose.liftPaw ?? 0)), pose.mouth * .98)})`,
    smile: `M0 1.15V2.15C.55 4.4 ${3.85 + faceSide} 4.9 ${4.95 + faceSide} 2.3`,
  };
}

const rest = catFrame(animalPose(animalProfiles.小猫, 0, 0, 0, 0), restingStride);

function KittenEye({ id, pupil, side }: { id: string; pupil: string; side: number }) {
  return <>
    <g transform={`scale(${side} 1)`}>
      <path fill="#FFF2D9" opacity=".56" d="M-2-11.1Q1-14.5 4.5-11.1Q5-10.3 3.8-10.5Q.5-11.2-1.6-10.2Q-2.9-10.1-2-11.1Z" />
      <ellipse cx="6.5" cy="8.8" rx="7.2" ry="3.8" fill={`url(#${id}-blush)`} />
      <ellipse cx="6.5" cy="9" rx="4.6" ry="2.15" fill="#FF9385" opacity=".76" />
      <path d="M5.6 8.3L4.9 9.6M7.8 8.3L7.1 9.6" fill="none" stroke="#FFD8C5" strokeWidth=".78" strokeLinecap="round" />
    </g>
    <g data-joint="lid">
      <path transform={`scale(${side} 1)`} fill="#352536" d="M4.6-5.8Q7-4 8.3-4.8Q8-3 6.3-2.7Z" />
      <path fill="#FBD9C5" opacity=".72" d="M-7.2 .4C-7.2 10.6 7.4 10.6 7.2 .4Z" />
      <path fill="#352536" d="M-7.2 0C-7.2-10.8 7.2-10.8 7.2 0C7.2 9.7-7.2 9.7-7.2 0Z" />
      <ellipse cy=".36" rx="6.25" ry="6.25" fill={`url(#${id}-iris)`} />
      <path fill="#B0F3FF" d="M-5.4 1.2Q-4.6 4.3-1.4 4.8L-.8 6Q-4.6 5.5-5.4 1.2ZM1.2 6Q3.9 4.7 5.5 1.5Q5.1 4.3 2.5 5.7Z" />
      <g data-pupil="" transform={pupil}>
        <ellipse rx="4.82" ry="5.28" fill={`url(#${id}-pupil)`} />
        <circle cx="-1.97" cy="-2.35" r="2.04" fill="#FFF" />
        <circle cx="2.45" cy="1.5" r=".9" fill="#FFFCF0" />
      </g>
      <circle cx="-2.55" cy="4.6" r=".51" fill="white" />
    </g>
    <g data-joint="blink" transform="scale(0)" fill="none" strokeLinecap="round">
      <path d="M-5.8 1Q0-4.6 5.8 1" stroke="#FFD1AC" strokeWidth="2.75" opacity=".5" />
      <path d="M-5.8 .6Q0-5.3 5.8 .6" stroke="#3E2A34" strokeWidth="2.3" />
    </g>
  </>;
}

export default function CatIllustration() {
  const id = useId();
  return (
    <svg className="flat-illustration cat-illustration" viewBox="0 0 128 128" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-coat`}><use href={`#${id}-body`} /></clipPath>
        <clipPath id={`${id}-tail-edge`}><use href={`#${id}-plume`} /></clipPath>
        <clipPath id={`${id}-face`}><use href={`#${id}-skull`} /></clipPath>
        <Shade id={id} light="#EBD2B7" dark="#AF8573" />
        <radialGradient id={`${id}-tail`} cx=".76" cy=".13" r=".91">
          <stop stopColor="#AE8272" />
          <stop offset=".51" stopColor="#795254" />
          <stop offset="1" stopColor="#523242" />
        </radialGradient>
        <linearGradient id={`${id}-iris`} x2="0" y2="1">
          <stop stopColor="#1F3B73" /><stop offset=".55" stopColor="#298FDB" /><stop offset="1" stopColor="#81E6FF" />
        </linearGradient>
        <Shade id={`${id}-pupil`} light="#232344" dark="#0E355E" />
        <radialGradient id={`${id}-blush`}>
          <stop stopColor="#FF897F" stopOpacity=".9" />
          <stop offset=".65" stopColor="#FF9C8E" stopOpacity=".51" />
          <stop offset="1" stopColor="#FFAD95" stopOpacity="0" />
        </radialGradient>
        <Shade id={`${id}-ear`} light="#563849" dark="#BD8E78" />
        <Shade id={`${id}-inner`} light="#EA807D" dark="#FFD4BD" />
        <Shade id={`${id}-chest`} light="#E7CBBD" dark="#FFF9EE" />
        <Shade id={`${id}-haunch`} light="#D8B199" dark="#B5826E" />
        <Shade id={`${id}-cream`} light="#FFF3E0" dark="#FFE0CA" />
        <Shade id={`${id}-snow`} light="#FFF8EE" dark="#FFFAF2" />
        <radialGradient id={`${id}-point`} cx=".5" cy=".83" r=".84">
          <stop stopColor="#694140" /><stop offset=".5" stopColor="#80534E" />
          <stop offset=".83" stopColor="#BA8A74" /><stop offset="1" stopColor="#EAC8A8" />
        </radialGradient>
        <radialGradient id={`${id}-jaw`} cx=".5" cy=".12" r=".95">
          <stop stopColor="#FFFCF8" /><stop offset=".72" stopColor="#FFFBF4" /><stop offset="1" stopColor="#FFE8D4" />
        </radialGradient>
      </defs>
      <PetLegs species="cat" pair="hind" limbs={rest.limbs} />
      <g data-tail="" transform={`${rest.trunk} ${rest.tail}`}>
        <path id={`${id}-plume`} d={rest.plume} fill={`url(#${id}-tail)`} />
        <path clipPath={`url(#${id}-tail-edge)`} d={rest.sheen} fill="#FFE8D6" opacity=".17" />
      </g>
      <g data-trunk="" transform={rest.trunk}>
        <path id={`${id}-body`} d={rest.body} fill={`url(#${id})`} />
        <g clipPath={`url(#${id}-coat)`}>
          <path fill="#FFE7CD" opacity=".58" d="M-44-6Q-29 15-2 8L-6 10Q13 17 27 5L26 9Q34 6 42-1L45 40H-46Z" />
          <path fill="#FFF6E8" d="M-47 8Q-36 17-24 12L-25 15Q-13 19-3 14L-5 16Q10 20 20 14V41H-46Z" />
          <g data-haunches="" opacity={rest.sit}>
            <path fill={`url(#${id}-haunch)`} d="M-48-2Q-31 12-27 21Q-23 35-17 38Q-8 41-2 37Q7 28 10 18Q14 11 26 3L32 43H-51Z" />
            {sides.map(side => <g key={side} transform={`translate(-10 0) scale(${side} 1)`}>
              <path fill="#EBC2A5" d="M22 23Q28 15 35 15L33 18L38 15Q32 23 22 23Z" />
              <path fill="#FFEADB" d="M14 41Q17 29 26 29Q37 30 35 41Z" />
              <path fill="#FFFCF6" d="M15 41Q18 30 26 30Q36 31 33 41Z" />
            </g>)}
          </g>
          <path fill="#FFE3C3" opacity=".68" d="M4-22Q22-28 33-15Q26-19 20-18L23-16Q17-19 4-22Z" />
        </g>
      </g>
      <PetLegs species="cat" pair="front" limbs={rest.limbs} />
      <g data-bib="" transform={`${rest.trunk} ${rest.bib}`}>
        <path fill="#DCB499" d="M-28-9H28L30 7Q29 18 21 21L22 18Q14 28 5 29Q0 32-5 31L-4 29Q-14 29-23 18L-22 21Q-31 16-30 5Z" />
        <path fill={`url(#${id}-chest)`} d="M-27-12Q-25-1-32 5Q-31 6-28 5Q-30 14-22 19L-23 15
          Q-17 26-3 28L-4 27Q-1 29 2 30L2 28Q14 27 22 15L21 19Q29 15 28 5L32 6Q26-2 26-12Z" />
        <path fill="#FFFFFD" d="M-26-8Q-26 1-30 5L-25 3Q-25 10-19 14L-20 11Q-16 18-7 20
          L-10 16Q-6 21 1 23L0 21Q12 21 19 13L19 16Q25 11 25 4L29 6L25-9Z" />
        <path fill="#F9E8DE" d="M-17 6Q-4 10 14 8Q7 12-1 12L2 14Q-8 12-17 6Z" />
      </g>
      <g data-head="" transform={rest.head}>
        <g data-ears="">
          {sides.map((side, i) => <g key={side} data-ear={side} transform={rest.features[i].ear}>
            <path fill={`url(#${id}-ear)`} d="M-14 2C-10-8 4-21 10-20C16-19 16-2 13 9L10 13Z" />
            <path fill="#FFB3A4" d="M-9 3Q5-18 11-16Q15-14 10 7Z" />
            <path fill={`url(#${id}-inner)`} d="M-6 2Q1-10 10-15Q13-9 9 5Z" />
            <path fill="#FEE5C9" d="M-2 1Q1-3 4-10Q6-8 6-5Q9-7 13-7Q9-4 8-1L13-3Q12 3 6 5Z" />
            <path fill="#FFF9EB" d="M-2 1Q3-1 5-6L5-3L10-5Q8 0 5 2Z" />
          </g>)}
        </g>
        <g data-face="" transform={rest.mirror}>
          <path data-skull="" id={`${id}-skull`} d={rest.skull} stroke="#966158" strokeOpacity=".25" strokeWidth=".9" strokeLinejoin="round" fill={`url(#${id}-jaw)`} />
          <g clipPath={`url(#${id}-face)`}>
            <path fill={`url(#${id}-cream)`} d="M-38-26H38V4Q31 7 28 7L30 6Q15 9 0 8Q-15 9-30 6L-28 7Q-31 7-38 4Z" />
            <path data-mask="" d={rest.mask} fill={`url(#${id}-point)`} />
            <path fill="#FFE7C1" opacity=".19" d="M-34-4Q-27-18-18-18L-22-16L-15-17Q-25-14-30-6L-28-7Q-30-6-34-4ZM34-4Q27-18 18-18L22-16L15-17Q25-14 30-6L28-7Q30-6 34-4Z" />
            <g data-blaze="" transform={rest.blaze}>
              <path data-muzzle="" fill={`url(#${id}-snow)`} d={rest.muzzle} />
            </g>
          </g>
          <g data-forehead="" transform={rest.forehead}>
            <path fill="#E9C5A4" d="M-12-21Q-11-25-3-27Q-4-26-4-25Q3-27 9-24Q6-24 5-23Q10-24 14-21Q9-21 3-18L4-20Q0-17-6-17L-4-20Q-9-19-10-20Z" />
            <path fill="#FFF0DB" d="M-14-20Q-11-26-2-27Q-5-25-5-23Q1-28 9-24Q5-25 3-22Q8-25 15-20Q10-22 4-19L5-21Q0-18-5-18L-3-21Q-9-21-14-20Z" />
          </g>
        </g>
        {sides.map((side, i) => <g key={side} data-eye={side} transform={rest.features[i].eye}>
          <KittenEye id={id} side={side} pupil={rest.features[i].pupil} />
        </g>)}
        <g data-expression="" transform={rest.snout}>
          <g data-mouth="" transform={rest.mouth}>
            <path fill="#642E36" d="M-3.85-.45Q-1.9.3 0-1.45Q1.9.3 3.85-.45Q3.5 6.3 0 6.3Q-3.5 6.3-3.85-.45Z" />
            <path fill="#FF8392" d="M-2.94 3.45Q0 .3 2.94 3.45Q1.99 6.38 0 6.38Q-1.99 6.38-2.94 3.45Z" />
          </g>
          <g fill="none" stroke="#61343B" strokeWidth="1.22" strokeLinecap="round">
            <path data-smile="" d={rest.smile} />
            <path data-far-smile="" opacity={rest.farSmile} d="M0 2.15C-.55 4.4-3.85 4.9-4.95 2.3" />
          </g>
          <path fill="#C1575D" d="M-2.5-.4Q-3.4-2.6 0-2Q3.4-2.6 2.5-.4L.85 1.34Q0 2-.85 1.34Z" />
          <path fill="#FF9091" d="M-2.5-.6Q-3.2-2.8 0-2Q3.2-2.8 2.5-.6Q0 1.7-2.5-.6Z" />
          <ellipse cx="-.94" cy="-1.41" rx=".75" ry=".44" fill="#FFE9DA" />
        </g>
        {sides.map((side, i) => <g key={side} data-whisker={side} transform={rest.features[i].whiskers}
          opacity={rest.features[i].whiskerOpacity}>
          <path fill="#946555" opacity=".72" d="M-.4 .2Q8-2.6 18-.8Q8-1.4 0 1Q-1 .9-.4 .2ZM-.8 3.1Q8 3 16 8Q9 4.8-1 4.1Q-2 3.6-.8 3.1Z" />
        </g>)}
      </g>
      <RaisedPaw species="cat" />
    </svg>
  );
}

export function createCatAnimator(svg: SVGSVGElement) {
  const part = (selector: string) => svg.querySelector<SVGElement>(selector)!;
  const drawLegs = bindPetLegs(svg);
  const drawJoints = bindJoints(svg);
  const bib = part("[data-bib]");
  const step = createPetStride();
  let lift = 0;
  const tail = part("[data-tail]");
  const haunches = part("[data-haunches]");
  const trunk = part("[data-trunk]");
  const head = part("[data-head]");
  const face = part("[data-face]");
  const skull = part("[data-skull]");
  const forehead = part("[data-forehead]");
  const mask = part("[data-mask]");
  const blaze = part("[data-blaze]");
  const expression = part("[data-expression]");
  const muzzle = part("[data-muzzle]");
  const mouth = part("[data-mouth]");
  const smile = part("[data-smile]");
  const farSmile = part("[data-far-smile]");
  const earLayer = part("[data-ears]");
  const ears = sides.map(side => part(`[data-ear="${side}"]`));
  const eyes = sides.map(side => part(`[data-eye="${side}"]`));
  const pupils = eyes.map(eye => eye.querySelector("[data-pupil]")!);
  const whiskers = sides.map(side => part(`[data-whisker="${side}"]`));

  return (pose: PetPose, advance: number, depth: number, delta: number, cycle: number) => {
    const target = tailLift(pose);
    const limit = delta > 0 ? delta * 3.4 : 1;
    lift += Math.max(-limit, Math.min(limit, target - lift));
    const frame = catFrame(pose, step(pose.heading, advance, depth, delta, cycle), lift);
    drawLegs(frame.limbs, frame.nearSide, pose.liftPaw);
    drawJoints(pose);
    bib.setAttribute("transform", `${frame.trunk} ${frame.bib}`);
    tail.setAttribute("transform", `${frame.trunk} ${frame.tail}`);
    tail.children[0].setAttribute("d", frame.plume);
    tail.children[1].setAttribute("d", frame.sheen);
    trunk.setAttribute("transform", frame.trunk);
    trunk.children[0].setAttribute("d", frame.body);
    haunches.setAttribute("opacity", String(frame.sit));
    head.setAttribute("transform", frame.head);
    skull.setAttribute("d", frame.skull);
    face.setAttribute("transform", frame.mirror);
    forehead.setAttribute("transform", frame.forehead);
    mask.setAttribute("d", frame.mask);
    blaze.setAttribute("transform", frame.blaze);
    expression.setAttribute("transform", frame.snout);
    muzzle.setAttribute("d", frame.muzzle);
    mouth.setAttribute("transform", frame.mouth);
    smile.setAttribute("d", frame.smile);
    farSmile.setAttribute("opacity", String(frame.farSmile));
    if (earLayer.lastElementChild !== ears[frame.nearEar]) earLayer.appendChild(ears[frame.nearEar]);
    frame.features.forEach((feature, i) => {
      eyes[i].setAttribute("transform", feature.eye);
      pupils[i].setAttribute("transform", feature.pupil);
      ears[i].setAttribute("transform", feature.ear);
      whiskers[i].setAttribute("transform", feature.whiskers);
      whiskers[i].setAttribute("opacity", String(feature.whiskerOpacity));
    });
  };
}
