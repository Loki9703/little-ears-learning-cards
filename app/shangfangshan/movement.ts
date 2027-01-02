import type { AnimalSlug } from "../animalMotion";
import type { Point } from "../island/world";
import { planSteps, walkSeconds } from "../valley/footfalls";
import { clamp, type Journey, type Position, type Step } from "../valley/motion";
import { sampleZooTrip, zooActs } from "../zoo/motion";
import type { Animal, Species } from "./park";

// Share the island's gait samplers and artwork joints. A gait describes
// how to move, independently of species, coat and the exhibit's boundaries.
function habit(gait: AnimalSlug, action: string, view: "side" | "quarter" | undefined = "quarter",
  floor = 120) {
  const label = gait === "bird" ? "飞一飞" : gait === "duck" || gait === "fish" ? "游一游"
    : gait === "rabbit" ? "跳一跳" : gait === "turtle" ? "爬一爬" : "走一走";
  return { gait, action, label, view:gait === "bear" ? undefined : view, floor };
}
export const behaviour = {
  shanSwan:habit("duck","拍翅戏水","side",101),
  shanFlamingo:habit("rooster","单脚站立","side"),
  shanCrane:habit("rooster","展翅起舞","side"),
  shanPeacock:habit("rooster","孔雀开屏"),
  shanParrot:habit("bird","扇动彩翼","side",112),
  shanMilu:habit("cow","低头吃草"),
  shanAlpaca:habit("cow","嚼青草"),
  shanKangaroo:habit("rabbit","蹦蹦跳","side"),
  shanZebra:habit("horse","扬起前蹄","side"),
  shanElephant:habit("elephant","长鼻喷水"),
  shanGiraffe:habit("cow","伸颈摘叶"),
  shanMonkey:habit("monkey","摘香蕉"),
  shanLemur:habit("lion","摇尾巴"),
  shanPanda:habit("lion","抱竹叶"),
  shanDeer:habit("cow","低头吃草"),
  shanBharal:habit("horse","抬蹄踏石"),
  shanLion:habit("lion","仰头吼叫"),
  shanWhite:habit("lion","张嘴吼叫"),
  shanPanther:habit("lion","伸懒腰"),
  shanTiger:habit("lion","小虎扑跳"),
  shanAmur:habit("lion","仰头长啸"),
  shanWolf:habit("lion","对天长嚎","side"),
  shanBear:habit("bear","站立招手"),
  shanBrown:habit("bear","尝蜂蜜"),
  shanAlligator:habit("turtle","张开大嘴","side",102),
  shanTurtle:habit("fish","伸头吹泡泡","side",91),
  shanToucan:habit("bird","挥翅点头","side",112),
  shanVulture:habit("bird","张开翅膀","side",112),
  shanHornbill:habit("bird","大嘴打招呼","side",112),
} satisfies Record<Species, ReturnType<typeof habit>>;

export const swims = (a:Animal) => ["shanSwan","shanTurtle","shanFlamingo","shanCrane","shanAlligator"].includes(a.cue);
export const start = (a:Animal):Position => ({x:.5,depth:.5,direction:a.x>2400?-1:1});
export const locate = (a:Animal, p:Position) => ({
  x:a.x + (2*p.x-1)*a.dx, y:a.y + (2*p.depth-1)*a.dy,
});
export const within = (a:Animal, p:Point) =>
  Math.abs(a.x-p.x)<a.dx+a.size*.75 && Math.abs(a.y-p.y)<a.dy+a.size*.71;

export function journey(a:Animal, from:Position, target?:Point):Journey {
  const {gait}=behaviour[a.cue], act=zooActs[gait];
  const x=target ? clamp(.5+(target.x-a.x)/(a.dx*2))
    : from.x===.5 ? .5+from.direction*.86/2 : from.x>.5 ? .04 : .96;
  const depth=target ? clamp(.5+(target.y-a.y)/(a.dy*2)) : from.depth>.5 ? .18 : .82;
  const dx=(x-from.x)*2*a.dx*128/a.size, dy=(depth-from.depth)*2*a.dy*128/a.size;
  const direction=Math.abs(dx)<1 ? from.direction : dx>0 ? 1 : -1;
  const path=act.gait && {dx,dy,turn:direction!==from.direction};
  const cycles=act.gait && path ? planSteps(act.gait,path) : 2;
  const walk=walkSeconds({path,cycles},(target?2.5:1.85)*Math.sqrt(act.pace));
  const seconds=gait==="bird" ? 1.55 : gait==="duck"||gait==="fish" ?
    clamp(Math.hypot(dx,dy)/(target?56:32),1.25,4.5) : (target?1.05:1.48)/act.pace;
  return { from, to:{x,depth,direction}, kind:"walk", auto:!target, path, cycles,
    stride:.13, duration:Math.max(seconds,walk) };
}

export function travel(a:Animal, trip:Journey, age:number) {
  const {gait}=behaviour[a.cue];
  const step=sampleZooTrip(gait,trip,age);
  // The dove flight sampler banks around the centre. Retain the bank in
  // the air, capped at the range of this individual perch.
  step.point.depth=clamp(step.point.depth);
  return step;
}

export function greet(a:Animal, point:Position, progress:number):Step {
  const phase=progress*2, beat=Math.sin(Math.PI*progress)**2;
  const step:Step={action:progress,point,phase,progress,stride:0,
    walking:a.cue==="shanKangaroo" ? Math.sin(phase*Math.PI)**2 : 0};
  if(a.cue==="shanBrown") Object.assign(step,{gesture:"honey"});
  if(a.cue==="shanMonkey") Object.assign(step,{tree:{grip:0, lift:0,fruit:beat}});
  return step;
}

// Retain the footwork and hop phase, but skip the borrowed greeting. The
// rabbit lowers its chin over the joey and the turtle withdraws its head.
// The park animates the pouch and jaws from the original action timeline.
export function poseStep(a:Animal, step:Step|null) {
  if (step?.action && (a.cue==="shanKangaroo" || a.cue==="shanAlligator")) {
    return {...step, action:0};
  }
  return step;
}

export function lift(a:Animal, step:Step|null) {
  const t=step?.action??0;
  const flight=step && !t ? Math.sin(step.progress*Math.PI) : 0;
  if(behaviour[a.cue].gait==="bird") return .32*flight+.14*Math.sin(t*Math.PI)**2;
  if(a.cue==="shanTiger") return .24*Math.sin(clamp((t-.2)/.51)*Math.PI)**2;
  if(a.cue==="shanCrane") return .135*Math.sin(t*Math.PI)**2;
  return 0;
}
