import { useId } from "react";
import { Eye, Joint, Shade } from "./Details";
import { gooseBill, gooseOutline } from "./gooseMotion";

function GooseFace({ bill }: { bill: string }) {
  return <Joint part="head" x={34} y={21}>
    <Joint part="farEye" x={-10} y={-1} flip>
      <ellipse cx={3.4} cy={7.4} rx={3.8} ry={2.25} fill="#FFA38E" />
      <Eye size={.85} />
    </Joint>
    <Joint part="gooseEye" y={-1}>
      <ellipse cx={3.4} cy={7.4} rx={3.8} ry={2.25} fill="#FFA38E" />
      <Eye size={.85} />
    </Joint>
    <Joint part="gooseBill" x={-20} y={4}>
      <Joint part="bill">
        <path fill="#F56722" d="M-11 0Q0-1 10-2C10 6 5 9-4 8Q-12 7-11 0Z" />
        <path fill="#893527" d="M-11 0Q1-1 10-2Q7 9-5 6Q-10 5-11 0Z" />
        <path fill="#FF8B79" d="M-5 6Q-2 3 3 5Q0 7-5 6Z" />
      </Joint>
      {/* The rounded forehead knob flows into the sloping upper bill. */}
      <path data-joint="gooseUpper" fill={bill} d={gooseBill()} />
      <Joint part="gooseKnob">
        <path fill="#F56A1D" d="M0-10.5Q4-9 10-11.5Q9-9 9-7Q5-9.7 0-10.5Z" />
        <path fill="#FFD579" d="M1.2-13C1.3-15.7 4.4-17.2 6-16Q6.7-15.5 4.9-14.9Q3.7-14.7 2.6-12.8Q1.1-12 1.2-13Z" />
        <path fill="#FFE28A" d="M-10-1Q-8-5-4-6L-7-2Q-12 2-10-1Z" />
        <ellipse cx={1} cy={-4.5} rx={2.25} ry={1.2} transform="rotate(-26 1 -4.5)" fill="#BC471D" />
      </Joint>
    </Joint>
  </Joint>;
}

function GooseWing({ shade, far = false }: { shade: string; far?: boolean }) {
  const feathers = <>
    <path fill={far ? "#C0DDF2" : "#B6D6EE"} stroke="#91BBD9" strokeWidth=".95" strokeLinejoin="round"
      d="M-9-2C-4-18 14-16 29-12Q45-8 58-16Q65-19 61-9Q59-4 51 1Q60-1 53 6Q49 11 38 12Q43 14 35 17C14 24-17 16-9-2Z" />
    <path fill={far ? "#E2F0FB" : shade}
      d="M-8 0C-8-14 11-16 26-12Q47-6 61-16Q60-6 43 1L53-1Q47 7 29 9L38 10C21 19-10 13-8 0Z" />
    <path fill="#FFF" d="M-5-2C-2-15 13-14 26-10Q41-6 49-9Q45-3 30-2Q33 0 40-1Q34 4 19 3L26 5C12 12-7 7-5-2Z" />
    <path fill="none" stroke="#D6EBF7" strokeWidth="1.7" strokeLinecap="round" d="M4-3Q8 1 13-3M13 2Q18 5 23 1M19-6Q22-3 27-5" />
  </>;
  return far
    ? <Joint part="gooseFarWing" x={62} y={79} flip>{feathers}</Joint>
    : <Joint part="gooseShoulder" x={57} y={79}><Joint part="wing">{feathers}</Joint></Joint>;
}

function WebbedFoot({ far = false }: { far?: boolean }) {
  return <Joint part={far ? "back" : "front"} x={far ? 88 : 50} y={far ? 97 : 101}>
    <path fill="#D94820" d="M-6 0H4L3 14Q10 20 5 23L-5 24Q-12 28-18 24Q-31 26-23 20L-6 14Z" />
    <path fill={far ? "#F76D26" : "#FF8B2D"}
      d="M-4 3H2L1 14Q7 18 6 21Q5 23-5 22Q-12 26-17 22Q-31 25-20 20L-3 14Z" />
    <path fill="none" stroke="#E55B1E" strokeWidth="1.4" strokeLinecap="round" d="M-17 23L-8 18M-5 23L-2 18" />
    <path fill="none" stroke="#FFBE59" strokeWidth="1.2" strokeLinecap="round" d="M-19 21L-14 19" />
  </Joint>;
}

export function Goose() {
  const id = useId();
  const wing = `url(#${id}-wing)`;
  return <>
    <defs>
      <Shade id={`${id}-wing`} light="#FFFFFF" dark="#DEEFFB" />
      <Shade id={`${id}-down`} light="#FFF" dark="#FFF9E9" />
      <linearGradient id={`${id}-bill`} x2="0" y2="1">
        <stop stopColor="#FF5A29" /><stop offset=".41" stopColor="#FF8424" />
        <stop offset=".65" stopColor="#FFB12D" /><stop offset="1" stopColor="#FF7D1B" />
      </linearGradient>
      <path id={id} data-joint="gooseNeck" d={gooseOutline()} />
      <clipPath id={`${id}-clip`}><use href={`#${id}`} /></clipPath>
    </defs>
    <WebbedFoot far />
    <WebbedFoot />
    <Joint part="gooseTail" x={94} y={78}>
      <path fill="#CDE5F7" stroke="#94BFDC" strokeWidth="1" strokeLinejoin="round"
        d="M-5-9Q12-9 28-21Q34-24 30-13Q29-10 25-7Q35-12 30-3Q23 9 1 13Z" />
      <path fill="#FFF" d="M-1-7Q15-10 29-20Q27-10 14-4L25-7Q19 1 1 3Z" />
    </Joint>
    <GooseWing far shade={wing} />
    <use href={`#${id}`} fill="#C7E2F5" stroke="#93BFD9" strokeWidth="1.15" />
    <g clipPath={`url(#${id}-clip)`}>
      <use href={`#${id}`} transform="translate(-2 -2)" fill="#E1F1FC" />
      <use href={`#${id}`} transform="translate(-4 -6)" fill={`url(#${id}-down)`} />
    </g>
    <GooseWing shade={wing} />
    <GooseFace bill={`url(#${id}-bill)`} />
  </>;
}
