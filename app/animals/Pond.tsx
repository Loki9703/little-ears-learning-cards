import { useId } from "react";
import { WalkingLeg } from "./WalkingLeg";
import { Eye, Joint, Shade, Smile } from "./Details";

function FrogEye() {
  return <>
    <g data-joint="lid">
      <ellipse cy="1.3" rx="14.1" ry="14.2" fill="#2E9C62" />
      <ellipse rx="13.6" ry="13.8" fill="#FFFDF1" />
      <ellipse cy=".6" rx="9.6" ry="10.3" fill="#3B2925" />
      <path d="M-8 3Q0 8 8 3Q7 10 0 10Q-7 10-8 3Z" fill="#B76C2C" />
      <path d="M-5 7Q0 9 5 7" fill="none" stroke="#FFC351" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="-3.4" cy="-3.5" r="3.45" fill="white" />
      <circle cx="3.8" cy="1.8" r="1.55" fill="#FFF7CF" />
    </g>
    <g data-joint="blink" transform="scale(0)">
      <path d="M-8 2Q0-7 8 2" fill="none" stroke="#28613D" strokeWidth="2.7" strokeLinecap="round" />
    </g>
  </>;
}

// Both legs use the same local coordinates, mirrored at the hips. The thigh
// covers the folded shin when sitting. The ankle carries the entire webbed foot.
function FrogHindLeg({ side, skin }: { side: number; skin: string }) {
  return <Joint part="frogThigh" x={64 + side * 21} y={86} flip={side < 0}>
    <g transform="rotate(-24)">
      <Joint part="frogShin" x={27} angle={126}>
        <path d="M-7-3C-6-14 10-12 21-6L28-5C34-4 34 5 27 6C13 9-6 13-7-3Z" fill="#237E54" />
        <path d="M-4-3C-4-11 9-11 21-6L27-5Q33-1 28 3C14 3-2 9-4-3Z" fill="#43B75B" />
        <path d="M8-8Q16-8 22-4L13-4Z" fill="#8ADA55" />
        <Joint part="frogFoot" x={26} angle={-84}>
          <path d="M-3-5Q4-7 16-9Q14-3 22 0Q14 2 16 9Q5 6-3 5Q-7 0-3-5Z" fill="#78CD51" />
          <path d="M0 0L16-9M0 0H22M0 0L16 9" stroke="#54B849" fill="none" strokeWidth="4.6" strokeLinecap="round" />
          <g fill="#A3E459" stroke="#429F48" strokeWidth=".9">
            <circle cx="16" cy="-9" r="3.1" /><circle cx="22" r="3.45" /><circle cx="16" cy="9" r="3.1" />
          </g>
        </Joint>
      </Joint>
      <path d="M-7-3C-7-14 25-24 37-10C46 1 34 14 19 13Q-8 15-7-3Z" fill="#278854" />
      <path d="M-7-4C-5-15 26-23 36-10C45 3 28 9 13 10Q-8 11-7-4Z" fill={skin} />
      <path d="M12-12Q27-19 34-9Q24-13 15-8Z" fill="#CAEF73" />
      <ellipse cx="30" cy="-.5" rx="4.2" ry="3" fill="#29975D" />
      <circle cx="22" cy="4" r="2.1" fill="#329E55" />
    </g>
  </Joint>;
}

function FrogArm({ side, skin }: { side: number; skin: string }) {
  return <Joint part="frogArm" x={64 + side * 23} y={74} flip={side < 0}>
    <path fill="#2A9256" d="M-8 1Q-5-7 4-5Q19 7 5 30Q2 39-6 35Q-10 33-8 27Q-3 15-8 1Z" />
    <path fill={skin} d="M-8 1Q-5-7 4-5Q15 7 3 29Q1 36-7 31Q-2 13-8 1Z" />
    <path fill="#BAEB71" d="M5 5Q11 14 1 25Q5 15 5 5Z" />
    <Joint part="frogPalm" x={-3} y={31}>
      <path d="M-6-1Q-2-6 4-2L10 8Q4 6 0 12Q-4 6-10 8Z" fill="#7FD34D" />
      <path d="M-3 0L-10 8M0 0V12M3 0L10 8" stroke="#55B94A" strokeWidth="4.3" strokeLinecap="round" />
      <g fill="#B2E957" stroke="#419F4A" strokeWidth="1">
        <circle cx="-10" cy="8" r="3.45" /><circle cy="12" r="3.65" /><circle cx="10" cy="8" r="3.45" />
      </g>
    </Joint>
  </Joint>;
}

export function Frog() {
  const id = useId();
  const skin = `url(#${id})`;
  const belly = `url(#${id}-belly)`;
  return <>
    <defs>
      <Shade id={id} light="#ABE953" dark="#38B75C" />
      <Shade id={`${id}-belly`} light="#FFF3A6" dark="#FFFCE4" />
    </defs>
    {[-1, 1].map(s => <FrogHindLeg key={s} side={s} skin={skin} />)}
    <Joint part="frogChest" x={64} y={63}>
      <path fill="#299858" d="M-33 11C-35-17 35-17 33 11Q36 49 0 49Q-36 49-33 11Z" />
      <path fill={belly} d="M-26 17C-27-5 27-5 26 17Q26 47 0 47Q-26 47-26 17Z" />
      <Joint part="throat" y={3}>
        <ellipse cy="8" rx="20" ry="12" fill={belly} />
        <path d="M-13 12Q-10 16-4 16" stroke="#FFFEEA" fill="none" strokeWidth="2.6" strokeLinecap="round" />
      </Joint>
    </Joint>
    {[-1, 1].map(s => <FrogArm key={s} side={s} skin={skin} />)}
    <Joint part="head" x={64} y={53}>
      <path fill="#258F59" d="M-46-5Q-53 8-41 17C-25 29 25 29 41 17Q53 8 46-5Z" />
      <path fill={skin} d="M-46-8C-49-26-42-40-28-40Q-16-40-10-28Q0-30 10-28Q16-40 28-40C42-40 49-26 46-8C59 14 28 23 0 23S-59 14-46-8Z" />
      <path fill={belly} d="M-38 9Q0 16 38 9C31 30-31 30-38 9Z" />
      <ellipse cy="-20" rx="4.7" ry="2.65" fill="#6BC857" />
      {[-1, 1].map(s => <g key={s}>
        <g transform={`translate(${s * 28} -20)`}><FrogEye /></g>
        <g transform={`scale(${s} 1)`}>
          <path fill="#D4F783" d="M17-32Q27-43 39-32Q28-37 17-32Z" />
          <circle cx="8" cy="-16.5" r="2" fill="#68C354" />
          <ellipse cx="5.1" cy="-3" rx="1.65" ry="2.25" transform="rotate(25 5.1 -3)" fill="#25834F" />
          <ellipse cx="34" cy="3.1" rx="7" ry="3.65" fill="#FF9C7E" />
          <circle cx="42" cy="-2" r="1.4" fill="#329952" />
        </g>
      </g>)}
      <Joint part="smile" y={7}>
        <path fill="#55302E" d="M-17 1Q0 5 17 1Q12 11 0 11Q-12 11-17 1Z" />
        <path fill="#FF8386" d="M-10 8.4Q0 2 10 8.4Q0 14-10 8.4Z" />
      </Joint>
      <path d="M-26 4Q0 15 26 4" fill="none" stroke="#443427" strokeWidth="2.3" strokeLinecap="round" />
    </Joint>
  </>;
}

function TurtleLeg({ x, near = false, hind = false }: { x: number; near?: boolean; hind?: boolean }) {
  return <WalkingLeg index={(near ? 2 : 0) + (hind ? 0 : 1)} part={near === hind ? "back" : "front"}
    x={x} y={near ? 94 : 88} length={16} offset={hind ? 4 : -4} upper={9} lower={7} coat={near ? "#81C24C" : "#417F49"}>
    <g transform={`rotate(${hind ? -14 : 13}) translate(0 -16)`}>
      <path stroke="#357043" strokeLinejoin="round" strokeWidth="1.2" d="M8 12L7 18Q7 24-3 24Q-17 24-12 17L-8 12" />
      <path fill={near ? "#56943F" : "#336B40"} d="M-3 13Q0 11 2 14Q1 17-2 16Z" />
      <path fill={near ? "#FDF2C0" : "#C0CC88"} d="M-14 22Q-10 14-9 23L-12 24ZM-8 24Q-5 15-3 24L-6 25ZM-2 24Q1 15 3 23Z" />
    </g>
  </WalkingLeg>;
}

export function Turtle() {
  const id = useId();
  const skin = `url(#${id})`;
  const shell = `url(#${id}-shell)`;
  return <>
    <defs>
      <Shade id={id} light="#C0E969" dark="#68B944" />
      <Shade id={`${id}-shell`} light="#3AAB7A" dark="#135D50" />
      <Shade id={`${id}-rim`} light="#FFED96" dark="#EFA743" />
    </defs>
    <Joint part="tail" x={109} y={90}>
      <path fill="#659D3F" d="M-6-4Q7 3 18 0Q15 10-5 11Z" />
    </Joint>
    <TurtleLeg x={42} /><TurtleLeg x={86} hind />
    <path fill="#D58C35" d="M31 86H119Q117 104 75 105Q37 104 31 86Z" />
    <path fill="#FFE797" d="M37 85H117Q109 101 75 101Q45 100 37 85Z" />
    <TurtleLeg x={56} near /><TurtleLeg x={101} hind near />
    <path fill={shell} stroke="#256E50" strokeWidth="1.5"
      d="M30 85C30 57 44 30 74 30C103 30 119 53 120 85Q79 102 30 85Z" />
    <g fill="none" stroke="#82D593" strokeWidth="2.8" strokeLinejoin="round">
      <path d="M39 51L57 56L68 75L62 92M57 56L68 40L63 32M68 40L89 43L94 34M89 43L98 61L114 57M98 61L89 76L98 91M89 76L68 75M31 72L43 68L50 54M43 68L37 87M110 58L112 73L119 77M112 73L104 88" />
    </g>
    <path fill="#53BC76" d="M61 56L69 43L87 46L93 59L85 68L70 67Z" />
    <path fill="#298E61" d="M65 54L70 47L85 49L90 58L85 68L71 68Z" />
    <path fill="#79D58C" d="M45 49Q52 39 62 37L55 52ZM72 36Q80 34 88 37L86 39L73 38ZM50 65L55 60L63 75L60 87Q58 72 50 65ZM95 43Q106 49 110 55L100 57Z" />
    <path fill="#275A44" d="M27 81Q77 92 119 80Q126 82 121 90Q91 103 34 93Q22 90 27 81Z" />
    <path fill={`url(#${id}-rim)`} d="M29 83Q77 94 119 82Q126 85 116 90Q80 100 33 91Q25 89 29 83Z" />
    <path stroke="#D88B39" strokeWidth="1.6" d="M51 87L49 93M67 88L67 95M84 88L85 95M101 86L104 92M113 84L116 89" />
    <Joint part="head" x={24} y={73}>
      <Joint part="turtleNeck">
        <path fill="#5F9F45" d="M6 2Q14 9 21 11L26 19Q15 27 0 14Z" />
        <path fill="#CCDF70" d="M3 13Q14 18 23 17L25 19Q16 24 3 16Z" />
      </Joint>
      <path fill={skin} stroke="#377848" strokeWidth="1.45"
        d="M-21 1C-20-10-12-19 0-19C14-19 21-9 21 2Q21 19 0 19Q-23 19-21 1Z" />
      <path fill="#EAF29B" d="M-20 8Q0 9 17 6Q15 18 0 18Q-14 17-20 8Z" />
      <path fill="#4A9B46" d="M7-8Q12-12 16-6Q13-2 8-4ZM10 1Q13-3 16 1Q14 5 11 4Z" />
      <path fill="#DBF68A" d="M-15-8Q-10-16 2-16L6-14Q-6-15-15-8Z" />
      <Joint part="turtleEye" x={-3} y={-3}>
        <circle r="7.4" fill="#FFF7BE" />
        <Eye size={.98} />
        <ellipse cx="4" cy="8.6" rx="3.9" ry="1.9" fill="#FFA36F" />
      </Joint>
      <Joint part="farEye" x={-10} y={-3}>
        <circle r="7.4" fill="#FFF7BE" />
        <Eye size={.98} />
      </Joint>
      <Joint part="turtleJaw" x={-11} y={9}>
        <circle cx="-4.6" cy="-6" r="1.15" fill="#3D793A" />
        <Joint part="bleat">
          <path fill="#63382F" d="M-6-1H6Q1 9-6-1Z" />
          <path fill="#FF9982" d="M-3 2Q0 0 3 2Q1 5-3 2Z" />
        </Joint>
        <path d="M-7-1Q0 3 8-1" fill="none" stroke="#415630" strokeLinecap="round" strokeWidth="1.8" />
      </Joint>
    </Joint>
  </>;
}

function GoldfishTail({ fin }: { fin: string }) {
  return <Joint part="fishTail" x={75} y={64}>
    {/* A smaller, golden fan shows through the split in the two long lobes. */}
    <path fill="#FFAE37" d="M-4 1C15-12 26-13 43-6Q51-2 44 3C39 7 41 14 35 16Q17 18-4 1Z" />
    <path fill="#FFD474" d="M4 0Q27-6 40-2Q24-2 17 1Q27 1 35 9Q22 4 4 0Z" />
    <Joint part="fishLowerTail">
      <path fill={fin} d="M-5-4C9-2 27 1 35 15C42 27 36 33 46 39C51 43 34 47 23 37C19 42 10 34 9 24Q6 8-5 4Z" />
      <path fill="#FFB340" d="M1 1C19 5 31 14 34 26Q35 35 40 39C23 35 25 18 1 1Z" />
      <path fill="#FFDA85" d="M8 6Q25 13 31 29Q21 16 8 6ZM7 9C18 17 16 26 22 33Q15 29 13 21Z" />
    </Joint>
    <Joint part="fishUpperTail">
      <path fill={fin} d="M-5 3C7-6 7-22 21-30C30-35 38-31 45-39C52-46 52-28 45-21C53-23 50-10 38-5C28 0 13-2 0 6Z" />
      <path fill="#FFB43F" d="M0 1C16-9 9-22 30-27Q39-28 45-33C37-18 26-23 14-9Q30-18 42-17C35-9 21-10 0 1Z" />
      <path fill="#FFE59A" d="M9-8Q18-25 34-25Q22-22 9-8ZM16-7Q29-14 38-14Q30-10 16-7Z" />
    </Joint>
  </Joint>;
}

function GoldfishFin({ fin, far = false }: { fin: string; far?: boolean }) {
  return <Joint part="fishFin" x={44} y={72} flip={far}>
    <path fill={fin} stroke="#EE6822" strokeWidth="1.2" d="M0-2C8-10 23-3 29 6Q34 12 26 13Q27 21 18 19C7 18-5 5 0-2Z" />
    <path fill="#FFCA68" d="M3 0Q17-3 25 8Q14 2 9 3Q18 6 21 15Q11 11 3 0Z" />
    <path fill="#FFE6A1" d="M5 0Q14-1 19 4L11 2Z" />
  </Joint>;
}

const goldfishColors = {
  orange: ["#FFE875", "#FFAD23", "#FF7B1E", "#F95523", "#ED491E", "#FF7223", "#FF9E4D"],
  pearl: ["#FFFBDB", "#FFFDF3", "#FFEEE0", "#FFC5AE", "#EB4937", "#FF6D4B", "#FF9F6D"],
  honey: ["#FFFFAB", "#FFDF44", "#FFB41D", "#F18815", "#F37B15", "#FFAD21", "#FFDF65"],
};

export function Fish({ color = "orange" }: { color?: keyof typeof goldfishColors } = {}) {
  const id = useId();
  const fin = `url(#${id}-fin)`;
  const [belly, side, back, crown, base, mid, tip] = goldfishColors[color];
  const body = "M5 66C5 46 21 29 41 29C65 29 70 49 80 57Q85 63 80 71C73 81 69 100 42 101C21 102 5 86 5 66Z";
  return <>
    <defs>
      <radialGradient id={id} cx=".39" cy=".83" r=".81">
        <stop stopColor={belly} /><stop offset=".53" stopColor={side} />
        <stop offset=".84" stopColor={back} /><stop offset="1" stopColor={crown} />
      </radialGradient>
      <linearGradient id={`${id}-fin`} x1="0" x2="1" y1=".4" y2=".6">
        <stop stopColor={base} /><stop offset=".55" stopColor={mid} />
        <stop offset="1" stopColor={tip} />
      </linearGradient>
      <clipPath id={`${id}-body`}><path d={body} /></clipPath>
    </defs>
    <Joint part="fishBody">
      <GoldfishTail fin={fin} />
      <Joint part="fishDorsal" x={45} y={36}>
        <path fill={fin} d="M-18 2C-9-17 7-19 22-19Q34-19 27-11Q23-7 25-3Q31 6 20 15Z" />
        <path fill="#FFBD4F" d="M-11 0Q1-15 19-15Q4-10 1 1Q10-8 19-9Q13-2 16 8Z" />
      </Joint>
      <Joint part="fishVentral" x={45} y={91}>
        <path fill={fin} d="M-9 1Q-2 24 20 21Q26 20 21 16Q15 11 16 2Z" />
        <path fill="#FFC658" d="M-2 6Q3 17 15 18Q8 13 7 7Z" />
      </Joint>
      <GoldfishFin fin={fin} far />
      <path fill={`url(#${id})`} d={body} />
      <g clipPath={`url(#${id}-body)`}>
        {color === "pearl" && <>
          <path fill="#FA5132" d="M6 55Q13 52 17 47C25 40 39 53 47 41Q53 32 45 25H12Z" />
          <path fill="#FF7045" d="M60 34C50 43 67 46 60 56Q55 66 67 71Q71 80 85 76V36Z" />
        </>}
        <path fill={color === "pearl" ? "#FFDCC9" : "#FFE59A"} d="M5 76C22 94 59 95 77 77L76 105H5Z" />
        <path fill="#FFF4C5" d="M8 81Q34 104 68 87Q34 119 8 81Z" />
        <Joint part="fishScales">
          <path fill="none" stroke="#E76623" strokeWidth="1.8" strokeLinecap="round" d="M40 50Q50 61 40 74" />
          <path fill="none" stroke="#FFDB65" strokeWidth="1.7" strokeLinecap="round" d="M44 52Q51 61 44 70" />
          <g fill={color === "pearl" ? "#FF9B70" : "#FFCE45"} stroke={color === "pearl" ? "#FFF5D7" : "#FFE580"} strokeWidth="1.15" strokeLinecap="round" opacity=".88">
            <path d="M49 45c6 0 6 9 0 9M51 58c6 0 6 9 0 9M59 51c6 0 6 9 0 9M60 64c6 0 6 9 0 9M69 58c6 0 6 9 0 9" />
          </g>
          <path fill="#FFF2A2" d="M57 39Q57 44 62 44Q57 44 57 49Q57 44 52 44Q57 44 57 39Z" />
        </Joint>
      </g>
      <path fill="#FFCC57" d="M12 50Q22 30 42 33Q27 34 18 50Q13 55 12 50Z" />
      <path fill="none" stroke="#FFF1AF" strokeWidth="2.8" strokeLinecap="round" d="M17 45Q21 40 26 38" />
      <circle cx="32" cy="36.4" r="1.5" fill="#FFF1AF" />
      <GoldfishFin fin={fin} />
    </Joint>
    <Joint part="head" x={17} y={73}>
      <circle cx="13" cy="-14" r="10.5" fill="#FFF3CC" />
      <Eye x={12} y={-14} size={1.43} />
      <ellipse cx="18" cy=".5" rx="6.3" ry="3.5" fill="#FF8272" />
      <Joint part="farEye" x={-13} y={-14}>
        <circle r="10.5" fill="#FFF3CC" />
        <Eye size={1.43} />
        <ellipse cx="-5" cy="14.5" rx="6.3" ry="3.5" fill="#FF8272" />
      </Joint>
      <Smile size={.72} />
    </Joint>
    <Joint part="splash" x={8} y={73}>
      <g stroke="#62BDD8" strokeWidth="1.5" fill="#FFF" fillOpacity=".64">
        <circle cx="-6" cy="-6" r="2.5" /><circle cx="-9" cy="-17" r="4" /><circle cx="-6" cy="-30" r="3" />
      </g>
    </Joint>
  </>;
}
