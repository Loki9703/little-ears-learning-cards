import { useId } from "react";
import { Eye, Eyes, Joint, Shade, Smile } from "../animals/Details";
import { WalkingLeg } from "../animals/WalkingLeg";

const cream = "#fff5df";
export function Legs({ color, far, sock, hoof = false, stripes = false }: {
  color: string; far: string; sock: string; hoof?: boolean; stripes?: boolean;
}) {
  return [40,81,57,99].map((x,i) => {
    const front = i % 2 === 0, near = i > 1;
    const shade = near ? color : far;
    return <WalkingLeg key={i} index={[1,0,3,2][i]} x={x} y={(near ? 85 : 80) - (hoof ? 8 : 0)}
      part={front ? "front" : "back"} length={hoof ? 37 : 26}
      upper={hoof ? 7 : 11} lower={hoof ? 5 : 8} coat={shade}>
      {stripes && <path fill="#2e293a" d={hoof?"M-6-19L6-17V-13L-6-15ZM-6-10L6-9V-5L-6-6Z":"M-9-16L8-13L-9-10M8-9L-9-6L8-4Z"}/>}
      {hoof ? <>
        <path d="M-5 -6Q0 -2 5 -5V4H-5" fill={near || stripes ? sock : far}/>
        <path fill="#543347" d="M-5 1Q1-1 5 1L6 8Q0 10-9 8Q-10 5-5 1"/>
        <path fill="#ffffff73" d="M-7 6L-4 3L0 4L-4 6Z"/>
      </> : <>
        <path d="M-10 -3Q-3-9 7 -4Q15 9 4 9H-9Q-18 8-10-3" fill={near ? sock : far}/>
        <path d="M-8 7L-7 4M-2 8V5" stroke="#40273366" strokeWidth="1.5" fill="none"/>
      </>}
    </WalkingLeg>;
  });
}

const coats = {
  shanWhite:["#fffdf6","#d2d6e4","#53526c"],
  shanTiger:["#ffba33","#e75b14","#492b33"],
  shanAmur:["#ffda78","#f18c33","#693629"],
  shanPanther:["#575870","#211d32","#292536"],
  shanPanda:["#ff9742","#b83b24","#532932"],
};
export function Hunter({ id }: { id: keyof typeof coats }) {
  const uid=useId(), skin="url(#"+uid+")";
  const [light,hue,ink]=coats[id];
  const red=id==="shanPanda", dark=id==="shanPanther", amur=id==="shanAmur";
  const tiger=!red&&!dark, white=id==="shanWhite", sock=red||dark ? ink : cream;
  const tail=red ? "M0 0C23 4 26-10 17-26S1-54 14-66" : dark ?
    "M0 0C21 14 33-9 23-24S8-49 21-59" : "M0 0C22 11 27-9 22-25T22-43";
  return <>
    <defs><Shade id={uid} light={light} dark={hue}/></defs>
    <Joint part="tail" x={95} y={84}>
      <path d={tail} fill="none" stroke={hue} strokeWidth={red?23:9}/>
      {!dark && <path d={tail} fill="none" stroke={red?"#ffaf4d":ink} strokeWidth={red?23:9}
        strokeDasharray={red?"10 10":"5 9"} strokeLinecap="butt"/>}
      {!dark&&<circle cx={red?14:22} cy={red?-66:-43} r={red?11.5:4.6} fill={red?"#ffaf4d":ink}/>}
    </Joint>
    <Legs color={red ? ink : hue} far={red||dark ? "#262033" : white ? "#aab2c5" : "#c16c28"}
      sock={sock} stripes={tiger}/>
    <path fill={skin} d="M27 78Q29 53 64 59C93 48 111 61 109 83Q108 104 87 98Q76 92 55 99Q24 110 27 78"/>
    <path d="M40 89Q64 98 90 88Q84 94 95 98Q72 94 53 101Q40 102 36 98" fill={sock}/>
    {tiger && <path d={amur ?
      "M69 58L76 84L82 55ZM87 56L94 80L99 59ZM105 65L99 85L109 78ZM105 92L91 89L99 95Z":
      "M67 58L74 79L77 56ZM81 56L87 73L89 56ZM93 57L95 68L98 59ZM101 61L92 82L105 66ZM107 70L99 86L109 79ZM105 92L91 89L99 95Z"} fill={ink}/>}
    {dark && [[83,63],[96,68],[87,78],[101,85],[72,86]].map(([x,y])=>
      <ellipse cx={x} cy={y} rx="4.2" ry="3.1" fill="none" stroke="#201d33" strokeWidth="2.5" key={x}/>)}
    <Joint part="head" x={46} y={red?54:52} angle={-3} size={dark ? .88 : 1}>
      {[-1,1].map(s=><Joint key={s} part="ear" x={s*26} y={-23} flip={s<0}>
        {red ? <>
          <path d="M-15 0C-7-25 19-26 14-4L12 12Z" fill={cream}/>
          <path d="M-6-2C-1-14 12-17 9-5L8 5Z" fill={ink}/>
        </> : <>
          <circle r="13" fill={ink}/><circle r="9.4" fill={light}/><circle r="6.5" fill={dark?"#bc899c":"#f3906a"}/>
        </>}
      </Joint>)}
      {amur&&<path fill="#fff8df" d="M-34-9L-46 2L-42 3L-47 14L-39 12L-39 21L-36 20L-26 33L-21 30L-9 39L-5 35L0 41L12 36L15 38L27 31L31 32L42 19L39 15L47 17L42 6L47 4L34-10Z"/>}
      <path fill={skin} d={red?
        "M-39 4Q-39-32 0-32Q38-32 39 5L43 13L39 12Q32 33 0 31Q-30 32-39 12L-43 13Z":
        "M-38-1Q-35-33-4-33L-9-37L5-35L11-37L9-32Q35-28 38-1L42 6L38 5L40 14L35 12C28 39-27 39-36 12L-41 15L-39 6L-42 8Z"}/>
      <path fill={dark?"#6a6276":cream} d={red ?
        "M-37 0Q-14-8-1 10Q15-8 38 0L41 9L33 9Q28 28 1 31Q-29 30-35 11L-41 12Z":
        "M-34 12Q-21 3 0 12Q19 3 34 12Q31 31 1 33Q-30 31-34 12Z"}/>
      {tiger && <>
        <path fill={ink} d={amur?"M-20-28L-10-15L-13-31L-5-33L0-13L5-33L13-30L10-14L20-28Q0-38-20-28":"M-21-28L-10-17L-13-30L-6-32L0-14L6-32L13-30L11-19L20-28Q0-37-21-28"}/>
        <path d="M-10-26H10M-8-21H8" stroke={ink} strokeWidth="3.4"/>
      </>}
      {[-1,1].map(s=><g key={s}>
        <g transform={"scale("+s+" 1)"}>
          {tiger&&<path d="M34-14L23-6L37-8L38-2L26 2L39 6L38 11L26 10L33 17L39 10Q42 2 34-14" fill={ink}/>}
          {red&&<>
            <path fill={cream} d="M4-5C7-26 27-27 33-3C27-10 15-15 4-5M26 0L37-4L40 6L32 12Z"/>
            <path fill="#9a3922" d="M10 1L20 2Q17 17 27 20Q13 21 10 1"/>
          </>}
          <ellipse cx="15" cy="1" rx="8.2" ry="8.6" fill={dark?"#ffce59":white?"#89ccf0":"#fff5da"}/>
          <path d="M10-10Q15-14 20-11" stroke={dark||red?cream:ink} strokeWidth="2.4" fill="none"/>
          <ellipse cx="24" cy="9" rx="5" ry="2.7" fill="#ff967f"/>
          {!red&&<path d="M16 15L40 12M17 18L36 22" fill="none" stroke="#fff9e4" strokeWidth="1.45"/>}
        </g>
        <Eye x={s*15} y={1} size={1.04}/>
      </g>)}
      <Joint part="bleat" y={18}>
        <path d="M-12-3Q0-7 12-3Q13 13 0 13Q-12 12-12-3" fill="#572334"/>
        <path d="M-8 9Q0 2 8 9Q0 16-8 9" fill="#ff8593"/>
        {tiger&&<path d="M-9 0L-7 6L-4 1M4 1L7 6L9 0" fill="white"/>}
      </Joint>
      <g transform="translate(0 9)">
        <path fill={dark?"#afa6b9":cream} d="M0 2C-12-8-22 7-13 10Q-4 15 0 9Q8 14 14 10C21 5 12-6 0 2"/>
        <path d="M0 5V9Q-4 14-10 10M0 9Q4 14 10 10" fill="none" stroke="#51282b" strokeWidth="1.6"/>
        <path fill="#39232b" d="M-7 1Q-7-5 0-4Q8-5 7 1Q0 10-7 1"/>
        <ellipse cx="-2" cy="-.7" rx="2.6" ry="1.3" fill="#b87867"/>
      </g>
      {red?<g transform="translate(0 20)"><g data-snack="" transform="scale(0)">
        <path d="M0 0L27 24" stroke="#809b2c" strokeWidth="5"/>
        <path d="M16 15Q15-6 40 0Q30 14 16 15M20 17Q24 30 48 27Q34 12 20 17" fill="#6db528"/>
      </g></g>:<path d="M-9 13h.1M-12 16h.1M9 13h.1M12 16h.1" stroke="#9c674b" strokeWidth="1.7"/>}
    </Joint>
  </>;
}

export function Lemur() {
  const id=useId(), fur="url(#"+id+")", dark="#322b3c";
  const tail="M-55-75C-28-99 30-80 19-32Q14-4-5 1";
  return <>
    <defs><Shade id={id} light="#d4d6e3" dark="#797a90"/></defs>
    <Joint part="tail" x={95} y={85}>
      <path d={tail} stroke="#fffff7" strokeWidth="14" fill="none"/>
      <path d={tail} stroke={dark} strokeWidth="14" strokeDasharray="1 1" pathLength="26" strokeLinecap="butt" fill="none"/>
      <circle cx="-55" cy="-75" r="7" fill={dark}/>
    </Joint>
    {[37,78,54,93].map((x,i)=>
      <WalkingLeg key={x} index={[1,0,3,2][i]} x={x} y={i<2?70:75} part={i%2?"back":"front"}
        length={39} upper={i%2?11:7} lower={4.9} coat={i<2?"#797488":"#e8e6e7"}>
        <path d="M-5-2Q-12 1-13 6L-6 5Q-6 9-2 6Q6 10 6 4V-2Z" fill={dark}/>
        <path d="M-6 5L-4 3M-1 6L0 4" stroke="#826970" strokeWidth="1.6"/>
      </WalkingLeg>)}
    <path fill={fur} d="M27 70Q34 52 63 61C100 47 107 72 100 87Q93 99 74 88L47 93Q27 92 27 70"/>
    <path fill={cream} d="M27 72L50 65Q55 84 75 88L55 91L45 100L42 94L35 96Z"/>
    <Joint part="head" x={44} y={54}>
      {[-1,1].map(s=><Joint key={s} part="ear" x={s*25} y={-12} angle={s*14} flip={s<0}>
        <path fill="#faf9f4" stroke="#a3a4b4" strokeWidth="2" d="M-7 0Q-9-17 8-22Q18-18 11 1L13 6L3 9Z"/>
        <path fill="#5a4a5c" d="M-3-1Q0-11 6-15Q12-8 6 3Z"/>
      </Joint>)}
      <path fill="#fffdf3" stroke="#9291a5" strokeWidth="1.5" d="M-32 3Q-31-25 0-25Q31-25 32 3L36 12L30 10L32 17L26 15Q17 30 0 33Q-17 30-26 15L-32 17L-30 10L-36 12Z"/>
      <path fill={fur} d="M-29-10Q-26-26-5-26L-9-30L3-27L9-29L8-25Q23-25 29-10Q9-17 0 2Q-9-17-29-10"/>
      {[-1,1].map(s=><g key={s} transform={"scale("+s+" 1)"}>
        <ellipse cx="15" cy="2" rx="12" ry="15" transform="rotate(20 15 2)" fill={dark}/>
        <ellipse cx="15" cy="1" rx="9.2" ry="9.5" fill="#ffb02d"/>
        <Eye x={15} y={1} size={1.06}/>
        <ellipse cx="25" cy="13" rx="3.4" ry="2.2" fill="#ffad8b"/>
      </g>)}
      <path fill="#595261" d="M-6 12Q0 8 6 12L12 23Q11 32 0 32Q-11 32-12 23Z"/>
      <path fill={dark} d="M-7 17Q0 12 7 17Q7 23 0 23Q-7 23-7 17"/>
      <path d="M-5 25Q0 30 5 25" stroke="#ffdad4" strokeWidth="1.8" fill="none"/>
    </Joint>
  </>;
}

export function Wolf() {
  const id=useId(), fur="url(#"+id+")", slate="#57627b";
  return <>
    <defs><Shade id={id} light="#b5cad6" dark="#707e9b"/></defs>
    <Joint part="tail" x={94} y={60}>
      <path fill={slate} d="M-7-1Q23-8 26 21L31 18L29 30L33 31L30 48Q10 43 3 22L0 26Z"/>
      <path fill="#adbccb" d="M8 8Q19 11 21 23L25 20L26 30L28 28L28 42L20 36L19 38Q12 26 8 8"/>
    </Joint>
    <Legs color="#9aabbc" far={slate} sock={cream}/>
    <path fill={fur} d="M26 75Q34 44 69 55Q105 47 109 78Q104 96 79 90Q60 98 45 100Z"/>
    <path fill={slate} d="M47 54Q65 57 83 53Q99 53 106 66L93 61L96 68L80 64L84 71L64 64L67 72L51 71Z"/>
    <path fill={cream} d="M26 58L73 63L67 75L75 77L64 86L85 89L60 96L53 103L49 99L39 105L36 97L30 99Z"/>
    <Joint part="head" x={44} y={49}>
      {[-1,1].map(s=><Joint key={s} part="ear" x={s*22} y={-14} flip={s<0}>
        <path fill={slate} d="M-16-7Q-5-24 9-32Q18-19 14 11Z"/>
        <path fill="#f3a592" d="M-6-8L6-22L10 1Z"/>
      </Joint>)}
      <path fill={fur} d="M-32-3Q-29-26-6-28L-10-32L3-29L10-31L9-27Q30-26 34-4L43 7L36 7L41 17L33 15L36 22Q10 24-9 35L-32 21L-38 22L-35 10L-41 12Z"/>
      <path fill={slate} d="M-27-14Q-12-29 15-23L5-17L15-18L-4-5L-6 5L-12-11L-17-8Z"/>
      <path fill={cream} d="M-36 12L-27-5Q-23-12-13 4L-10 11Q19-21 35 8L28 6L37 16L22 14Q5 34-11 34Z"/>
      <Eyes x={-5} gap={15} y={-1} size={.96}/>
      <path d="M-27-9L-16-10M5-10L16-13" stroke="#444660" strokeWidth="2.9"/>
      <path fill="#edf3f6" d="M-11 2Q-27 9-31 14Q-32 29-15 32Q-3 34 9 17Z"/>
      <Joint part="bleat" x={-13} y={23}>
        <path fill="#4a2631" d="M-9-4Q0 1 11-3C12 16-10 16-9-4Z"/>
        <path fill="#ff858e" d="M-6 8Q0 2 7 8Q0 17-6 8"/>
      </Joint>
      <path d="M-19 19L-18 24Q-12 29-3 20" fill="none" stroke="#372a3b" strokeWidth="2"/>
      <path fill="#312838" d="M-29 14Q-24 6-11 13Q-11 20-20 22Q-27 21-29 14"/>
      <ellipse cx="-23" cy="13.7" rx="3" ry="1.7" fill="#847585"/>
    </Joint>
  </>;
}

// The muzzle, bridge and far eye move separately as the zebra turns.
export function Zebra() {
  const id=useId(), fur="url(#"+id+")", black="#282839";
  return <>
    <defs><Shade id={id} light="#fffffa" dark="#d9dfef"/></defs>
    <Joint part="tail" x={99} y={61}>
      <path d="M0 1Q16 1 18 24" stroke={black} fill="none" strokeWidth="4.8"/>
      <path d="M3 2L7 4M12 8L14 11M16 17L17 19" stroke="white" strokeWidth="4.6"/>
      <path d="M18 19Q29 25 26 40L21 36L18 43Q10 30 18 19" fill={black}/>
    </Joint>
    <Legs color="#fdfcf5" far="#bdc6de" sock="#e7edfa" hoof stripes/>
    <g data-joint="zebraNeck">
      <path fill={black} d="M37 17L41 6L45 9L49 5L51 11L56 9L56 15L62 15L61 21L67 22L65 28L70 30L68 35L73 38L71 43L76 46L74 50L81 55L78 58L84 64L63 65Z"/>
      <path fill="#5d6075" d="M47 12Q58 15 65 36L59 28L63 41Q56 27 47 12M65 39L75 56L68 51Z"/>
      <path fill={fur} d="M27 24Q38 45 33 69L55 80L79 66C62 58 65 22 43 14Z"/>
      <path fill={black} d="M33 31Q46 29 51 21L55 27Q46 35 34 37ZM35 42Q47 41 58 32L60 38Q50 46 35 48ZM35 53Q49 52 62 43L64 49Q50 58 34 59ZM34 64Q52 61 66 54L70 60L36 72Z"/>
    </g>
    <path fill={fur} d="M32 68Q37 61 49 61Q60 60 74 63C97 55 115 65 109 83Q105 98 85 92Q70 89 52 95Q26 102 32 68"/>
    <path fill={black} d="M32 68Q39 60 54 61Q38 67 31 82ZM60 61Q41 70 36 93L42 96Q48 71 68 62ZM74 63Q57 70 53 95L59 93Q62 78 77 69Q69 78 68 92L74 91Q76 72 87 61ZM92 60Q81 72 81 92L87 93Q86 76 100 63ZM104 66Q91 79 92 93L98 93Q96 80 109 73ZM110 78Q102 82 101 92L107 87Z"/>
    <Joint part="head" x={34} y={25} size={.81} angle={7}>
      {[-1,1].map(s=><Joint key={s} part="ear" x={s*11} y={-13} angle={s*12} flip={s<0}>
        <path fill={black} d="M-6 5Q-12-11 2-22Q13-28 10-10Q9-1 4 6Z"/>
        <path fill="#f8f6ed" d="M-6 3Q-9-12 5-17Q12-8 3 7Z"/>
        <path fill="#f49388" d="M-3 3Q-5-8 5-14Q7-5 2 3Z"/>
      </Joint>)}
      <path fill={fur} d="M-22-2Q-22-24 2-22Q26-22 22 4Q21 20 1 21Q-24 17-22-2Z"/>
      <Joint part="horseBridge">
        <path fill="#fffdf7" d="M-20-10C-22 4-43 17-32 28Q-19 39-8 26L3 16L-5-8Z"/>
        <path fill={black} d="M-21-7Q-18 0-10 2L-14 4L-23 0ZM-26 5L-15 9L-28 9ZM-31 12L-20 15L-31 17Z"/>
      </Joint>
      <path fill={black} d="M-22-8Q-23-21-9-21L-16-25Q-1-24 3-21L1-26Q12-24 17-16Q21-11 22-6L18-8Q14-16 4-16Q-9-16-18-8L-17-14Z"/>
      <path fill={black} d="M-14-13Q-3-18 9-16L0-7L3-13L-8-7L-6-12ZM12-13Q7-3 3 1Q10-2 20-10ZM22-4Q15 2 5 5Q17 4 23 2ZM22 6L4 10L19 12ZM15 16L-4 13L6 20Z"/>
      <Joint part="horseEye" x={-5}>
        <Eye size={1.15}/><ellipse cx="2" cy="10" rx="5.5" ry="2.6" fill="#ff9985"/>
      </Joint>
      <Joint part="farEye" x={-11} flip><Eye size={1.08}/></Joint>
      <Joint part="horseMuzzle" x={-23} y={23} angle={-6}>
        <path fill="#484454" d="M-14-5Q-11-15 4-11Q18-7 15 6Q12 15-2 13Q-20 11-14-5"/>
        <path fill="#777385" d="M-12-3Q-9-11 2-9Q-6-8-12-3Z"/>
        <ellipse cx="-7" cy="-2" rx="2.8" ry="3.3" fill="#241d30" transform="rotate(28 -7 -2)"/>
        <Joint part="farEye" x={7}><ellipse cy="-2" rx="2.8" ry="3.3" fill="#241d30"/></Joint>
        <path d="M-9 5Q-1 11 7 4" stroke="#fff7e2" strokeWidth="1.9" fill="none"/>
      </Joint>
    </Joint>
  </>;
}

export function Kangaroo() {
  const id=useId(), coat="url(#"+id+")", belly="url(#"+id+"-belly)";
  return <>
    <defs>
      <Shade id={id} light="#ffbf70" dark="#c9602b"/>
      <Shade id={id+"-belly"} light="#fff7db" dark="#ffd38d"/>
    </defs>
    <Joint part="tail" x={88} y={92}>
      <path fill="#b95128" d="M-9 11Q8 30 39 24Q47 22 36 20Q17 16 4-9Z"/>
      <path fill={coat} d="M-9 6Q6 26 41 23Q18 19 5-12Z"/>
    </Joint>
    <Joint part="hop" x={55} y={97}>
      <path fill="#a54528" d="M-11-7L-21 11Q-47 10-45 20Q-41 24-13 21L4 4Z"/>
      <path fill="#e59450" d="M-46 19Q-43 13-35 13L-32 22Q-43 23-46 19"/>
    </Joint>
    <path fill={coat} d="M33 40Q34 57 29 76Q23 112 71 112Q109 111 95 80Q82 57 50 28Z"/>
    <path fill={belly} d="M28 43Q31 54 25 77Q23 109 56 107L74 92Q58 52 42 44Z"/>
    <Joint part="hop" x={82} y={89}>
      <path fill="#b85229" d="M-19 1Q-20 11-7 25Q-37 21-39 32Q-37 37 4 34Q14 29 12 12Z"/>
      <path fill={coat} d="M-17-7C-10-30 19-23 18-1Q17 10 8 23Q1 29-12 16Q-24 5-17-7Z"/>
      <path fill="#ffdf9f" d="M-38 32Q-37 24-18 25L-14 34Q-31 36-38 32Z"/>
      <path d="M-32 33L-30 30M-26 34L-24 30" stroke="#b36136" strokeWidth="1.5"/>
    </Joint>
    <Joint part="rabbitArm" x={35} y={52}>
      <path d="M0 2Q-2 12-14 17L-17 25" stroke="#b75a2b" strokeWidth="9" fill="none"/>
      <ellipse cx="-17" cy="25" rx="5" ry="6" fill="#783622"/>
    </Joint>
    <Joint part="rabbitArm" x={67} y={55}>
      <path d="M0 1Q9 15 2 21L-3 25" fill="none" stroke="#d87233" strokeWidth="11"/>
      <ellipse cx="-3" cy="25" rx="6" ry="5" fill="#89412b"/>
    </Joint>
    <Joint part="head" x={38} y={32}>
      {[-1,1].map(s=><Joint key={s} part="ear" x={s*12} y={-10} flip={s<0} angle={s*15}>
        <path d="M-5 7C-11-5-5-23 7-26Q14-26 11-11Q9 3 0 6Z" fill="#cf6a34"/>
        <path d="M-2 1Q-3-14 7-21Q9-10-2 1" fill="#ffb8a4"/>
        <path d="M-1-21Q4-28 10-26L12-21L7-23Z" fill="#8b422e"/>
      </Joint>)}
      <path fill={coat} d="M-25 0Q-18-21-1-19L-6-23L4-20L8-22L8-18Q23-16 25 1L29 5L24 5Q22 21-4 20C-23 22-29 13-25 0Z"/>
      <path fill="#fff2d1" d="M-26 6Q-14-2-3 5Q5 11 17 8Q13 21-12 21Q-29 21-26 6"/>
      <Eye x={-17} y={-2} size={.77}/><Eye x={6} y={-2} size={.92}/>
      <path d="M0-11Q4-15 10-12" fill="none" stroke="#954328" strokeWidth="2"/>
      <ellipse cx="13" cy="6" rx="5" ry="2.7" fill="#ff8c72"/>
      <path fill="#42232b" d="M-23 7C-22 1-9 1-10 6Q-16 17-23 7"/>
      <ellipse cx="-19" cy="5.5" rx="2.1" ry="1.1" fill="#b77459"/>
      <Smile x={-9} y={12} size={.71}/>
    </Joint>

    {/* The baby can bob behind the lip while both paws stay on the rim. */}
    <g data-pouch="">
      <path d="M20 77Q34 66 62 74Q69 75 66 86Q63 108 44 109Q22 109 19 83Z" fill="#b6582e"/>
      <path d="M21 79Q36 67 65 77Q46 104 21 79" fill="#733526"/>
      <g transform="translate(43 75)"><g data-joey="">
        {[-1,1].map(s=><g transform={"scale("+s+" 1)"} key={s}>
          <path fill="#c15a26" d="M5-6Q8-20 17-19Q22-11 12-3Z"/>
          <path fill="#ffb69d" d="M9-7Q10-15 16-17Q17-11 12-6Z"/>
        </g>)}
        <path fill="#f5a254" d="M-15 11V0Q-14-12-3-11L-6-14L2-12L6-13L6-11Q17-9 15 5L13 13Z"/>
        <ellipse cy="7" rx="9" ry="6" fill="#fff1d5"/>
        <Eyes gap={7.4} y={-1.4} size={.56}/>
        <path d="M-3 3Q0 1 3 3Q3 7 0 7Q-3 6-3 3" fill="#4a2630"/>
        <path d="M-3 8Q0 11 3 8" fill="none" stroke="#733022" strokeWidth="1.2"/>
      </g></g>
      <path fill={belly} d="M20 79Q42 96 66 78Q65 108 44 108Q24 107 20 79"/>
      <path d="M21 79Q43 96 65 78" fill="none" stroke="#d67538" strokeWidth="5.5"/>
      <path d="M21 78Q43 94 65 77" fill="none" stroke="#fff7de" strokeWidth="3.5"/>
      {[31,55].map(x=><g key={x} transform={"translate("+x+" 84)"}>
        <ellipse rx="5.1" ry="4.2" fill="#ee9349"/>
        <path d="M-1 3V1M2 3V1" stroke="#b75a2e" strokeWidth="1.15"/>
      </g>)}
    </g>
  </>;
}
