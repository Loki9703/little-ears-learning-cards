import { useId } from "react";
import { WalkingLeg } from "./WalkingLeg";
import { Eye, Eyes, Heart, Joint, Scarf, Shade } from "./Details";

function Beak({ x = 0, y = 0, size = 1 }: { x?: number; y?: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <Joint part="bill">
      <path fill="#E9622B" d="M-9 0Q0 19 9 0Z" />
      <path fill="#953B32" d="M-8-1Q0 14 8-1Z" />
    </Joint>
    <path fill="#FFAB2E" d="M-11 0Q0-14 11 0Q0 5-11 0Z" />
    <ellipse cx="-2" cy="-3" rx="2.7" ry="1.2" fill="#FFE781" />
  </g>;
}

// The catch shares the bill's joint so it follows every nod and turn.
function Minnow() {
  return <g data-duck-fish="" display="none">
    <g data-fish-tail="" transform="translate(12 0)">
      <path fill="#E88026" d="M-4 0Q4-9 12-9Q15-8 11 0Q15 9 12 9Q3 8-4 0Z" />
      <path fill="#FFCE51" d="M0 0Q7-6 11-6L8 0L11 6Q5 5 0 0Z" />
    </g>
    <path fill="#FF9951" d="M-11-7Q-6-15 3-12L1-6ZM-5 7Q-3 14 4 11L2 6Z" />
    <path fill="#28C8C9" stroke="#176B8C" strokeWidth="1.2"
      d="M-22 0C-22-11-2-15 13 0C-1 15-22 10-22 0Z" />
    <path fill="#ADF5DF" d="M-21 2Q-6 9 10 1C-2 12-19 9-21 2Z" />
    <path fill="#E9FFEE" d="M-7-9Q-4-2-7 8L-3 7Q0 0-3-8ZM2-6Q5 0 2 5L6 3Q7 0 6-4Z" />
    <ellipse cx="-15" cy="-1.5" rx="3.7" ry="4" fill="#FFFDF4" />
    <circle cx="-15.5" cy="-1.4" r="2.7" fill="#28364B" />
    <circle cx="-16.3" cy="-2.5" r=".95" fill="white" />
    <path fill="none" stroke="#19566A" strokeWidth="1.2" strokeLinecap="round" d="M-19 3Q-17 5-15.5 3" />
  </g>;
}

export function Duck() {
  const id = useId();
  const down = `url(#${id})`;
  return <>
    <defs><Shade id={id} light="#FFEC78" dark="#FFB82B" /></defs>
    {[44, 80].map((x, i) => <Joint key={x} part={i ? "back" : "front"} x={x} y={94} angle={i ? 8 : -4}>
      <path fill="#E97024" d="M-4 0H5V15Q12 21 9 25L-16 25Q-24 23-9 16L-4 13Z" />
      <path fill="#FF923A" d="M-4 12Q2 11 6 15Q16 24 7 24Q5 26 0 23Q-5 26-10 23Q-19 26-17 21Q-16 17-4 12Z" />
    </Joint>)}
    <Joint part="tail" x={94} y={80}>
      <path fill="#FFBD2C" d="M-5-4Q14-7 23-16Q29-10 20-3L25-4Q22 11 3 11Z" />
    </Joint>
    <path fill={down} d="M24 80Q27 55 57 55Q87 53 107 75C119 91 94 109 65 109C40 109 20 102 24 80Z" />
    <path fill="#FFF3C7" d="M26 93Q25 77 45 75Q65 71 73 93Q77 102 88 105C66 114 33 109 26 93Z" />
    <Joint part="wing" x={74} y={75}>
      <path fill="#D67B23" stroke="#D67B23" strokeWidth="1.2" d="M-1-1Q9-6 22 0Q32 4 40-1Q45 8 33 14Q29 22 15 22Q-9 23-1-1Z" />
      <path fill="#FFDF62" stroke="#E79829" strokeWidth="1" d="M-1-1Q8-8 22-1Q33 4 40-2Q44 6 27 10Q33 10 35 9Q31 17 18 16L24 18C8 24-11 13-1-1Z" />
      <path fill="#FFF39A" d="M4 1Q10-4 24 5Q13 3 9 6Q2 7 4 1Z" />
    </Joint>
    <Scarf x={50} y={70} angle={-7} size={.72} />
    <Joint part="head" x={49} y={41} angle={-5}>
      <path fill={down} d="M-35 1C-34-17-21-30-6-30Q-13-35-10-38Q3-38 6-31Q11-37 17-34L13-29C30-22 36-10 36 3C36 22 21 32 0 32S-36 23-35 1Z" />
      <path fill="#FFF6AA" d="M-26-10Q-20-23-7-23Q-19-18-21-11Q-23-7-26-10Z" />
      <Eyes y={0} gap={16} size={1.02} />
      <g transform="translate(-1 12)">
        <Joint part="bill">
          <path fill="#EA681D" d="M-16-1C-13 11 12 12 16-1Z" />
          <path fill="#9D4127" d="M-14 0Q0 12 14 0Z" />
        </Joint>
        <Minnow />
        <path fill="#FF8623" d="M-17-1Q-17-4-10-5Q-2-12 10-5Q17-5 17-1C15 5-15 6-17-1Z" />
        <path stroke="#FFBE55" strokeWidth="2.4" strokeLinecap="round" d="M-9-2L-5-4" />
      </g>
    </Joint>
  </>;
}

export function Bird() {
  const id = useId();
  const down = `url(#${id})`;
  return <>
    <defs>
      <Shade id={id} light="#8CE0FB" dark="#3797DA" />
      <Shade id={`${id}-wing`} light="#50BCE9" dark="#3857AB" />
    </defs>
    <Joint part="tail" x={81} y={78}>
      <path fill="#3857AB" d="M-6 3Q27 8 29 21Q28 27 14 22Q17 28 11 29Q1 29-9 18Z" />
      <path fill="#508DE0" d="M-2 0Q32 1 34 12Q33 21 12 15Z" />
    </Joint>
    {[46, 72].map((x, i) => <Joint part="paw" key={x} x={x} y={93} flip={!i}>
      <path fill="none" stroke="#EF852F" strokeWidth="5" strokeLinecap="round"
        d="M0 0L2 13L0 20M3 14L9 19M1 13L-6 16" />
    </Joint>)}
    {[-1, 1].map(side => <Joint key={side} part="wing" x={60 + 23 * side} y={72} flip={side < 0}>
      <path fill={`url(#${id}-wing)`} stroke="#367FBF" strokeWidth=".95" strokeLinejoin="round"
        d="M-5-3Q17-11 32-29C38-37 42-21 33-11C43-17 41 3 29 6Q35 7 30 13Q21 21-3 13Z" />
      <path fill="#AAE3FF" d="M4 1Q23-6 31-17Q27-5 16-1L25-3Q20 6 5 7Z" />
    </Joint>)}
    <path fill={down} d="M27 73Q28 46 61 48C107 49 109 108 61 108Q24 108 27 73Z" />
    <path fill="#FFF7D9" d="M32 88Q36 64 59 65Q81 64 84 94Q74 108 58 108Q39 107 32 88Z" />
    <Heart x={58} y={89} fill="#FF9965" />
    <Joint part="head" x={59} y={47} angle={-6}>
      <path fill={down} stroke="#469DD5" strokeWidth=".9" strokeLinejoin="round" d="M-35 0Q-33-28-8-30Q-17-40-6-38Q1-37 4-29Q10-37 16-32L11-28Q35-24 35 1C36 20 18 30 0 30Q-36 29-35 0Z" />
      <path fill="#E4FAFF" d="M-31 7C-34-10-11-17 0-1C10-17 32-10 31 7Q29 27 0 29Q-27 28-31 7Z" />
      <Eyes y={4} gap={14} size={.97} />
      <Beak y={11} />
    </Joint>
  </>;
}

function RoosterEye() {
  return <>
    <ellipse cx="4" cy="9.5" rx="5.4" ry="2.5" fill="#FF9A79" />
    <Eye size={1.08} />
  </>;
}

function RoosterHead({ id }: { id: string }) {
  const red = `url(#${id}-red)`;
  return <Joint part="head" x={41} y={44}>
    <path fill={`url(#${id})`} d="M-21 14Q-18-9-4-10Q16-10 20 6Q21 17 23 23Q18 24 21 31L16 29Q19 43 6 35Q1 50-5 36Q-10 45-17 34Q-23 27-21 14Z" />
    <path fill={red} d="M-16-13C-28-20-26-36-15-31L-11-27C-13-42 1-46 5-31C12-44 24-36 19-24C29-30 30-13 14-10Z" />
    <path fill="#FFA28B" d="M-8-32Q-6-40 0-36Q-4-36-6-31Q-8-29-8-32Z" />
    <circle cx="-19" cy="-27" r="1.6" fill="#FFA28B" />
    <path fill={`url(#${id}-hackles)`}
      d="M-23 1C-23-14-14-22-1-22C15-22 22-10 24 2Q25 12 33 17Q27 18 23 15Q25 21 28 24Q21 25 15 21Q15 27 17 30Q9 29 4 24Q4 29 1 33Q-6 29-10 23L-14 26Q-23 17-23 1Z" />
    <path fill="#FFFEF2" d="M-14-11Q-6-24 10-16Q1-18-3-11Q-3-14-2-15Z" />
    <path fill="#F8D390" d="M7 14Q13 18 17 17L14 15L21 19Q14 20 7 14ZM-1 18Q4 21 6 21L4 22L7 25Q1 23-1 18Z" />
    <Joint part="roosterEye" x={-6} y={-5}><RoosterEye /></Joint>
    <Joint part="roosterFarEye" x={-12} y={-5} flip><RoosterEye /></Joint>
    <Joint part="wattle" x={-16} y={4}>
      <path fill="#BD2338" d="M-4 0C-9 8-14 23-6 23Q1 23 2 2Z" />
      <path fill={red} d="M-2 0C-1 8-9 16-6 22C-2 30 10 26 8 17Q7 9 2-1Z" />
      <path fill="#FF826F" d="M-4 17Q-3 22 1 22Q-5 25-4 17Z" />
    </Joint>
    <Joint part="roosterBeak" x={-25} y={2}>
      <Joint part="lowerBeak" x={11}>
        <path fill="#EF8016" d="M-21 4Q-7 12 0 0L-9-1Z" />
        <path fill="#903621" d="M-20 4Q-7 6 0 0L-8-2Z" />
      </Joint>
      <path fill="#DD7717" d="M-12 6Q-9-6-1-6Q7-7 11 0C5 4-5 2-12 6Z" />
      <path fill="#FFC135" d="M-12 6C-11-7 5-12 11 0Q-5 0-12 6Z" />
      <path fill="#FFF09D" d="M-8 0Q-5-5 0-5Q-4-3-8 0Z" />
      <ellipse cx="3" cy="-3.3" rx="1.7" ry=".96" fill="#B66520" />
    </Joint>
  </Joint>;
}

export function Rooster() {
  const id = useId();
  return <>
    <defs>
      <Shade id={id} light="#FFCE5C" dark="#F17B23" />
      <Shade id={`${id}-red`} light="#FF5647" dark="#CF2036" />
      <Shade id={`${id}-hackles`} light="#FFFDF0" dark="#FFE5A4" />
    </defs>
    <Joint part="roosterTail" x={82} y={70}>
      <path fill="#20527A" d="M-9-3C2-54 47-48 42-11Q28-32 17-7Z" />
      <path fill="#478ABD" d="M5-18Q20-44 34-30Q21-34 5-18Z" />
      <path fill="#1A928F" d="M-6 5C7-38 48-27 44 8Q24-15 13 10Z" />
      <path fill="#164961" d="M-1 8C18-19 43 0 37 21Q30 9 10 18Z" />
      <path fill="#78D8C1" d="M8-7Q19-25 35-10Q20-16 8-7Z" />
    </Joint>
    {[44, 70].map((x, i) => <WalkingLeg key={x} index={i} part={i ? "back" : "front"} x={x} y={96}
      length={17} upper={2.6} lower={2.6} coat="#DF7523">
      <path fill="none" stroke="#DF7523" strokeWidth="5.2" strokeLinecap="round"
        d="M0 0L-9 5M-1 0L-12-2M0 0L6 4" />
    </WalkingLeg>)}
    <path fill="#B84925" d="M20 68Q20 50 67 61Q91 72 101 60Q106 90 79 102C52 112 20 106 20 68Z" />
    <Joint part="wing" x={66} y={73} angle={-11}>
      <path fill="#D66126" d="M-7 0C-1-17 20 4 38-6Q30 19 7 21Q-16 20-7 0Z" />
      <path fill="#F9953A" d="M-5-1C-1-14 16 2 30-2Q27 5 19 7L22 10L13 11Q-8 14-5-1Z" />
      <path fill="#FFCE67" d="M3 0Q10 3 19 3Q4 9 3 0Z" />
    </Joint>
    <RoosterHead id={id} />
  </>;
}
