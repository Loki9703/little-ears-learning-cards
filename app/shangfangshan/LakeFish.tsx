import { useId } from "react";
import { Fish } from "../animals/Pond";
import { bindJoints } from "../animals/joints";
import type { Camera, Point, Screen } from "../island/world";
import { clamp, type Step } from "../valley/motion";
import { zooPose } from "../zoo/motion";
import { grid, ground } from "./park";
import { lakeOutline } from "./scenery";

// The same rectangle frames the close-up, the SVG and the tap target.
// Swimmers stay east of the causeway and north of the swan's route.
export const fishPond = { name:"湖里找小鱼", ...ground(1309,654), width:136, height:108 };
export const school = [
  { color:"orange", x:1327, y:661, size:52, delay:0 },
  { color:"pearl", x:1309, y:623, size:40, delay:.23 },
  { color:"honey", x:1273, y:679, size:44, delay:.44 },
] as const;

export function fishFrame(s:Screen) {
  const {x,y,width,height} = fishPond;
  const scale = Math.max(.2,Math.min(2.05, s.width*.86/(width*grid), (s.height-126)/(height*grid)));
  return {x, y:y+10/scale, scale};
}

export function LakeFish() {
  const clip=useId();
  const {x,y,width,height}=fishPond;
  return <svg className="sf-koi" width={width} height={height}
    viewBox={[x/grid-width/2,y/grid-height/2,width,height].join(" ")}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <defs><clipPath id={clip}><path d={lakeOutline}/></clipPath></defs>
    <g clipPath={`url(#${clip})`}>
      {school.map(fish=><g key={fish.color} data-swimmer={fish.color} transform={`translate(${fish.x} ${fish.y})`}>
        <g transform={`scale(${fish.size/128})`}>
          <ellipse cy="24" rx="54" ry="20" fill="#0c7998" opacity=".25"/>
          <g data-pitch="">
            <svg x="-64" y="-64" width="128" height="128" viewBox="0 0 128 128" data-rig="fish" overflow="visible">
              <g data-view="side" transform="translate(128 0) scale(-1 1)">
                <Fish color={fish.color}/>
              </g>
            </svg>
          </g>
          <g data-glint="" fill="none">
            <path d="M-62 25Q-36 33-10 29T48 28" stroke="#84f7fa" opacity=".38" strokeWidth="7"/>
            <path d="M-64 24Q-42 31-23 29M-9 29Q7 25 24 27M38 29L54 28" stroke="#e5ffff" strokeWidth="2.7" opacity=".88"/>
          </g>
        </g>
      </g>)}
    </g>
  </svg>;
}

const duration=4.6;
function ease(value:number) {
  const t=clamp(value);
  return t*t*(3-2*t);
}

// Each fish slows at the end of a pass and turns face-on before returning.
export function swimFrame(fish:typeof school[number], clock:number, elapsed:number) {
  const t=clamp((elapsed-fish.delay)/duration);
  const phase=clock+fish.delay*8;
  const out=ease(t/.33);
  const back=ease((t-.39)/.36);
  const home=ease((t-.82)/.18);
  const turn=1-ease((t-.30)/.13)+ease((t-.72)/.13);
  const x=fish.x+1.8*Math.sin(phase*1.3)+16*(out-back)-6*(back-home);
  const y=fish.y+1.6*Math.sin(phase*1.6)+Math.sin(t*Math.PI*2)*3;
  return {x,y,turn,t,phase};
}

export function bindSchool(field:HTMLElement) {
  const swimmers=school.map(fish=>{
    const root=field.querySelector<SVGGElement>(`[data-swimmer="${fish.color}"]`)!;
    const svg=root.querySelector("svg")!;
    return {fish, root, center:ground(fish.x,fish.y), draw:bindJoints(svg), pitch:root.querySelector("[data-pitch]")!,
      glint:root.querySelector("[data-glint]")!};
  });
  const end=duration+school[school.length-1].delay;
  let elapsed=end, clock=0, last=-1, visible=false, repeat=false;
  function paint() {
    for(const {fish,root,center,draw,pitch,glint} of swimmers) {
      const {x,y,turn,t,phase}=swimFrame(fish,clock,elapsed);
      const step:Step={action:t, progress:t, phase, walking:.25+.75*Math.sin(Math.PI*t), stride:0,
        point:{x:.5,depth:.5,direction:turn>.5?1:-1}};
      const pose=zooPose("fish",phase,step,turn);
      // Bubbles leave the mouth on the side passes, clear of the turning face.
      pose.mouth*=1-Math.sin(Math.PI*turn);
      draw(pose);
      center.x=x*grid;
      center.y=y*grid;
      root.setAttribute("transform",`translate(${x} ${y})`);
      pitch.setAttribute("transform",`rotate(${pose.lean*55})`);
      glint.setAttribute("transform",`translate(${6*Math.cos(phase*2)} ${pose.travelY*100})`);
    }
    last=clock;
  }
  return {
    hit(p:Point) {
      return swimmers.some(({center,fish})=>
        Math.hypot((p.x-center.x)*2,(p.y-center.y)*2.5) <= fish.size*grid);
    },
    view(camera:Camera,screen:Screen) {
      visible=Math.abs(camera.x-fishPond.x)<screen.width/(2*camera.scale)+fishPond.width*grid/2 &&
        Math.abs(camera.y-fishPond.y)<screen.height/(2*camera.scale)+fishPond.height*grid/2;
    },
    swim() {
      if(elapsed>=end) elapsed=0;
      else repeat=true;
    },
    rest() {
      clock=0;
      elapsed=end;
      repeat=false;
      paint();
    },
    tick(dt:number,far:boolean) {
      if(!visible) return;
      clock+=dt;
      elapsed=Math.min(end,elapsed+dt);
      if(elapsed===end&&repeat) { elapsed=0; repeat=false; }
      if(clock-last>(far ? .2 : elapsed<end ? .03 : .07)) paint();
    },
  };
}
