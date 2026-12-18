import { useId } from "react";
import { lambFrame, lambLegs } from "./lambMotion";
import { Collar, Eye, Eyes, Joint, Scarf, Shade, Smile } from "./Details";

function Hooves({ coat, shade, hoof, top = 81, front = 38, hind = 84 }:
  { coat: string; shade: string; hoof: string; top?: number; front?: number; hind?: number }) {
  const length = 112 - top;
  return <>
    {[front, hind, front + 18, hind + 17].map((x, i) => (
      <Joint key={i} part={i === 0 || i === 3 ? "back" : "front"} x={x} y={top + (i < 2 ? -4 : 2)}>
        <path fill={i < 2 ? shade : coat} d={`M-10 0H10L7 ${length}H-7Z`} />
        <g transform={`translate(0 ${length})`}>
          <path fill={hoof} d="M-7-5Q0-3 7-5L8 1Q9 6 3 6H-6Q-12 6-10 1Z" />
          <path fill="none" stroke="#FFFFFF" strokeOpacity=".32" strokeLinecap="round" strokeWidth="1.6" d="M-5 1L-6 3" />
        </g>
      </Joint>
    ))}
  </>;
}

function Snout({ x = 0, y = 0, size = 1, skin, shadow }:
  { x?: number; y?: number; size?: number; skin: string; shadow: string }) {
  return <Joint part="sniff" x={x} y={y} size={size}>
    <ellipse cy="1.4" rx="15.5" ry="10.8" fill={shadow} />
    <ellipse rx="15.5" ry="10.5" fill={skin} />
    <ellipse cx="-5.4" cy="-.3" rx="2.5" ry="3.5" fill={shadow} transform="rotate(12 -5 0)" />
    <ellipse cx="5.4" cy="-.3" rx="2.5" ry="3.5" fill={shadow} transform="rotate(-12 5 0)" />
    <ellipse cx="-4.2" cy="-6.5" rx="4" ry="1.4" fill="#FFF" opacity=".46" transform="rotate(-8)" />
  </Joint>;
}

export function Cow() {
  const id = useId();
  const milk = `url(#${id})`;
  const ink = "#49404B";
  return <>
    <defs><Shade id={id} light="#FFFEF7" dark="#F4E1CF" /></defs>
    <Joint part="tail" x={100} y={69}>
      <path d="M0 0Q15-5 16 14" stroke={ink} fill="none" strokeWidth="4" />
      <path fill={ink} d="M15 9C9 13 10 19 18 24Q24 13 15 9Z" />
    </Joint>
    <Hooves coat="#ECD4BA" shade="#CAAB93" hoof={ink} />
    <path fill={milk} d="M28 78C28 53 55 51 80 56C101 55 113 63 112 81Q111 105 91 104Q75 100 61 104C37 110 28 96 28 78Z" />
    <path fill={ink} d="M72 55Q76 56 81 56Q106 55 111 73C104 78 99 70 94 78C88 88 74 84 76 74Q77 67 72 55Z" />
    <path fill={ink} d="M46 105C42 93 56 86 62 93Q71 98 71 102Q59 106 46 105Z" />
    <Scarf x={49} y={73} angle={-9} size={.83} color="berry" />
    <Joint part="head" x={46} y={44} angle={-5}>
      {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
        <path fill="#C48737" d="M12-26Q20-28 21-37C22-41 26-41 28-37C34-23 28-15 18-15Z" />
        <path fill="#FFDB87" d="M12-26Q20-28 21-37Q23-41 25-37Q29-25 18-19Z" />
        <Joint part="ear" x={23} y={-14}>
          <path fill={ink} d="M0 0Q9-6 19 1C28 10 9 21 0 9Z" />
          <path fill="#F7A49C" d="M4 5Q12 2 18 7Q9 14 4 9Z" />
        </Joint>
      </g>)}
      <path fill={milk} d="M-32 2C-33-21-19-30 0-30S33-21 32 2C32 23 15 31 0 31S-32 23-32 2Z" />
      <path fill={ink} d="M8-29Q33-25 32 2Q32 11 27 17C24 7 10 14 7 4C2-9 13-12 8-29Z" />
      <path fill="#FFF9EE" d="M-12-25Q-11-33 0-34L-2-31Q5-34 11-28Q5-28 4-22Q1-17-2-23Q-5-20-8-21Z" />
      <path fill="#FFF9ED" d="M10-13Q16-17 20-13Q15-10 10-13Z" />
      <ellipse cx="15" cy="-3" rx="7.2" ry="8" fill="#FFF7E2" />
      <Eyes y={-3} gap={15} />
      <Smile y={20} size={.76} />
      <Joint part="sniff" y={11}>
        <path fill="#DE8475" d="M-20 2Q-19-9 0-9T20 2Q20 11 0 11T-20 2Z" />
        <path fill="#FFC3AE" d="M-20 1Q-19-10 0-10T20 1Q20 9 0 9T-20 1Z" />
        {[-1, 1].map(side => <path key={side} transform={`scale(${side} 1)`}
          d="M6 2C5-1 10-6 12-3C15 1 8 6 6 2Z" fill="#A85A50" />)}
        <ellipse cx="-3" cy="-6.5" rx="5.5" ry="1.4" fill="#FFE7CE" />
      </Joint>
      <g transform="translate(1 22)"><g data-joint="tongue" transform="scale(0)">
        <path d="M-4 0Q-5-6 1-14C7-23 16-16 10-10L4 0Z" fill="#f66580" />
        <path d="M2-5L6-11" stroke="#ffabaf" strokeWidth="2" strokeLinecap="round" />
      </g></g>
    </Joint>
  </>;
}

function LambLegs() {
  const frame = lambFrame();
  return lambLegs.map(({ near }, i) => {
    const leg = frame.legs[i];
    return <g key={i} data-lamb-leg="">
      <path data-shade="" fill={near ? "#E9C7A3" : "#CA9E80"} d={leg.shade}/>
      <path data-coat="" fill={near ? "#FFF5DE" : "#DEBFA3"} d={leg.coat}/>
      <g data-hoof="" transform={leg.transform}>
        <path fill={near ? "#493839" : "#614D4B"} d="M-4-2Q0-4 4-2L5 5Q4 8-6 7Q-10 7-7 3Z" />
        <path fill="#92796B" d="M-4-1Q-1-2 1-1L-2 1L-5 2Z" />
        <path fill="#312930" d="M-5 7L-1 1L-3 7Z" />
      </g>
    </g>;
  });
}

function LambEye() {
  return <>
    <path fill="#D8A381" d="M-6 1Q-4-7 1-6Q7-5 6 1Q4 6-1 5Z" opacity=".43" />
    <g data-joint="lid">
      <ellipse rx="5.1" ry="4.7" fill="#52302A" />
      <ellipse cy=".3" rx="4.3" ry="3.9" fill="#9A542F" />
      <path fill="#30252A" d="M-4.7-.6Q-3-4.1 1-3.9Q4.5-3 4.7-.5C4.5 2.3-4.7 2.5-4.7-.6Z" />
      <path fill="#E9AE6B" d="M-3 2Q0 3.5 3 1.8Q.5 5.2-3 2Z" />
      <circle cx="-1.6" cy="-1.8" r="1.82" fill="#FFF" />
      <circle cx="2" cy=".9" r=".7" fill="#FFF4CF" />
    </g>
    <g data-joint="blink" transform="scale(0)">
      <path d="M-4.5 1Q-.5-3.5 4.5 0" fill="none" stroke="#422B28" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  </>;
}

export function Sheep() {
  const id = useId();
  const wool = `url(#${id})`;
  return <>
    <defs>
      <Shade id={id} light="#FFFDF5" dark="#EBD6BE" />
      <Shade id={`${id}-face`} light="#E0B189" dark="#FFEDD0" />
      <Shade id={`${id}-ear`} light="#F48983" dark="#FFC5AC" />
    </defs>
    <LambLegs />
    <g data-lamb-body="">
      <Joint part="tail" x={106} y={57}>
        <path fill={wool} stroke="#DDBD9D" strokeWidth="1" d="M-3-3Q10-4 12 5Q20 9 17 17Q18 21 13 24Q9 17 3 17Z" />
      </Joint>
      <path fill={wool} stroke="#E3C5A6" strokeWidth="1.1"
        d="M26 53Q25 40 39 37Q54 32 65 44Q72 41 81 44Q91 39 99 46Q111 45 113 55Q122 59 118 70Q122 77 115 84Q114 95 102 94Q93 100 85 93Q77 99 70 94Q64 101 54 97Q43 102 37 95Q25 96 25 85Q16 79 21 69Q17 60 26 53Z" />
      <path fill="#FFFCF0" d="M24 59Q30 44 45 49C63 35 73 50 77 49Q88 39 98 50Q110 47 111 58Q121 63 113 72Q114 81 102 81Q99 88 88 84Q81 92 71 85Q61 94 49 88Q36 96 33 85Q20 83 24 70Q21 64 24 59Z" />
      <path fill="#F5E4CC" d="M64 57Q65 68 76 64Q81 70 90 65Q84 74 75 68Q65 72 64 57ZM88 82Q93 78 92 74Q102 78 106 68Q105 78 96 78Q93 84 88 82ZM42 89Q52 92 56 84Q62 89 68 81Q67 91 57 88Q50 96 42 89Z" />
      <path fill="#FFF" d="M66 54Q69 46 79 50Q86 43 94 52Q87 50 84 57Q77 52 73 59Q70 54 66 54ZM97 61Q96 53 103 54Q109 56 107 62Q102 57 97 61Z" />
      <path fill="none" stroke="#EFD7BC" strokeWidth="1.9" strokeLinecap="round" d="M94 70C84 66 88 56 96 59Q102 62 96 65" />
      <Joint part="scarf" x={44} y={65} angle={-7}>
        <path fill={wool} d="M-18-22Q-25-12-18 0Q-20 9-10 11Q-5 19 3 14Q11 16 14 9Q22 7 18-4L15-20Z" />
      </Joint>
      <Collar x={44} y={65} size={1.02} angle={-7} color="sky" />
      <Joint part="head" x={45} y={38} angle={-4}>
        {[-1, 1].map(side => <Joint key={side} part="ear" x={17 * side} y={-9} flip={side < 0} angle={side * 6}>
          <path fill="#FFF3DD" stroke="#DFB28D" strokeWidth="1"
            d="M-3-3C7-8 20-4 28-.5Q31 1 28 4C20 11 9 15 1 7Z" />
          <path fill={`url(#${id}-ear)`} d="M1 2C8-6 19 0 27 1Q10 14 1 2Z" />
          <path fill="#D37870" d="M1 2Q6-3 15 0Q9 0 6 6Z" />
          <path fill="#FFFAE8" d="M1-1L8 0L5 1L9 3L2 4Z" />
        </Joint>)}
        <path fill={`url(#${id}-face)`} stroke="#D8AC85" strokeWidth=".85"
          d="M-23-4C-23-18-13-23 0-23S23-18 23-4C24 7 19 13 16 17Q11 26 0 26T-16 17C-19 13-24 7-23-4Z" />
        <path fill="#FFF1D8" d="M-7-11Q1-7 7-11Q3 3 9 11Q15 18 6 23Q0 27-6 23Q-15 18-9 11Q-3 3-7-11Z" />
        {[-1, 1].map(side => <g key={side}>
          <g transform={`translate(${side * 13} 0) scale(1.09 1.16)`}><LambEye /></g>
          <ellipse cx={side * 12} cy="7" rx="3.6" ry="1.8" fill="#FE9986" opacity=".63" />
        </g>)}
        <path fill="#D9AE8D" d="M-22-5Q-17-3-12-7Q-5-2 2-7Q10-3 14-8Q19-6 22-10L21-18L-20-18Z" />
        <path fill={wool} stroke="#E2C5AA" strokeWidth=".9"
          d="M-24-9Q-31-18-21-23Q-19-32-9-30Q0-38 8-31Q18-33 21-24Q30-21 26-12Q23-6 15-10Q11-4 4-8Q-3-2-10-9Q-16-4-24-9Z" />
        <path fill="#FFFEF6" d="M-22-13Q-27-19-18-22Q-17-30-7-28Q1-35 8-28Q16-30 19-22Q26-21 24-14Q18-18 12-13Q4-16 0-11Q-9-14-13-17Q-18-10-22-13Z" />
        <path fill="none" stroke="#EAD5B9" strokeWidth="1.9" strokeLinecap="round" d="M-11-21C-12-12 3-11 2-20Q1-24-4-21M10-22Q16-18 20-24" />
        <path fill="#FFF8E6" d="M-10 17C-11 9-4 9 0 11Q11 8 10 17Q10 24 0 24Q-9 24-10 17Z" />
        <Joint part="bleat" y={20}>
          <path fill="#743C38" d="M-4.2 0Q0-1 4.2 0Q3 5 0 5Q-3 5-4.2 0Z" />
          <path fill="#FB9395" d="M-2.7 3.3Q0 1 2.7 3.3Q0 6.5-2.7 3.3Z" />
        </Joint>
        <path fill="none" d="M0 16V19.5Q-4 22-7 19M0 19.5Q4 22 7 19" stroke="#684138" strokeWidth="1.35" strokeLinecap="round" />
        <path fill="#EA9287" d="M-7 12Q-4 10 0 11Q4 10 7 12C8 15 3 18 0 18S-8 15-7 12Z" />
        <path fill="#703F3C" d="M-6 13Q-3 12-1 16Q-5 15-6 13ZM6 13Q3 12 1 16Q5 15 6 13Z" />
      </Joint>
    </g>
  </>;
}

export function Pig() {
  const id = useId();
  const skin = `url(#${id})`;
  return <>
    <defs>
      <Shade id={id} light="#FFF2E1" dark="#FFC6AC" />
      <Shade id={`${id}-ear`} light="#FFDBBD" dark="#F89A89" />
    </defs>
    <Joint part="tail" x={102} y={74}>
      <path fill="none" stroke="#E48277" strokeWidth="4.3" strokeLinecap="round"
        d="M0 1C12 2 24-4 19-14C15-22 6-16 10-10C14-5 26-10 23-22" />
    </Joint>
    <Hooves coat="#F6B79C" shade="#DB957F" hoof="#80514B" top={86} front={35} hind={80} />
    <path fill={skin} stroke="#EBA38E" strokeWidth="1.1"
      d="M26 77C26 55 48 48 79 49Q112 49 112 81C112 104 100 108 86 104Q58 112 38 103Q26 97 26 77Z" />
    <path fill="#FFFAEC" d="M79 54Q99 51 104 70Q97 60 83 60Q75 60 79 54Z" />
    <Scarf x={48} y={76} color="mint" angle={-8} size={.75} />
    <Joint part="head" x={45} y={48} angle={-4}>
      {[-1, 1].map(s => <Joint key={s} part="ear" x={s * 22} y={-19} flip={s < 0}>
        <path fill={`url(#${id}-ear)`} stroke="#EB9C82" strokeWidth="1"
          d="M-11-1C-9-12 4-22 14-18Q22-13 12 10L4 14Z" />
        <path fill="#E98D7A" d="M-6 0Q5-17 13-12Q14-3 5 8Z" />
        <path fill="#FFC0A5" d="M-5-9Q11-26 18-14Q24-2 14 3Q13-10 7-11Q3-12-5-9Z" />
      </Joint>)}
      <path fill={skin} stroke="#EDA68F" strokeWidth="1.1"
        d="M-34 1C-33-21-19-31 1-31S33-17 34 0C39 17 28 32 0 32S-40 19-34 1Z" />
      <path fill="#FFF3E1" d="M-12-27Q-7-36 3-35L0-32Q9-34 12-28Z" />
      <Eyes y={-3} gap={17} size={.88} blush="#FF9A86" />
      <Joint part="bleat" y={24}>
        <path fill="#7F3F38" d="M-6-1H6Q5 5 0 5Q-5 5-6-1Z" />
        <path fill="#FF9490" d="M-4 4Q0 2 4 4Q0 7-4 4Z" />
      </Joint>
      <path d="M-7 22Q0 28 7 22" fill="none" stroke="#82473F" strokeWidth="1.8" strokeLinecap="round" />
      <g transform="scale(.94 1.08)"><Snout y={7.6} size={1.12} skin="#FF9E99" shadow="#B74753" /></g>
    </Joint>
  </>;
}

function FoalLeg({ x, hind = false, near = false }: { x: number; hind?: boolean; near?: boolean }) {
  const sock = near ? "#FFF2D4" : "#E3C5A3";
  return <Joint part={near === hind ? "back" : "front"} x={x} y={near ? 75 : 70}>
    <path fill={near ? "#D48140" : "#A75631"} d={hind
      ? "M-10-4H8Q10 6 8 12L11 22L7 26L5 40H-4L-1 24Q-2 20-6 17Q-13 10-10-4Z"
      : "M-8 0H8L5 15Q7 19 4 24L3 39H-6L-6 24Q-8 20-7 16Z"} />
    <g transform={`translate(${hind ? 1 : -2} 38)`}>
      <path fill={sock} d="M-4-9Q-1-14 1-10L5-12L4 1H-5Z" />
      <path fill="#512937" d="M-5-2Q0 0 5-2L6 5Q5 8-10 7Q-11 5-5-2Z" />
      <path fill="#9A6961" d="M-4 0L-6 4H-4L-2 1Z" />
    </g>
  </Joint>;
}

export function Horse() {
  const id = useId();
  const coat = `url(#${id})`;
  const mane = `url(#${id}-mane)`;
  return <>
    <defs>
      <Shade id={id} light="#F9BD74" dark="#CA6A30" />
      <Shade id={`${id}-mane`} light="#9C4226" dark="#502330" />
    </defs>
    <Joint part="tail" x={98} y={60}>
      <path fill={mane} d="M-9 1C14-15 20 6 20 18Q20 34 28 36Q19 41 13 35L15 40C-4 34 9 7-9 1Z" />
      <path fill="#C96432" d="M1 0Q17-3 16 19Q11 1 1 0Z" />
      <path fill="#713030" d="M10 16Q12 29 19 33Q11 33 10 16Z" />
    </Joint>
    <FoalLeg x={39} /><FoalLeg x={80} hind />
    <FoalLeg x={56} near /><FoalLeg x={97} hind near />
    <path fill={coat} d="M30 74Q30 61 43 40L55 24C65 24 65 57 80 55C105 46 116 68 106 85Q100 96 82 91Q72 87 60 92Q29 101 30 74Z" />
    <path fill="#FFC883" d="M80 60Q98 52 104 70Q95 60 80 60Z" />
    <path fill="#E7974D" d="M40 64Q68 66 58 84Q55 90 47 90Q54 85 52 76Q49 68 40 64Z" />
    <path fill={mane} d="M48 17Q71 17 76 36L71 33Q79 39 79 47L75 45Q80 55 88 54Q79 63 66 55Q55 49 48 17Z" />
    <path fill="#C7602E" d="M57 22Q68 23 72 33L67 30Q75 36 74 42Q69 38 57 22Z" />
    <Joint part="head" x={41} y={37}>
      {[-1, 1].map(s => <Joint key={s} part="ear" x={s * 11} y={-13} angle={s * 13} flip={s < 0}>
        <path fill={coat} d="M-6 1C-9-7-3-18 4-21Q7-23 8-18Q11-7 5 4Z" />
        <path fill="#9D4937" d="M-3 0Q-4-9 5-16Q6-6 2 1Z" />
        <path fill="#FFAF7B" d="M0-2Q0-7 4-11L2-1Z" />
      </Joint>)}
      <path fill="#F1A65A" d="M-20-2C-20-17-10-22 4-21C21-21 26-3 19 11Q13 22-3 18Q-20 15-20-2Z" />
      <Joint part="horseBridge">
        <path fill="#F1A65A" d="M-19-6Q-22 2-33 14Q-42 26-23 33Q-14 34-6 23Q-3 19-2 14L-7-6Z" />
        <path fill="#FFEFCE" d="M-17-10L-7-12Q-13-5-13-3Q-18 2-19 9L-22 18L-32 17Q-17-1-17-10Z" />
      </Joint>
      <path fill={mane} d="M-20-11C-17-27 9-29 19-14L13-15Q18-11 17-5Q12-12 4-13Q-3-13-7-7L-7-12Q-14-4-26-6Q-20-8-15-15Z" />
      <path fill="#DB753B" d="M-16-14Q-5-26 9-18Q-3-21-16-10Z" />
      <Joint part="horseEye" x={-5}>
        <path fill="#AD5A32" d="M-7-5Q0-12 6-6Q1-8-7-5Z" />
        <Eye size={1.09} />
        <ellipse cx="4" cy="10" rx="5" ry="2.35" fill="#FE9270" />
      </Joint>
      <Joint part="farEye" x={-11} flip><Eye size={1.09} /></Joint>
      <Joint part="horseMuzzle" x={-23} y={23} angle={-6}>
        <path fill="#FFDBAA" d="M-13-6C-8-15 10-11 14-2Q18 9 4 13C-9 16-20 6-13-6Z" />
        <path fill="#FFEDC9" d="M-12-3Q-8-12 2-8Q-6-8-12-3Z" />
        <ellipse cx="-7" cy="-1" rx="2.7" ry="3.3" fill="#80402D" transform="rotate(27 -7 -1)" />
        <Joint part="farEye" x={7}><ellipse cy="-1" rx="2.7" ry="3.3" fill="#80402D" transform="rotate(-27)" /></Joint>
        <Joint part="bleat" y={6}>
          <path fill="#6A3326" d="M-8 0Q-2 2 5-1Q4 6-2 6Q-7 6-8 0Z" />
          <path fill="#FF9990" d="M-5 4Q-1 2 2 4Q-1 7-5 4Z" />
        </Joint>
        <path d="M-10 5Q0 10 6 4" fill="none" stroke="#773A27" strokeWidth="1.65" strokeLinecap="round" />
      </Joint>
    </Joint>
  </>;
}
