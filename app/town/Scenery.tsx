import { memo } from "react";
import { Landmark, Windmill } from "./Landmarks";
import { Railway } from "./Railway";
import {
  airborne,
  crosswalk,
  curb,
  doorstep,
  endpoint,
  horizon,
  landmark,
  mountainRoad,
  passenger,
  project,
  type Layout,
} from "./motion";
import type { Route } from "./routes";

type Props = { route: Route; l: Layout };
const range = (n: number) => Array.from({ length: Math.floor(n) }, (_, i) => i);
const flowerColors = ["#fffde3", "#ff9a87", "#ffdb51"];

function Sky({ route, l }: Props) {
  const { w, h, top, span } = l,
    y = horizon(route, l);
  const { surface, id } = route;
  const orbit = surface === "orbit",
    snow = id === "helicopter",
    city = surface === "street" && id !== "motorcycle" && id !== "truck";
  return (
    <>
      <defs>
        <pattern id="town-checker" width="32" height="32" patternUnits="userSpaceOnUse">
          <rect width="32" height="32" fill="#fff9ed" />
          <path d="M0 0h16v16H0ZM16 16h16v16H16Z" fill="#344863" />
        </pattern>
        <pattern id="town-stripes" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="20" height="40" fill="#f76750" />
        </pattern>
        <linearGradient id="town-ocean" x2="0" y2="1">
          <stop stopColor="var(--town-water)" />
          <stop offset="1" stopColor="var(--town-deep)" />
        </linearGradient>
        <linearGradient id="town-cosmos" x2="0" y2="1">
          <stop stopColor="#242b5b" />
          <stop offset=".66" stopColor="#645c9b" />
          <stop offset="1" stopColor="#fab18a" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={orbit ? "url(#town-cosmos)" : "url(#leSky)"} />
      {orbit ? (
        <>
          {range(80).map((i) => (
            <circle
              key={i}
              cx={(w * ((i * 67) % 127)) / 127}
              cy={(y * ((i * i * 13) % 229)) / 229}
              r={i % 5 === 0 ? 3 : 1.4}
              fill="#fff6c4"
              opacity={i % 3 ? 0.91 : 0.53}
            />
          ))}
          <g transform={`translate(${w * 0.22} ${top + span * 0.22}) rotate(-24)`}>
            <circle r="54" fill="#e78362" />
            <ellipse rx="94" ry="14" stroke="#ffd67b" strokeWidth="10" fill="none" />
          </g>
        </>
      ) : (
        <>
          <g className="town-stars" fill="#fff4c8">
            {range(39).map((i) => (
              <circle
                key={i}
                cx={(w * ((i * 41) % 97)) / 97}
                cy={((top + 0.29 * span) * ((i * 53) % 73)) / 73}
                r={1.1 + (i % 3) * 0.56}
              />
            ))}
          </g>
          <g transform={`translate(${w * 0.64} ${top + span * 0.105})`}>
            <circle r="68" fill="#fff5b3" opacity=".19" />
            <circle r="51" fill="#fff3af" opacity=".47" />
            <circle r="39" fill="#fff29d" />
            <circle className="town-moon" cx="16" cy="-11" r="35" fill="#4d6086" />
          </g>
          <g className="town-clouds">
            {range(5).map((i) => (
              <use
                key={i}
                href="#leCloud"
                transform={`translate(${w * (0.025 + i * 0.218)} ${top + span * (i % 2 ? 0.09 : 0.18)}) scale(${i % 2 ? 0.7 : 1.03})`}
                opacity=".88"
              />
            ))}
          </g>
          <g
            transform={`translate(${w * 0.48} ${top + span * 0.17})`}
            fill="none"
            stroke="var(--town-hill)"
            strokeWidth="4"
            strokeLinecap="round"
          >
            <path d="M-40-12q10-3 16 5q4-10 13-10M-6 2q15-5 21 5q7-10 21-8" />
          </g>
        </>
      )}
      <path
        d={`M0 ${y}v-92Q${w * 0.18} ${y - 166} ${w * 0.31} ${y - 89}Q${w * 0.53} ${y - 175} ${w * 0.78} ${y - 100}L${w} ${y - 165}V${y}Z`}
        fill={orbit ? "#635180" : "var(--town-hill)"}
      />
      {city
        ? range(w / 63 + 1).map((i) => (
            <g key={i} transform={`translate(${i * 63} ${y - 89 - ((i * 31) % 75)})`}>
              <rect width="58" height="172" rx="7" fill={["#70b6b4", "#7ec7c2", "#93c9b6"][i % 3]} />
              {range(6).map((n) => (
                <rect
                  key={n}
                  x={10 + 23 * (n % 2)}
                  y={11 + 21 * Math.floor(n / 2)}
                  width="14"
                  height="13"
                  rx="3"
                  fill="var(--town-window)"
                />
              ))}
            </g>
          ))
        : (snow || id === "motorcycle" || surface === "rail") &&
          range(w / 190 + 2).map((i) => (
            <g key={i} transform={`translate(${i * 190} ${y - 136 - ((i * 89) % 122)})`}>
              <path d="M-192 217L-13 0Q0-14 16 0L196 217Z" fill={i % 2 ? "#6f9fa9" : "#83b8ae"} />
              <path d="M-67 66L-13 0Q0-14 16 0L67 63L28 45L5 62L-16 37Z" fill="#e4faf1" />
            </g>
          ))}
      <path
        d={`M0 ${y}v-55Q${w * 0.19} ${y - 124} ${w * 0.431} ${y - 52}Q${w * 0.76} ${y - 160} ${w} ${y - 50}V${y + 50}H0Z`}
        fill={orbit ? "#504370" : snow ? "#d4eaf4" : "var(--town-leaf)"}
      />
      {surface === "work" && (
        <g
          transform={`translate(${w * 0.54} ${y}) scale(${Math.min(1, span / 535)})`}
          fill="none"
          stroke="#db8e34"
          strokeWidth="8"
        >
          <path d="M-36 0V-197H-1V0M-34-2L-3-48L-34-104L-2-150L-34-197H145M-90-197H-42L-20-233L66-198" />
          <path d="M104-195V-119q2 19 18 6" stroke="#445065" strokeWidth="5" />
          <path d="M-36 0V-197H-1V0" stroke="#ffce53" />
        </g>
      )}
      {id === "tractor" && (
        <g transform={`translate(${w * 0.56} ${y - 39}) scale(.73)`}>
          <Windmill />
        </g>
      )}
      {surface === "track" && (
        <>
          {range(w / 49 + 1).map((i) => (
            <g key={i} transform={`translate(${i * 49} ${y - 79})`}>
              <path d="M0 60V-67" stroke="#faf8d4" strokeWidth="5" />
              <path d="M0-67L38-53L0-43Z" fill={["#ff645a", "#ffbd41", "#70bbdf"][i % 3]} />
            </g>
          ))}
          <rect y={y - 58} width={w} height="62" fill="#b2cad0" />
          <rect y={y - 55} width={w} height="32" fill="url(#town-checker)" />
        </>
      )}
    </>
  );
}
function MountainRoad({ l }: { l: Layout }) {
  const { center, left, right, low, high, start, end } = mountainRoad(l);
  const s = l.size;
  const path = `M0 ${low}H${start}C${(2 * start + end) / 3} ${low} ${(start + 2 * end) / 3} ${high} ${end} ${high}H${l.w}`;
  return (
    <>
      <defs>
        <clipPath id="town-road-window">
          <rect width={left} height={l.h} />
          <rect x={right} width={l.w - right} height={l.h} />
        </clipPath>
      </defs>
      <path d={path} stroke="#fce2a2" strokeWidth={90 * s} fill="none" />
      <path d={path} stroke="var(--town-road)" strokeWidth={76 * s} fill="none" />
      <path
        d={path}
        transform={`translate(0 ${21 * s})`}
        stroke="#fff4d5"
        strokeWidth={5 * s}
        strokeDasharray={`${32 * s} ${23 * s}`}
        fill="none"
      />
      <g transform={`translate(${center} ${low}) scale(${s})`}>
        <path d="M-231-43Q-161-276-54-238Q54-324 150-206Q203-141 230-43Z" fill="#488569" />
        {[-1, 1].map((d) => (
          <g key={d} transform={`scale(${d} 1)`}>
            <path d="M24 0V-104A93 109 0 0 1 210-104V0" fill="#334059" stroke="#9b704e" strokeWidth="29" />
            <path d="M24 0V-104A93 109 0 0 1 210-104V0" fill="none" stroke="#ffd696" strokeWidth="15" />
            <path
              d="M207-44H220M207-91H220M203-137L216-141M181-181L193-191M143-202L146-218"
              stroke="#a66f44"
              strokeWidth="6"
            />
            <circle cx="144" cy="-169" r="9" fill="#ffe57e" />
          </g>
        ))}
        <path d="M-125 45V-128Q-125-218-54-238Q22-306 101-236Q125-201 125-127V45Z" fill="#548e68" />
        <path d="M-125 45V-128Q-125-218-54-238Q-10-277 42-260Q-61-231-64-108L-69 45Z" fill="#70aa72" />
        <path
          d="M-79-174L-56-191M-37-219L-17-231M63-101L76-112"
          stroke="#a6cf77"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <use href="#leTree" transform="translate(33 17) scale(1.63)" />
        <use href="#leBush" transform="translate(-76 41) scale(1.33)" />
        <use href="#leBush" transform="translate(85 47) scale(1.16)" />
      </g>
    </>
  );
}

function Ground({ route, l }: Props) {
  const { id, surface } = route;
  const { w, h, bottom } = l,
    y = horizon(route, l);
  const sand = surface === "work",
    trail = surface === "trail",
    track = surface === "track";
  const vegetation = !(airborne(route) || track || sand || surface === "sea");
  const road = curb(route, l);
  // On a short screen the bays take up most of the road depth. Break the
  // lane divider between them instead of painting stripes through both bays.
  const inset = passenger(id) && bottom - road < 332 * l.size ? w * 0.36 : 0;
  const mid = (road + bottom) / 2;
  const bend = 16 * (1 - (2 * inset) / w) ** 2;
  const crossing = id === "car" || id === "policecar" ? crosswalk(route, l) : null;
  const edging = track ? "url(#town-stripes)" : "#ffe4ad";
  if (surface === "sea")
    return (
      <>
        <rect y={y} width={w} height={h - y} fill="url(#town-ocean)" />
        {[0.08, 0.72, 0.92].map((u, i) => (
          <g key={i} transform={`translate(${w * u} ${y + (i === 1 ? 42 : 77)}) scale(${0.8 + 0.13 * i})`}>
            <g className="town-buoy" style={{ animationDelay: -i * 0.72 + "s" }}>
              <ellipse cy="3" rx="24" ry="5" fill="#d2fffe" opacity=".8" />
              <path d="M-16-8H16L11 2H-11Z M-9-8L-5-34H5L9-8" fill="#ff6444" />
              <path d="M-7-19H7" stroke="#fff7dc" strokeWidth="7" />
              <circle cy="-35" r="5" fill="#ffda55" />
            </g>
          </g>
        ))}
        {[0.37, 0.45, 0.57].map((u, i) => (
          <g
            key={i}
            transform={`translate(${w * u} ${l.top + l.span * 0.16 + (i === 1 ? -26 : 12 * i)}) scale(${0.65 + 0.16 * i})`}
          >
            <g className="town-clouds">
              <path className="town-gull" d="M-29-11Q-8-11 0 2Q8-12 29-11Q10-5 0 10Q-10-5-29-11" fill="#fff8e3" />
            </g>
          </g>
        ))}
        {range(55).map((i) => (
          <ellipse
            key={i}
            cx={(i * 113) % w}
            cy={y + ((i * 83) % (h - y))}
            rx={6 + ((i * 7) % 38)}
            ry={(i % 2) + 1}
            fill="#b8f8ff"
            opacity=".45"
          />
        ))}
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(${d === 1 ? 0 : w} ${h}) scale(${d} 1)`}>
            <path d="M0 0V-140Q56-48 245 0" fill="#ffdc93" />
            <use href="#leBush" transform="translate(43 -21) scale(1.6)" />
          </g>
        ))}
      </>
    );
  if (airborne(route))
    return (
      <>
        <rect
          y={y}
          width={w}
          height={h - y}
          fill={id === "rocket" ? "#546081" : id === "helicopter" ? "#effcff" : "var(--town-lawn)"}
        />
        {id === "helicopter" && (
          <>
            <path d={`M0 ${y + 16} Q${w * 0.6} ${bottom + 50} ${w} ${y + 30} V${h}H0`} fill="#c7e5ef" />
            {range(5).map((i) => (
              <g
                key={i}
                transform={`translate(${i % 2 ? w - i * 24 : i * 38} ${bottom + i * 16}) scale(${0.57 + (i % 3) * 0.22})`}
              >
                <path d="M-12-36H12V0H-12" fill="#a27459" />
                <path d="M-53-17L-21-77H-40L-1-155L38-77H22L53-17" fill="#3d8a7d" />
                <path d="M-39-79L-1-155L38-77L14-87L-4-73L-20-91" fill="white" />
              </g>
            ))}
          </>
        )}
        {id !== "helicopter" && (
          <>
            <rect y={y + 30} width={w} height={bottom - y - 7} fill="#71839a" />
            <path d={`M0 ${bottom - 20}H${w}`} stroke="#fff0bb" strokeWidth="8" strokeDasharray="43 24" />
            {id === "airplane" && (
              <g transform={`translate(${w * 0.39} ${y + 8})`}>
                <path d="M0 0V-99" stroke="#5a6270" strokeWidth="6" />
                <g className="town-windsock">
                  <path d="M1-96L89-88V-72L1-62Z" fill="#fb6b42" />
                  <path d="M16-94L31-93V-65L16-64M50-91L65-90V-69L50-67" fill="#fff8e8" />
                </g>
              </g>
            )}
            {range(14).map((n) => (
              <circle
                className="town-beacon"
                style={{ animationDelay: -n * 0.14 + "s" }}
                key={n}
                cx={(w * (n + 0.5)) / 14}
                cy={y + 31}
                r="5"
                fill="#ffe885"
                stroke="#de8742"
                strokeWidth="2"
              />
            ))}
          </>
        )}
      </>
    );
  return (
    <>
      <rect y={y} width={w} height={h - y} fill={sand ? "#e6b66e" : track ? "#88b89b" : "var(--town-lawn)"} />
      {vegetation && (
        <>
          <g stroke="#ffeec5" strokeLinecap="round">
            <path d={`M0 ${y - 17}H${w}M0 ${y - 1}H${w}`} strokeWidth="7" />
            {range(w / 32 + 1).map((i) => (
              <path key={i} d={`M${i * 32} ${y - 26}v33`} strokeWidth="10" />
            ))}
          </g>
          {[0.012, 0.33, 0.675, 0.987].map((x, i) => (
            <g key={x} transform={`translate(${w * x} ${y + 6}) scale(${i === 0 || i === 3 ? 1.36 : 0.77})`}>
              <use href="#leTree" />
              <use href="#leBush" />
            </g>
          ))}
          {range(w / 43).map((i) => (
            <use
              key={i}
              href="#leFlw"
              color={flowerColors[i % 3]}
              transform={`translate(${12 + 43 * i} ${y + 10 + ((i * 41) % 13)}) scale(.65)`}
            />
          ))}
        </>
      )}
      {surface === "rail" ? (
        <Railway route={route} l={l} />
      ) : id === "motorcycle" ? (
        <MountainRoad l={l} />
      ) : (
        <>
          <path
            d={`M-14 ${road + 16} Q${w / 2} ${road - 16} ${w + 14} ${road + 16}V${bottom + 8}Q${w / 2} ${bottom - 24} -14 ${bottom + 8}Z`}
            fill={sand ? "#f5ca85" : trail ? "#e7b96c" : track ? "#647387" : "var(--town-road)"}
            stroke={edging}
            strokeWidth="12"
          />
          {sand || trail ? (
            range(w / 10).map((i) => (
              <ellipse
                key={i}
                cx={i * 10}
                cy={road + 27 + ((i * 89) % (bottom - road - 44))}
                rx={2 + (i % 7)}
                ry="2"
                fill={i % 2 ? "#fce2a3" : "#d6a159"}
              />
            ))
          ) : (
            <path
              d={`M${inset} ${mid + bend}Q${w / 2} ${mid - bend} ${w - inset} ${mid + bend}`}
              fill="none"
              stroke="#fffeea"
              strokeWidth="7"
              strokeDasharray="36 27"
              strokeLinecap="round"
            />
          )}
          {crossing &&
            range(6).map((i) => (
              <rect
                key={i}
                x={crossing.x - crossing.half}
                width={crossing.half * 2}
                rx="3"
                height={(bottom - road) * 0.072}
                y={road + 13 + (i * (bottom - road - 20)) / 6}
                fill="#f9f4da"
                opacity=".76"
              />
            ))}
          {id === "racecar" && (
            <rect
              x={landmark(route, l, 1).x - 16}
              y={road + 12}
              width="32"
              height={bottom - road - 22}
              fill="url(#town-checker)"
            />
          )}
        </>
      )}
      {range(22).map((i) => (
        <ellipse
          key={i}
          cx={(w * i) / 22}
          cy={bottom + 22 + ((i * 89) % Math.max(1, h - bottom))}
          rx={4 + (i % 12)}
          ry="2"
          fill="#fffbc7"
          opacity=".48"
        />
      ))}
      {vegetation &&
        [1, -1].map((d) => (
          <g key={d} transform={`translate(${d === 1 ? 0 : w} ${h}) scale(${d} 1)`}>
            <use href="#leBush" transform="translate(45 4) scale(1.9)" />
            <use href="#leBush" transform="translate(158 17) scale(1.57)" />
            <use href="#leFlw" color="#ff8f7c" transform="translate(42 -47) scale(1.33)" />
            <use href="#leFlw" color="#fff7de" x="86" y="-21" />
          </g>
        ))}
    </>
  );
}

export const Scenery = memo(function Scenery({ route, l }: Props) {
  const y = horizon(route, l);
  return (
    <>
      <Sky route={route} l={l} />
      <Ground route={route} l={l} />
      {route.surface === "work" &&
        [-1, 1].map((d) => (
          <g key={d} transform={`translate(${l.w * (0.5 + d * 0.097)} ${y + 15})`}>
            <path d="M-14 0L-3-34H3L14 0" fill="#f37134" />
            <path d="M-9-12H9" stroke="#fffbdf" strokeWidth="7" />
            <rect x="-19" y="-4" width="38" height="7" rx="3" fill="#87513c" />
          </g>
        ))}
      {([0, 1] as const).map((side) => {
        const pin = landmark(route, l, side);
        const skyTarget = airborne(route) && side && route.id !== "helicopter";
        const stop = project(route, l, endpoint(route, l, side));
        const path = (doorstep(route, l, side).y - pin.y) / l.size + 11;
        return (
          <g key={side}>
            {passenger(route.id) && (
              <>
                <g transform={`translate(${pin.x} ${pin.y}) scale(${l.size})`}>
                  <path d={`M-43 -4H43L65 ${path}H-65Z`} fill="#edb872" stroke="#ffe1a0" strokeWidth="6" />
                  <path d={`M-47 ${path * 0.36}h94M-55 ${path * 0.72}h110`} stroke="#ffdc9c" strokeWidth="4" />
                </g>
                <path
                  transform={`translate(${stop.x} ${stop.y}) scale(${l.size})`}
                  d="M-133-13V9H-95M95 9H133V-13M-133-97V-119H-95M95-119H133V-97"
                  stroke="#ffdc81"
                  strokeWidth="5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}
            <g transform={`translate(${pin.x} ${pin.y}) scale(${pin.scale})`}>
              {!skyTarget && !(route.surface === "rail" && side) && (
                <ellipse rx="105" ry="12" fill="#315744" opacity=".17" />
              )}
              <g className={`town-stop-${side}`}>
                <Landmark route={route} side={side} />
              </g>
            </g>
          </g>
        );
      })}
    </>
  );
});
