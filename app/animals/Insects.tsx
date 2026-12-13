import { useId } from "react";
import { Eyes, Heart, Joint, Shade, Smile } from "./Details";

function Antennae({ color }: { color: string }) {
  return <>{[-1, 1].map(s => <Joint part="ear" flip={s < 0} key={s} x={s * 7} y={-9}>
    <path d="M0 0Q1-16 12-19" fill="none" stroke={color} strokeWidth="2.2" />
    <circle fill={color} cx="12" cy="-19" r="3" />
    <circle fill="#FFF" opacity=".56" cx="11.4" cy="-20" r="1" />
  </Joint>)}</>;
}

export function Butterfly() {
  const id = useId();
  return <>
    <defs>
      <Shade id={id} light="#B188FB" dark="#634AB5" />
      <Shade id={`${id}-body`} light="#FFF3C0" dark="#FFBA7F" />
    </defs>
    {[-1, 1].map(s => <Joint part="flutter" key={s} x={64} y={71} flip={s < 0}>
      <path fill="#6946AD" d="M3 4C23-31 66 8 49 25Q46 38 33 37Q18 48 5 24Z" />
      <path fill="#EE8ECC" d="M11 3Q41-3 44 14Q45 29 32 29Q16 39 11 18Z" />
      <path fill="#FFC7E1" d="M13 6Q24 5 26 26Q16 28 13 6Z" />
      <circle fill="#FFEE94" cx="34" cy="16" r="6.2" />
      <path fill={`url(#${id})`} d="M4 1C16-40 47-64 58-48C67-37 58-30 60-22Q63-10 54-6Q50 10 28 8L6 5Z" />
      <path fill="#FFD1F1" d="M11 0Q29-36 46-41C55-43 55-25 44-17Q37-9 11 0Z" />
      <path fill="#FF91AB" d="M15 0Q36-26 46-32Q48-13 15 0Z" />
      <path fill="#8AE2E6" d="M17 3Q36-9 46-10Q44 5 17 3Z" />
      <g fill="#FFF9DE">
        <circle cx="40" cy="-44" r="2.9" /><circle cx="53" cy="-15" r="2.8" />
      </g>
    </Joint>)}
    <Joint part="tail" x={64} y={59}>
      <path fill="#5B357D" d="M-6 3C-15 16-7 49 0 49S15 16 6 3Z" />
      <path fill="#B387EF" d="M-9 19Q0 22 9 19L8 25Q0 28-8 25ZM-7 31Q0 34 7 31L5 37Q0 40-5 37Z" />
    </Joint>
    <path fill="#654296" d="M-6 0Q-11 21 0 21Q11 21 6 0Z" transform="translate(64 52)" />
    <Heart x={64} y={64} size={.55} />
    <Joint part="head" x={64} y={43} angle={-4} size={1.15}>
      <Antennae color="#674293" />
      <path fill={`url(#${id}-body)`} stroke="#7544AA" strokeWidth="1.7"
        d="M-13.5 1Q-13.5-12 0-12Q13.5-12 13.5 1Q13.5 13 0 13Q-13.5 13-13.5 1Z" />
      <Eyes y={-1} size={.59} gap={6.1} />
      <Smile y={4} size={.48} />
      <path fill="#EB71B6" d="M-6-11Q-5-17 0-12Q4-17 6-11Q0-8-6-11Z" />
    </Joint>
  </>;
}

export function Bee() {
  const id = useId();
  const stripe = "#503034";
  const honey = `url(#${id})`;
  return <>
    <defs>
      <Shade id={id} light="#FFF28A" dark="#F8A419" />
      <Shade id={`${id}-wings`} light="#F4FFFF" dark="#76D7EF" />
    </defs>
    {[0, 1].map(i => <Joint key={i} part="wing" x={59 + i * 5} y={59} angle={i ? 50 : 13}>
      <path fill={`url(#${id}-wings)`} stroke="#3B94B3" strokeWidth="2.25" opacity=".97"
        d="M-4 2C-24-25-13-52 6-50Q30-45 8-6L1 4Z" />
      <path fill="none" stroke="#FFF" strokeWidth="3" strokeLinecap="round" d="M-6-15Q-12-36 1-42" />
      <path d="M0-3Q-2-20 9-32M1-19L-3-26" fill="none" stroke="#77CBE1" strokeWidth="1.35" />
    </Joint>)}
    {[0, 1].map(i => <Joint key={i} part="paw" x={38 + i * 7} y={78 + i * 5} angle={i ? -4 : 5}>
      <path d="M0-3L-2 12L-9 17M12-2L13 17L10 23M22-2L29 19L36 23" stroke={i ? stripe : "#9D633A"}
        strokeWidth={i ? 4.4 : 3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Joint>)}
    <Joint part="tail" x={63} y={73}>
      <path fill={stripe} d="M46 4L61 15Q62 17 58 17L43 17Z" />
      <path fill={honey} d="M-4-17C24-36 53-14 53 12Q29 38-4 17Z" />
      <path fill={stripe} d="M5-21Q16 3 3 21Q9 25 16 25Q28 3 18-23Q11-23 5-21ZM29-21Q39 4 27 26Q35 25 39 22Q50 8 41-13Q35-18 29-21Z" />
      <path fill="#FFF5BE" d="M21-19Q25-19 28-17L30-12L23-14Z" />
    </Joint>
    <path fill={stripe} d="M30 70Q29 46 51 47L48 43Q60 43 66 54L70 52Q79 72 65 89Q39 100 30 70Z" />
    <path fill={honey} d="M36 68Q33 53 47 51L45 48Q55 47 60 55L63 53Q69 62 65 73L63 70Q62 84 53 86L54 82Q41 90 36 76Z" />
    <Heart x={54} y={66} size={.65} fill="#FA9361" />
    <Joint part="head" x={28} y={65} angle={-6}>
      <g transform="translate(-1 -1) scale(.91 1.08)"><Antennae color={stripe} /></g>
      <path fill={stripe} d="M-20 1Q-20-20 0-20Q21-20 21 1Q21 20 0 20Q-20 20-20 1Z" />
      <path fill={honey} d="M-19 3C-19-12-9-16-2-12C8-18 17-7 17 3Q17 18-2 18Q-19 18-19 3Z" />
      <Eyes x={-1.5} y={1} gap={7.8} size={.69} />
      <Smile x={-1.5} y={7} size={.6} />
    </Joint>
  </>;
}
