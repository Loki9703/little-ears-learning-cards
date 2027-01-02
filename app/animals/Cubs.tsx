import { useId } from "react";
import { animalPose, animalProfiles, petLegs } from "../animalMotion";
import { bearFrame } from "./bearMotion";
import { Eye, Joint, Shade, Smile } from "./Details";

type Coat = { fur: string; dark: string; panda: boolean };

function Ears({ fur, dark, panda }: Coat) {
  return <>{[-1, 1].map(side =>
    <Joint part="ear" key={side} x={side * (panda ? 28 : 25)} y={panda ? -22 : -23} flip={side < 0}>
      <circle r={panda ? 13 : 13.6} fill={panda ? dark : fur} />
      {panda ? <path fill="#656170" d="M-8-7Q3-15 9-5Q1-10-8-7Z" /> : <>
        <circle r="9.1" fill="#8F402B" />
        <path fill="#FFBA86" d="M-7 3C-7-7 4-9 7-2Q9 6 0 8Z" />
        <path fill="#FFCF8B" d="M-8-9Q1-15 8-9Q1-12-8-9Z" />
      </>}
    </Joint>
  )}</>;
}

function PandaFace() {
  return <>
    <path fill="#F5F0E6" d="M-41 6C-44-11-27-32 0-32S43-11 41 6C40 24 19 32 0 32S-40 24-41 6Z" />
    <path fill="#FFFDF7" d="M-41 2C-38-19-22-32 0-32S39-17 41 2Q36 28 0 28Q-36 28-41 2Z" />
  </>;
}

function PandaFeatures() {
  return <>
    {[-1,1].map(s => <g key={s}>
      <g transform={`translate(${s * 16} 2) scale(${s} 1)`}>
        <path fill="#31303B" d="M-10-2C-9-15 4-16 11-4C17 8 11 16 2 13C-7 10-11 5-10-2Z" />
        <path fill="#504E5D" d="M-8-4Q-3-17 8-6Q-3-12-8-4Z" />
      </g>
      <g transform={`translate(${s*15} 1)`}>
        <g data-joint="lid"><ellipse rx="5.4" ry="6" fill="#FFFCE6"/></g>
      </g>
      <Eye x={s*15} y={1} size={.83} />
      <g transform={`translate(${s*15} 1)`}><g data-joint="blink" transform="scale(0)">
        <path d="M-5 1Q0-3 5 1" fill="none" stroke="#FFFCE6" strokeWidth="1.55" strokeLinecap="round"/>
      </g></g>
      <ellipse cx={s*27} cy="12" rx="5.3" ry="2.65" fill="#FFA296"/>
    </g>)}
    <ellipse cy="12" rx="13.5" ry="10" fill="#fff" />
    <Smile y={14} size={.79} />
    <path d="M0 10V13Q-3 17-6 14M0 13Q3 17 6 14" stroke="#382930" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <path fill="#272630" d="M-5 7C-6 3 6 3 5 7Q0 15-5 7Z"/>
    <ellipse cx="-1" cy="6.4" rx="1.9" ry=".81" fill="#ACA4AD"/>
  </>;
}

function BrownFace({ fur }: { fur: string }) {
  return <>
    <path fill={fur} d="M-35-2Q-31-27-9-30Q-6-35 2-34L0-31Q9-35 14-30L11-29Q33-24 35-1L37 4L34 3Q39 29 0 31Q-38 30-34 4L-37 6Z"/>
    <path fill="#FFCB83" opacity=".58" d="M-26-15Q-19-26-8-26L-12-23L-5-23Q-16-21-26-15Z" />
  </>;
}

function BrownFeatures() {
  return <>
    {[-1,1].map(s => <g key={s}>
      <ellipse cx={s*14} cy="-9.6" rx="4.3" ry="1.8" fill="#FFE6A7" transform={`rotate(${s*13} ${s*14} -9.6)`}/>
      <Eye x={s*14} y={.8} size={.92} />
      <ellipse fill="#FF9975" cx={s * 22} cy="10" rx="5.4" ry="2.7" opacity=".94" />
    </g>)}
    <path fill="#F4C186" d="M-17 15Q-13-1 0 1Q15 1 17 15Q16 28 0 28Q-17 28-17 15Z"/>
    <path fill="#FFE6B3" d="M-17 14C-16 8-9 1 0 1S17 8 17 14C18 29-18 29-17 14Z"/>
    <Smile y={16} size={.94}/>
    <path d="M0 11V15Q-3 19-8 15M0 15Q4 19 8 15" fill="none" stroke="#582C24" strokeWidth="1.7" strokeLinecap="round"/>
    <path fill="#402120" d="M-8 6Q-8 2 0 2Q8 2 8 6C8 10 2 13 0 13S-8 10-8 6Z"/>
    <ellipse cx="-2.4" cy="5" rx="2.6" ry="1.2" fill="#A56855"/>
    {[-1,1].map(s=><path key={s} stroke="#CA8C5B" strokeLinecap="round" strokeWidth="1.6" d={`M${s * 11} 12h.1m${-s * 2} -2h.1`}/>)}
  </>;
}

function Cane() {
  return <>
    <path d="M0 0L-9 14L22 17L39 21" fill="none" stroke="#366D30" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
    <path d="M1 0L-8 13L22 16L39 20" fill="none" stroke="#A0D44B" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M6 12L5 19M35 16L33 23" stroke="#EFF69C" strokeWidth="1.8" strokeLinecap="round"/>
    <path fill="#519D24" d="M30 19Q33 1 51 0Q45 16 30 19ZM35 20Q50 11 58 23Q44 26 35 20Z"/>
    <path fill="#94C83D" d="M35 21Q50 22 50 37Q39 35 35 21ZM32 18Q33 5 49 1Z"/>
  </>;
}

function Cub({ panda, black }: { panda: boolean; black?: boolean }) {
  const id = useId();
  const fur = `url(#${id})`, dark = `url(#${id}-dark)`;
  const profile = panda ? animalProfiles.大熊猫 : animalProfiles.小熊;
  const frame = bearFrame(animalPose(profile, 0, 0, 0, 0), panda);
  const limbs = (hind: boolean, feet: boolean, side?: number) => petLegs.map((leg, i) => {
    if (leg.hind !== hind || (side && leg.side !== side)) return null;
    const { path, transform } = frame.limbs[i];
    const color = black ? (leg.side < 0 ? "#252337" : "#444259") : frame.limbs[i].color;
    if (!feet) return <path key={leg.name} data-leg={leg.name} d={path} fill={leg.side > 0 ? dark : color}/>;
    const pad = panda ? "#C18C91" : "#FFCB8E";
    return <g key={leg.name} data-paw={leg.name} transform={transform}>
      <path fill={color} d="M-11 0C-11-8 10-11 11-1Q13 8 2 8H-4Q-13 7-11 0Z"/>
      <path fill="none" stroke={panda ? "#777280" : "#F3AE6D"} strokeWidth="1.6" d="M-6 3l-.4 3M-1 4v3M4 4l.5 2" strokeLinecap="round"/>
      {(hind || (!panda && leg.side < 0)) && <g data-pad={leg.name} transform="scale(0)">
        <ellipse rx="12" ry="12.5" fill={dark} />
        <path fill={pad} d="M-6 5Q-6 0 0-1Q6 0 6 5C6 11-6 11-6 5Z"/>
        {[-1,0,1].map(n => <ellipse key={n} cx={n*6} cy={-6+Math.abs(n)*2} rx="2.3" ry="2.8" fill={pad}/>)}
      </g>}
    </g>;
  });
  return <>
    <defs>
      <Shade id={id} light={black ? "#666983" : panda ? "#FFFFFF" : "#EFA755"} dark={black ? "#28273c" : panda ? "#F0E7D9" : "#B75C2D"}/>
      <Shade id={id+"-dark"} light={black ? "#50526a" : panda ? "#484857" : "#DB883E"} dark={black ? "#252337" : panda ? "#282837" : "#A25129"}/>
      <clipPath id={id+"-body"}><ellipse rx="48" ry="34"/></clipPath>
      <clipPath id={id+"-grip"}><rect data-grip-mask="" x={frame.maskX} y="-32" width="192" height="192"/></clipPath>
    </defs>
    <g data-cub="roll" transform={frame.roll}>
      {limbs(true,false,1)}
      {/* The trunk is painted on the canvas below this SVG. Hide the far
          limbs where they wrap behind it, keeping them attached to the body. */}
      <g clipPath={`url(#${id}-grip)`}>
        {limbs(true,false,-1)}
        <g id={id+"-back-foot"}>{limbs(true,true,-1)}</g>
        <g id={id+"-far-arm"}>{limbs(false,false,-1)}</g>
        <g id={id+"-far-paw"}>{limbs(false,true,-1)}</g>
      </g>
      <g data-cub="torso" transform={frame.torso}>
        <ellipse rx="48" ry="34" fill={fur}/>
        <g clipPath={`url(#${id}-body)`}>
          {panda && <g data-cub="shoulders" transform={frame.shoulders}>
            <path fill={dark} d="M-53-47C-23-35 30-50 48-32C13-12 26 9 15 31Q-9 44-24 25C-25-4-18-25-53-28Z"/>
          </g>}
          <g data-cub="bib" transform={frame.bib}>
            {black ? null : panda ? <ellipse cy="18" rx="34" ry="26" fill={fur}/> :
              <path fill="#FFE1A6" d="M-31-14Q-21-14-9-8L-11-13L1-9L13-14L11-9L30-14C24-1 38 5 29 21Q2 42-28 22Q-37 12-31-14Z" />}
          </g>
          {!panda && <path fill="#FFC470" opacity=".64" d="M-32-21Q-21-32-4-30L-13-28L-8-27Q-24-25-32-21ZM23-22l6 2-1-4 8 8Z"/>}
        </g>
      </g>
      <g data-rear="" opacity={frame.rear}>
        <path data-haunch={petLegs[0].name} d={frame.limbs[0].haunch} fill={black ? "#252337" : frame.limbs[0].color}/>
        <use href={"#"+id+"-back-foot"}/>
      </g>
      <path data-haunch={petLegs[2].name} d={frame.limbs[2].haunch} fill={dark}/>
      {limbs(true,true,1)}
      <use data-front-copy="" opacity={frame.farArm} href={"#"+id+"-far-arm"}/>
      {limbs(false,false,1)}
      <g data-cub="head" transform={frame.head}>
        {black && <path d="M-18 26Q0 40 18 26Q16 40 0 47Q-16 40-18 26" fill="#fff2d7"/>}
        <Joint part="head">
          <Ears fur={fur} dark={dark} panda={panda}/>
          {panda ? <PandaFace/> : <BrownFace fur={fur}/>}
          <g data-cub="face" transform={frame.face}>
            {panda ? <PandaFeatures/> : <BrownFeatures/>}
          </g>
        </Joint>
      </g>
      {panda && <g data-cub="bamboo" transform={frame.bamboo}><Cane/></g>}
      <use data-front-copy="" opacity={frame.farArm} href={"#"+id+"-far-paw"}/>
      {limbs(false,true,1)}
      {!panda && <g data-cub="honey" transform={frame.honey}>
        <path fill="#FFA212" d="M-9-1Q-4-7 4-5Q12-3 7 7Q4 9 4 4Q3 0 0 1Q-7 4-9-1Z"/>
        <ellipse cx="-2" cy="-2.5" rx="4" ry="1.4" fill="#FFF898"/>
      </g>}
    </g>
  </>;
}

export function Bear({ black = false }: { black?: boolean } = {}) { return <Cub panda={false} black={black} />; }
export function Panda() { return <Cub panda />; }
