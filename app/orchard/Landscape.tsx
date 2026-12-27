import { memo } from "react";
import { indices } from "./FruitArt";
import type { Fruit, Garden, Layout } from "./garden";

function Cabin({ roof = "#dc6042", walls = "#ffdfa1" }: { roof?: string; walls?: string }) {
  return (
    <>
      <rect x="-52" y="-60" width="104" height="61" rx="5" fill={walls} />
      <path d="M-52-55L0-94L52-55" fill={walls} />
      <path
        d="M-60-53L0-96L60-53"
        stroke={roof}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="14"
        fill="none"
      />
      <path d="M-13 0V-25A13 13 0 0 1 13-25V0" fill="#875039" />
      <circle cy="-58" r="13" fill="#72bfd8" stroke="#fff6d5" strokeWidth="5" />
      <path d="M0-71V-45M-13-58H13" stroke="#fffbe0" strokeWidth="3" />
      {[-33, 33].map((x) => (
        <rect key={x} x={x - 8} y="-36" width="16" height="22" rx="4" fill="#fff7cf" stroke={roof} strokeWidth="3" />
      ))}
    </>
  );
}
function Palm() {
  return (
    <>
      <path d="M-12 0Q6-58-14-96L0-99Q22-46 9 0" fill="#a86139" />
      <path d="M-1-24L9-27M2-48L11-52M0-72L6-72" stroke="#e69455" strokeWidth="6" />
      {[-148, -90, -26, 25, 76].map((r, i) => (
        <path
          key={r}
          d="M0 0Q27-49 67-3L44-4L39-11L37-4L0 3"
          transform={`translate(-8 -89) rotate(${r})`}
          fill={i % 2 ? "#3ba666" : "#82c941"}
        />
      ))}
      <circle cx="-14" cy="-82" r="10" fill="#9e5a31" />
      <circle cy="-81" r="8" fill="#ce8741" />
    </>
  );
}
function Mill({ wood = false }: { wood?: boolean }) {
  return (
    <>
      <path d="M-8 0L-3-101H3L7 0" fill="#fff9e9" />
      {wood && (
        <>
          <path d="M-36 0L-21-92H23L36 0" fill="#ffda8d" />
          <path d="M-37-87L0-125L37-87" fill="#db7058" />
          <rect x="-10" y="-32" width="20" height="32" rx="8" fill="#a8573b" />
        </>
      )}
      <g transform="translate(0 -88)">
        <g className="orchard-spin">
          {indices(wood ? 4 : 3).map((i) => (
            <path
              key={i}
              d={wood ? "M-3 2V-58H15L9-21H1V2" : "M-3 2Q-18-16 0-65L4 0"}
              fill="#fff9da"
              stroke={wood ? "#cc7742" : "#dff5fe"}
              strokeWidth="2"
              transform={`rotate(${i * (wood ? 90 : 120)})`}
            />
          ))}
          <circle r="10" fill="#ef7b4b" />
        </g>
      </g>
    </>
  );
}
function PineTree({ x, s }: { x: number; s: number }) {
  return (
    <g transform={`translate(${x} 0) scale(${s})`}>
      <rect x="-5" y="-40" width="10" height="41" fill="#864730" />
      <path d="M0-145L-32-87H-20L-40-50H-27L-46-17H44L24-50H37L19-87H31Z" fill="#227e6c" />
      <path d="M0-145L-32-87H-20L-40-50H-27L-46-17L0-36" fill="#4ca977" />
    </g>
  );
}
function Place({ id }: { id: Fruit }) {
  switch (id) {
    case "apple":
      return (
        <>
          <use href="#leTree" transform="translate(54 3) scale(.8)" />
          <Cabin roof="#e35441" />
        </>
      );
    case "banana":
      return (
        <>
          <ellipse rx="98" ry="18" fill="#ffe28b" />
          <Palm />
          <g transform="translate(48) rotate(24) scale(.73)">
            <Palm />
          </g>
        </>
      );
    case "orange":
      return <Mill wood />;
    case "watermelon":
      return (
        <g transform="rotate(12)">
          <path d="M0 0V-121" stroke="#9c6033" strokeWidth="7" />
          <path
            d="M-81-71Q-68-130 0-121Q65-123 81-71Q60-55 40-71Q20-55 0-71Q-21-56-41-71Q-60-58-81-71"
            fill="#ff7870"
          />
          <path
            d="M-41-71Q-35-114 0-121Q-16-106 0-71Q-20-55-41-71M40-71Q33-108 0-121Q57-116 81-71Q62-55 40-71"
            fill="#fff4d6"
          />
          <circle cy="-121" r="6" fill="#ffbb3c" />
        </g>
      );
    case "strawberry":
      return (
        <>
          <path d="M-83 0V-49Q-83-102-28-102H31Q84-102 84-49V0Z" fill="#aeebdf" stroke="#fffde6" strokeWidth="6" />
          <path
            d="M-77-46H84M0-97Q-28-89-24-41V0M35-100Q11-89 11-47V0M-40-97Q-56-86-56-50V0M42 0V-52H70V0"
            fill="none"
            stroke="#fffdef"
            strokeWidth="5"
          />
          <path d="M-79-6H77" stroke="#67b469" strokeWidth="13" strokeDasharray="17 3" />
        </>
      );
    case "grape":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 52 - 53} 0) scale(${i === 1 ? 0.93 : 0.7})`}>
              <rect x="-6" y="-57" width="12" height="59" fill="#836337" />
              <path
                d="M-28-50Q-16-167 0-161Q13-148 27-56Q26-20 0-21Q-29-22-28-50"
                fill={i % 2 ? "#238365" : "#59b061"}
              />
            </g>
          ))}
        </>
      );
    case "pear":
      return (
        <g transform="translate(9 -94)">
          <path d="M-130 76A130 130 0 0 1 130 76" fill="none" stroke="#fa9584" strokeWidth="18" />
          <path d="M-115 76A115 115 0 0 1 115 76" fill="none" stroke="#ffe380" strokeWidth="16" />
          <path d="M-100 76A100 100 0 0 1 100 76" fill="none" stroke="#75dfc4" strokeWidth="16" />
          <use href="#leCloud" x="-18" y="-40" />
        </g>
      );
    case "peach":
      return (
        <>
          <path d="M-92 4Q0-113 92 4H54Q0-73-54 4Z" fill="#ad523d" />
          <path
            d="M-92-29Q0-137 92-29M-92-3Q0-112 92-3M-68-56V-22M-35-79V-48M0-94V-53M35-79V-48M68-56V-22"
            fill="none"
            stroke="#ef7450"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </>
      );
    case "pineapple":
      return (
        <>
          <path d="M-31 0L-18-113H18L30 0" fill="#fff1d5" />
          <path d="M-25-42H24L21-71H-22ZM-29-6H29L27-23H-27Z" fill="#ed6051" />
          <rect x="-18" y="-122" width="36" height="27" fill="#ffce56" stroke="#e96347" strokeWidth="6" />
          <path d="M-29-122L0-146L29-122M-30-91H30" stroke="#b74e4a" strokeWidth="6" fill="#e96548" />
        </>
      );
    case "mango":
      return (
        <>
          <g transform="translate(51) scale(.84)">
            <Palm />
          </g>
          <Cabin roof="#bc663a" walls="#ffb766" />
          <path d="M-63-48L0-111L62-48Z" fill="#f8b547" stroke="#ffce71" strokeWidth="6" />
        </>
      );
    case "kiwi":
      return (
        <>
          <PineTree x={-66} s={0.58} />
          <PineTree x={-34} s={0.74} />
          <PineTree x={30} s={0.49} />
          <g className="orchard-bob">
            <path d="M14-65Q-13-35 37-17" stroke="#fbf2ca" strokeWidth="3" fill="none" />
            <path d="M-13-119L28-153L58-104L14-65Z" fill="#ff756b" />
            <path d="M-13-119L20-111L28-153M20-111L58-104L14-65" fill="#ffdd65" />
          </g>
        </>
      );
    case "cherry":
      return (
        <g className="orchard-bob">
          <path d="M-57-19H67L41 2H-38Z" fill="#b0513d" />
          <path d="M4-113L-42-28H4Z" fill="#fff9dc" />
          <path d="M11-97V-27H55Z" fill="#ff8159" />
          <path d="M2-117V-16" stroke="#8b492f" strokeWidth="5" />
        </g>
      );
    case "blueberry":
      return (
        <>
          <PineTree x={-38} s={1.1} />
          <PineTree x={35} s={0.8} />
          <path d="M-75 3L-9-83H37L89 3" fill="#ffb437" />
          <path d="M-75 3L-9-83L46 3" fill="#ffe288" />
          <path d="M-44 3L-10-51L16 3" fill="#a15546" />
        </>
      );
    case "lemon":
      return (
        <>
          <rect x="-74" y="-55" width="65" height="55" fill="#fffef8" />
          <rect x="-29" y="-88" width="77" height="88" fill="#fff7e3" />
          <path d="M-33-88A42 42 0 0 1 51-88" fill="#338ccb" />
          <path d="M-20 0V-39A13 13 0 0 1 6-39V0M-58-40H-40V-20H-58ZM20-69H36V-47H20Z" fill="#227eb5" />
        </>
      );
    case "melon":
      return (
        <>
          <g transform="translate(-65) scale(.55)">
            <Mill />
          </g>
          <g transform="translate(30)">
            <Mill />
          </g>
        </>
      );
    case "avocado":
      return (
        <>
          <g transform="translate(-20)">
            <Cabin roof="#4d91a9" walls="#ffe6b7" />
          </g>
          <rect x="28" y="-91" width="48" height="92" rx="5" fill="#e7f5c5" />
          <path d="M24-86Q52-149 80-86" fill="#ec8856" />
          <path d="M52-72V-55M52-41V-24" stroke="#71aaa4" strokeWidth="13" />
        </>
      );
  }
}

// Repeat crop-specific details into the distance so the orchard is still recognisable
// when the large foreground plant covers most of the horizon on a phone.
function Rows({ g, l }: { g: Garden; l: Layout }) {
  const { horizon: y, w } = l;
  const tropical = ["pineapple", "banana", "mango"].includes(g.id);
  if (tropical)
    return (
      <g transform={`translate(0 ${y + 12})`}>
        {[0.06, 0.48, 0.65, 0.72].map((u, i) => (
          <g key={i} transform={`translate(${u * w} 0) scale(${i % 2 ? -0.61 : 0.83} ${i % 2 ? 0.61 : 0.83})`}>
            <Palm />
          </g>
        ))}
      </g>
    );
  if (g.id === "orange" || g.id === "lemon")
    return (
      <g transform={`translate(0 ${y - 8})`}>
        {[0.46, 0.54, 0.59, 0.67].map((u, i) => (
          <g key={i} transform={`translate(${u * w} ${i % 2 ? -22 : 2}) scale(${i % 2 ? 0.7 : 0.55})`}>
            <Cabin walls="#fff9ea" roof={i % 2 ? "#4079ac" : "#338dba"} />
            <path d="M60 0Q40-44 60-105Q83-42 60 0" fill="#328363" />
          </g>
        ))}
      </g>
    );
  if (g.crop === "vine")
    return (
      <g transform={`translate(0 ${y + 46})`}>
        {indices(Math.ceil(w / 106)).map((i) => (
          <g key={i} transform={`translate(${i * 106} 0)`}>
            <path d="M0 0V-100M-10-94H109" fill="none" stroke="#ae7747" strokeWidth="9" />
            <path d="M0-89Q57-53 106-89" fill="none" stroke="#419351" strokeWidth="13" />
            {[14, 50, 88].map((x, j) => (
              <g key={j} transform={`translate(${x} ${j === 1 ? -66 : -79})`}>
                <ellipse rx="16" ry="9" fill="#82c558" />
                <ellipse cy="14" rx="8" ry="12" fill={g.id === "grape" ? "#75599c" : "#a77943"} />
              </g>
            ))}
          </g>
        ))}
      </g>
    );
  if (g.crop === "patch" || g.crop === "berry")
    return (
      <g transform={`translate(0 ${y + (g.id === "watermelon" ? 124 : 27)})`}>
        {indices(Math.ceil(w / 72)).map((i) => (
          <g key={i} transform={`translate(${i * 72} ${Math.sin(i * 1.6) * 13})`}>
            <path d="M0 12Q-46 13-48-23Q-17-24 0 2Q11-39 42-29Q34 21 0 12" fill={i % 2 ? g.shade : g.leaves} />
            {g.crop === "patch" ? (
              <g>
                <ellipse rx="22" ry="16" fill={g.id === "melon" ? "#f4cb62" : "#72bb42"} />
                <path d="M-6-15Q-16-2-6 15M6-15Q16-2 6 15" stroke={g.shade} fill="none" strokeWidth="4" />
              </g>
            ) : (
              [-9, 6, 3].map((x, j) => (
                <circle key={j} cx={x} cy={j * 6 - 7} r="7" fill={g.id === "blueberry" ? "#565bbd" : "#ff5e51"} />
              ))
            )}
          </g>
        ))}
      </g>
    );
  return (
    <g>
      {[0.05, 0.46, 0.64, 0.72].map((u, i) => (
        <use key={i} href="#leTree" transform={`translate(${u * w} ${y + 12}) scale(${i % 2 ? 0.49 : 0.68})`} />
      ))}
    </g>
  );
}
export const Landscape = memo(function Landscape({ g, l }: { g: Garden; l: Layout }) {
  const { w, h, horizon: y, stacked } = l,
    id = g.id;
  const beach = id === "banana" || id === "watermelon" || id === "pineapple" || id === "lemon";
  const water = beach || id === "cherry" || id === "peach";
  const farm = id === "grape" || id === "melon" || id === "strawberry";
  const x = stacked ? w * 0.857 : w * 0.9;
  const py = stacked ? Math.min(y + 141, l.bunny.y - 136 * l.bunny.s) : y + 6;
  const sc = stacked ? 0.76 : Math.min(0.86, w / 997);
  return (
    <>
      <rect width={w} height={h} fill="url(#leSky)" />
      <g className="orchard-night">
        {indices(45).map((i) => (
          <circle key={i} cx={(i * 151) % w} cy={(i * 57) % y} r={0.7 + (i % 3) * 0.4} fill="#fffbd2" />
        ))}
      </g>
      <g transform={`translate(${w * (stacked ? 0.88 : 0.645)} ${l.top + l.gap * 0.093})`}>
        <circle r="52" fill="#ffea7e" opacity=".18" />
        <circle r="34" fill="#ffe484" />
        <circle className="orchard-night" cx="13" cy="-8" r="30" fill="var(--town-sky)" />
      </g>
      {[0.04, 0.53, 0.79].map((u, i) => (
        <g
          key={i}
          transform={`translate(${w * u} ${l.top + l.gap * (i === 1 ? 0.31 : 0.16)}) scale(${0.64 + i * 0.21})`}
        >
          <use className="orchard-cloud" href="#leCloud" />
        </g>
      ))}
      <path
        d={`M0 ${y - 33}Q${w * 0.22} ${y - 172} ${w * 0.49} ${y - 35}Q${w * 0.68} ${y - 172} ${w} ${y - 42}V${y + 99}H0Z`}
        fill="var(--town-hill)"
      />
      {id === "kiwi" && (
        <g transform={`translate(${w * 0.62} ${y})`}>
          <path d="M-185 0L-12-157L139 0" fill="#6599ae" />
          <path d="M-78-97L-12-157L48-95L18-99L1-83L-22-105L-51-91Z" fill="#fffde7" />
        </g>
      )}
      <path
        d={`M0 ${y}Q${w * 0.33} ${y - 130} ${w * 0.56} ${y - 12}Q${w * 0.89} ${y - 75} ${w} ${y - 35}V${h}H0Z`}
        fill="var(--town-leaf)"
      />
      <path
        d={`M0 ${y + 3}Q${w * 0.45} ${y - 43} ${w * 0.61} ${y + 15}Q${w * 0.93} ${y - 43} ${w} ${y}V${h}H0Z`}
        fill="var(--orchard-grass)"
      />
      {water && (
        <g transform={`translate(0 ${y - 24})`}>
          <path
            d={`M-16 0H${w + 16}V${stacked ? 154 : 71}Q${w * 0.75} 48 ${w * 0.55} 93Q${w * 0.26} 52 -16 63Z`}
            fill="var(--orchard-water)"
            stroke="#ffe1a1"
            strokeWidth={beach ? 12 : 3}
          />
          {indices(20).map((i) => (
            <rect
              key={i}
              x={(i * 151) % w}
              y={4 + ((i * 19) % 46)}
              width={20 + (i % 6) * 4}
              height="3"
              rx="2"
              fill="#fafffc"
              opacity=".56"
            />
          ))}
        </g>
      )}
      {farm &&
        indices(4).map((i) => (
          <path
            key={i}
            d={`M${w * 0.34} ${y + 85 + i * 17}Q${w * 0.67} ${y - 34 + i * 17} ${w} ${y + i * 21}`}
            fill="none"
            stroke={id === "melon" ? "#ffce53" : g.leaves}
            strokeWidth="12"
          />
        ))}
      {!farm && !water && (
        <g transform={`translate(0 ${y + 24})`} stroke="#fff1c9" strokeWidth="7" strokeLinecap="round">
          <path d={`M0 0H${w}M0 16H${w}`} />
          {indices(Math.ceil(w / 32)).map((i) => (
            <path key={i} d={`M${i * 32} -11v39`} />
          ))}
        </g>
      )}
      <Rows g={g} l={l} />
      <g transform={`translate(${x} ${py}) scale(${sc})`}>
        {beach && id !== "banana" && <ellipse rx="106" ry="14" fill="#ffe295" />}
        {id === "peach" && (
          <g fill="#79b953">
            <ellipse cx="-100" rx="42" ry="12" />
            <ellipse cx="98" rx="42" ry="12" />
          </g>
        )}
        <Place id={id} />
      </g>

      {indices(33).map((i) => (
        <ellipse
          key={i}
          cx={(i * 131) % w}
          cy={y + 105 + ((i * 67) % Math.max(1, h - y - 110))}
          rx={4 + (i % 9)}
          ry="2.3"
          fill={i % 2 ? "#72b549" : "#eff489"}
          opacity=".58"
        />
      ))}
      {[0, 1].map((j) => (
        <g key={j} transform={`translate(${w * j} ${h}) scale(${1 - j * 2} 1)`}>
          <use href="#leBush" transform="translate(42 4) scale(1.8)" />
          <use href="#leBush" transform="translate(132 16) scale(1.3)" />
          <use href="#leFlw" transform="translate(38 -52) scale(1.36)" color="#fff9d7" />
          <use href="#leFlw" x="89" y="-32" color="#ff937d" />
        </g>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <use
          key={i}
          href="#leFlw"
          transform={`translate(${i % 2 ? w - 20 - i * 4 : 17 + i * 11} ${l.bottom - 8 - i * 26}) scale(.82)`}
          color={i % 2 ? g.flower : "#ff9670"}
        />
      ))}
    </>
  );
});
