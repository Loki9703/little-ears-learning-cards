import type { Region } from "./places";

export function Chest({ open = false }: { open?: boolean }) {
  return <svg className="kite-chest" viewBox="0 0 96 86" aria-hidden="true" strokeLinejoin="round">
    <ellipse cx="48" cy="74" rx="45" ry="8" fill="#6c381f42"/>
    <g stroke="#883f26" strokeWidth="3">
      <path d="M10 39H86L83 69Q83 75 77 75H19Q13 75 13 69Z" fill="#c24130"/>
      <path d="M16 46H80V64H16Z" fill="#f16b3e" stroke="none"/>
      <path d="M15 58H81" stroke="#aa4229" strokeWidth="2"/>
      <path d="M12 44H23V69H73V44H84V70Q84 76 78 76H18Q12 76 12 70Z" fill="#ffbe33"/>
      <g transform={open ? "translate(0 -12)" : undefined}>
        <path d="M8 43V32Q8 15 27 15H69Q88 15 88 32V43Z" fill="#eb5240"/>
        <path d="M17 29Q18 21 26 21H68Q77 21 79 29" stroke="#ff9662" fill="none" strokeWidth="6"/>
        <path d="M8 42V30Q10 15 25 15H32Q21 18 21 31V42ZM88 42V30Q86 15 71 15H64Q75 18 75 31V42Z" fill="#ffc439"/>
        <rect x="6" y="35" width="84" height="11" rx="4" fill="#ffd84b"/>
      </g>
      {open && <path d="M10 34H86L82 45H14Z" fill="#7f372a"/>}
      <path d="M37 35H59V51Q48 64 37 51Z" fill="#ffda49"/>
    </g>
    <path d="M48 39A4 4 0 0 1 50 46L52 51H44L46 46A4 4 0 0 1 48 39" fill="#923923"/>
    <path d="M28 40H18M36 21H54M70 40H78" stroke="#fffba5" strokeWidth="3" strokeLinecap="round"/>
    <path d="M12 4Q13 15 21 16Q13 18 12 29Q10 18 2 16Q10 15 12 4ZM80 0Q81 8 89 9Q81 11 80 18Q79 11 72 9Q79 8 80 0Z"
      fill="#ffe14b" stroke="#fff" strokeWidth="2"/>
  </svg>;
}

export function Gem({ index, empty = false }: { index: number; empty?: boolean }) {
  const [base, shade, edge] = empty ? ["#ebdcc4", "#d4c2a8", "#bca98b"] : [
    ["#ff7b8f", "#e63062", "#a72553"], ["#4cdaed", "#198ad4", "#17669c"], ["#ffe55c", "#ff9c30", "#bc671c"],
  ][index];
  return <svg aria-hidden="true" viewBox="0 0 48 46">
    <path d="M4 17L14 5H34L44 17L24 41Z" fill={base} stroke={edge} strokeWidth="3.5" strokeLinejoin="round"/>
    <path d="M5 17H43L24 40Z" fill={shade}/>
    <path d="M16 17L24 39L32 17L24 6Z" fill="#ffffff60"/>
    <path d="M5 17H43M16 17L24 6L32 17" fill="none" stroke="#ffffff99" strokeWidth="2"/>
    {!empty && <path d="M12 14L16 9H20" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"/>}
  </svg>;
}

function Face({ y = 49, wide = 14 }: { y?: number; wide?: number }) {
  return <g transform={`translate(60 ${y})`}>
    {[-1,1].map(s => <g key={s} transform={`translate(${s * wide} 0)`}>
      <ellipse rx="5" ry="6.6" fill="#372334"/>
      <circle cx="-1" cy="-2" r="2.1" fill="#fff"/>
      <ellipse cx={s*5} cy="10" rx="6" ry="3.5" fill="#ff8689"/>
    </g>)}
    <path d="M-6 7Q0 15 6 7" stroke="#452538" strokeWidth="2.8" strokeLinecap="round" fill="none"/>
  </g>;
}

// Cut-paper sails. Each pair of wings folds about the same spine that
// connects to the ribbon on the flight canvas.
function Sail({ id }: { id: Region }) {
  if (id === "pond") return <>
    <path d="M60 69Q33 73 28 103Q51 100 60 88Q69 100 92 103Q87 73 60 69Z" fill="#ffb42b" stroke="#bb432d" strokeWidth="3"/>
    {[-1,1].map(s => <g key={s} transform={s < 0 ? "translate(120 0) scale(-1 1)" : undefined}>
      <path d="M34 31Q7 31 4 68Q25 70 39 54" fill="#ffb33d" stroke="#bd4826" strokeWidth="3"/>
      <path d="M30 41Q17 45 11 59M19 62L31 49" fill="none" stroke="#ff7040" strokeWidth="3"/>
    </g>)}
    <path d="M60 5C11 6 16 57 60 86C104 57 109 6 60 5Z" fill="#ff663c" stroke="#b93824" strokeWidth="3"/>
    <path d="M31 43Q60 54 89 43L85 54Q60 66 35 54ZM43 65Q60 72 77 65L60 82Z" fill="#fff3c1"/>
    <path d="M60 5L47 18H73Z" fill="#ffd958"/>
    <Face y={30}/>
  </>;
  if (id === "farm") return <>
    <path d="M60 24Q35 8 3 10Q19 56 46 60L24 103L60 79L96 103L74 60Q101 56 117 10Q85 8 60 24Z"
      fill="#2464bc" stroke="#15387c" strokeWidth="3"/>
    {[0,1].map(i => <g key={i} transform={i ? "translate(120 0) scale(-1 1)" : undefined}>
      <path d="M8 13Q22 38 41 41L51 26Q27 13 8 13" fill="#49caff"/>
      <path d="M21 36Q31 42 40 43L43 50Q32 49 21 36" fill="#e6fbff"/>
    </g>)}
    <path d="M60 7Q23 10 39 55L60 76L81 55Q97 10 60 7" fill="#72d4ff" stroke="#15387c" strokeWidth="3"/>
    <path d="M40 44Q60 34 80 44Q79 58 60 73Q41 58 40 44" fill="#fff6de"/>
    <Face y={32} wide={12}/>
    <path d="M51 40L60 36L69 40L60 47Z" fill="#ffb220" stroke="#ad5323" strokeWidth="2"/>
  </>;
  if (id === "garden") return <>
    {[-1,1].map(s => <g key={s} transform={s < 0 ? "translate(120 0) scale(-1 1)" : undefined}>
      <path d="M56 42Q30 1 10 9Q-5 31 26 58C-9 83 39 112 56 73Z" fill="#bc60e6" stroke="#6c359f" strokeWidth="3"/>
      <path d="M45 47Q21 17 13 21Q12 46 45 54ZM45 62Q19 57 20 75Q32 91 45 62Z" fill="#ffb7db"/>
      <circle cx="24" cy="32" r="6" fill="#fff7a8"/><circle cx="29" cy="72" r="4" fill="#fff7a8"/>
      <path d="M60 41Q58 21 46 17" fill="none" stroke="#643888" strokeWidth="3"/>
      <circle cx="45" cy="16" r="4.5" fill="#ff8a9b" stroke="#89278e" strokeWidth="2"/>
    </g>)}
    <ellipse cx="60" cy="66" rx="10" ry="26" fill="#ffc435" stroke="#883766" strokeWidth="3"/>
    <path d="M52 70H68M53 78H67" stroke="#ef713f" strokeWidth="4"/>
    <circle cx="60" cy="47" r="20" fill="#fff2a2" stroke="#9a4378" strokeWidth="3"/>
    <Face y={42} wide={10}/>
  </>;
  const panda = id === "woods";
  return <>
    <path d="M60 2L115 39L60 106L5 39Z" fill={panda ? "#41dcb2" : "#ff953a"} stroke={panda ? "#168d7d" : "#b8522e"} strokeWidth="3"/>
    <path d="M60 5V102L112 40L7 40Z" fill="#ffffff47"/>
    {!panda && Array.from({length:10}, (_,i) => <circle key={i} cx="60" cy="20" r="14" fill="#ed6027" transform={`rotate(${i*36} 60 50)`}/>)}
    {[-1,1].map(s => <circle key={s} cx={60+s*25} cy="27" r="12" fill={panda ? "#293749" : "#ffb530"}/>)}
    <ellipse cx="60" cy="49" rx="34" ry="30" fill={panda ? "#fffdfa" : "#ffcd48"} stroke={panda ? "#293749" : "#c54e15"} strokeWidth="3"/>
    {panda ? [-1,1].map(s => <ellipse key={s} cx={60+s*15} cy="45" rx="11" ry="13" transform={`rotate(${s*-31} ${60+s*15} 45)`} fill="#344253"/>)
      : <path d="M50 21Q56 25 52 32Q65 30 70 21" fill="#ff8629"/>}
    <ellipse cx="60" cy="58" rx="14" ry="11" fill="#fff3d9"/>
    <Face y={45} wide={15}/>
    <path d="M54 50Q60 47 66 50Q60 58 54 50" fill="#56333b"/>
  </>;
}

export function KiteArt({ id }: { id: Region }) {
  return <svg className="kite-sail" viewBox="0 0 120 110" aria-hidden="true" strokeLinejoin="round">
    <Sail id={id}/>
  </svg>;
}

export function Cloud({ index }: { index: number }) {
  return <svg viewBox="0 0 105 80" aria-hidden="true">
    <path d="M19 65A16 16 0 0 1 17 33Q21 18 33 21C44-5 86 2 86 28A19 19 0 0 1 86 65Z"
      fill="#cdf1fd" stroke="#36a0d1" strokeWidth="3"/>
    <path d="M6 47Q8 34 20 35Q23 20 35 25C49-4 85 6 83 32Q99 31 100 48Q83 62 65 53Q48 65 30 54Q15 60 6 47" fill="white"/>
    <g fill="#305c84"><ellipse cx="40" cy="40" rx="3.5" ry="5"/><ellipse cx="65" cy="40" rx="3.5" ry="5"/></g>
    <path d="M48 45Q53 52 57 45" fill="none" stroke="#305c84" strokeWidth="2.6" strokeLinecap="round"/>
    <path d="M16 46Q25 48 34 46M71 46Q81 48 90 46" stroke="#ffabb5" strokeWidth="5" strokeLinecap="round"/>
    <path d="M7 15Q17 15 17 4Q17 15 27 15Q17 15 17 26Q17 15 7 15" fill={["#ffcf2d","#ff7294","#b672f4"][index]} stroke="#fff" strokeWidth="2"/>
  </svg>;
}
