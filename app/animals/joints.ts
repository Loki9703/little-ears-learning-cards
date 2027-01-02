import type { PetPose } from "../petGait";
import { bindBear } from "./bearMotion";
import { gooseBill, gooseOutline, type GooseFrame } from "./gooseMotion";
import { bindMonkey } from "./monkeyMotion";
import { bindLamb } from "./lambMotion";
import { bindWalkingLegs } from "./WalkingLeg";

type Motion = (p: PetPose, pivot: number) => string;
const headRise = (p: PetPose) => p.headLift * 160 + p.breath * 80;

// As the trunk curls up its base stays below the eyes.
export function trunkDrop(p: Pick<PetPose, "accent">) {
  return Math.max(0, -p.accent) * 7;
}

// Local coordinates start at each attachment point. The same pose drives the
// drawing, its travel through the scene and the shadow below the feet.
function step(x: number, y: number) {
  return `translate(${x * 105} ${y * 110}) rotate(${-x * 260})`;
}

const joints = {
  head: p => `translate(0 ${-headRise(p)}) rotate(${-p.head * 95 + p.tail * 24})`,
  gooseNeck: (p, pivot) => gooseOutline(headRise(p), pivot),
  gooseEye: (_, pivot) => `translate(${10 * pivot} 0)`,
  gooseBill: (_, pivot) => `translate(${20 * pivot} ${3.5 * pivot}) scale(${1 - .27 * pivot} ${1 - .23 * pivot})`,
  gooseUpper: (_, pivot) => gooseBill(pivot),
  gooseKnob: (_, pivot) => `translate(${-3.5 * pivot} 0) scale(${1 - .3 * pivot} 1)`,
  gooseTail: (p, pivot) => `translate(${-18 * pivot} ${17 * pivot}) scale(${1 - pivot} 1) rotate(${p.tail * 150})`,
  gooseShoulder: (_, pivot) => `translate(${36 * pivot} 0) scale(${1 - .66 * pivot} 1)`,
  gooseFarWing: (p, pivot) => {
    const spread = Math.max(p.stretch, pivot);
    return `translate(${31 * pivot} 0) rotate(${p.wings * 65}) scale(${.38 + .63 * p.stretch - .04 * pivot} ${.5 + .5 * spread})`;
  },
  ear: p => `rotate(${p.tail * 76 - p.mouth * 5 + p.travelY * 65 - 15 * (p.earLift ?? 0)})`,
  tongue: p => `scale(${p.lickNose ?? 0})`,
  lid: p => `scale(1 ${1 - p.blink})`,
  blink: p => `scale(${p.blink ** 2})`,
  smile: p => `scale(1 ${1 + p.mouth * .65})`,
  bleat: p => `scale(1 ${p.mouth})`,
  bill: p => `translate(0 ${p.mouth * 2}) scale(1 ${1 + p.mouth * .42})`,
  // The rooster looks straight ahead as it turns through the front view.
  roosterEye: (_, pivot) => `translate(${18 * pivot} 0)`,
  roosterFarEye: (_, pivot) => {
    const width = Math.sqrt(Math.max(0, 2 * pivot - 1));
    return `translate(${15 * (1 - pivot)} 0) scale(${width} ${.3 + .7 * width})`;
  },
  roosterTail: (p, pivot) => `translate(${-32 * pivot} 0) scale(${1 - .5 * pivot} 1) rotate(${p.tail * 176})`,
  roosterBeak: (_, pivot) => `translate(${25 * pivot} ${3 * pivot}) scale(${1 - .21 * pivot} 1) skewY(${13 * pivot})`,
  lowerBeak: p => `rotate(${-22 * p.mouth})`,
  wattle: (p, pivot) => `translate(${18 * pivot} 0) rotate(${-p.mouth * 10 + p.tail * 60})`,
  // The zebra's poll moves 30 units towards the centre over the 45 units
  // from the shoulder to the head. Keep the base at y=70 fixed mid-turn.
  zebraNeck: (_, pivot) => `translate(0 70) matrix(1 0 ${-2*pivot/3} 1 0 0) translate(0 -70)`,
  // Swing the foal's long nose under its eyes as it turns towards us.
  horseBridge: (_, pivot) => `translate(${10 * pivot} 0) skewX(${30 * pivot})`,
  horseEye: (_, pivot) => `translate(${16 * pivot} 0)`,
  horseMuzzle: (_, pivot) => `translate(${23 * pivot} 0) rotate(${6 * pivot})`,
  farEye: (_, pivot) => `scale(${Math.max(0, 2 * pivot - 1)} 1)`,
  sniff: p => `translate(0 ${-p.mouth * 1.4}) scale(${1 + p.mouth * .09})`,
  scarf: p => `rotate(${p.tail * 35}) translate(0 ${-p.breath * 64})`,
  tail: p => `rotate(${p.tail * 176})`,
  front: p => step(p.feet, p.footAY),
  back: p => step(p.footBX, p.footBY),
  paw: p => `rotate(${p.tail * 70 + p.travelY * 130 + p.mouth * 8 + 173 * (p.wash ?? 0)})`,
  hop: p => `translate(0 ${7 * p.stretch - 5 * p.pawTap}) rotate(${18 * p.stretch - 24 * p.pawTap})`,
  rabbitArm: p => `rotate(${p.tail * 70 + 19 * p.stretch + 32 * p.pawTap - 12 * p.crouch + 173 * (p.wash ?? 0)})`,
  // As the knee opens from 126° to 20°, the ankle rolls the toes down.
  // The offsets are mirrored by the drawing, so both feet push off together.
  frogThigh: p => `translate(0 ${5 * p.crouch}) rotate(${76 * p.stretch - 12 * p.crouch})`,
  frogShin: p => `rotate(${-106 * p.stretch + 12 * p.crouch})`,
  frogFoot: p => `rotate(${72 * p.stretch})`,
  frogChest: p => `translate(0 ${5 * p.crouch})`,
  frogArm: p => `rotate(${-87 * p.stretch - 18 * p.pawTap})`,
  frogPalm: p => `rotate(${24 * p.stretch + 13 * p.pawTap})`,
  throat: p => `scale(${1 + p.mouth * .1} ${1 + p.mouth * .85})`,
  turtleNeck: (_, pivot) => `scale(${1 - pivot} 1)`,
  turtleEye: (_, pivot) => `translate(${13 * pivot} 0)`,
  turtleJaw: (_, pivot) => `translate(${11 * pivot} ${2.5 * pivot})`,
  wing: p => `rotate(${p.wings * 119})`,
  flutter: p => `scale(${1 - Math.abs(p.wings) * 1.72} 1) rotate(${p.wings * 20})`,
  // Centre the round body as the goldfish turns, folding the tail behind it.
  fishBody: (_, pivot) => `translate(${20 * pivot} 0)`,
  fishScales: (_, pivot) => `translate(${48 * pivot} 0)`,
  fishFin: (p, pivot) => `translate(${30 * pivot} 0) rotate(${p.tail * 84 + p.lean * 50})`,
  fishVentral: (p, pivot) => `scale(${1 - pivot}) rotate(${p.tail * 84 + p.lean * 50})`,
  fishDorsal: (p, pivot) => `translate(${-7 * pivot} 0) rotate(${p.tail * 22})`,
  fishTail: (p, pivot) => `translate(${-31 * pivot} 0) scale(${1 - pivot} 1) rotate(${p.tail * 39})`,
  // The two trailing lobes open and close a little after the tail stroke.
  fishUpperTail: p => `rotate(${-p.accent * 26})`,
  fishLowerTail: p => `rotate(${p.accent * 26})`,
  trunk: p => `translate(0 ${trunkDrop(p)}) rotate(${-p.accent * 90})`,
  fan: p => `rotate(${p.wings * 80}) scale(${1 + p.wings * .85} 1)`,
  splash: p => `scale(${p.mouth})`,
} satisfies Record<string, Motion>;

export type JointName = keyof typeof joints;
const gooseFace = new Set<JointName>(["gooseEye", "farEye", "gooseBill", "gooseUpper", "gooseKnob"]);

export function bindJoints(svg: SVGSVGElement) {
  const species = svg.getAttribute("data-species") ?? svg.getAttribute("data-rig");
  const bear = species === "bear" || species === "panda" ? bindBear(svg, species === "panda") : null;
  const monkey = species === "monkey" ? bindMonkey(svg) : null;
  const lamb = species === "sheep" ? bindLamb(svg) : null;
  const profile = svg.querySelector<SVGGElement>("[data-view]");
  const walk = profile && bindWalkingLegs(svg);
  const sideView = profile?.getAttribute("data-view") === "side";
  const parts = Array.from(svg.querySelectorAll<SVGGraphicsElement>("[data-joint]"), node => ({
    node, part: node.getAttribute("data-joint") as JointName,
    attribute: node.localName === "path" ? "d" : "transform",
    origin: node.getAttribute("data-origin-x"),
  }));
  return (pose: PetPose & { goose?: GooseFrame }) => {
    bear?.(pose);
    monkey?.(pose);
    lamb?.(pose);
    const pivot = Math.sin(Math.PI * pose.turn);
    const width = (pose.turn > .5 ? -1 : 1) * (1 - .3 * pivot);
    if (profile) {
      const bob = walk?.(pose) ?? 0;
      profile.setAttribute("transform", `translate(64 ${bob}) scale(${width} 1) translate(-64 0)`);
    }
    // Undo foreshortening on the face. Only the side view should mirror it.
    const faceWidth = 1 / (sideView ? Math.abs(width) : width);
    const neck = pose.goose;
    const look = neck ? Math.sin(Math.PI * neck.turn) : pivot;
    for (const { node, part, origin, attribute } of parts) {
      // A preening goose looks back over one wing without turning its body.
      if (neck && part === "gooseNeck") {
        node.setAttribute("d", neck.neck);
        continue;
      }
      if (neck && part === "head") {
        node.setAttribute("transform", `translate(${neck.x - 34} ${neck.y - 21}) rotate(${neck.angle}) scale(${neck.turn > .5 ? -1 : 1} 1)`);
        continue;
      }
      const shift = profile && origin != null
        ? `translate(${(64 - Number(origin)) * pivot} 0) scale(${faceWidth} 1) ` : "";
      const tuck = species === "turtle" && part === "head" && pose.crouch
        ? `translate(${pose.crouch * 19} ${pose.crouch * 7}) scale(${1 - pose.crouch * .86}) ` : "";
      node.setAttribute(attribute, shift + tuck + joints[part](pose, neck && gooseFace.has(part) ? look : pivot));
    }
  };
}
