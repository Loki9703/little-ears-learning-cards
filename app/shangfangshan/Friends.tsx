import { memo, useId } from "react";
import { Bear } from "../animals/Cubs";
import { Eye, Joint, Shade } from "../animals/Details";
import { Monkey } from "../animals/Forest";
import { Lion, Elephant } from "../animals/Savanna";
import { Grazer } from "./Grazers";
import { Hunter, Kangaroo, Lemur, Wolf, Zebra } from "./Mammals";
import { CanopyBird, MarshBird, Peacock, Vulture } from "./Birds";
import { behaviour } from "./movement";
import type { Species } from "./park";

function Reptile({ turtle }: { turtle: boolean }) {
  const id=useId(), olive="url(#"+id+")";
  return <>
    <defs><Shade id={id} light={turtle?"#b7b775":"#a9cf64"} dark={turtle?"#6d7047":"#42835b"}/></defs>
    <Joint part="tail" x={91} y={76}>
      {turtle ? <path d="M-5-8L31 4L-5 7Z" fill={olive}/> : <>
        <path d="M-6 13C36 8 42-14 31-35C28-13 11-11-5-13Z" fill={olive}/>
        <path d="M6-10Q11-17 15-11L20-14L22-18L27-18L31-26L31-15Q23-1 6-5" fill="#396447"/>
        <path d="M14-7L21 4M24-12L30-5" stroke="#316242" strokeWidth="4"/>
      </>}
    </Joint>
    <Joint part="back" x={90} y={81}>
      <path fill="#4c6740" d="M-7 0Q-16 4-18 19L-8 18L-5 22L4 18L12 20L13-7"/>
    </Joint>
    {turtle ? <>
      <path fill="#f4dc9e" d="M26 76Q54 56 114 73Q114 93 76 94Q31 94 26 76"/>
      <path fill="#524b39" d="M26 74C26 47 93 36 111 63Q120 76 110 81Q80 95 35 83Z"/>
      <path fill={olive} d="M28 74Q45 41 91 53Q112 59 113 74Q87 89 32 79Z"/>
      {[[43,67,4],[59,62,5],[73,57,2.8],[88,63,5],[103,70,3],[76,70,5],[62,75,2],[94,74,2]].map(([x,y,r])=>
        <ellipse key={x} cx={x} cy={y} rx={r+1} ry={r*.75} fill="#e9ca64" stroke="#6c593b" strokeWidth="2.3"/>)}
    </> : <>
      <path fill="#396447" d="M37 68L45 53L54 51L59 55L65 49L76 49L80 54L86 51L94 54L102 66Z"/>
      <ellipse cx="68" cy="75" rx="41" ry="20" fill={olive}/>
      <path fill="#ffe6a0" d="M31 78Q61 88 104 79Q95 96 66 96Q29 98 31 78"/>
      {[59,72,85,98].map((x,i)=><g key={x} transform={"translate("+x+" "+(59+Math.abs(1-i)*2)+")"}>
        <path d="M-5 1L-1-5L6-4L5 3L-4 4ZM-8 7L-1 5L3 10L-7 12Z" fill="#42794d"/>
        <path d="M-1-3L4-2" stroke="#bade71" strokeWidth="2"/>
      </g>)}
      <path d="M63 75L66 76M74 74L76 74M86 73L88 72" stroke="#fbdb79" strokeWidth="4"/>
    </>}
    <Joint part="front" x={54} y={81}>
      <path d="M-5-2Q-22 11-16 22L-8 18L-10 24L-1 19L0 23L11 9L11-2Z" fill={olive}/>
      <path d="M-13 17L-8 12M-5 18L0 12" stroke="#e2c375" strokeWidth="1.8"/>
    </Joint>
    <g transform="translate(41 70)"><g data-neck=""><g data-joint="head">
      {turtle ? <>
        <path d="M29 6Q7 7-1-8C-10-21-26-21-32-10L-40-13Q-43-8-39-6L-33-4Q-31 10-17 10L25 18Z" fill={olive}/>
        <path fill="#ffe9ad" d="M-32 0Q-29 6-14 5L25 13L29 19L-15 13Q-29 11-32 0"/>
        <path d="M-6-3h1M0 3h.6M7 8h2M-8 4h.1M-26-9h.2" stroke="#ffda58" strokeWidth="4"/>
        <Eye x={-17} y={-7} size={.94}/>
        <path d="M-31 1Q-25 6-19 1" stroke="#703735" fill="none" strokeWidth="2"/>
        <ellipse cx="-39" cy="-10" rx="1.5" ry="2" fill="#42353b"/>
      </> : <>
        <path fill={olive} d="M-23-6Q-27-26-12-24Q-7-24-4-20Q-1-29 12-25Q27-20 23 4L9 15L-19 10Z"/>
        <circle cx="-14" cy="-14" r="7.5" fill="#fffbcf"/><circle cx="6" cy="-15" r="9" fill="#fffbcf"/>
        <Eye x={-14} y={-14} size={.89}/><Eye x={6} y={-15} size={1.06}/>
        <ellipse cx="15" cy="-6" rx="5.5" ry="2.6" fill="#ff9979"/>
        <g transform="translate(13 7)"><g data-joint="lowerBeak">
          <path d="M-50 0Q-50 19-21 15Q0 16 5-2Z" fill="#ffe3a1"/>
          <path d="M-49 1Q-41 12-19 10Q-4 10 3-2Z" fill="#91403b"/>
          <path d="M-42 6Q-20 0-9 9Q-26 14-42 6" fill="#ff8584"/>
          <path d="M-39 8L-35-1L-31 10M-22 10L-18 1L-14 10" fill="white"/>
        </g></g>
        <path fill={olive} d="M-39 3Q-39-9-29-8Q-16-4 2-7L19 4Q7 13-32 11Q-39 10-39 3"/>
        <path d="M-34 10L-30 16L-26 11M-18 11L-14 16L-11 11M-3 10L0 14L4 9" fill="white"/>
        <path d="M-36 9Q-10 16 15 6" stroke="#35593e" strokeWidth="1.8" fill="none"/>
        <path d="M-34-1h.3M-24-2h.3" stroke="#354b43" strokeWidth="3.5"/>
      </>}
    </g></g></g>
  </>;
}

function Figure({ id }: { id: Species }) {
  switch (id) {
    case "shanLemur": return <Lemur/>;
    case "shanWolf": return <Wolf/>;
    case "shanLion": return <Lion/>;
    case "shanElephant": return <Elephant/>;
    case "shanMonkey": return <Monkey golden/>;
    case "shanBear": case "shanBrown": return <Bear black={id==="shanBear"}/>;
    case "shanPeacock": return <Peacock/>;
    case "shanSwan": case "shanCrane": case "shanFlamingo": return <MarshBird id={id}/>;
    case "shanVulture": return <Vulture/>;
    case "shanToucan": case "shanParrot": case "shanHornbill":
      return <CanopyBird id={id}/>;
    case "shanMilu": case "shanDeer": case "shanGiraffe": case "shanAlpaca": case "shanBharal":
      return <Grazer id={id}/>;
    case "shanKangaroo": return <Kangaroo/>;
    case "shanZebra": return <Zebra/>;
    case "shanTurtle": case "shanAlligator": return <Reptile turtle={id === "shanTurtle"}/>;
    default: return <Hunter id={id}/>;
  }
}

export const Friend = memo(function Friend({ id }: { id: Species }) {
  const { gait, view } = behaviour[id];
  return <svg viewBox="0 0 128 128" strokeLinecap="round" strokeLinejoin="round"
    data-rig={gait} aria-hidden="true" className="sf-friend">
    <g data-view={view}><Figure id={id}/></g>
  </svg>;
});
