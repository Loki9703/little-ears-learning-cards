import { useId } from "react";
import type { Court } from "./relay";

export function Medal({ done }: { done: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 340 156">
    <g fill="none" strokeWidth="10" strokeLinecap="round">
      {["#ff7587", "#ffad4d", "#ffec77", "#a5ed79", "#75daff", "#ba99ff"].map((color, i) =>
        <path key={color} stroke={color} d={`M${47+i*9} 126a${123-i*9} ${116-i*9} 0 0 1 ${246-i*18} 0`}/>)}
    </g>
    {[0,1].map(i => <g key={i} transform={i ? "translate(340 0) scale(-1 1)" : undefined}>
      <path d="M25 144a19 19 0 1 1 5-37a26 26 0 0 1 51-3a16 16 0 0 1 30 11a15 15 0 0 1-3 29" fill="#c8f5ff"/>
      <path d="M25 137a19 19 0 1 1 5-37a26 26 0 0 1 51-3a16 16 0 0 1 30 11a15 15 0 0 1-3 29" fill="white"/>
      {[46,68].map(x => <ellipse key={x} cx={x} cy="111" rx="3" ry="4" fill="#204361"/>)}
      <path d="M52 117q5 6 10 0" stroke="#58435d" fill="none" strokeWidth="2.4" strokeLinecap="round"/>
      <path d="M28 32Q30 48 43 50Q30 52 28 69Q26 52 13 50Q26 48 28 32" fill="#fff377" stroke="white" strokeWidth="3"/>
      <path d="M93 97L65 140L97 136L108 155L143 109" fill="#f36666" stroke="#fff7bf" strokeWidth="4"/>
    </g>)}
    <circle cx="170" cy="81" r="71" fill="#ffbf35" stroke="#fffcdd" strokeWidth="6"/>
    <circle cx="170" cy="81" r="61" fill="#fffadb" stroke="#f39422" strokeWidth="3"/>
    {done && <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M132 49C92 39 129 95 153 86M208 49C248 39 211 95 187 86" stroke="#f5a523" strokeWidth="8" fill="none"/>
      <path d="M163 87H177L180 113H160Z" fill="#ffa024"/>
      <path d="M131 41H209C207 121 132 121 131 41" fill="#ffc226" stroke="#ed8f1c" strokeWidth="4"/>
      <path d="M129 41H211" stroke="#ffdc4b" strokeWidth="10"/>
      <path d="M144 56Q145 72 153 79" stroke="#ffee94" fill="none" strokeWidth="5"/>
      <path d="M170 47L177 59L192 62L181 73L183 88L170 81L157 88L159 73L148 62L163 59Z" fill="#fff8c4"/>
      <path d="M151 111H189L196 123H144Z" fill="#f45f56" stroke="#bd4628" strokeWidth="3"/>
    </g>}
  </svg>;
}

// The same toy is used for the entrance, scoreboard and flying sprite.
// Each habitat has its own pattern, recognisable even with sound off.
export function BallArt({ court = "pond" }: { court?: Court }) {
  const id = useId();
  const shade = id + "shade";
  const cut = id + "cut";
  return <svg aria-hidden="true" viewBox="0 0 100 100" className="relay-ball">
    <defs>
      <clipPath id={cut}><circle cx="50" cy="50" r="46"/></clipPath>
      <radialGradient id={shade} cx=".33" cy=".25" r=".77">
        <stop stopColor="#fff" stopOpacity=".28"/>
        <stop offset=".61" stopColor="#fff" stopOpacity="0"/>
        <stop offset=".89" stopColor="#4e2058" stopOpacity=".12"/>
        <stop offset="1" stopColor="#4e2058" stopOpacity=".32"/>
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="47" fill="#fffcef" stroke="#fffcef" strokeWidth="5"/>
    <g clipPath={`url(#${cut})`}>
      {court === "woods" ? <>
        <path d="M0 0H100V100H0Z" fill="#7bd650"/>
        <g stroke="#159361" strokeWidth="9" fill="none">
          <path d="M44-5Q17 42 45 105M59-6Q94 50 59 106M28-4Q-14 47 30 104M73-4Q119 49 75 104"/>
        </g>
        <path d="M47 0Q29 45 48 98Q65 58 47 0" fill="#d7f65a"/>
      </> : court === "farm" ? <>
        <g fill="#254770" stroke="#47648a" strokeWidth="2" strokeLinejoin="round">
          <path d="M48 25L70 40L62 66H34L26 40Z"/>
          <path d="M28 0L48 9L69 0ZM0 14L11 17L10 42L-5 53M100 12L86 17L86 42L105 57M3 76L18 73L35 93L31 110M97 76L79 74L63 93L69 110"/>
          <path d="M48 9V25M26 40L10 42M70 40L86 42M34 66L18 73M62 66L79 74" fill="none"/>
        </g>
      </> : court === "garden" ? <>
        <path d="M0 0H100V100H0Z" fill="#f56194"/>
        {[0,60,120,180,240,300].map(angle => <ellipse key={angle} cx="51" cy="26" rx="11" ry="18"
          transform={`rotate(${angle} 50 50)`} fill="#fffaee"/>)}
        <circle cx="50" cy="50" r="16" fill="#ffba2e"/>
        <circle cx="48" cy="48" r="12" fill="#ffed56"/>
      </> : court === "plain" ? <>
        <path d="M0 0H100V100H0Z" fill="#ff9934"/>
        <path d="M50 4L63 34L96 38L72 61L79 95L50 78L20 95L27 61L4 38L36 34Z" fill="#ffef65" stroke="#fffcdd" strokeWidth="5" strokeLinejoin="round"/>
      </> : <>
        {["#fa5146", "#ffd73e", "#23c187", "#39bbff", "#9474ea", "#ff77a1"].map((fill, i) =>
          <path key={fill} d="M37 35Q18 23 12-25L74-18Q54 14 37 35"
            transform={`rotate(${i * 60} 37 35)`} fill={fill}/>)}
        <ellipse cx="37" cy="35" rx="12" ry="11" fill="#fffbed"/>
      </>}
      <circle cx="50" cy="50" r="46" fill={`url(#${shade})`}/>
      <path d="M16 40Q20 21 37 17" fill="none" stroke="white" strokeWidth="7" opacity=".78" strokeLinecap="round"/>
      <circle cx="16" cy="51" r="3.5" fill="white" opacity=".83"/>
    </g>
    <circle cx="50" cy="50" r="46" stroke="#592942" strokeOpacity=".45" strokeWidth="2.4" fill="none"/>
  </svg>;
}
