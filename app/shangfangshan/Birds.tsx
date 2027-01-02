import { useId } from "react";
import { Eye, Eyes, Joint, Shade } from "../animals/Details";
import { WalkingLeg } from "../animals/WalkingLeg";
import type { Species } from "./park";

const white = "#fffef2", ink = "#2e293f";
function Feet({ long, color, length }: { long?: boolean; color: string; length: number }) {
  return [0,1].map(i=><g transform={"translate("+(i?72:55)+" "+(long?74:90)+")"} key={i}>
    <g data-balance={i}>
      <WalkingLeg part={i?"front":"back"} x={0} y={0} length={length-i*2} upper={long?3:4.6}
        lower={long?2:3.5} index={i} coat={color}>
        <path d="M2 0Q-3-2-13 4M1 0L-5 6M2 0L6 3" fill="none" stroke={color} strokeWidth="3.5"/>
      </WalkingLeg>
    </g>
  </g>);
}

export function MarshBird({ id }: { id: Species }) {
  const pink=id==="shanFlamingo", swan=id==="shanSwan", crane=!pink&&!swan;
  const uid=useId(), body="url(#"+uid+")", feather="url(#"+uid+"-wing)";
  const shade=pink?"#ef4870":"#94b7d7", light=pink?"#ffc2b4":white;
  const neck=crane?"M60 64Q49 46 53 19":swan?"M53 80C-8 81 88 20 38 17":"M58 69C-10 46 83 37 43 20";
  return <>
    <defs>
      <Shade id={uid} light={light} dark={pink?"#ff628d":"#cadff1"}/>
      <Shade id={uid+"-wing"} light={pink?"#ff9c94":white} dark={pink?"#e32f68":"#a4cae4"}/>
    </defs>
    {!swan && <Feet long color={pink?"#bc4351":"#393556"} length={42}/>}
    <Joint part="tail" x={90} y={swan?75:66}>
      <path d={crane?"M-15-8L19-4L35 12L26 11L32 19Q2 25-15 7Z":"M-15-8Q14-6 30-23L27-13L34-15Q31 11-3 16Z"} fill={swan?white:ink}/>
    </Joint>
    <path d={swan?"M23 82C25 54 68 54 99 66L121 70Q109 104 63 103Q18 102 23 82":
      "M38 70Q40 45 72 47C96 46 108 61 112 75Q102 88 69 87Q40 88 38 70"} fill={body}/>
    <g transform="translate(57 72)"><g data-neck=""><g transform="translate(-57 -72)">
      <path d={neck} stroke={crane?ink:shade} strokeWidth={swan?18:15} fill="none"/>
      <path d={neck} stroke={light} strokeWidth={crane?5:swan?14:11} transform={crane?"translate(6 0)":"translate(-2 -1)"} fill="none"/>
      <g transform={crane?"translate(48 20)":swan?"translate(36 19)":"translate(38 21)"}><g data-joint="head">
        {crane ? <>
          <path fill={ink} d="M-17 1Q-15-16 2-16Q20-13 13 4L8 22L1 21Q1 14-8 11Q-17 8-17 1Z"/>
          <path d="M-13-7Q-5-23 14-12Q23-3 12 14L11 6Q8-9-13-7" fill={white}/>
          <path d="M-14-9Q-6-23 11-15Q10-9-14-9" fill="#fa3d40"/>
          <g transform="translate(-12 1)"><g data-joint="lowerBeak">
            <path d="M0 5L-35 5L1-2Z" fill="#445847"/>
          </g></g>
          <path d="M-14-4L-47 6L-12 2Z" fill="#95a447"/>
          <ellipse cx="-3" rx="7.3" ry="7.7" fill="#ffd974"/>
          <Eye x={-3} size={.9}/>
        </> : <>
          <path d="M-19 1Q-19-18 0-18C23-18 27 13 5 17Q-20 18-19 1" fill={body}/>
          {pink ? <>
            <path fill="#fff4db" d="M-14 1Q-37-4-34 15L-25 19Q-22 12-11 10Z"/>
            <path d="M-34 11Q-35 23-20 30L-22 21L-19 15Z" fill={ink}/>
            <path fill="none" d="M-13 8Q-27 5-26 17" stroke="#a16a62" strokeWidth="1.7"/>
          </> : <>
            <path fill={ink} d="M-17-4Q-26 2-17 11L-2-1Q-6-4-17-4Z"/>
            <g transform="translate(-15 7)"><g data-joint="lowerBeak">
              <path fill="#d65619" d="M-1-3Q-26 8-20 11L0 6Z"/>
            </g></g>
            <path fill="#ff9823" d="M-18 2Q-24 3-35 15Q-24 16-13 10Z"/>
            <path fill={ink} d="M-35 15L-31 11L-30 15Z"/>
            <circle cx="-17" r="4.5" fill={ink}/>
          </>}
          <Eye x={-4} y={-1} size={.95}/>
          <ellipse cx="6" cy="7" rx="5.2" ry="2.6" fill={pink?"#ef4f75":"#ff9a7c"}/>
          <path d="M-3-12Q3-15 8-10" fill="none" stroke={shade} strokeWidth="2"/>
        </>}
      </g></g>
    </g></g></g>
    <Joint part="wing" x={59} y={swan?71:62}>
      {crane?<path d="M-7 4C-3-20 33-21 58 10L43 6L49 11Q36 14 24 10L26 14Q5 18-7 4" fill={feather}/>
        : <path d="M-7 4C-2-17 24-16 47-28L42-16L56-21Q54-4 42-1L52-2Q41 12 29 11L36 14Q1 26-7 4" fill={feather}/>}
      <path d="M-3-2Q3-11 24-11Q20-5 8-3L18-1Q0 7-3-2" fill={light}/>
      <path d={crane?"M10 5Q24 4 31 6M22-5Q32-4 39 2":"M12 8Q27 7 37 0M29-5L42-12"} fill="none" stroke={light} strokeWidth="3"/>
    </Joint>
  </>;
}

const colors = {
  shanToucan:["#384778","#19203a","#ffc74e","#328ecb"],
  shanParrot:["#ff6550","#c6214e","#ffcd30","#267cd5"],
  shanHornbill:["#424258","#15152c","#fff7dc","#83aeaf"],
};
export function CanopyBird({ id }: { id: keyof typeof colors }) {
  const uid=useId(), body="url(#"+uid+")", gold="url(#"+uid+"-beak)";
  const [bright,shade,chest,tip]=colors[id];
  const red=id==="shanParrot", horn=id==="shanHornbill";
  return <>
    <defs><Shade id={uid} light={bright} dark={shade}/><Shade id={uid+"-beak"} light="#fff66b" dark="#ff8121"/></defs>
    <Feet color={red?"#5c4860":"#cb6320"} length={19}/>
    <Joint part="tail" x={79} y={78}>
      {red ? <>
        <path fill="#921b4b" d="M-11-4Q-1 26 39 49L31 28L47 37L20-5Z"/>
        <path fill="#2578cd" d="M4 1L36 43L20 16L41 33L21 0Z"/>
      </> : <>
        <path fill={shade} d="M-4-8L36 36L37 21L49 26L21-8Z"/>
        <path fill={horn?white:tip} d="M4 4L38 25L29 11Z"/>
      </>}
    </Joint>
    <path d="M36 61Q41 32 73 42Q108 45 103 80Q98 105 70 105Q28 102 36 61" fill={body}/>
    <path d="M39 56Q64 43 75 72Q85 111 48 96Q31 89 39 56" fill={red?bright:chest}/>
    {!red&&<path d="M44 62Q54 87 62 81Q62 73 76 66" fill="#fffbe1"/>}
    <Joint part="wing" x={77} y={61}>
      <path fill={tip} d="M-5 6Q8-27 28-2L46 29L33 25L35 33Q-2 32-5 6"/>
      <path fill={red?chest:bright} d="M-6 6Q-1-17 22-8Q33-3 38 19L25 13L24 20Q6 17-6 6"/>
      <path fill={red?bright:shade} d="M-6 5Q-8-15 10-14Q23-16 30 6L15 0L17 6Q6 0-6 5"/>
      {horn&&<path d="M19 24L26 17L36 21L31 25L32 31L22 30Z" fill={white}/>}
    </Joint>
    <g transform={red?"translate(53 37)":"translate(72 38)"}><g data-joint="head">
      <path fill={body} d="M-27 2Q-30-28-1-29C31-29 36 12 22 21Q3 34-20 17Z"/>
      {red ? <>
        <path fill="#fff3d3" d="M-25 3Q-22-17-1-14Q19-14 12 4Q8 19-11 21Z"/>
        <path d="M2-9Q8-7 10-4M1 8L7 6M-4 12L2 11" stroke="#db553f" strokeWidth="1.8"/>
        <g transform="translate(-18 11)"><g data-joint="lowerBeak">
          <path d="M5-2Q1 26-21 11L-18-7Z" fill={ink}/>
        </g></g>
        <path fill="#ffe0a1" d="M-11 1C-21-16-52-3-35 29Q-34 12-15 13Z"/>
        <path fill="#fff2c4" d="M-37 8Q-28-6-17 0Q-33 0-37 8"/>
        <path d="M-40 13L-30 15L-35 29Q-41 23-40 13Z" fill={ink}/>
      </> : horn ? <>
        <ellipse cx="-3" cy="-3" rx="14" ry="11.5" fill="#ff8355"/>
        <g transform="translate(-18 8)"><g data-joint="lowerBeak">
          <path d="M6-2Q-10 13-49 19Q-36 6 0-6Z" fill="#d97421"/>
        </g></g>
        <path fill="#db441f" d="M-12-5Q-16-30-35-28Q-48-28-53-36Q-61-9-35-8Z"/>
        <path fill="#ff9421" d="M-16-8Q-26-24-37-23L-50-27Q-47-14-16-8"/>
        <path d="M-14-9Q-51-22-68 28Q-53 11-14 7Z" fill={gold}/>
        <path d="M-40-7Q-49-1-52 5" stroke="#fff5b3" fill="none" strokeWidth="3"/>
        <path d="M-69 29Q-65 15-61 11L-55 18Z" fill="#954231"/>
      </> : <>
        <path d="M-25-1Q-9-22 4-13C19-7 15 16-7 24L-23 15Z" fill={white}/>
        <circle cx="-3" cy="-3" r="9.6" fill="#40bddc"/>
        <g transform="translate(-18 11)"><g data-joint="lowerBeak">
          <path d="M6-2Q-12 18-48 3L-39-7Z" fill="#ee651e"/>
        </g></g>
        <path d="M-14 11Q-10-15-23-17C-60-25-78 0-69 22Q-62 7-14 11Z" fill={gold}/>
        <path d="M-51-15Q-61-4-50 11Q-66 15-69 22Q-77-3-51-15" fill={ink}/>
        <path d="M-44-11Q-38-14-27-11" fill="none" stroke="#fff6a7" strokeWidth="3.5"/>
        <path d="M-53 11Q-37 7-16 10" stroke="#c95323" strokeWidth="2.4" fill="none"/>
      </>}
      <Eye x={-3} y={-3} size={1.06}/><ellipse cx="5" cy="7" rx="4.7" ry="2.4" fill="#ff9176"/>
    </g></g>
  </>;
}

export function Vulture() {
  const uid=useId(), feathers="url(#"+uid+")";
  return <>
    <defs><Shade id={uid} light="#ac7450" dark="#4d3036"/></defs>
    <Feet color="#b5712f" length={19}/>
    <Joint part="tail" x={82} y={83}>
      <path d="M-6 0L19 27L21 23L30 26L31 19L42 19L16-9Z" fill="#442d36"/>
    </Joint>
    <path d="M28 61C35 27 103 12 109 73Q106 104 65 105Q26 105 28 61" fill={feathers}/>
    <path fill="#bb8052" d="M32 59Q36 85 58 95L55 87L72 93L65 75Z"/>
    <Joint part="wing" x={68} y={51}>
      <path fill="#422a37" d="M-4 21Q-3-19 27-9Q56-5 59 46L48 40L47 50L38 45L36 52L28 47L25 52Q0 39-4 21"/>
      <path fill="#895032" d="M-6 20Q-6-29 32-9Q49 0 52 26L38 17L40 30L28 23L27 34Q6 34-6 20"/>
      <path fill="#bd8752" d="M-6 9Q1-25 29-7L41 6L28 3L32 11L17 7L18 14Q4 17-6 9"/>
    </Joint>
    <path fill="#fbac7e" d="M34 32Q42 62 32 68L69 67L49 26Z"/>
    <path fill={white} d="M33 46C12 51 19 67 30 65Q28 79 44 74Q51 88 63 71Q84 72 77 56L69 48Q57 61 33 46"/>
    <g transform="translate(38 30)"><g data-joint="head">
      <path fill="#ffcf9d" d="M-19 5Q-21-19 0-19Q23-20 21 2Q21 19-3 17L-15 13Z"/>
      <path fill="#fff3d7" d="M-19-5Q-14-27 8-19L11-24L14-19L22-20L18-14Q24-8 21 4L14-7L14-2Q5-16-19-5"/>
      <path d="M-6-8Q-1-12 6-10" stroke="#884934" strokeWidth="2" fill="none"/>
      <Eye size={1.03}/><ellipse cx="9" cy="8" rx="5" ry="2.5" fill="#f69379"/>
      <g transform="translate(-10 9)"><g data-joint="lowerBeak">
        <path d="M3 0Q-2 16-20 6V-2Z" fill="#c87831"/>
      </g></g>
      <path d="M-8 4C-17-8-43 0-29 23Q-29 10-10 11Z" fill="#ffb52e"/>
      <path fill={ink} d="M-33 12L-23 13L-29 23Z"/>
      <circle cx="-19" cy="5" r="1.8" fill="#8f5c1e"/>
    </g></g>
  </>;
}

export function Peacock() {
  return <>
    <g transform="translate(64 92)">
      {[0,10,1,9,2,8,3,7,4,6,5].map(i=><g key={i} transform={"rotate("+((i-5)*10)+")"}>
        <g data-plume={i-5}>
          <path d="M0 2Q-24-74-10-84Q0-95 10-84Q21-71 0 2Z" fill={i%2?"#0a826e":"#16aa7b"}/>
          <path d="M0-70L0 0" stroke="#59e696" strokeWidth="2"/>
          <ellipse cy="-72" rx="9" ry="12" fill="#ffc540"/>
          <ellipse cy="-71" rx="7" ry="9" fill="#1cd3de"/>
          <ellipse cy="-70" rx="5" ry="6" fill="#303580"/>
        </g>
      </g>)}
    </g>
    <Feet color="#ba5924" length={24}/>
    <ellipse cx="64" cy="83" rx="30" ry="23" fill="#1253a5"/>
    {[-1,1].map(s=><Joint key={s} part="wing" x={64+s*18} y={76} flip={s===-1}>
      <path d="M0 1Q9-12 18-1L22 19L14 16L12 23Q-3 18 0 1" fill="#0fa3bf"/>
      <path d="M4 1Q10-4 15 5L13 11Z" fill="#53e1d9"/>
    </Joint>)}
    <path d="M50 48Q59 72 46 78Q39 95 64 103Q90 93 81 78Q69 71 78 48" fill="#2575d4"/>
    <Joint part="head" x={64} y={51}>
      {[-1,0,1].map(s=><g key={s} transform={"rotate("+s*24+")"}>
        <path d="M0-12V-33" stroke={ink} strokeWidth="2.5"/>
        <ellipse cy="-34" rx="4.3" ry="6.5" fill="#24359a"/><circle cy="-36" r="3" fill="#4ce3ed"/>
      </g>)}
      <circle r="22" fill="#2685e6"/>
      <ellipse cy="4" rx="19" ry="12" fill={white}/>
      <Eyes size={.74} gap={10}/>
      <Joint part="bill" y={8}><path d="M-8-2Q0-8 8-2L0 8Z" fill="#ffa427"/></Joint>
    </Joint>
  </>;
}
