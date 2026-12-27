import { cubLandmarks } from "./cubs";
import { bloom, gradient, oval, path, place, stroke, type Brush } from "./paint";
import type { View } from "../valley/motion";

function honeyPot(c: Brush) {
  oval(c, 0, 0, 25, 3.4, "#28243148");
  path(c, "M-14-30C-13-23-25-19-18-6Q-16 1 0 0T18-6C24-19 14-22 14-30Z",
    gradient(c,-30,0,"#ffd278","#e88530","#ad4726"));
  path(c,"M-19-18Q0-12 19-18V-8Q0-3-19-8Z","#ffe6a4");
  path(c,"M0-13C-5-19-10-11 0-7C10-11 5-19 0-13Z","#ce592c");
  oval(c,0,-27,18,5,"#843d25");
  oval(c,0,-30,18,5.6,"#ffdc8e");
  oval(c,0,-30,15,4,"#9a4924");
  oval(c,0,-29,14,3,"#ffc529");
  path(c,"M-14-30Q-10-32-4-28Q10-30 14-30L12-24Q8-21 6-25Q3-26 3-20Q0-15-3-20C-3-25-7-27-8-23Q-12-18-13-24Z","#ffb609");
  stroke(c,"M-11-25Q-11-30-6-29M-1-22L-1-21","#fff797",1.7);
}

function hive(c: Brush) {
  stroke(c,"M0-19V-56","#81512d",3);
  for (let i = 0; i < 5; i++) {
    const y = i * 7 - 14, r = [12,17,20,19,14][i];
    oval(c,0,y+1,r,7,"#c56c21");
    oval(c,0,y,r,6,gradient(c,y-6,y+5,"#fff08c","#ffb735","#e48a1f"));
  }
  oval(c,-4,3,6.4,7.5,"#ffc84e");
  oval(c,-4,4,5.6,6.6,"#66322a");
  for (const [x,y] of [[25,-9],[-28,11]]) {
    oval(c,x-1,y-3,3,2,"#fafad4",.69);
    oval(c,x+2,y-3,2.8,1.65,"#defff5",-.9);
    oval(c,x,y,4.5,3,"#532d25");
    oval(c,x,y,1.7,3,"#ffc83d");
  }
}

function bamboo(c: Brush, length: number, r: number, night: boolean) {
  const green = night ? ["#14524c","#28815f","#70b26b","#beda82"] : ["#32764c","#68a93a","#a8cf46","#e3ef8a"];
  const g = c.createLinearGradient(-r,0,r,0);
  g.addColorStop(0,green[0]); g.addColorStop(.32,green[1]); g.addColorStop(.78,green[2]); g.addColorStop(1,green[1]);
  const spacing = r * 4.25;
  c.fillStyle = g;
  c.fillRect(-r,-length,2*r,length);
  for (let i = 0; i < length / spacing; i++) {
    const y = -i*spacing;
    oval(c,0,y,r*1.1,r*.22,green[0]);
    oval(c,0,y-r*.11,r*1.08,r*.14,green[3]);
    if (i > 0) oval(c,0,y-r*.21,r*.98,r*.135,g);
    stroke(c,`M${.54*r} ${y-r}v${-spacing*.54}`,"#fffbd551",r*.15);
    if (i % 2 === 1 || i === 0) continue;
    place(c,0,y,r,() => {
      if (i%4) c.scale(-1,1);
      stroke(c,"M0 0Q1.5-2 5-2.7",green[0],.22);
      for (let j=0; j<7; j++) {
        place(c,1.34+j*.56,-1.22-j*.25,1,()=>{
          path(c,"M0 0Q1.5-1 3.5-.17Q1.2.56 0 0",green[j%3]);
          path(c,"M0 0L3.5-.17Q1.2.56 0 0","#fff9b924");
        },j%2 ? .4+j*.05 : -.84+j*.055);
      }
    });
  }
}

function oak(c: Brush, length: number, night: boolean) {
  const dark = night ? "#52363a" : "#87402a";
  const warm = night ? "#90574a" : "#d68742";
  const side = c.createLinearGradient(-22,0,25,0);
  side.addColorStop(0,dark); side.addColorStop(.7,warm); side.addColorStop(1,night ? "#bd7851" : "#ffb654");
  const limb = -length * .72;
  const trunk = `M-46 1Q-21-14-23-61L-20 ${limb+14}L-66 ${limb-35}L-60 ${limb-42}L-18 ${limb-9}L-27 ${-length}
    H22L15 ${limb+4}C59 ${limb-16} 78 ${limb-37} 140 ${limb-35}
    Q126 ${limb-26} 106 ${limb-24}C76 ${limb-21} 56 ${limb+9} 21 ${limb+20}
    Q13-10 41 2Q29 6 16-2Q-2 8-12 3L-18 8L-21 1Z`;
  path(c,trunk,side);
  stroke(c,`M14-21Q6-71 11 ${limb+7}L8 ${limb-27}M-20-9Q-8-31-13-55T-10 ${limb}`,"#351d324a",3.7);
  stroke(c,"M-6-3Q1-9-2-25M17-4Q13-9 12-12","#ffcf8d60",2.7);
  oval(c,-2,-63,8,15,"#542d3259",-.27);
  oval(c,-1,-63,4,10,warm,-.27);
  oval(c,0,-63,2,5,dark,-.27);
  place(c,116,limb+21,.94,()=>hive(c));
  const leaf = night ? ["#173e3c","#23584d","#357852","#78a15e"] : ["#307642","#559c3c","#88c345","#bbde59"];
  for (const [x,y,r] of [[-62,-14,41],[-14,-39,47],[120,-56,32],[76,-49,35],[25,-48,48],[-36,-8,31],[44,-39,24]]) {
    const cy = limb+y;
    for (let i=0;i<7;i++){
      const a = i*.93;
      const dx = x+Math.cos(a)*r*.59, dy = cy+Math.sin(a)*r*.44;
      oval(c,dx,dy,r*.66,r*.59,leaf[0]);
      oval(c,dx,dy-r*.15,r*.62,r*.52,leaf[1]);
      oval(c,dx+2,dy-r*.23,r*.5,r*.42,leaf[2]);
      oval(c,dx+2,dy-r*.5,r*.16,r*.068,leaf[3],-.41);
    }
  }
}

function shoot(c: Brush) {
  path(c,"M-10 0Q-10-20 1-37Q12-17 10 0Q0 5-10 0Z","#d5cf5d");
  path(c,"M-2-27Q-7-37-3-43L1-35Q8-42 7-39L4-28Z","#6b9630");
  for (let i=0; i<3; i++) {
    place(c,0,-8*i,1-.16*i,()=>{
      path(c,"M-10 0Q-13-7-10-15Q-5-7 9-5L10 0Q0 4-10 0Z","#629637");
      path(c,"M-10 0Q4-3 10-16Q12-7 10 0Q3 4-10 0Z","#93b946");
      stroke(c,"M9-11Q4-4-2-3","#dcea76",1.4);
    });
  }
}

function stump(c: Brush, night: boolean) {
  const wood = night ? "#99553b" : "#bd6b32";
  path(c,"M-33 0Q-26-6-25-33H25Q25-5 32 0L21-1Q0 8-20 0Z",wood);
  stroke(c,"M-18-3L-16-27M-9-17L-8-8M5-25L7-1M17-2L16-10","#5a2b305e",3);
  oval(c,0,-32,26,10,"#754329");
  oval(c,0,-33,23,8,"#f2be7a");
  oval(c,0,-33,17,5.3,"#c7894d");
  oval(c,0,-33,14,4,"#ffcf8b");
  oval(c,1,-33,6,2.2,wood);
  path(c,"M8-25Q20-26 23-33Q34-31 28-16Q22-12 20-20Q10-15 8-25Z",night?"#669846":"#98bd3a");
}

// The distant tree line scrolls behind this fixed plane. The paw positions,
// tap targets and props all use the same origin in viewport pixels.
export function paintWoods(c: Brush, front: Brush, view: View, w: number, horizon: number, night: boolean, panda: boolean) {
  const { width, height: h, floor } = view;
  const { u, base, trunkX, jarX, jarY } = cubLandmarks(view);
  const span = h - horizon, margin = (w - width) / 2;
  let seed = panda ? 75 : 175;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pick = (day: string, dusk: string) => night ? dusk : day;
  const dark = pick("#35835a", "#154d46");
  const light = pick("#91c844","#478762");
  const moss = pick("#d1e76a","#83ae63");
  const ground = panda
    ? [pick("#79bf60","#397b62"),pick("#b6df71","#629867"),pick("#50ad63","#245948")]
    : [pick("#a1cb50","#648146"),pick("#dfdf73","#948b53"),pick("#86c24a","#365945")];
  c.fillStyle = gradient(c,horizon,h,...ground);
  c.fillRect(0,horizon-1,w,h);
  // A broad patch of sunlight on the grass, without a path down the middle.
  const lightPool = c.createRadialGradient(w*.5,horizon+span*.43,1,w*.5,horizon+span*.43,Math.max(w,span)*.56);
  lightPool.addColorStop(0,panda?"#e0f99342":"#ffdb8254");
  lightPool.addColorStop(1,"#ffeb9000");
  c.fillStyle = lightPool;
  c.fillRect(0,horizon,w,span);
  for (let i=0;i<93;i++){
    const x=random()*w, f=random(), y=horizon+span*f;
    const s=u*(.4+f*.66);
    oval(c,x,y,random()*9*s+s,1*s,i%2?"#ffffbb32":"#204d3830");
    if (i%4===0) place(c,x,y,s,()=>path(c,"M-2 0Q-3-5-7-6Q-3-6 0-3Q1-7 5-8L2 0Z","#23562d5c"));
  }
  for(const side of [-1,1]){
    const edge = side === 1 ? w : 0;
    for(let i=0;i<(panda ? 10 : 6);i++){
      const x=edge-side*w*(i*.023+random()*.021), y=horizon+random()*span*.095;
      const s=(.45+random()*.4)*u;
      place(c,x,y,s,()=>{
        if(panda) {
          c.globalAlpha = .68 + .26 * random();
          bamboo(c,y/s*1.45,5.8+random()*3,night);
        }
        else {
          stroke(c,"M0 0V-164",pick("#845134","#493644"),17);
          for (let j=0;j<4;j++){
            const b = j*30;
            path(c,`M0 ${b-211}Q-14 ${b-168} ${-36-j*4} ${b-149}Q0 ${b-139} ${36+j*4} ${b-149}Q19 ${b-161} 0 ${b-211}`,j%2?dark:pick("#429c4b","#246052"));
          }
        }
      },(random()-.5)*.36);
    }
    for(let j=0;j<16;j++){
      const x=edge-side*w*j*.021, y=horizon+span*.052+Math.sin(j)*6*u;
      const r=u*(9+random()*12);
      oval(c,x,y,r,r*.61,dark);
      oval(c,x,y-r*.21,r*.96,r*.57,light);
      oval(c,x+r*.1,y-r*.52,r*.35,r*.09,moss,-.35);
      if(j%2===0) {
        oval(c,x-r*.31,y-r*.62,r*.17,r*.076,moss,.55);
        oval(c,x+r*.55,y-r*.23,r*.11,r*.055,moss,-.42);
      }
    }
  }
  const plants = (ctx: Brush, x: number, y: number, s: number, flowers=false) => {
    place(ctx,x,y,s,()=>{
      for (let i=0;i<10;i++){
        place(ctx,0,0,.55+random()*.67,()=>{
          path(ctx,"M0 0Q-8-9 1-22Q7-11 0 0Z",i%2?dark:light);
          path(ctx,"M0 0L1-22Q7-11 0 0Z",i%2?light:moss);
        },(i-5)*.29);
      }
      if (flowers) for (let i=0;i<3;i++) bloom(ctx,9*(i-1),i===1?-15:-8,i===1?3.4:2.6,i===1?"#ffac8f":"#ffeda4");
    });
  };
  const rock = (x: number,y: number,s: number) => place(c,x,y,s,()=>{
    oval(c,0,0,33,5,"#163f3c43");
    path(c,"M-30 0Q-30-21-12-24L11-23Q27-19 29-1Q10 5-30 0Z",pick("#7c9990","#496575"));
    path(c,"M-30 0Q-30-21-12-24L9-23Q2-18 1-8L-9-1Z",pick("#a9b9a4","#718b8a"));
    path(c,"M-28-12Q-29-28-7-27Q16-30 21-18Q15-13 9-16Q3-11-6-16Q-14-11-20-14Q-25-7-28-12",light);
  });
  c.save();
  c.translate(margin,0);
  for (const side of [-1,1]) {
    const x=side<0?0:width;
    for(let i=0;i<8;i++){
      const farX = x-side*(.044*i)*width;
      const y = horizon + span*(.099+.02*Math.cos(i));
      plants(c,farX,y,u*(.38+random()*.4),i%3===2);
    }
  }
  oval(c,trunkX,base,51*u,8*u,"#142e294f");
  place(c,trunkX,base,u,()=>{
    if (panda) {
      place(c,-20,0,1,()=>bamboo(c,base/u*1.25,8,night),-.12);
      bamboo(c,base/u*1.12,12.4,night);
    } else oak(c,base/u,night);
  });
  if (panda) {
    rock(width*.875,jarY-20*u,u*1.1);
    rock(width*.922,jarY-12*u,u*.67);
    rock(trunkX-19*u,base+4*u,u*.58);
    for(const [x,y,k] of [[.89,0,1.38],[.82,8,.91],[.94,6,.68],[.071,6,1.04]]) {
      oval(c,x*width,jarY+y*u,14*u*k,3*u*k,"#1f473a56");
      place(c,x*width,jarY+y*u,u*k,()=>shoot(c),x<.9?-.13:.17);
    }
    place(c,width*.953,horizon+span*.3,u,()=>bamboo(c,h/u,10,night),.07);
    plants(c,width*.957,horizon+span*.3+3*u,.85*u);
  } else {
    const stumpY = horizon + span*.275;
    oval(c,width*.87,stumpY,38*u,5*u,"#19382840");
    place(c,width*.87,stumpY,u,()=>stump(c,night));
    plants(c,width*.87+22*u,stumpY+4*u,u,true);
    place(c,jarX,jarY,u,()=>honeyPot(c));
  }
  plants(c,trunkX-18*u,base+6*u,u*.9,!panda);
  plants(c,trunkX+16*u,base+4*u,u*.49);
  plants(c,width*.95,jarY+13*u,u,!panda);
  for(let i=0;i<10;i++) {
    const x=random()*width;
    const y=horizon+span*(.14+random()*.73);
    if (Math.abs(x - width*.5)<width*.26 || Math.abs(y-base)<u*34) continue;
    if (Math.abs(x-trunkX)<u*42 || (x>width*.75 && y<horizon+span*.35)) continue;
    plants(c,x,y,u*.4,i%3===0);
  }
  if (night) for(let i=0;i<30;i++){
    const x=random()*width,y=horizon+span*(random()*.72-.16), r=(.4+random()*.65)*u;
    oval(c,x,y,r*4,r*4,"#ffed7c13"); oval(c,x,y,r,r,"#fffab7ac");
  }
  c.restore();
  for (let i=0; i<=40;i++) {
    const f=i/40;
    const y=Math.max(floor+23*u,h+4*u-43*u*Math.pow(2*f-1,4));
    oval(front,w*f,y+18*u,38*u+w*.02,27*u,dark);
    if (Math.abs(f-.5)>.255) plants(front,w*f,y,u*(.9+random()*.7),!panda&&i%3===0);
  }
}
