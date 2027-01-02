import type { Camera, Screen, Point } from "../island/world";
import { createTouchAudio } from "../island/touchAudio";
import { clamp, type Journey, type Step } from "../valley/motion";
import { bindSchool } from "./LakeFish";
import { bindZooFigure } from "../zoo/figure";
import { behaviour, greet, journey, lift, locate, poseStep, start, swims, travel } from "./movement";
import { animals, animalAt, type Animal } from "./park";

function inhabit(field: HTMLElement, a: Animal, index: number) {
  const button = field.querySelector<HTMLButtonElement>('[data-species="'+a.cue+'"]')!;
  const art = button.querySelector("span")!, svg = art.querySelector("svg")!;
  const shadow = button.querySelector("i")!;
  const { gait, floor } = behaviour[a.cue];
  const model = bindZooFigure(svg,gait);
  const neck = svg.querySelector("[data-neck]");
  const crown = svg.querySelector("[data-crown]");
  const joey = svg.querySelector("[data-joey]");
  const ankle = svg.querySelector('[data-balance="0"]');
  const plumes = Array.from(svg.querySelectorAll<SVGGElement>("[data-plume]"));
  const jaw = svg.querySelector('[data-joint="lowerBeak"]');
  const legs = Array.from(svg.querySelectorAll<SVGGElement>('[data-joint="front"]'));
  const water = swims(a);
  const wave = button.querySelector(".sf-wavelet");
  const special = svg.querySelector<SVGGElement>("[data-snack]");
  const position = start(a);
  return { a, button, art, shadow, model, neck, crown, joey, ankle, plumes, jaw, legs, water, wave, special, floor, gait,
    position, center:locate(a,position), clock:index*.79, wait:.3+(index*1.73)%3.8, rounds:0,
    trip:null as Journey|null, age:0, gesture:false, last:-10, near:true, fresh:true };
}
type Resident=ReturnType<typeof inhabit>;

function move(r:Resident, target?:Point) {
  r.gesture=false;
  r.trip=journey(r.a,r.position,target);
  r.age=0;
  r.button.dataset.motion="travel";
}

function hello(r:Resident) {
  r.trip=null;
  r.age=0;
  r.gesture=true;
  r.button.dataset.motion="greeting";
}

function advance(r:Resident, dt:number):Step|null {
  r.clock+=dt;
  if(!r.trip&&!r.gesture&&(r.wait-=dt)<=0) {
    if((r.rounds++%3)===2) hello(r);
    else move(r);
  }
  if(!r.trip&&!r.gesture) return null;
  r.age+=dt;
  const step=r.trip ? travel(r.a,r.trip,r.age) : greet(r.a,r.position,clamp(r.age/2.75));
  r.position=step.point;
  if(step.progress===1) {
    r.trip=null;
    r.gesture=false;
    r.wait=(r.water?1.1:2.4)+(r.clock%2.5);
    r.button.dataset.motion="idle";
  }
  return step;
}

function paint(r:Resident,step:Step|null,init=false) {
  const {a,art,button,shadow,clock,gait}=r;
  const {pose,lift:altitude,angle}=r.model.draw(init?0:clock,poseStep(a,step),r.position);
  const t=step?.action??0, beat=Math.sin(t*Math.PI)**2;
  const raised=altitude+lift(a,step);
  const p=locate(a,r.position);
  const up=raised*a.size;
  r.center={x:p.x,y:p.y-up};
  button.style.transform="translate("+(p.x-a.x)+"px,"+(p.y-a.y-up)+"px)";
  const scaleY=1+pose.breath-.09*pose.crouch;
  art.style.transform="rotate("+angle+"rad) scale("+pose.scaleX+","+scaleY+")";
  shadow.style.transform="translateY("+up+"px) scale("+clamp(1-raised*1.4,.46,1.05)+")";
  if(r.wave) r.wave.setAttribute("transform","translate(0 "+(up/a.size*128)+")");
  if(r.joey) {
    const peek=beat*4+altitude*11-pose.crouch*3;
    r.joey.setAttribute("transform","translate(0 "+(-peek)+") rotate("+(-5*beat)+")");
  }
  if(r.neck) {
    const reach=a.cue==="shanGiraffe", bird=gait==="rooster"||gait==="duck";
    const tilt=reach?19:bird?-19:gait==="fish"?0:gait==="turtle"?12:gait==="horse"?-9:-28;
    const distance=bird?5 : gait==="fish"?-9 : 0;
    const neckHeight=reach?1+.28*beat:1;
    r.crown?.setAttribute("transform","scale(1 "+1/neckHeight+")");
    r.neck.setAttribute("transform","translate("+(gait==="fish"?distance*beat:0)+" "+(gait==="fish"?0:distance*beat)+") rotate("+tilt*beat+") scale(1 "+neckHeight+")");
  }
  if(r.ankle&&a.cue==="shanFlamingo") {
    const fold=clamp(beat*1.7);
    r.ankle.setAttribute("transform","rotate("+49*fold+") scale(1 "+(1-.34*fold)+")");
  }
  for(const plume of r.plumes) {
    const i=Number(plume.dataset.plume);
    plume.setAttribute("transform","rotate("+(i*(beat*7-2.7))+") scale(1 "+(.83+.26*beat)+")");
  }
  if(a.cue==="shanAlligator") r.jaw?.setAttribute("transform","rotate("+(-31*beat)+")");
  if(a.cue==="shanPanther"||a.cue==="shanTiger") {
    const stretch=a.cue==="shanTiger"?beat:beat*.74;
    for(const leg of r.legs) leg.setAttribute("transform","rotate("+stretch*26+")");
  }
  if(r.special) {
    const fade=clamp(Math.min(t-.06,.85-t)*7);
    r.special.setAttribute("transform","scale("+fade+")");
  }
}

// Positions, headings and gait state live outside React. Only visible animals
// need joint updates. Picking uses the same centre that was last painted.
export function wildlife(field:HTMLElement,reduced:MediaQueryList) {
  const school=bindSchool(field);
  const cast=animals.map((a,i)=>inhabit(field,a,i));
  const byAnimal=new Map(cast.map(r=>[r.a,r] as const));
  const bubble=field.querySelector<HTMLElement>(".sf-bubble")!;
  const sound=createTouchAudio();
  let audible=false;
  let chase: {actor:Resident; goal:Point}|undefined;
  let frame=0, last=0, far=false, paused=false, chosen:Animal|null=null;
  for(const r of cast) paint(r,null,true);

  function clearBubble() {
    chase=undefined;
    bubble.hidden=true;
    sound.stop();
  }
  function catchBubble() {
    if(!chase) return;
    const {actor}=chase;
    chase=undefined;
    bubble.dataset.caught="true";
    if(audible) sound.play("pop");
    if(!reduced.matches) hello(actor);
  }

  function tick(now:number) {
    frame=0;
    if(reduced.matches||document.hidden||paused) return;
    const interval=far?1000/16:1000/40;
    if(now-last>=interval-1) {
      const dt=last?Math.min((now-last)*.001,.095):0;
      last=now;
      school.tick(dt,far);
      for(const r of cast) {
        if(!r.near) continue;
        const step=advance(r,dt);
        if(chase?.actor===r && !r.trip) catchBubble();
        if(step||r.fresh||r.clock-r.last>(far ? .36 : .083)) {
          paint(r,step);
          r.fresh=false;
          r.last=r.clock;
        }
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    if(reduced.matches) {
      clearBubble();
      school.rest();
      for(const r of cast) {
        r.trip=null; r.gesture=false;
        r.button.dataset.motion="idle";
        r.clock=0;
        paint(r,r.a===chosen?greet(r.a,r.position,.46):null,true);
      }
    } else if(!document.hidden&&!paused) frame=requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange",sync);
  reduced.addEventListener("change",sync);
  sync();
  return {
    swim() { if(!reduced.matches) school.swim(); },
    view(camera:Camera, screen:Screen) {
      school.view(camera,screen);
      far=camera.scale<.35;
      for(const r of cast) {
        const {a}=r;
        const visible=Math.abs(camera.x-a.x)<screen.width/(2*camera.scale)+a.dx+a.size &&
          Math.abs(camera.y-a.y)<screen.height/(2*camera.scale)+a.dy+a.size;
        if(visible&&!r.near) r.fresh=true;
        r.near=visible;
      }
    },
    hit(p:Point,scale:number) {
      // Direct taps on a fish belong to the lake activity even when the
      // swan's minimum touch radius extends over the school in overview.
      if(school.hit(p)) return undefined;
      return animalAt(p,scale,a=>byAnimal.get(a)!.center);
    },
    catchAt(p:Point,scale:number) {
      if(!chase || Math.hypot(p.x-chase.goal.x,p.y-chase.goal.y)>Math.max(38,25/scale)) return;
      const current=chase;
      return () => { if (chase===current) catchBubble(); };
    },
    select(a:Animal|null) {
      clearBubble();
      if(reduced.matches&&chosen) paint(byAnimal.get(chosen)!,null);
      chosen=a;
      if(!a) return;
      const r=byAnimal.get(a)!;
      if(reduced.matches) paint(r,greet(a,r.position,.46));
      else hello(r);
    },
    call(target?:Point) {
      if(!chosen) return;
      const r=byAnimal.get(chosen)!;
      move(r,target);
      const trip=r.trip!;
      const p=locate(chosen,trip.to);
      const goal={ x:p.x+trip.to.direction*chosen.size*.27, y:p.y-chosen.size*.09 };
      chase={actor:r,goal};
      bubble.style.left=goal.x+"px";
      bubble.style.top=goal.y+"px";
      bubble.hidden=false;
      bubble.dataset.caught="false";
      if(reduced.matches) {
        paint(r,advance(r,trip.duration),true);
        catchBubble();
      } else if(audible) sound.play("bubble");
    },
    mute(value:boolean) { audible=!value; if(value) sound.stop(); },
    pause(value:boolean) { paused=value; if(value) sound.stop(); sync(); },
    dispose() {
      cancelAnimationFrame(frame);
      sound.dispose();
      document.removeEventListener("visibilitychange",sync);
      reduced.removeEventListener("change",sync);
    },
  };
}
