import { memo } from "react";
import type { AnimalSlug } from "../animalMotion";
import { Animal } from "../zoo/AnimalZoo";
import type { Region } from "./places";

const stars = {
  farm: ["#ff7862", "#c44743"], pond: ["#ffd143", "#df8115"], woods: ["#79df85", "#259861"],
  garden: ["#cf98ff", "#9157c2"], plain: ["#59dcff", "#2985c7"],
};
const outline = "M46 13Q50 5 55 13L66 33L88 37Q97 39 90 46L75 62L78 84Q79 93 71 89L50 79L29 89Q21 93 22 84L25 62L9 46Q3 39 12 37L34 33Z";

export function Star({ id, empty = false, small = false }: { id: Region; empty?: boolean; small?: boolean }) {
  const [top, side] = stars[id];
  return <svg className="rail-star" aria-hidden="true" viewBox="0 0 100 100" strokeLinejoin="round">
    <path d={outline} stroke={empty ? "currentColor" : "#fffdf5"} fill={empty ? "currentColor" : side}
      strokeWidth={small ? 5 : 11} transform="translate(0 1)"/>
    {!empty && <>
      <path d={outline} transform="translate(0 -4)" stroke={side} strokeWidth="3.5" fill={top}/>
      <path d="M16 40L37 36L50 13L44 42M54 15L64 32L82 37L64 39Z" fill="#fff9bb" opacity=".6"/>
      <path d="M29 60L27 80L47 72L36 71M55 72L72 80L70 64L66 73Z" fill={side} opacity=".55"/>
      {!small && <>
        {[38,62].map(x => <g key={x}>
          <ellipse cx={x} cy="48" rx="4" ry="5.8" fill="#583428"/>
          <circle cx={x-1} cy="46" r="1.6" fill="white"/>
        </g>)}
        <path d="M44 58Q50 66 56 58" fill="none" stroke="#643529" strokeWidth="3.6" strokeLinecap="round"/>
        <path d="M29 56h5M66 56h5" stroke="#ff6c7a" strokeWidth="5.5" strokeLinecap="round"/>
      </>}
    </>}
  </svg>;
}

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return <g transform={`translate(${x} ${y}) scale(${r/14})`}>
    <circle r="14" fill="#2c4860" stroke="#21334a" strokeWidth="1.7"/>
    <circle r="10.6" fill="#e94a43" stroke="#fff3bc" strokeWidth="2.8"/>
    <g className="rail-spokes">
      <path d="M0-9V9M-8-5L8 5M-8 5L8-5" stroke="#ffae56" strokeWidth="3.6"/>
      <circle r="4.8" fill="#ffdf6a" stroke="#982e26" strokeWidth="1.8"/>
      <circle cy="7" r="2.4" fill="#fff7c8"/>
    </g>
  </g>;
}

export const Engine = memo(function Engine() {
  return <svg viewBox="0 0 116 100" className="rail-engine" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
    <g stroke="#243e56" strokeWidth="3">
      <path d="M12 70H95L112 85H83Z" fill="#df4842"/>
      <path d="M24 14H57V68H12V23Z" fill="#fd6853"/>
      <path d="M10 19Q9 9 20 8H50Q59 8 61 19V23H10Z" fill="#267991"/>
      <path d="M18 13H49" stroke="#74f2ed" strokeWidth="4"/>
      <rect x="20" y="29" width="28" height="25" rx="7" fill="#fff6bc"/>
      <rect x="24" y="33" width="20" height="17" rx="4" stroke="none" fill="#6dd6eb"/>
      <path d="M27 42L34 35M35 47L42 40" stroke="white" strokeWidth="3"/>
      <path d="M64 43L61 33L59 29H74L71 43Z" fill="#ffdc4c"/>
      <path d="M85 42L81 20H101L97 42Z" fill="#187f91"/>
      <rect x="77" y="14" width="28" height="10" rx="4.5" fill="#ff5d49"/>
      <rect x="49" y="38" width="55" height="31" rx="11" fill="#24babb"/>
      <path d="M57 41H96" stroke="#76e7d9"/>
      <path d="M61 39V67M91 39V67" stroke="#ffe789" strokeWidth="6"/>
      <path d="M6 60H49L54 66H103V74H6Z" fill="#f39734"/>
      <path d="M100 44Q116 41 111 58Q104 63 100 59Z" fill="#ffde48"/>
      <path d="M105 49V54" stroke="#fffabf"/>
    </g>
    <path d="M75 41L79 48L88 50L81 56L83 64L75 60L67 64L69 56L62 50L71 48Z" fill="#fff4ab" stroke="#c27528" strokeWidth="2"/>
    <Wheel x={30} y={76} r={19}/><Wheel x={66} y={81} r={14}/><Wheel x={94} y={81} r={14}/>
    <path d="M30 77L66 82H94" stroke="#673638" strokeWidth="6.5" strokeLinecap="round"/>
    <path d="M30 76L66 81H94" stroke="#ffdc78" strokeWidth="3.5" strokeLinecap="round"/>
  </svg>;
});

const carColors = [
  ["#ffb931","#df7329","#fff38b"], ["#42cbb1","#188889","#b5ffb7"], ["#ff778d","#cd4c65","#ffcbba"],
];
export const Carriage = memo(function Carriage({ slug, index }: { slug?: AnimalSlug; index: number }) {
  const [paint, shade, highlight] = carColors[index];
  return <span className="rail-car" data-rider={slug}>
    <span className="rail-seat" style={{ background: highlight, borderColor: shade }}/>
    {slug ? <span className="rail-passenger"><Animal slug={slug} /></span> :
      <svg viewBox="0 0 100 100" className="rail-empty" aria-hidden="true">
        <circle cx="50" cy="36" r="24" stroke={shade} fill="#fffdee" strokeWidth="3.5" strokeDasharray="6 4"/>
        <path d="M50 25V47M39 36H61" stroke={shade} strokeWidth="7" strokeLinecap="round"/>
      </svg>}
    <svg viewBox="0 0 100 100" className="rail-wagon" aria-hidden="true" strokeLinejoin="round">
      <path d="M7 60H93L86 81H14Z" fill={shade} stroke="#36475a" strokeWidth="3"/>
      <rect x="4" y="56" width="92" height="20" rx="8" fill={paint} stroke={shade} strokeWidth="3"/>
      <rect x="8" y="58" width="84" height="5" rx="2.5" fill={highlight}/>
      <path d="M50 76C31 64 45 56 50 63C55 56 69 64 50 76" fill="#fffad0" stroke={shade} strokeWidth="2"/>
      <Wheel x={25} y={85} r={11.5}/><Wheel x={75} y={85} r={11.5}/>
    </svg>
  </span>;
});

export function SnapshotIcon() {
  return <svg aria-hidden="true" viewBox="0 0 48 44" width="40" height="36" stroke="#5c3940" strokeWidth="2.5">
    <path d="M5 11H14L18 5H29L34 11H42Q46 11 46 16V34Q46 39 40 39H7Q2 39 2 34V16Q2 11 5 11Z" fill="#ff8865"/>
    <rect x="4" y="17" width="40" height="14" stroke="none" fill="#ffeac0"/>
    <circle cx="24" cy="24" r="12" fill="#ffcf55"/><circle cx="24" cy="24" r="8" fill="#46bdd5"/>
    <circle cx="21.5" cy="21" r="3" stroke="none" fill="white"/>
    <circle cx="39" cy="16" r="2.5" stroke="none" fill="#fff8a2"/>
  </svg>;
}
