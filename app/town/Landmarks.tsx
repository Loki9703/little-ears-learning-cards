import { Crate, Cross } from "./Parts";
import type { Route, Side } from "./routes";

const colors = ["#ff8064", "#ffd25b", "#41b5a5", "#fd705d", "#ffb54a", "#56c6cd", "#f18b52", "#fc817d"];
function FerrisWheel() {
  return (
    <>
      <path d="M-60 0L0-110L60 0" stroke="#ae5945" strokeWidth="17" fill="none" />
      <path d="M-60 0L0-110L60 0" stroke="#ffda96" strokeWidth="9" fill="none" />
      <g transform="translate(0 -99)">
        <g className="town-wheel">
          <circle r="78" fill="none" stroke="#ec6741" strokeWidth="7" />
          <circle r="68" fill="none" stroke="#fff6c3" strokeWidth="3" />
          {colors.map((color, i) => (
            <g key={color} transform={`rotate(${45 * i})`}>
              <path d="M0 0V-78" stroke="#fff3c3" strokeWidth="5" />
              <g transform={`translate(0 -78) rotate(${-45 * i})`}>
                <g className="town-cabin">
                  <rect x="-14" y="-6" width="28" height="24" rx="9" fill={color} stroke="#b35840" strokeWidth="2" />
                  <rect x="-10" y="-2" width="20" height="10" rx="4" fill="#fff5d6" />
                </g>
              </g>
            </g>
          ))}
          <circle r="22" fill="#ffe194" stroke="#ef7656" strokeWidth="4" />
          <path d="M0-14l4 9 10 1-8 7 2 9-8-5-9 5 2-9-7-7 10-1Z" fill="#ed7045" />
        </g>
      </g>
    </>
  );
}
function Building({ name }: { name: string }) {
  const shop = name === "水果铺" || name === "蛋糕店";
  const barn = name === "谷仓",
    hospital = name === "医院";
  const wood = name === "小木屋",
    station = name === "火车站" || name === "车站" || name === "学校";
  const roof = hospital ? "#28a798" : shop ? "#e45c67" : barn ? "#635a77" : "#f36b46";
  return (
    <>
      <rect
        x="-82"
        y="-100"
        width="164"
        height="101"
        rx="5"
        fill={hospital ? "#f8f9db" : wood ? "#b57245" : barn ? "#cf5341" : "#ffc375"}
      />
      <rect x="41" y="-143" width="21" height="63" rx="4" fill="#be633d" />
      <path d="M-94-93H94L67-135H-64Z" fill={roof} />
      <path d="M-94-94H94" stroke="#98402c" strokeWidth="8" strokeLinecap="round" />
      <path d="M-53 0V-102L-3-150 51-102V0" fill={wood ? "#ffbd7a" : barn ? "#ed6d46" : "#fff2c2"} />
      <path
        d="M-64-95L-3-151 61-95"
        fill="none"
        stroke="#9e4b35"
        strokeWidth="17"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M-64-100L-3-156 61-100"
        fill="none"
        stroke={roof}
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {hospital ? (
        <Cross x={0} y={-108} size={1.14} />
      ) : (
        <>
          <circle cy="-104" r="18" fill={station ? "#fff1cb" : "#69c3c3"} stroke="#e49540" strokeWidth="5" />
          <path
            d={station ? "M0-117V-104L10-99" : "M0-119v30M-15-104h30"}
            stroke={station ? "#915336" : "#fffadf"}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      <rect x="-27" y="-69" width="54" height="69" rx="9" fill="#318785" />
      <path d="M0-68V0" stroke="#226360" strokeWidth="4" />
      {[-65, 65].map((x) => (
        <rect key={x} x={x - 11} y="-61" width="22" height="31" rx="5" fill="#76c8d5" stroke="ivory" strokeWidth="5" />
      ))}
      {barn && <path d="M-25-66L25-2M25-66L-25-2" stroke="#fff7d6" strokeWidth="5" />}
      {shop && (
        <>
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d="M0 0H20L23 24Q13 42 0 24Z"
              transform={`translate(${20 * i - 90} -88)`}
              fill={i % 2 ? "#fff0bc" : roof}
            />
          ))}
          {name === "水果铺" ? (
            <use href="#leApple" transform="translate(0 -111) scale(.63)" />
          ) : (
            <>
              <rect x="-25" y="-120" width="50" height="29" rx="7" fill="#ff9b91" />
              <path d="M-24-109h48" stroke="white" strokeWidth="8" />
              <circle cy="-126" r="10" fill="#ed463e" />
            </>
          )}
        </>
      )}
    </>
  );
}
export function Windmill() {
  return (
    <>
      <path d="M-34 0L-17-115H17L34 0" fill="#fff0c6" />
      <path d="M-35-93L0-141L35-93" fill="#eb6e49" />
      <g transform="translate(0 -102)">
        <g className="town-windmill">
          {[0, 90, 180, 270].map((i) => (
            <path
              key={i}
              transform={`rotate(${i})`}
              d="M0 0L-19-55Q-8-77 10-72L5 0"
              fill="#fffce5"
              stroke="#e5aa60"
              strokeWidth="3"
            />
          ))}
          <circle r="12" fill="#ef8354" />
        </g>
      </g>
    </>
  );
}
function Signal() {
  return (
    <>
      <path d="M0-60V0" stroke="#465971" strokeWidth="13" />
      <rect x="-34" y="-173" width="68" height="136" rx="23" fill="#37475b" stroke="#ffc750" strokeWidth="6" />
      <circle cy="-144" r="16" fill="var(--signal-red,#ff6753)" />
      <circle cy="-104" r="16" fill="var(--signal-yellow,#8d704b)" />
      <circle cy="-65" r="16" fill="var(--signal-green,#2f7463)" />
    </>
  );
}
export function Landmark({ route, side }: { route: Route; side: Side }) {
  const name = route.stops[side][0];
  switch (name) {
    case "红绿灯":
      return <Signal />;
    case "洗车房":
      return (
        <>
          <rect x="-141" y="-158" width="282" height="160" rx="12" fill="#436982" />
          <path d="M-139 0V-157H139V0" fill="none" stroke="#ffca65" strokeWidth="28" />
          <path d="M-139-4V-127M139-4V-127" stroke="#ed674f" strokeWidth="28" strokeDasharray="16 12" />
          <rect x="-159" y="-182" width="318" height="40" rx="16" fill="#35afbe" stroke="#fffbdf" strokeWidth="6" />
          <g fill="#95ebfe" stroke="white" strokeWidth="3">
            <circle cx="-30" cy="-162" r="13" />
            <circle cy="-174" r="19" />
            <circle cx="29" cy="-161" r="10" />
          </g>
        </>
      );
    case "游乐园":
      return <FerrisWheel />;
    case "消防栓":
      return (
        <>
          <rect x="-61" y="-98" width="122" height="34" rx="9" fill="#b73f34" />
          <rect x="-37" y="-133" width="74" height="133" rx="32" fill="#ef6247" />
          <path d="M-44-103H44M-44-12H44" stroke="#ffd15a" strokeWidth="14" strokeLinecap="round" />
          <circle cy="-63" r="23" fill="#488eaa" stroke="#fff2d4" strokeWidth="8" />
        </>
      );
    case "山洞":
    case "隧道":
      return (
        <g id="town-tunnel">
          <path d="M-142 0Q-84-228-12-187Q64-206 139 0" fill="#548878" />
          <path d="M-106 0V-56A106 106 0 0 1 106-56V0" fill="#827765" stroke="#dfbf8c" strokeWidth="10" />
          <path d="M-75 0V-60A75 75 0 0 1 75-60V0" fill="#343848" stroke="#f3d7af" strokeWidth="9" />
        </g>
      );
    case "沙堆":
      return (
        <>
          <path d="M-108 0Q-100-33-74-39Q-40-118-5-93Q42-101 77-41Q103-34 109 0" fill="#dc9242" />
          <path d="M-98-16Q-30-139 24-77L-22-48L-34-61" fill="#ffc764" />
        </>
      );
    case "翻斗车":
      return (
        <g transform="scale(-1 1)">
          <path d="M-94-118H-29L-10-64H92V-24H-95Z" fill="#ec6346" />
          <rect x="-83" y="-107" width="40" height="37" fill="#88d5dc" rx="5" />
          <path d="M-16-125H112L91-57H0Z" fill="#ffb330" stroke="#c17b2b" strokeWidth="6" />
          <path d="M17-110L23-71M48-110V-71M83-110L75-71" stroke="#ffda79" strokeWidth="8" />
          <circle cx="-52" cy="-20" r="21" fill="#354759" />
          <circle cx="53" cy="-20" r="21" fill="#354759" />
        </g>
      );
    case "木箱":
      return (
        <>
          <Crate x={-37} />
          <Crate x={-37} y={-49} />
          <path d="M0 -7H63" stroke="#a56a46" strokeWidth="12" strokeLinecap="round" />
        </>
      );
    case "货架":
      return (
        <>
          <path d="M-80 0V-138M80 0V-138M-88-45H88M-88-105H88" stroke="#4c6d86" strokeWidth="12" />
          <Crate x={-40} y={-111} />
          <Crate x={35} y={-51} />
        </>
      );
    case "云朵":
      return (
        <g>
          <use href="#leCloud" transform="translate(-83 -12) scale(1.67)" />
          <circle cy="-79" r="38" fill="none" stroke="#ffd153" strokeWidth="9" strokeDasharray="14 7" />
        </g>
      );
    case "跑道":
      return (
        <>
          <path d="M-25 0L-18-100H18L25 0" fill="#fbf1cd" />
          <path d="M-56-119H56L38-80H-38Z" fill="#4799ac" stroke="#fff2cb" strokeWidth="6" />
          <path d="M-54-124H54M0-127V-159" stroke="#cd5243" strokeWidth="9" strokeLinecap="round" />
        </>
      );
    case "小公园":
    case "果园":
      return (
        <>
          <use href="#leTree" transform="scale(1.52)" />
          {name === "果园" ? (
            [-1, 0, 1].map((i) => (
              <use key={i} href="#leApple" transform={`translate(${i * 38} ${-125 + i * i * 27}) scale(.48)`} />
            ))
          ) : (
            <path d="M-63-40H61M-53-33V0M52-33V0" stroke="#df9250" strokeWidth="12" strokeLinecap="round" />
          )}
        </>
      );
    case "路障":
      return (
        <>
          <path d="M-56-77V0M56-77V0" stroke="#414e60" strokeWidth="11" />
          <path d="M-82-77H82M-82-33H82" stroke="#fff1d0" strokeWidth="24" />
          <path d="M-82-77H82M-82-33H82" stroke="#f4663f" strokeWidth="24" strokeDasharray="20 20" />
        </>
      );
    case "雪峰":
      return (
        <>
          <path d="M-165 124L-93-66L-39-7L45-5L148 124Z" fill="#658da9" />
          <path d="M-93-66L-67 32L-31 76L40 124H-166Z" fill="#4e7395" />
          <path d="M-128 23L-93-66L-43-8H45L84 41L41 27L29 46L-12 14L-62 24L-87-10Z" fill="#effbff" />
          <ellipse rx="55" ry="9" fill="#d0ecfb" />
          <path d="M-93-62V-109L-58-97L-93-85" fill="#fa7147" stroke="#a75349" strokeWidth="4" />
        </>
      );
    case "山顶":
      return (
        <>
          <path d="M-137 1L-33-178L-7-187L11-182L130 1" fill="#668aa5" />
          <path d="M-73-109L-30-183Q-9-204 10-184L67-93L16-122L-11-100L-36-134" fill="#effcf9" />
          <path d="M-7-173V-223L42-210L-7-191" fill="#ed6246" stroke="#a75349" strokeWidth="4" />
          <path d="M-260 96Q-179 0-89 0H160V99H-260Z" fill="#769b72" />
          <path d="M-260 96Q-179 0-89 0H160" fill="none" stroke="#fce2a2" strokeWidth="12" />
        </>
      );
    case "停机坪":
      return (
        <>
          <ellipse rx="110" ry="33" fill="#8aa4af" stroke="#fff7d2" strokeWidth="7" />
          <path d="M-29-16L-23 18M29-16L23 18M-27 0H27" stroke="#fffce7" strokeWidth="12" />
        </>
      );
    case "风车":
      return <Windmill />;
    case "花田":
    case "田地":
      return (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <use
              key={i}
              href="#leFlw"
              transform={`translate(${i * 27 - 81} ${i % 2 ? -52 : -88}) scale(2.35)`}
              color={i % 2 ? "#fe917f" : "#fff9a9"}
            />
          ))}
        </>
      );
    case "灯塔":
      return (
        <>
          <path d="M-45 0L-26-142H26L45 0" fill="#fff6d5" />
          <path d="M-38-49L-33-83H33L38-49M-41-15H42L45 0H-45" fill="#ee694f" />
          <path d="M-38-119H38V-150L0-181L-38-150Z" fill="#dc5942" />
          <rect x="-23" y="-151" width="46" height="25" rx="5" fill="#ffea84" />
        </>
      );
    case "码头":
    case "大桥":
      return (
        <>
          <path d="M-100 15V-63H100V15M-57-60V8M57-60V8" stroke="#965c42" strokeWidth="13" fill="none" />
          <path d="M-117-67H117" stroke="#df9f60" strokeWidth="16" />
          <path d="M-82-67V-151Q0-86 83-151V-67" stroke="#b35a3c" strokeWidth="7" fill="none" />
        </>
      );
    case "风向标":
      return (
        <>
          <path d="M0 5V-156" stroke="#8f654f" strokeWidth="8" />
          <path d="M0-156L105-126V-97L0-103Z" fill="#fff4d5" />
          <path d="M0-156L105-126V-97L0-103Z" fill="url(#town-stripes)" />
        </>
      );
    case "小岛":
      return (
        <>
          <ellipse rx="112" ry="21" fill="#f5ca74" />
          <path d="M-21 0Q-27-80 14-121" fill="none" stroke="#a76e43" strokeWidth="19" />
          {[-92, -51, 0, 60, 101].map((d) => (
            <path
              key={d}
              d="M0 0Q50-66 98-14Q54-29 0 0"
              transform={`translate(10 -112) rotate(${d})`}
              fill="var(--town-leaf)"
            />
          ))}
        </>
      );
    case "月球":
      return (
        <g transform="translate(0 -56)">
          <circle r="77" fill="#ffedac" />
          <circle cx="-26" cy="-29" r="16" fill="#eec983" />
          <circle cx="31" cy="14" r="24" fill="#efcd89" />
          <circle cx="-21" cy="35" r="8" fill="#e7c57e" />
        </g>
      );
    case "发射台":
      return (
        <>
          <path
            d="M-75 0V-154H-24V0M-75-150L-25-100L-75-52L-25-5M-71-112H63"
            fill="none"
            stroke="#a4b3c7"
            strokeWidth="11"
          />
          <path d="M-91-9H84" stroke="#ef8654" strokeWidth="22" />
        </>
      );
    case "跳台":
    case "弧形坡":
      return (
        <g transform={`scale(${side ? 1 : -1} 1)`}>
          <path d="M-213 0Q-167-10-124-53H58V0Z" fill="#749ac1" stroke="#fff0bd" strokeWidth="7" />
          <path
            d="M-113-11L-92-36M-70-11L-49-36M-27-11L-6-36M16-11L37-36"
            fill="none"
            stroke="#ff9179"
            strokeWidth="11"
          />
        </g>
      );
    case "水塔":
      return (
        <>
          <path d="M-48 0L-32-86H31L48 0M-39-43H38" fill="none" stroke="#9f603c" strokeWidth="10" />
          <rect x="-51" y="-138" width="102" height="87" rx="8" fill="#4da5b3" />
          <path d="M-64-134L0-175L64-134" fill="#cc6344" />
        </>
      );
    case "起点":
    case "终点":
      return (
        <>
          <path d="M-83 0V-142H83V0" fill="none" stroke="#506079" strokeWidth="12" />
          <rect x="-94" y="-150" width="188" height="48" fill="url(#town-checker)" />
          {!side &&
            [-1, 0, 1].map((i) => (
              <circle
                key={i}
                cx={i * 42}
                cy="-126"
                r="16"
                fill={`var(--start-${i + 2},#ee5541)`}
                stroke="#354658"
                strokeWidth="5"
              />
            ))}
        </>
      );
    default:
      return <Building name={name} />;
  }
}
