import { Bus } from "./Bus";
import { Crate, Cross, Friend, Helmet, Lamp, Smile, Wheel } from "./Parts";
import { arc, smooth } from "./motion";
import type { Vehicle } from "./routes";

export type Pose = {
  travel: number;
  time: number;
  mirrored?: boolean;
  shortTrain?: boolean;
  reduced?: boolean;
  grounded?: boolean;
  speed: number;
  tap: number;
  action: number;
  side: 0 | 1 | null;
  loaded: boolean;
  door: number;
  rider: boolean;
  fired: boolean;
};
const parked: Pose = {
  travel: 0,
  time: 0,
  speed: 0,
  tap: 0,
  action: 0,
  side: null,
  loaded: false,
  door: 0,
  rider: false,
  fired: false,
};
type Drawing = { id: Vehicle; p: Pose };

function Sedan({ id, p }: Drawing) {
  const taxi = id === "taxi",
    police = id === "policecar";
  const color = taxi ? "#ffbb26" : police ? "#4083d5" : "#f55943";
  const trim = taxi ? "#d98317" : police ? "#23578c" : "#c93b34";
  return (
    <>
      <path
        d="M-113-24V-52Q-113-70-91-74L-68-79Q-56-123-23-123H13Q40-123 68-74Q118-71 118-37V-25Q118-16 99-16H-94Q-113-16-113-24"
        fill={trim}
      />
      <path
        d="M-113-32V-59Q-113-72-91-79L-68-84Q-56-128-23-128H13Q40-128 68-79Q118-76 118-42V-32Z"
        fill={police ? "#fffcf0" : color}
      />
      <path
        d="M-58-80Q-50-119-25-119H-13V-80ZM-5-119H11Q35-119 56-80H-5Z"
        fill="url(#leGlass)"
        stroke="#36586a"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M5-114H22L4-85H0V-105M-44-87L-30-113H-22L-37-87" fill="#b6f3ec" opacity=".6" />
      {p.rider && (
        <g transform="translate(-32 -75) scale(.35)">
          <Friend bear />
        </g>
      )}
      <path d="M-99-69H45" fill="none" stroke="#fff5cd" strokeWidth="5" strokeLinecap="round" opacity=".72" />
      <path d="M-109-36H116L110-25H-109Z" fill={police ? color : trim} />
      {taxi && (
        <>
          <rect x="-31" y="-144" width="54" height="21" rx="7" fill={p.tap ? "#fff8bb" : "#49394d"} />
          {[-34, -17, 0, 17].map((n) => (
            <path key={n} d={`M${n}-59h9v9h8v8h-8v-8h-9z`} fill="#66413b" />
          ))}
          <text
            transform={p.mirrored ? "translate(-8 0) scale(-1 1)" : undefined}
            x="-4"
            y="-128"
            textAnchor="middle"
            fontSize="16"
            fontWeight="900"
            fill={p.tap ? "#774223" : "#fff6cf"}
          >
            TAXI
          </text>
          <rect x="-47" y="-66" width={32 * p.door} height="36" rx="5" fill="#3f5358" />
        </>
      )}
      {police && (
        <>
          <Lamp x={-8} y={-127} on={!!(p.tap || p.action || p.speed)} />
          <path d="M-103-60H40V-47H-103Z" fill={color} />
          <path d="M0-73L22-64Q19-33 0-30Q-19-33-22-64Z" fill={trim} stroke="#ffcf56" strokeWidth="4" />
          <path d="M0-65l4 8 9 1-7 7 2 9-8-4-8 4 2-9-7-7 9-1Z" fill="#ffdb62" />
        </>
      )}
      <rect x="-114" y="-57" width="13" height="21" rx="6" fill="#ffd087" />
      <rect x="96" y="-61" width="23" height="19" rx="9" fill="#fff8b7" />
      <rect x="94" y="-33" width="28" height="11" rx="5" fill="#fdf2cb" />
      <rect x="-118" y="-35" width="22" height="12" rx="5" fill="#fdf2cb" />
      <Smile x={taxi || police ? 65 : 1} y={taxi || police ? -61 : -53} size={taxi || police ? 0.69 : 1.22} />
      <Wheel x={-66} r={26} travel={p.travel} />
      <Wheel x={67} r={26} travel={p.travel} />
    </>
  );
}
function Heavy({ id, p }: Drawing) {
  const fire = id === "firetruck",
    medical = id === "ambulance";
  const color = fire ? "#f4513e" : medical ? "#fffcf2" : "#449cea";
  return (
    <>
      <rect x="-118" y="-53" width="230" height="36" rx="9" fill="#334657" />
      {id === "truck" ? (
        <>
          <rect x="-120" y="-76" width="138" height="40" rx="5" fill="#855843" />
          {p.loaded && (
            <>
              <Crate x={-86} y={-66} apples />
              <Crate x={-24} y={-66} apples />
            </>
          )}
          <rect x="-123" y="-83" width="144" height="47" rx="7" fill="#f49934" />
          <path d="M-120-76H17M-120-48H17" stroke="#ffce67" strokeWidth="8" />
          <use href="#leApple" transform="translate(-48 -58) scale(.47)" />
        </>
      ) : (
        <rect x="-120" y={fire ? -107 : -133} width="149" height={fire ? 83 : 109} rx="10" fill={color} />
      )}
      {fire && (
        <>
          <rect x="-110" y="-96" width="114" height="54" rx="4" fill="#b8d2d5" stroke="#9c302a" strokeWidth="4" />
          {[-82, -70, -58].map((y) => (
            <path key={y} d={`M-104 ${y}h103`} stroke="#7d98a4" strokeWidth="5" />
          ))}
          <circle cx="-74" cy="-68" r="24" fill="#38495b" stroke="#fff8dd" strokeWidth="5" />
          <circle cx="-74" cy="-68" r="12" fill="#ef5650" />
          <rect x="-38" y="-89" width="32" height="42" rx="6" fill="#365473" stroke="#f4fff3" strokeWidth="3" />
          <g
            transform={`translate(-34 -50) scale(1 ${p.action ? (p.side === 1 ? 1 - p.action : p.action) : Number(p.loaded)})`}
          >
            <rect y="-35" width="24" height="35" rx="3" fill="#50d8f4" />
            <path d="M3-30h9" stroke="#d6fffe" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g transform={`translate(-102 -114) rotate(${-7 * arc(p.action)})`}>
            <rect x="-9" y="-16" width="121" height="20" fill="#8597a5" rx="5" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={i * 18 - 3} y="-12" width="11" height="11" rx="1" fill="#ffe8b1" />
            ))}
          </g>
        </>
      )}
      {medical && (
        <>
          <Cross x={-74} y={-92} size={1.2} />
          <rect x="-113" y="-56" width="115" height="12" rx="5" fill="#e95646" />
          <rect x="-32" y="-118" width="47" height="84" rx="6" fill="#405765" />
          {p.rider && (
            <g transform="translate(-8 -60) scale(.36)">
              <Friend />
            </g>
          )}
          <g transform={`translate(${-41 * p.door} 0)`}>
            <rect x="-31" y="-72" width="45" height="40" rx="3" fill="#65c1ad" />
            <path d="M-32-118H13V-75H-32Z" fill="#60b9cd" opacity={p.rider ? 0.18 : 0.85} />
          </g>
        </>
      )}
      <path d="M19-23V-107Q19-117 30-117H77Q96-117 116-72V-22Z" fill={color} />
      <path
        d="M33-104H74Q89-104 101-71H33Z"
        fill="url(#leGlass)"
        stroke="#304f65"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M45-101H61L45-75H36Z" fill="#a5ebeb" opacity=".75" />
      {(fire || medical) && <Lamp x={54} y={-117} on={!!(p.tap || p.action || p.speed)} />}
      <path d="M20-35H116" stroke={medical ? "#e95242" : "#ffe691"} strokeWidth="8" />
      <rect x="98" y="-35" width="24" height="13" rx="6" fill="#fff7d6" />
      <rect x="103" y="-60" width="14" height="16" rx="5" fill="#ffe785" />
      <Smile x={67} y={-57} size={0.88} />
      {fire && <path d="M-13-109L-6-134 24-137" fill="none" stroke="#435f71" strokeWidth="10" strokeLinecap="round" />}
      <Wheel x={-79} r={23} travel={p.travel} />
      <Wheel x={-28} r={23} travel={p.travel} />
      <Wheel x={68} r={23} travel={p.travel} />
    </>
  );
}

export function forkLift(p: Pose) {
  if (p.action && p.side === 0) return 18 * smooth((p.action - 0.25) / 0.52);
  if (p.action && p.side === 1) return (18 + 20 * smooth(p.action / 0.42)) * (1 - smooth((p.action - 0.61) / 0.36));
  return 43 * p.tap + (p.loaded ? 18 : 0);
}

function Work({ id, p }: Drawing) {
  const tractor = id === "tractor",
    fork = id === "forklift";
  const paint = tractor ? "#79bf44" : "url(#leGold)";
  const lift = fork ? forkLift(p) : 0;
  const scoop = arc(p.action) || 0.55 * p.tap;
  const swivel = !fork && !tractor ? scoop * (p.side === 1 ? 1 : -1) : 0;
  return (
    <>
      <g transform={`translate(${swivel * 9} 0) skewX(${swivel * 3})`}>
        <path
          d="M-79-47L-75-114Q-74-126-60-126H-19L3-54"
          stroke={tractor ? "#408254" : "#344e60"}
          strokeWidth="9"
          fill="url(#leGlass)"
        />
        <path d="M-59-114H-40L-67-69Z" fill="#adeae6" opacity=".64" />
        <rect x="-89" y="-137" width="82" height="15" rx="6" fill={paint} />
        <rect x="-104" y="-72" width={tractor ? 198 : 132} height="55" rx="13" fill={paint} />
        <path d="M-98-34H23" stroke={tractor ? "#327358" : "#db8733"} strokeWidth="11" />
        {!tractor && <Smile x={-48} y={-56} size={0.87} />}
      </g>
      {fork ? (
        <>
          <rect x="18" y="-131" width="18" height="120" rx="5" fill="#425363" />
          <rect x="24" y="-125" width="5" height="109" rx="2" fill="#afc3c4" />
          <g transform={`translate(0 ${-lift})`}>
            <path d="M42-56V-9H124" strokeWidth="9" stroke="#475672" fill="none" strokeLinejoin="round" />
            {p.loaded && <Crate x={82} y={-13} />}
          </g>
          <Wheel x={-76} travel={p.travel} />
          <Wheel x={17} travel={p.travel} />
        </>
      ) : tractor ? (
        <>
          <rect x="61" y="-110" width="12" height="40" rx="4" fill="#506070" />
          <path d="M53-106h27" stroke="#62565c" strokeWidth="8" strokeLinecap="round" />
          <g transform={`rotate(${16 * p.tap + 5 * Math.sin(p.travel / 14) * p.speed} -80 -22)`}>
            <path d="M-80-22L-125-38L-122-6" stroke="#62565c" strokeWidth="8" fill="none" strokeLinecap="round" />
            <path d="M-124-10l-13 8" stroke="#c05c32" strokeWidth="10" strokeLinecap="round" />
          </g>
          <rect x="5" y="-83" width="95" height="52" rx="10" fill="#94ce42" />
          <path d="M6-76H94" stroke="#e9f392" strokeWidth="6" />
          <Smile x={52} y={-59} />
          <Wheel x={-52} r={44} travel={p.travel} />
          <Wheel x={75} r={24} travel={p.travel} />
        </>
      ) : (
        <>
          <rect x="-106" y="-38" width="155" height="38" rx="19" fill="#303e45" />
          <rect
            x="-99"
            y="-31"
            width="141"
            height="24"
            rx="11"
            fill="#7e9197"
            stroke="#e5c89d"
            strokeWidth="4"
            strokeDasharray="8 4"
            strokeDashoffset={-p.travel}
          />
          {[-79, -45, -11, 23].map((x) => (
            <Wheel key={x} x={x} y={-19} r={10} travel={p.travel} />
          ))}
          <g transform={`translate(${5 + swivel * 9} -63) rotate(${p.side === 1 ? -25 * scoop : 13 * scoop})`}>
            <path d="M0 0L43-77L84-50" fill="none" stroke="#cd732b" strokeWidth="23" strokeLinejoin="round" />
            <path d="M0 0L43-77L84-50" fill="none" stroke="#ffbf27" strokeWidth="16" strokeLinejoin="round" />
            <g
              transform={`translate(84 -50) rotate(${p.side === 1 ? 12 - 45 * scoop : 12 - 14 * scoop + 16 * arc(Math.min(1, p.action * 1.8))})`}
            >
              <path d="M0 0L20 65" stroke="#fbb324" strokeWidth="18" strokeLinecap="round" />
              <circle r="7" fill="#4a5353" />
              <g transform={`translate(20 63) rotate(${p.side === 1 ? -80 * scoop : 28 * scoop})`}>
                {p.loaded && <ellipse cx="-12" cy="6" rx="21" ry="13" fill="#ba682a" />}
                <path d="M5-7Q22 30-17 32L-41 10H-10L-5-6Z" fill="#4b5360" />
                <path d="M-37 11H-15" stroke="#e6c288" strokeWidth="5" />
              </g>
            </g>
            <circle r="10" fill="#685441" />
            <circle r="5" fill="#fff4ce" />
          </g>
        </>
      )}
    </>
  );
}

function Railway({ id, p }: Drawing) {
  const modern = id === "train";
  return (
    <>
      {p.mirrored !== undefined &&
        (p.shortTrain ? [0] : [0, 1]).map((i) => (
          <g key={i} transform={`translate(${-190 - i * 123} 0)`}>
            <path d="M42-29H72" stroke="#354657" strokeWidth="12" />
            <rect
              x="-54"
              y="-105"
              width="108"
              height="87"
              rx="10"
              fill={modern ? "#fffbee" : "#b83934"}
              stroke={modern ? "#648b9c" : "#743d33"}
              strokeWidth="3"
            />
            <rect x="-57" y="-108" width="114" height="11" rx="5" fill={modern ? "#fffbee" : "#28526a"} />
            {[-33, 0, 33].map((u) => (
              <rect key={u} x={u - 13} y="-89" width="26" height="35" rx="5" fill="url(#leGlass)" />
            ))}
            <rect x="-54" y="-44" width="108" height="18" fill={modern ? "#269bcf" : "#ffb847"} />
            {[-33, 33].map((x) => (
              <Wheel key={x} x={x} r={15} travel={p.travel} />
            ))}
          </g>
        ))}
      {modern ? (
        <>
          <path
            d="M-124-20V-105Q-124-121-107-121H29Q60-121 80-95L117-53Q141-20 96-17H-113Z"
            fill="#fffcf1"
            stroke="#648b9c"
            strokeWidth="3"
          />
          <path d="M-124-47H120Q132-23 103-22H-124" fill="#269bcf" />
          <path d="M-122-52H114" stroke="#ffb749" strokeWidth="6" />
          <path d="M34-112H44Q60-109 69-97L97-67H47Z" fill="url(#leGlass)" />
          {[-113, -67, -20].map((x) => (
            <rect key={x} x={x} y="-104" width="38" height="37" rx="7" fill="url(#leGlass)" />
          ))}
          <rect x="-78" y="-106" width="41" height="77" rx="4" fill="#334253" />
          {[-1, 1].map((d) => (
            <rect key={d} x={-67.5 + d * (10 + 18 * p.door)} y="-103" width="19" height="72" rx="3" fill="#7dd4db" />
          ))}
          <rect x="45" y="-61" rx="11" width="53" height="25" fill="#fff7e1" />
          <Smile x={71} y={-50} size={0.9} />
        </>
      ) : (
        <>
          <path d="M-121-26V-122H-25V-26" fill="#da523c" />
          <rect x="-129" y="-136" width="113" height="19" rx="8" fill="#28475c" />
          <rect x="-104" y="-105" width="60" height="48" rx="8" fill="url(#leGlass)" stroke="#ffcb5f" strokeWidth="6" />
          <path d="M54-80L48-129H84L78-80" fill="#334858" />
          <rect x="42" y="-139" width="47" height="17" rx="4" fill="#b95336" />
          <rect x="-35" y="-94" width="139" height="70" rx="26" fill="#306e72" />
          <path d="M-10-94V-26M14-94V-26" stroke="#ffca55" strokeWidth="9" />
          <ellipse cx="75" cy="-65" rx="39" ry="35" fill="#ffce60" />
          <Smile x={78} y={-72} size={1.36} />
          <path d="M-124-39H110L133-12H-124Z" fill="#bf4436" />
        </>
      )}
      {(modern ? [-94, -51, 32, 75] : [-83, -32, 21, 81]).map((x) => (
        <Wheel key={x} x={x} r={modern ? 16 : 25} travel={p.travel} />
      ))}
      {!modern && (
        <path
          d="M-83-25H21"
          transform={`translate(${Math.cos(p.travel / 25) * 10} ${Math.sin(p.travel / 25) * 10})`}
          stroke="#f8c765"
          strokeWidth="8"
          strokeLinecap="round"
        />
      )}
    </>
  );
}

function Rider({ id, p }: Drawing) {
  const board = id === "skateboard",
    moto = id === "motorcycle";
  const spin = p.travel / 22,
    foot = Math.sin(spin) * 13;
  if (board) {
    // Roll the deck under the rider's feet, with room to clear the wheels.
    const flip = p.side === 1 && !p.reduced ? p.action : 0;
    const gap = 28 * arc(flip);
    return (
      <>
        <g
          transform={`translate(0 ${gap - 24}) rotate(${-13 * p.tap}) scale(1 ${Math.cos(2 * Math.PI * flip)}) translate(0 24)`}
        >
          <Wheel x={-68} r={12} travel={p.travel} />
          <Wheel x={68} r={12} travel={p.travel} />
          <path
            d="M-110-38Q-105-23-82-23H83Q100-22 111-39"
            stroke="#68376e"
            strokeWidth="15"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M-110-42Q-105-27-82-27H83Q100-26 111-43"
            stroke="#f88857"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
          />
        </g>
        <g
          transform={`translate(0 ${p.speed * 4 + arc(p.action) * 7}) rotate(${5 * Math.sin(2 * Math.PI * p.action)} 0 -36)`}
        >
          <path
            d="M-20-72L-37-39H-25M4-73L25-39H40"
            stroke="#334d74"
            strokeWidth="17"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path d="M-5-102L-18-69" stroke="#31ab99" strokeWidth="44" strokeLinecap="round" />
          <path d="M-20-95L-67-79M7-98L54-92" stroke="#fff2cd" strokeWidth="14" strokeLinecap="round" />
          <Helmet x={1} y={-133} color="#ae68bc" />
        </g>
      </>
    );
  }
  return (
    <>
      {[-76, 76].map((x) =>
        moto ? (
          <Wheel key={x} x={x} r={32} travel={p.travel} />
        ) : (
          <g key={x} transform={`translate(${x} -38) rotate(${p.travel * 1.51})`}>
            <circle r="35" fill="#fffdd5" fillOpacity=".45" stroke="#334d5a" strokeWidth="7" />
            {[0, 45, 90, 135].map((d) => (
              <path key={d} d="M0-31V31" transform={`rotate(${d})`} stroke="#eaf8eb" strokeWidth="3" />
            ))}
          </g>
        ),
      )}
      <path
        d="M-76-37L-30-77L0-34H-76M0-34L45-90H-32M76-36L42-105H29"
        fill="none"
        stroke={moto ? "#394660" : "#ee6047"}
        strokeWidth="8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {!moto && (
        <g>
          {p.loaded && [-9, 7, 23].map((x) => <use key={x} href="#leFlw" x={x + 70} y="-95" color="#fff3a0" />)}
          <path d="M54-93H100L95-68H60Z" fill="#d99636" stroke="#ffce65" strokeWidth="4" />
          <circle cy="-34" r="14" fill="#faab32" />
          <path d="M-19-34H19" stroke="#3b5465" strokeWidth="5" transform={`rotate(${spin * 57} 0 -34)`} />
        </g>
      )}
      {moto && (
        <>
          <path d="M-102-72Q-78-86-18-70Q1-98 46-89L67-68L25-33H-34Z" fill="#ec5943" />
          <path d="M-95-63L-40-49M22-73H48" stroke="#ffd85d" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="58" cy="-84" rx="14" ry="10" fill="#fff3a2" />
        </>
      )}
      <path
        d={`M-32-76L${moto ? 4 : Math.cos(spin) * 10 + 8} -65L${moto ? -6 : Math.cos(spin) * 15} ${moto ? -40 : -34 + foot}h10`}
        stroke="#35436a"
        strokeWidth="13"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M-10-114L-30-83" stroke="#289788" strokeWidth="32" strokeLinecap="round" />
      <path
        d="M-9-106L22-96L39-104"
        stroke="#ffdeaa"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Helmet x={-4} y={-134} color={moto ? "#e84e39" : "#f7b732"} />
    </>
  );
}

function Race({ p }: { p: Pose }) {
  return (
    <>
      <path d="M-121-91H-75L-68-46H-109Z" fill="#ac3637" />
      <rect x="-132" y="-101" width="64" height="15" rx="6" fill="#342c43" />
      <Helmet x={-14} y={-82} color="#4b87dc" />
      <path d="M-112-61L-59-94L-39-69H25L96-48L130-35V-21H-110Z" fill="#f44334" />
      <path d="M-111-32H125" stroke="#ffbd2f" strokeWidth="9" />
      <path d="M-23-67H19L10-32H-31Z" fill="#fff7d2" />
      <path
        d={p.mirrored ? "M4-54L-7-60L-12-39" : "M-12-54L-4-60L-10-39"}
        stroke="#354369"
        strokeWidth="6"
        strokeLinejoin="round"
        fill="none"
      />
      <Wheel x={-76} r={31} travel={p.travel} />
      <Wheel x={76} r={26} travel={p.travel} />
    </>
  );
}
function Sea({ id, p }: Drawing) {
  const sail = id === "sailboat";
  return (
    <>
      {sail ? (
        <>
          <path d="M-7-34V-172" stroke="#7a5244" strokeWidth="8" strokeLinecap="round" />
          <path d="M-4-169L42-155L-4-143Z" fill="#ff7244" />
          <path d={`M-15-156Q${-32 + 15 * p.tap}-86-100-66Q-51-81-15-58Z`} fill="#ffce4c" />
          <path d={`M2-140Q${65 + 27 * (p.tap + arc(p.action))}-120 99-55Q63-73 2-51Z`} fill="#fff9dc" />
          <path d="M4-98Q41-115 69-103L80-87Q51-98 4-82Z" fill="#fd7755" />
        </>
      ) : (
        <>
          <rect x="-67" y="-145" width="38" height="56" rx="6" fill="#e54c46" />
          <rect x="-67" y="-143" width="38" height="14" rx="3" fill="#27445e" />
          <rect x="-83" y="-114" width="128" height="60" rx="10" fill="#fff8de" />
          <rect x="-104" y="-86" width="185" height="45" rx="10" fill="#fffdf4" />
          {[-63, -36, -9, 18].map((x) => (
            <rect key={x} x={x} y="-107" width="19" height="16" rx="4" fill="#368fb3" />
          ))}
          {[-85, -60, -35, -10, 15, 40].map((x) => (
            <circle key={x} cx={x} cy="-72" r="8" fill="#3884ac" />
          ))}
        </>
      )}
      <path d="M-118-56H49L120-68Q94-5 71-1H-86Q-112-21-118-56" fill={sail ? "#e95b3c" : "#2366ac"} />
      <path d="M-107-23H89L75-4H-88Z" fill="#ffbc48" />
      <circle cx="-59" cy="-40" r="16" fill="none" stroke="white" strokeWidth="8" />
      <circle cx="-59" cy="-40" r="16" fill="none" stroke="#ec6450" strokeDasharray="13 12" strokeWidth="8" />
      <g transform="translate(33 -39)">
        <rect x="-29" y="-16" width="58" height="33" rx="16" fill="#fff2cd" />
        <Smile x={0} y={-3} size={0.94} />
      </g>
    </>
  );
}
function Aircraft({ id, p }: Drawing) {
  if (id === "rocket")
    return (
      <>
        {(p.fired || p.tap > 0) && (
          <g>
            <path d={`M-21-18Q-28 4 0 ${29 + 10 * Math.sin(p.time * 25)}Q26 3 21-18`} fill="#ff893b" />
            <path d="M-11-18Q-10 8 0 20Q15 1 11-18" fill="#ffeb76" />
          </g>
        )}
        <path d="M-23-69Q-64-57-54-4L-17-27H17L54-4Q64-57 23-69" fill="#e54a35" />
        <path d="M-21-17L-30-8H30L21-17Z" fill="#324661" />
        <path d="M0-174Q-57-123-28-18H28Q57-123 0-174" fill="#fff8e0" />
        <path d="M0-174Q-25-149-29-124H29Q23-152 0-174M-32-42H32L28-18H-28" fill="#fb6047" />
        <circle cy="-93" r="25" fill="url(#leGlass)" stroke="#315880" strokeWidth="6" />
        <path d="M-15-94Q-14-105-4-107" stroke="#acfbfb" strokeWidth="6" strokeLinecap="round" fill="none" />
        <Smile x={0} y={-59} size={0.87} />
      </>
    );
  if (id === "helicopter")
    return (
      <>
        <path
          d="M-10-39V-9M67-39V-9M-46-7H82L97-13M27-131V-107"
          fill="none"
          stroke="#344760"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path d="M-11-58L-107-84L-128-115H-105L-90-102H-6Z" fill="#f36338" />
        <path d="M-21-52Q-55-132 41-122Q98-120 111-68Q117-23 65-22H24Q-13-22-21-52" fill="url(#leGold)" />
        <path d="M40-112Q90-112 99-70L45-69Z" fill="url(#leGlass)" stroke="#385661" strokeWidth="5" />
        <rect x="-10" y="-107" width="40" height="43" rx="11" fill="url(#leGlass)" />
        <Cross x={8} y={-44} size={0.71} />
        <Smile x={66} y={-51} />
        <path
          d="M-115-135H115"
          transform={`scale(${p.reduced ? 1 : 0.32 + 0.68 * Math.abs(Math.cos(p.time * 13 + 20 * p.tap))} 1)`}
          stroke="#3b465c"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <ellipse cy="-135" rx="115" ry="7" fill="#dffcff" opacity=".45" />
        <path
          d="M-134-95H-84M-109-120V-70"
          stroke="#345a75"
          strokeWidth="7"
          strokeLinecap="round"
          transform={`rotate(${p.time * 680 + 520 * p.tap} -109 -95)`}
        />
        <circle cx="-109" cy="-95" r="7" fill="#ffc43c" />
      </>
    );
  return (
    <>
      <path d="M-105-58L-133-128H-108L-56-79L-1-86L-45-137H-18L47-81" fill="#369fce" />
      <path
        d="M-114-76Q-137-88-131-55Q-99-22 55-25Q138-24 129-53Q110-99 54-91Z"
        fill="#fffcef"
        stroke="#a7d5e6"
        strokeWidth="3"
      />
      <path d="M-107-46Q-5-24 124-42Q113-18-61-30" fill="#f7b833" />
      <path d="M60-84Q97-88 113-64H70Z" fill="url(#leGlass)" />
      {[-63, -38, -13, 12, 37].map((x) => (
        <rect key={x} x={x} y="-70" width="15" height="19" rx="7" fill="#3081a5" />
      ))}
      <Smile x={90} y={-53} size={0.79} />
      <path
        d="M37-46L-27 6H-67L-18-46"
        fill="#247aa7"
        transform={`rotate(${(p.grounded ? 14 : 0) - 8 * p.tap} 0 -43)`}
      />
      <rect x="-36" y="-30" width="43" height="19" rx="9" fill="#ee6152" />
      {p.grounded && (
        <>
          <Wheel x={-68} r={10} travel={p.travel} />
          <Wheel x={72} r={10} travel={p.travel} />
        </>
      )}
    </>
  );
}
export function VehicleArt({ id, pose = parked }: { id: Vehicle; pose?: Pose }) {
  const p = pose;
  switch (id) {
    case "car":
    case "taxi":
    case "policecar":
      return <Sedan id={id} p={p} />;
    case "bus":
      return (
        <>
          <Bus rider={p.rider} door={p.door} />
          <Wheel x={-67} travel={p.travel} />
          <Wheel x={67} travel={p.travel} />
        </>
      );
    case "ambulance":
    case "firetruck":
    case "truck":
      return <Heavy id={id} p={p} />;
    case "tractor":
    case "excavator":
    case "forklift":
      return <Work id={id} p={p} />;
    case "train":
    case "locomotive":
      return <Railway id={id} p={p} />;
    case "bicycle":
    case "motorcycle":
    case "skateboard":
      return <Rider id={id} p={p} />;
    case "ship":
    case "sailboat":
      return <Sea id={id} p={p} />;
    case "racecar":
      return <Race p={p} />;
    case "rocket":
    case "helicopter":
    case "airplane":
      return <Aircraft id={id} p={p} />;
  }
}
