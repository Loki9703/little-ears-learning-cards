import type { AnimalSlug } from "../animalMotion";

// Keep the same illustration on the delivery tray, under the finger, on
// the animal and on the postcard. Nothing has to download during a drag.
function art(slug: AnimalSlug | "box") {
  switch (slug) {
    case "box":
      return <>
        <rect x="13" y="39" width="74" height="52" rx="10" fill="#f79930" stroke="#a54a2c"/>
        <rect x="15" y="42" width="70" height="42" rx="8" fill="#ffcd51"/>
        <path d="M14 48H86V57H14Z" fill="#ef8a28"/>
        <path d="M50 33C0 31 20-14 50 23C82-15 100 32 50 33Z" fill="#ff6970" stroke="#b42d40"/>
        <path d="M29 19Q28 25 43 27Q34 14 29 19M71 19Q72 25 57 27Q66 14 71 19" fill="#c5364f"/>
        <rect x="7" y="30" width="86" height="22" rx="6" fill="#ffdf73" stroke="#aa5027"/>
        <path d="M13 36H33" stroke="#fff9bb" strokeWidth="5"/>
        <path d="M41 31H59V91H41Z" fill="#ef4a53"/>
        <path d="M41 31H59V52H41Z" fill="#ff7479"/>
        <path d="M50 76C24 61 45 52 50 62C56 52 75 61 50 76" fill="#fff6cf"/>
      </>;
    case "duck":
      return <>
        <path d="M4 50Q3 85 50 85Q97 85 96 50L74 50Q74 62 50 61Q26 62 26 50Z" fill="#bc332d"/>
        <path fillRule="evenodd" d="M4 50a46 24 0 1 0 92 0a46 24 0 1 0-92 0 M26 50a24 10 0 1 0 48 0a24 10 0 1 0-48 0" fill="#ff6553" stroke="#ab392e"/>
        <path d="M9 39L31 43L25 54L5 56Q2 47 9 39M91 39L69 43L75 54L95 56Q98 47 91 39M36 28L42 41H58L64 28Q50 24 36 28M42 59L35 74V83Q50 86 65 83V74L58 59Z" fill="#fff6d2"/>
        <path d="M18 40Q24 35 30 35" stroke="#ffc0ad" strokeWidth="5"/>
      </>;
    case "frog":
      return <>
        <path d="M51 56L84 32C46 6-11 48 11 69C33 91 98 74 93 47Z" fill="#25865a" stroke="#167757"/>
        <path d="M51 50L84 29C46 3-11 42 11 63C33 85 98 68 93 41Z" fill="#8edf4f" stroke="#268858"/>
        <path d="M35 29Q9 36 13 53Q25 38 43 36Z" fill="#d7f88e"/>
        <path d="M20 57L51 50L47 30M53 50L78 58M51 50L46 69" stroke="#4aa353" fill="none"/>
        <circle cx="41" cy="41" r="6.8" fill="#91f1fa" stroke="#46baba" strokeWidth="2"/>
        <circle cx="39" cy="39" r="2.5" fill="white"/>
      </>;
    case "goose":
      return <>
        <path d="M47 49Q40 73 27 86L28 73L15 75Q32 62 38 44M53 49Q60 73 73 86L72 73L85 75Q68 62 62 44" fill="#d83655"/>
        <path d="M50 41Q6 4 8 40Q3 87 50 54Q97 87 92 40Q94 4 50 41Z" fill="#ff647e" stroke="#b52d53"/>
        <path d="M33 35Q18 24 16 36M63 35Q78 24 82 33" fill="none" stroke="#ffc2bd" strokeWidth="5"/>
        <path d="M30 44L46 47L29 53M70 44L54 47L71 53" fill="#ca2950"/>
        <rect x="38" y="33" width="24" height="27" rx="9" fill="#ffd665" stroke="#bc4d39"/>
      </>;
    case "turtle":
      return <>
        <path d="M50 9V78Q49 94 35 89Q30 87 30 80" stroke="#83442a" strokeWidth="7" fill="none"/>
        <path d="M5 54C6 2 94 2 95 54Q83 43 72 58Q61 44 50 58Q39 44 28 58Q17 43 5 54Z" fill="#ff7467" stroke="#ab4236"/>
        <path d="M27 55Q27 28 50 15Q73 28 73 55Q61 43 50 56Q39 43 27 55Z" fill="#ffec9b"/>
        <path d="M16 37Q20 27 30 25" stroke="#ffd4a0" fill="none" strokeWidth="6"/>
      </>;
    case "fish":
      return <>
        {[[43,54,35],[75,19,12],[83,74,9]].map(([x,y,r]) => <g key={x}>
          <circle cx={x} cy={y} r={r} fill="#78ddff" fillOpacity=".72" stroke="#fff"/>
          <circle cx={x-r*.35} cy={y-r*.38} r={r*.21} fill="#fff"/>
        </g>)}
        <path d="M28 73Q52 90 65 65" fill="none" stroke="#ffb8ed" strokeWidth="7"/>
        <circle cx="59" cy="56" r="5" fill="#fff6ba"/>
      </>;
    case "bird":
      return <>
        <ellipse cx="50" cy="52" rx="42" ry="17" fill="#9b502c" stroke="#834224"/>
        <ellipse cx="36" cy="42" rx="14" ry="20" fill="#b3fcff" stroke="#39899e" transform="rotate(-17 36 42)"/>
        <ellipse cx="61" cy="42" rx="14" ry="21" fill="#ffeed1" stroke="#ce8954" transform="rotate(19 61 42)"/>
        <path d="M5 46Q8 85 51 85Q91 84 95 46Q53 67 5 46Z" fill="#e19551" stroke="#985024"/>
        <path d="M14 54Q38 77 82 68M21 71Q73 74 90 50M37 78L76 73" stroke="#ffca72" fill="none" strokeWidth="5"/>
        <path d="M75 52Q75 30 96 29Q94 49 75 52" fill="#7dc947"/>
      </>;
    case "elephant":
      return <>
        <path d="M50 70V22" stroke="#24884c" strokeWidth="7"/>
        <path d="M50 50Q15 49 13 20Q47 19 50 50M50 37Q58 8 87 12Q83 38 50 37Z" fill="#81d540" stroke="#3a9a44"/>
        <path d="M49 29Q28 8 50 4Q72 8 51 29Z" fill="#ff846f" stroke="#de4348"/>
        <path d="M21 56L29 88Q51 96 71 88L79 56Z" fill="#e68346" stroke="#ae5936"/>
        <rect x="16" y="51" width="68" height="15" rx="6" fill="#ffb75c" stroke="#ac5c38"/>
        <path d="M50 86C27 72 44 64 50 73C56 64 73 72 50 86" fill="#ffefd0"/>
      </>;
    case "lion":
      return <>
        <path d="M16 80L7 30L31 47L50 14L69 47L93 30L84 80Z" fill="#ffca26" stroke="#b86a15"/>
        {[9,50,91].map(x=><circle key={x} cx={x} cy={x===50 ? 14 : 30} r="7" fill="#ffe76c" stroke="#bd711a"/>)}
        <path d="M18 59L12 40L28 52M36 46L50 24L40 56" fill="#fffbb2"/>
        <rect x="13" y="67" width="74" height="16" rx="6" fill="#ffdf62" stroke="#c47a17"/>
        <path d="M50 42L61 56L50 70L39 56Z" fill="#fd5365" stroke="#fff3a8"/>
      </>;
    case "panda":
      return <>
        <g transform="rotate(23 50 50)">
          <rect x="39" y="8" width="22" height="85" rx="6" fill="#86ca2e" stroke="#3a8828"/>
          <path d="M44 15V85" stroke="#c5ee57" strokeWidth="5"/>
          <path d="M38 35H62M38 64H62" stroke="#387e2e" strokeWidth="7"/>
          <path d="M39 35Q11 37 7 15Q33 14 39 35M61 65Q94 57 94 34Q68 35 61 65" fill="#38b561" stroke="#1b8450"/>
        </g>
      </>;
    case "monkey":
      return <>
        <path d="M66 14Q75 61 9 63Q19 84 46 82Q94 78 83 15Z" fill="#ffd42d" stroke="#b26819"/>
        <path d="M76 36Q66 82 22 68Q62 76 76 36" fill="#fff9a1"/>
        <path d="M58 7Q68 35 13 48Q23 68 47 58Q82 46 71 7Z" fill="#ffe44b" stroke="#c68016"/>
        <path d="M24 49Q57 44 62 23" stroke="#fff6ab" strokeWidth="6" fill="none"/>
        <path d="M65 9L62 5M11 65L8 61" stroke="#78402b" strokeWidth="7"/>
      </>;
    case "bear":
      return <>
        <path d="M28 24C33 34 6 47 14 76Q18 96 50 94Q83 96 86 76C94 47 67 34 72 24Z" fill="#ffd177" stroke="#994723"/>
        <path d="M16 55Q28 42 31 27H69Q70 44 84 56V69Q47 86 16 68Z" fill="#ff9d13"/>
        <rect x="22" y="12" width="56" height="17" rx="6" fill="#ee6254" stroke="#ae422c"/>
        <path d="M25 29Q21 48 31 47T41 38Q44 30 51 40T64 31" fill="#ffdf43" stroke="#df8007" strokeWidth="3"/>
        <path d="M50 48Q23 78 50 81Q77 78 50 48" fill="#fff7bc"/>
      </>;
    case "horse":
      return <>
        <path d="M50 32Q50 13 60 8" stroke="#783f20" strokeWidth="7" fill="none"/>
        <path d="M47 24Q19 29 16 7Q40 3 47 24" fill="#94d934" stroke="#4c9c34"/>
        <path d="M50 30C5 2-9 84 35 92Q46 88 50 88Q55 88 65 92C109 84 95 2 50 30Z" fill="#f94344" stroke="#b3312e"/>
        <path d="M12 59Q35 99 75 73Q94 53 81 32Q98 55 80 79Q74 90 64 90Q51 85 35 90Q16 86 12 59" fill="#dc303c"/>
        <path d="M24 51Q26 36 37 36" fill="none" stroke="#ffb79a" strokeWidth="9"/>
      </>;
    case "cow":
      return <>
        <path d="M24 84Q29 43 7 25Q35 32 42 58Q31 28 43 8Q64 30 56 57Q66 21 92 17Q73 40 69 86Z" fill="#69c849" stroke="#238545"/>
        <path d="M33 86Q35 66 11 48Q34 48 47 72L52 31L62 65Q77 48 94 49Q75 62 67 89" fill="#b6e94c" stroke="#4aa73d"/>
        <path d="M31 80L69 82" stroke="#f09038" strokeWidth="11"/>
        <path d="M33 79L62 80" stroke="#ffe697"/>
      </>;
    case "pig":
      return <>
        <ellipse cx="50" cy="66" rx="46" ry="17" fill="#f4a53a" stroke="#b86528"/>
        <path d="M20 59Q20 12 50 16Q80 12 80 59Q49 73 20 59" fill="#ffe079" stroke="#b86528"/>
        <path d="M21 47Q50 58 79 47L80 61Q50 73 20 61Z" fill="#f35e50"/>
        <path d="M29 40Q30 29 40 26" stroke="#fff5bf" fill="none" strokeWidth="6"/>
        <path d="M68 53Q48 44 66 39Q74 20 81 39Q98 41 82 56Q78 71 68 53" fill="#fffaee"/>
        <circle cx="74" cy="48" r="6" fill="#ffad21"/>
      </>;
    case "sheep":
      return <>
        <path d="M49 40L76 29L89 77L67 86Z" fill="#ce3853" stroke="#9e2540"/>
        <path d="M28 30L57 43L29 92L7 80Z" fill="#fc6961" stroke="#ad3140"/>
        <path d="M16 65L38 76M70 68L84 63" stroke="#ffe6a0" strokeWidth="8"/>
        <rect x="9" y="13" width="82" height="39" rx="19" fill="#ff6966" stroke="#b4344b"/>
        <path d="M26 20V44M42 20V44M58 20V44M74 20V44" stroke="#ffcf99" strokeWidth="6"/>
      </>;
    case "rooster":
      return <g transform="rotate(32 50 50)">
        <rect x="30" y="8" width="40" height="77" rx="20" fill="#ffce31" stroke="#c67d19"/>
        <path d="M37 27H62M37 39H62M37 51H62M44 17V58M56 17V58" stroke="#efa72b" strokeWidth="3"/>
        <path d="M50 91Q14 81 14 36Q46 42 50 91M50 91Q41 51 88 33Q81 82 50 91" fill="#91d640" stroke="#409736"/>
        <path d="M44 66L26 52M58 73L77 50" stroke="#c6f252"/>
      </g>;
    case "dog":
      return <>
        <circle cx="50" cy="50" r="44" fill="#f45149" stroke="#ae3b33"/>
        <path d="M7 44Q44 3 93 42L93 57Q53 27 7 59Z" fill="#fff3ce"/>
        <path d="M8 62Q44 35 93 62C83 102 21 105 8 62Z" fill="#39badd"/>
        <path d="M15 70Q55 97 89 67Q51 117 15 70" fill="#2c89b4"/>
        <ellipse cx="28" cy="28" rx="11" ry="7" transform="rotate(-38 28 28)" fill="#ffffffa8"/>
      </>;
    case "cat":
      return <>
        <path d="M48 78Q68 94 72 72Q78 51 94 67" stroke="#c34677" strokeWidth="6" fill="none"/>
        <circle cx="42" cy="48" r="35" fill="#ff8d99" stroke="#bc3c73"/>
        <path d="M16 69Q23 27 65 24M10 57Q25 20 53 16M39 37Q68 45 64 72M29 46Q57 52 53 80M23 55Q42 63 42 82M53 32L74 45" fill="none" stroke="#ffe3be" strokeWidth="5"/>
      </>;
    case "rabbit":
      return <g transform="rotate(37 50 50)">
        <path d="M48 31C17 7 29-1 46 14Q49-8 58 14Q78 0 71 19L53 32" fill="#78ce45" stroke="#378e44"/>
        <path d="M25 36C27 18 73 15 75 35Q69 76 50 96Q32 82 25 36" fill="#ff9229" stroke="#c95a1f"/>
        <path d="M30 40L46 39M54 57L69 55M40 70L49 71" stroke="#e36818" strokeWidth="6"/>
        <path d="M39 31L48 30" stroke="#ffdb7d" strokeWidth="5"/>
      </g>;
    case "bee":
    case "butterfly":
      return <>
        {Array.from({length: 10}, (_, i) =>
          <ellipse key={i} cx="50" cy="25" rx="12" ry="21" transform={"rotate(" + i * 36 + " 50 50)"}
            fill={slug === "bee" ? "#ffd943" : "#fffdf4"} stroke={slug === "bee" ? "#f19219" : "#f5a1ae"} strokeWidth="2"/>)}
        <circle cx="50" cy="50" r="22" fill={slug === "bee" ? "#ab5530" : "#ffba1f"}/>
        <circle cx="43" cy="43" r="6" fill="#fff1a5"/>
      </>;
  }
}

export function GiftArt({ slug }: { slug: AnimalSlug | "box" }) {
  return <svg className="post-art" aria-hidden="true" viewBox="0 0 100 100" width="60" height="60"
    strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">{art(slug)}</svg>;
}
