import { useId } from "react";
import { animalPose, animalProfiles } from "../animalMotion";
import { monkeyFrame } from "./monkeyMotion";
import { Eyes, Joint, Muzzle, Scarf, Shade, Smile } from "./Details";

export function Monkey({ golden = false }: { golden?: boolean } = {}) {
  const id = useId();
  const fur = `url(#${id})`;
  const frame = monkeyFrame(animalPose(animalProfiles.小猴子, 0, 0, 0, 0));
  return <>
    <defs><Shade id={id} light={golden ? "#ffd76b" : "#BA7242"} dark={golden ? "#d97b25" : "#803A27"} /></defs>
    <g data-monkey-tail="" transform={frame.tail}>
      <Joint part="tail" x={78} y={99}>
        <path fill="none" stroke={golden ? "#dc8727" : "#8C482C"} strokeWidth="8" strokeLinecap="round"
          d={golden ? "M0 0C23 18 47 5 42-21S16-49 37-69" : "M0 0C24 17 43 0 41-20C39-41 13-33 19-19Q22-12 29-16"} />
      </Joint>
    </g>
    <g data-monkey-body="" transform={frame.torso}>
      <path fill={fur} d="M33 91Q34 57 55 56Q82 56 83 91Q83 113 58 113Q31 113 33 91Z" />
      <ellipse cx="58" cy="92" rx="17" ry="18" fill="#FFDC9F" />
    </g>
    {frame.limbs.map(({ leg, toe, arm }, i) =>
      <g key={i} data-monkey-limb={i} strokeLinecap="round">
        <path d={leg} stroke={golden ? "#cd7224" : i ? "#93452A" : "#803920"} strokeWidth="15" fill="none" />
        <g transform={toe}>
          <path fill="#FFC78F" d="M-10 0Q-8-9 2-7Q12-5 12 2Q11 6-1 6Q-12 6-10 0Z" />
          <path d="M4-4L6-1M8-3L10 0" stroke="#C47B50" strokeWidth="1.4" />
        </g>
        <path d={arm} stroke={golden ? "#e9982b" : i ? "#A24F2A" : "#843D22"} strokeWidth="10.5" fill="none" />
      </g>)}
    <Scarf x={58} y={72} size={.7} color="berry" />
    <Joint part="head" x={56} y={43} angle={-7}>
      {[-1,1].map(s => <Joint key={s} part="ear" x={s * 33} y={2} flip={s < 0}>
        <circle r="15.2" fill={golden ? "#df8822" : "#A6542D"} /><circle r="10.8" fill="#FFBC91" />
        <path fill="#CA7151" d="M-3-4Q8-9 5 4Q1-4-3-1Z" />
      </Joint>)}
      <path fill={fur} d="M-34 0Q-33-25-12-29Q-15-35-6-38Q-7-31 1-33Q12-37 15-31L9-30Q35-23 35 0Q35 32 0 33Q-34 33-34 0Z" />
      {golden && [-1,1].map(s=><path key={s} transform={"scale("+s+" 1)"} fill="#ffd269" d="M21-19Q34-15 36 0L33-2L40 16L35 13L35 23L31 19L27 30L22 24L19 32L10 26Z"/>)}
      <path fill={golden ? "#b0def4" : "#FFDA9F"} d="M0-11C-12-26-34-13-26 6C-39 33 37 40 27 6C34-12 13-26 0-11Z" />
      <Eyes y={1} gap={13} size={.92} />
      {golden && <ellipse cy="5" rx="6" ry="3.6" fill="#70b4df"/>}
      <path d="M-2 6L-3 5M2 6L3 5" stroke={golden ? "#37507b" : "#83432B"} strokeWidth="2" strokeLinecap="round" />
      <Smile y={11} size={1.05} />
    </Joint>
    {frame.limbs.map(({ palm }, i) =>
      <g key={i} data-monkey-palm={i} transform={palm} strokeLinecap="round">
        <path fill="#FFC28B" d="M-7 2Q-12-9-9-10Q-7-11-5-6Q-6-14-3-14Q0-14 0-7Q2-15 5-12Q7-11 5-4Q9-10 11-6Q10 1 5 5Q-3 9-7 2Z" />
        <path d="M-4 2Q-2-1 2 0" stroke="#DD875C" strokeWidth="1.2" fill="none" />
        {!i && <g data-banana="" transform={frame.fruit}>
          <path fill="#E68B1B" d="M-11-18Q-11-4 10-9Q3 3-8-3Q-16-7-14-18Z" />
          <path fill="#FFDF51" d="M-11-18Q-11-5 10-9Q2-1-8-6Q-14-9-14-18Z" />
          <path d="M-13-18L-12-20" stroke="#6A592B" strokeWidth="2.7" />
          <path d="M-10-12Q-7-7 0-7" stroke="#FFF7BF" strokeWidth="1.7" fill="none" />
          <g transform="translate(-7 -7)">
            <g data-peel="" transform="scale(0)">
              <path d="M-4 0Q-7-23 1-24Q6-22 4 0Z" fill="#fff1ad" />
              <path d="M0-8Q15-13 16 4Q9-5 0-3Q-10-6-14 5Q-17-10 0-8" fill="#ffcb2b" />
            </g>
          </g>
        </g>}
      </g>)}
  </>;
}

export function Rabbit() {
  const id = useId();
  const fur = `url(#${id})`;
  return <>
    <defs>
      <Shade id={id} light="#FFFFFF" dark="#F9E4E0" />
      <Shade id={`${id}-pink`} light="#FFB6C0" dark="#FB8696" />
    </defs>
    <Joint part="tail" x={92} y={96}>
      <path fill="#FFFBF6" stroke="#E4C7C6" strokeWidth="1.3" d="M-7-9Q-1-21 10-14Q23-11 19 0Q19 11 7 10Q-8 16-7-9Z" />
    </Joint>
    <path fill={fur} stroke="#DCB9B4" strokeWidth="1.4"
      d="M34 100Q34 71 58 69Q96 68 96 98Q97 116 66 116Q32 116 34 100Z" />
    {[-1,1].map(s => <Joint key={s} part="hop" x={63+s*19} y={106} flip={s<0}>
      <path fill={fur} stroke="#DDBFBD" strokeWidth="1.4" d="M-9 1C-7-13 13-11 14 6Q15 15 4 15Q-13 15-9 1Z" />
      <ellipse fill="#FFA8B0" cx="3" cy="5" rx="6.8" ry="5.5" />
      <g fill="#FC9FAA"><circle r="1.9" cx="-2" cy="-2" /><circle r="1.9" cx="3" cy="-4" /><circle r="1.9" cx="8" cy="-2" /></g>
    </Joint>)}
    <Scarf x={58} y={79} color="berry" size={.69} angle={-6} />
    <Joint part="head" x={57} y={54} angle={-6}>
      {[-1,1].map(s => <Joint part="ear" key={s} x={s*12} y={-18} flip={s<0} angle={s === 1 ? 16 : -10}>
        <path fill={fur} stroke="#D7A79F" strokeWidth="1.55" d="M-9 7C-15-18-5-38 3-34C16-31 13-4 6 7Z" />
        <path fill={`url(#${id}-pink)`} d="M-5 4C-7-11-3-29 3-27Q11-24 5 4Z" />
      </Joint>)}
      <path fill={fur} stroke="#D7A79F" strokeWidth="1.55"
        d="M-34 3Q-35-24-11-26Q-6-32 1-31L-1-28L9-29L8-26Q33-25 34 3C39 33-39 33-34 3Z" />
      <Eyes gap={14} y={2} size={.97} />
      <Muzzle y={8} size={.8} nose="#EE7882" fur="#FFF9F5" />
    </Joint>
    {[-1,1].map(s => <Joint key={s} part="rabbitArm" x={58+s*17} y={83} flip={s<0}>
      <path fill={fur} stroke="#E2C0B7" strokeWidth="1.2" d="M-4 0Q5-7 9 5C13 23-5 31-6 16Z" />
    </Joint>)}
  </>;
}
