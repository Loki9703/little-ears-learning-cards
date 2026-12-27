import { useId } from "react";
import { WalkingLeg } from "./WalkingLeg";
import { Eye, Eyes, Joint, Scarf, Shade } from "./Details";

function LionFace({ fur }: { fur: string }) {
  return <>
    {[-1, 1].map(s => <Joint key={s} part="ear" x={25 * s} y={-17} flip={s < 0}>
      <path fill="#FFCA63" d="M-9-2C-5-15 14-14 11 1Q10 9-1 11Z" />
      <path fill="#834124" d="M-4 0C0-9 9-8 7 1Q6 6 0 6Z" />
      <path fill="#F49655" d="M-3 1Q2-3 6 2Q2 2 0 6Z" />
    </Joint>)}
    <path fill={fur} d="M-27-5C-27-18-16-26 0-24C16-26 27-18 27-5L30 5L26 4L30 12Q25 12 21 20Q18 30 0 31Q-18 30-21 20Q-25 12-30 12L-26 4L-30 5Z" />
    <path fill="#D46021" d="M-16-21Q-6-29 11-25L17-20Q7-22 2-16L3-20L-4-14L-4-19Q-10-22-16-21Z" />
    <path fill="#FFE39B" d="M-6-8Q0-4 6-8Q4-2 9 10H-9Q-4-2-6-8Z" />
    {[-1, 1].map(s => <g key={s}>
      <g transform={`scale(${s} 1)`}>
        <path fill="none" stroke="#C8762E" strokeLinecap="round" strokeWidth="2.3" d="M10-12Q14-15.5 18-12" />
        <ellipse fill="#FFF1C8" cx="13.5" cy="-.8" rx="7.3" ry="8.2" />
        <ellipse fill="#FF9473" cx="19" cy="7" rx="4.4" ry="2.1" />
      </g>
      <Eye x={s * 13.5} y={-.8} size={1.05} />
    </g>)}
    <path fill="#FFF4D5" d="M-13 14Q-11 31 0 31Q11 31 13 14Z" />
    <Joint part="bleat" y={17}>
      <path fill="#582123" d="M-12-2Q0-6 12-2Q10 12 0 12Q-10 12-12-2Z" />
      <path fill="#FA8885" d="M-8 8Q0 3 8 8Q0 15-8 8Z" />
      <path fill="#FFFCE8" d="M-10 0L-8 7Q-6 7-5 0ZM10 0L8 7Q6 7 5 0Z" />
    </Joint>
    {[-1, 1].map(s => <g key={s} transform={`scale(${s} 1)`}>
      <path fill="#FFF5D6" d="M0 8C8 4 18 6 18 14Q17 23 8 21Q3 21 0 17Z" />
      <path stroke="#724029" strokeWidth="1.65" strokeLinecap="round" fill="none" d="M0 13V17Q5 22 11 18" />
      <g fill="#B17A42">
        <circle cx="8" cy="13" r="1" /><circle cx="11" cy="15.3" r=".9" /><circle cx="12" cy="11.3" r=".9" />
      </g>
      <path stroke="#FFF5CE" fill="none" strokeWidth="1.15" strokeLinecap="round" d="M15 12L29 9M15 15Q23 15 28 18" />
    </g>)}
    <path fill="#462428" d="M-8 8Q-8 5 0 5Q8 5 8 8C8 11 3 15 0 15S-8 11-8 8Z" />
    <path fill="#9C5540" d="M-6 8Q-2 5 5 7Q1 7-3 10Z" />
  </>;
}

export function Lion() {
  const id = useId();
  const mane = `url(#${id}-mane)`;
  const fur = `url(#${id})`;
  return <>
    <defs>
      <Shade id={id} light="#FFD36F" dark="#F5A338" />
      <Shade id={`${id}-mane`} light="#C86023" dark="#783321" />
      <Shade id={`${id}-ruff`} light="#FEAA3D" dark="#B94919" />
    </defs>
    <Joint part="tail" x={98} y={80}>
      <path d="M-2 0C17 9 26-9 19-26" fill="none" stroke="#EE942B" strokeWidth="5" strokeLinecap="round" />
      <path fill={mane} d="M20-20Q7-22 8-33L11-32L9-42Q26-37 23-25L26-28Q24-22 20-20Z" />
      <path fill="#EB7725" d="M12-38Q19-35 21-29Z" />
    </Joint>
    {[39, 78, 59, 100].map((x,i) => <WalkingLeg key={x} index={[1, 0, 3, 2][i]} x={x} y={i < 2 ? 82 : 88}
      part={i === 0 || i === 3 ? "front" : "back"} length={23} upper={10} lower={8} coat={i < 2 ? "#CD7528" : "#F6A635"}>
      <path fill={i < 2 ? "#ECA340" : "#FFD17B"} stroke="#CB7835" strokeWidth="1.1" d="M-9-4Q0-7 8-3Q15 9 3 9H-8C-17 9-14-1-9-4Z" />
      <path fill="none" d="M-8 4L-9 8M-2 4V8" stroke="#CE8340" strokeWidth="1.6" strokeLinecap="round" />
    </WalkingLeg>)}
    <path fill={fur} d="M28 77Q28 50 81 57C113 49 125 101 93 99Q74 94 54 101Q28 109 28 77Z" />
    <path fill="#FFDF89" d="M86 61Q102 58 106 74Q99 63 86 66Z" />
    <Joint part="head" x={50} y={47} angle={-3}>
      <path fill={mane} d="M-29-31Q-22-41-9-40L-12-44Q-1-45 8-40L7-44Q24-43 31-30Q43-27 45-9L41-12Q50 0 47 13L42 9Q45 25 34 33L34 26Q29 40 17 43L18 38L2 51Q-9 47-17 38L-15 44Q-31 38-35 27L-36 33Q-46 24-43 10L-48 15Q-51 0-42-11L-46-9Q-44-26-29-31Z" />
      <path fill={`url(#${id}-ruff)`} d="M-39-6Q-38-25-25-25Q-16-37-5-36L-7-40Q1-40 11-33L10-39Q22-35 27-26Q42-18 39-4L36-7Q45 9 34 22L33 17Q29 29 17 34L19 29L2 43L-14 32L-13 37Q-26 31-31 19L-33 24Q-43 13-37 3L-41 5Z" />
      <path fill="#FFBD57" d="M-23-26Q-15-35-5-33L-6-36L5-30Q-5-31-10-26L-10-29Z" />
      <LionFace fur={fur} />
    </Joint>
  </>;
}

export function Elephant() {
  const id = useId();
  const skin = `url(#${id})`;
  return <>
    <defs>
      <Shade id={id} light="#B3CDF2" dark="#7995D0" />
      <Shade id={`${id}-ear`} light="#FFBEC1" dark="#E88CA5" />
    </defs>
    <Joint part="tail" x={101} y={78}>
      <path d="M0 0Q12 0 17 15" fill="none" stroke="#7189B5" strokeWidth="3" />
      <path fill="#485780" d="M16 10Q11 17 23 22Q25 11 16 10Z" />
    </Joint>
    {[40, 81, 61, 102].map((x,i) => <WalkingLeg key={x} index={[1, 0, 3, 2][i]} x={x} y={i < 2 ? 83 : 89}
      part={i === 0 || i === 3 ? "front" : "back"} length={23} upper={10} lower={9} coat={i < 2 ? "#6582BA" : "#839DD2"}>
      <path d="M-10-3Q0-7 10-3Q14 9 5 9H-8Q-15 9-10-3Z" />
      <path fill="#E2E8F9" d="M-11 7Q-8 0-5 8Q-2-2 2 8Q6 0 9 8Q7 9 5 9H-7Z" />
    </WalkingLeg>)}
    <path fill={skin} d="M30 82Q30 52 82 55Q115 52 113 80C115 101 101 105 83 102Q72 99 56 103Q30 107 30 82Z" />
    <Scarf x={67} y={77} color="berry" angle={-8} size={.72} />
    <Joint part="head" x={55} y={46} angle={-3}>
      {[-1,1].map(s => <Joint key={s} part="fan" x={s * 22} y={-1} flip={s < 0}>
        <path fill="#7994CF" d="M-7-9C-2-41 33-37 33-5C36 26 14 38-6 12Z" />
        <path fill={`url(#${id}-ear)`} d="M-2-11C6-36 28-29 27-6C29 18 17 31-2 10Z" />
        <path fill="#FFCED0" d="M4-10Q12-30 21-13Q13-21 4-10Z" />
      </Joint>)}
      <path fill={skin} d="M-30 1C-30-18-19-30 0-30S32-19 32 1Q34 32 0 32Q-34 32-30 1Z" />
      <path fill="#B3CDF2" d="M-9-28Q-10-35-2-37L-2-32Q6-37 13-31L5-27Z" />
      <Eyes gap={15} y={1} size={.97} />
      <path fill="#FFF9DD" d="M-14 16Q-17 26-25 27Q-17 33-9 23ZM13 16Q17 26 25 27Q17 33 9 23Z" />
      <path d="M0 23Q13 29 16 19" stroke="#413044" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Joint part="trunk" x={-1} y={10}>
        <path fill="#536DA9" stroke="#506DAC" strokeWidth="1.3" strokeLinejoin="round" d="M-10 3Q-10 26-25 27Q-38 30-42 9L-52 13Q-53 41-27 43Q9 45 10 3Q0-3-10 3Z" />
        <path fill={skin} d="M-10 3Q-10 24-25 26Q-38 27-42 9L-52 13Q-51 40-27 40Q7 42 10 2Q1-6-10 3Z" />
        <path d="M-16 30Q-8 26-6 20" stroke="#BCD7F7" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <ellipse cx="-47" cy="11" rx="7.8" ry="4.5" transform="rotate(-19 -47 11)" fill="#718BC4" />
        <ellipse cx="-47" cy="11" rx="4.8" ry="2.1" fill="#484477" />
        <path d="M-7 5Q-3 7 2 6M-9 13Q-5 15-2 15M-13 21L-8 24" fill="none" stroke="#6281BD" strokeWidth="1.9" strokeLinecap="round" />
        <Joint part="splash" x={-47} y={10}>
          <path d="M0 0Q-12-32-24-9M1-1Q-1-28-12-31" fill="none" stroke="#42BFE9" strokeWidth="3" strokeLinecap="round" />
          <g fill="#4DC8EA"><circle cx="-27" cy="-3" r="3.6" /><circle cx="-25" cy="-29" r="2.4" /><circle cx="-13" cy="-37" r="3.2" /></g>
        </Joint>
      </Joint>
    </Joint>
  </>;
}
