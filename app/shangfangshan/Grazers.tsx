import { useId } from "react";
import { Eyes, Joint, Muzzle, Shade, Smile } from "../animals/Details";
import { Legs } from "./Mammals";

const cream = "#fff5df";
const grazingCoats = {
  shanGiraffe:["#ffe879","#f9ab38","#ae5526"],
  shanAlpaca:["#fffef6","#e9c898","#a66141"],
  shanBharal:["#c2c6c6","#81889a","#454459"],
  shanMilu:["#dbad77","#995132","#64362c"],
  shanDeer:["#ffc773","#d47a3d","#8d4525"],
};
type GrazerId=keyof typeof grazingCoats;

function Headgear({ id, hue, mark }: {id: GrazerId; hue: string; mark: string}) {
  return [-1,1].map(s=><g key={s} transform={"scale("+s+" 1)"}>
    <Joint part="ear" x={18} y={-12}>
      {id==="shanAlpaca" ? <>
        <path d="M-6 6Q-10-16 3-29Q15-12 5 7" fill="#e5b784"/>
        <path d="M-2 1Q-3-12 3-21Q8-8 3 0Z" fill="#ff978a"/>
      </> : <>
        <path d="M-4 2Q5-17 24-11Q24 9 3 9" fill={hue}/>
        <path d="M3 3Q9-6 18-7Q13 4 3 3" fill="#ffb190"/>
      </>}
    </Joint>
    {id==="shanGiraffe" && <>
      <path d="M11-17L15-33" stroke={mark} strokeWidth="7"/>
      <circle cx="15" cy="-33" r="7" fill={mark}/>
    </>}
    {id==="shanDeer" && <path d="M10-16Q21-25 18-42M18-29L28-36M14-21L9-32" stroke={mark} strokeWidth="4.6" fill="none"/>}
    {id==="shanMilu" && <g stroke={mark} strokeWidth="4.6" fill="none">
      <path d="M12-15Q19-28 13-45M16-29Q25-31 28-44M16-37Q22-39 21-45M14-21Q28-22 35-34"/>
    </g>}
    {id==="shanBharal" && <>
      <path fill={mark} d="M8-10C7-36 32-47 49-35Q68-19 43-6Q54-22 39-26Q24-30 23-10Z"/>
      <path fill="none" d="M15-29L22-25M24-36L29-30M35-37L37-31M46-34L45-30" stroke="#a28b7d" strokeWidth="3"/>
    </>}
  </g>);
}

export function Grazer({ id }: { id: GrazerId }) {
  const uid=useId(), skin="url(#"+uid+")";
  const tall=id==="shanGiraffe", wool=id==="shanAlpaca", ram=id==="shanBharal", milu=id==="shanMilu";
  const [light,hue,mark]=grazingCoats[id];
  const base=tall?85:76;
  return <>
    <defs><Shade id={uid} light={light} dark={hue}/></defs>
    <Joint part="tail" x={99} y={base-11}>
      {tall||milu ? <>
        <path d="M-3 2Q14-2 15 22" fill="none" stroke={hue} strokeWidth={milu?8:4.5}/>
        <path fill={mark} d={milu?"M15 9Q26 18 19 39L16 35L11 43Q5 28 15 9":"M15 13Q23 19 22 30L18 27L17 34Q6 21 15 13"}/>
      </> : <path d="M-6 4Q10-15 17-8C17-1 11 9-2 11" fill={cream}/>}
    </Joint>
    <Legs color={ram?mark:hue} far={tall?"#dc8432":wool?"#c79868":mark} hoof sock={tall?"#ffcb53":cream}/>
    <g transform={tall?"translate(0 17) scale(1 .84)":undefined}>
      <path fill={skin} d="M34 72Q36 49 70 59Q109 48 108 76Q111 94 90 89Q75 85 56 91Q28 98 34 72"/>
      <path fill={cream} d="M47 84Q73 89 94 82L88 90Q68 87 58 93L51 94Z"/>
      {ram && <path d="M41 66L63 78Q79 81 99 74L95 82Q72 87 53 83L45 93L36 85Z" fill={mark}/>}
      {wool && [43,55,68,81,93,99].map((x,i)=><g key={x} fill="#fff9e7">
        <circle cx={x} cy={63+i%2*4} r="11"/><circle cx={x-2} cy={82-i%2*3} r="11"/>
        <path fill="#f6dfbc" d={"M"+(x-5)+" "+(66+i%2*4)+"q4 3 10-1q-4 8-10 1"}/>
      </g>)}
      {(tall||id==="shanDeer") && [[56,66],[69,63],[84,67],[96,62],[61,79],[77,78],[92,80],[103,73]].map(([x,y],i)=>
        tall?<path key={i} transform={"translate("+x+" "+y+")"} d="M-5-3L1-6L6-2L4 5L-3 4L-6 0Z" fill={mark}/>
          : <ellipse key={i} cx={x} cy={y} rx={i%2?3.8:2.7} ry="2.7" fill={cream}/>)}
    </g>
    <g transform={"translate(44 "+base+")"}><g data-neck="">
      {tall&&<path d="M10 0L19-13L14-16L17-21L12-24L13-32L7-34L8-41L3-44L1-54L-12-56Z" fill={mark}/>}
      {wool ? <path d="M-17 7Q-27 1-21-8Q-29-15-22-23Q-30-29-22-37L2-39Q11-34 6-25Q15-22 10-12Q21-9 14 6Q3 20-17 7" fill="#fff8e3"/>
        : <path d={tall?"M-9 1L-23-56L-8-57L16-5Q14 8 4 9Q-9 9-9 1":"M-12 3L-20-33L2-35L16-2Q19 12 1 13Q-13 12-12 3"} fill={skin}/>}
      {ram&&<path d="M-12-13L3-4L13 3L2 14Q-12 14-12-13" fill={mark}/>}
      {tall&&<path fill={mark} d="M-18-38L-8-39L-5-30L-13-28ZM-6-25L1-30L5-20L-5-18ZM-14-19L-8-16L-8-7L-11-8ZM1-13L10-13L12-6L4-4Z"/>}
      <g transform={tall?"translate(-15 -55) scale(.72)":wool?"translate(-8 -35) scale(.86)":ram?"translate(0 -26) scale(.94)":"translate(-6 -28)"}><g data-crown={tall?"tall":undefined}><g data-joint="head">
        <Headgear id={id} hue={hue} mark={mark}/>
        <path fill={skin} d={milu||ram?"M-28-4Q-28-26 0-24Q28-25 28-4Q27 11 17 23Q0 40-17 23Q-28 10-28-4":"M-29-2C-29-35 29-34 29-2Q32 29 0 29Q-32 29-29-2"}/>
        {wool ? <path fill="#fffdf4" d="M-26-7C-39-19-25-28-17-26Q-11-36-1-30Q14-35 20-23C34-25 33-7 22-8Q17-2 9-9Q-2-1-9-9Q-20-2-26-7"/>
          : ram ? <path fill={mark} d="M-13-21Q0-28 13-21L5-9L0 12L-5-9Z"/>
          : <path d="M-11-21Q-7-29 3-27L0-24L11-26Q10-18-4-16L-2-20Z" fill={mark}/>}
        {id==="shanDeer"&&<path d="M-22-6Q-16-15-8-7M8-7Q16-15 22-6" fill="none" stroke={cream} strokeWidth="3"/>}
        <Eyes gap={14} size={.94}/>
        {wool ? <Muzzle y={12} size={.94}/> : <>
          <ellipse cy={milu?21:17} rx={tall?21:ram?14:16} ry={milu?14:12} fill={ram?cream:"#ffdda6"}/>
          {tall ? <path d="M-8 12l2 1M8 12l-2 1" stroke="#84492a" strokeWidth="3.2"/>
            : <path transform={milu?"translate(0 3) scale(1.32 1)":undefined} fill="#49292a" d="M-7 10Q0 6 7 10Q8 14 0 17Q-8 14-7 10"/>}
          <Smile y={milu?23:19} size={.76}/>
        </>}
        {!ram&&<g transform="translate(0 21)"><g data-snack="" transform="scale(0)">
          <path d="M0 0Q-14 11-36 13" fill="none" stroke="#479439" strokeWidth="3"/>
          <path d="M-11 7Q-16-9-33-6Q-32 5-11 7M-17 9Q-33 2-45 8Q-41 21-17 9" fill="#64bd3f"/>
          <path d="M-9 5Q-27 10-30 25Q-15 23-9 5" fill="#97d630"/>
        </g></g>}
      </g></g></g>
    </g></g>
  </>;
}
