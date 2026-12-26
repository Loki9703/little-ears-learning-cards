import {
  arc,
  clamp,
  crosswalk,
  endpoint,
  horizon,
  landmark,
  mix,
  passenger,
  project,
  smooth,
  type Layout,
  type Ride,
} from "./motion";
import type { Frame } from "./frame";
import type { Route } from "./routes";
import { Crate, Cross, Friend, Smile } from "./Parts";

export type Scene = { route: Route; l: Layout; r: Ride; f: Frame };
const series = Array.from({ length: 12 }, (_, i) => i);
const shades = ["#ffdf52", "#ff8264", "#66dfd5", "#fff9de"];
function Celebrate({ x, y, t, hearts = false }: { x: number; y: number; t: number; hearts?: boolean }) {
  return (
    <g opacity={arc(t)} transform={`translate(${x} ${y})`}>
      {series.map((i) => {
        const dx = (i % 2 ? 1 : -1) * (30 + i * 12) * t,
          dy = -arc(t) * (64 + (i % 4) * 25) - 20;
        return hearts ? (
          <use key={i} href="#leHeart" transform={`translate(${dx} ${dy}) scale(.67)`} />
        ) : (
          <rect
            key={i}
            x="-5"
            y="-11"
            width="10"
            height="22"
            rx="4"
            fill={shades[i % 4]}
            transform={`translate(${dx} ${dy}) rotate(${480 * t + i * 60})`}
          />
        );
      })}
    </g>
  );
}

function Passenger({ r, f, route, l }: Scene) {
  const { x, y, dir, s, exchange, t } = f;
  const stop = exchange ? r.stop : r.source;
  if (stop === null || (!exchange && r.aboard)) return null;
  const progress = exchange ? smooth(((r.aboard ? 1 - t : t) - 0.18) / 0.6) : 0;
  if (progress >= 0.995) return null;
  const to = x + dir * s * (route.id === "bus" ? 30 : route.id === "taxi" ? -32 : -10);
  const waiting = stop ? l.w - 47 : 47;
  const base = horizon(route, l) + 35;
  const px = mix(waiting, to, progress),
    py = mix(base, y - 32 * s, progress) - Math.abs(Math.sin(progress * Math.PI * 2)) * 23;
  return (
    <>
      <ellipse cx={waiting} cy={base} rx={38} ry={7} opacity={0.22 * (1 - progress)} fill="#32472a" />
      <g transform={`translate(${px} ${py - 3 * Math.cos(r.clock * 3)}) scale(${mix(0.7, 0.4, progress)})`}>
        <Friend bear={route.id === "taxi"} hurt={route.id === "ambulance" && stop === 0 && (!r.aboard || t < 0.6)} />
      </g>
      {exchange && r.aboard && <Celebrate x={waiting} y={base - 70} t={clamp((t - 0.52) * 2)} hearts />}
    </>
  );
}

function Spray({ fromX, fromY, toX, toY, t }: { fromX: number; fromY: number; toX: number; toY: number; t: number }) {
  const midX = (fromX + toX) / 2,
    midY = Math.min(fromY, toY) - 116;
  const path = `M${fromX} ${fromY} Q${midX} ${midY} ${toX} ${toY}`;
  return (
    <g strokeLinecap="round" fill="none" opacity={smooth(t * 7) * smooth((1 - t) * 5)}>
      <path d={path} stroke="#439ddd" strokeWidth="12" />
      <path d={path} stroke="#c1f8ff" strokeWidth="7" strokeDasharray="17 11" strokeDashoffset={-t * 680} />
      {series.map((i) => {
        const a = (t * 4 + i * 0.31) % 1;
        return (
          <circle key={i} cx={toX + (i - 5) * 10 * a} cy={toY - 28 * arc(a) + a * 34} r={8 - 5 * a} fill="#a8edff" />
        );
      })}
    </g>
  );
}
function Relocate({ r, f, route, l }: Scene) {
  const { x, y, dir, s, t } = f,
    id = route.id;
  if (id === "helicopter") {
    const base = horizon(route, l) + 25;
    const pickup = project(route, l, endpoint(route, l, 0)).x;
    const drop = project(route, l, endpoint(route, l, 1)).x;
    const extended = smooth(t / 0.38) * smooth((1 - t) / 0.39);
    const slack = Math.max(18, Math.min(48, l.bottom - y - 75));
    const hang = mix(slack, Math.max(18, base - y - 61), extended);
    const carrying = t ? (r.stop ? t < 0.5 : t > 0.5) : r.aboard;
    const cx = carrying ? x : (r.stop === 1 && t >= 0.5) || (!t && r.completed === 1) ? drop : pickup;
    const cy = carrying ? y + hang + 61 : base;
    return (
      <>
        {(t > 0 || carrying) && (
          <g transform={`translate(${x} ${y})`}>
            <path d={`M0 0V${hang}`} stroke="#394e65" strokeWidth="4" />
            <path d={`M-29 ${hang + 19}L0 ${hang}L29 ${hang + 19}`} fill="none" stroke="#543f42" strokeWidth="4" />
          </g>
        )}
        <g transform={`translate(${cx} ${cy})`}>
          <Crate />
          <Cross x={0} y={-22} size={0.75} />
        </g>
      </>
    );
  }
  if (!t || r.stop === null) return null;
  const pin = landmark(route, l, r.stop);
  const itemX = id === "forklift" ? 82 : id === "excavator" ? 87 : id === "bicycle" ? 78 : -43;
  const itemY = id === "forklift" ? -82 : id === "excavator" ? -31 : id === "bicycle" ? -90 : -76;
  const a = r.stop ? 1 - smooth((t - 0.38) / 0.48) : smooth((t - 0.12) / 0.46);
  const destX = x + dir * s * itemX,
    destY = y + itemY * s;
  if (id === "bicycle" && r.stop === 1)
    return (
      <g>
        {series.slice(0, 7).map((i) => (
          <g
            key={i}
            transform={`translate(${destX + Math.sin(i * 2 + 5 * t) * 126 * t} ${destY - t * (92 + ((i * 17) % 109))}) rotate(${i * 73})`}
            opacity={f.pulse}
          >
            <ellipse cx="-9" rx="11" ry="15" fill={shades[i % 4]} />
            <ellipse cx="9" rx="11" ry="15" fill={shades[i % 4]} />
            <ellipse rx="3" ry="10" fill="#675485" />
          </g>
        ))}
      </g>
    );
  return (
    <g
      transform={`translate(${mix(pin.x, destX, a)} ${mix(horizon(route, l) - 58, destY, a) - arc(a) * 52})`}
      opacity={smooth(t * 10) * smooth((1 - t) * 9)}
    >
      {id === "excavator" ? (
        series.map((i) => (
          <circle
            key={i}
            cx={Math.sin(i) * 21}
            cy={Math.cos(i * 4) * 12}
            r={6 + (i % 5)}
            fill={i % 2 ? "#e29738" : "#b3652e"}
          />
        ))
      ) : id === "bicycle" ? (
        <use href="#leFlw" color="#ff7e61" />
      ) : (
        a < 1 && <Crate apples={id === "truck"} />
      )}
    </g>
  );
}

export function StationEffects(props: Scene) {
  const { route, r, l, f } = props;
  const { x, y, t, s, dir, pulse, pose } = f;
  const id = route.id,
    right = r.stop === 1,
    side = r.stop ?? r.next;
  const pin = landmark(route, l, side);
  const ground = horizon(route, l);
  if (passenger(id)) return <Passenger {...props} />;
  if (id === "firetruck") {
    const roof = landmark(route, l, 1);
    const intensity = r.completed === 1 ? 0 : right ? 1 - smooth((t - 0.18) / 0.59) : 1;
    return (
      <>
        {intensity > 0 && (
          <g transform={`translate(${roof.x} ${ground - 103}) scale(${intensity})`}>
            {[-1, 1, 0].map((i) => (
              <g
                key={i}
                transform={`translate(${i * 32} ${i === 0 ? -17 : 0}) scale(1 ${1 + 0.09 * Math.sin(r.clock * 7 + i)})`}
              >
                <path d="M-9 0Q-49-11-19-60Q-17-43-9-48Q9-61 2-92Q36-65 22-37Q32-37 33-51Q48 7-9 0" fill="#fe6a35" />
                <path d="M0 0Q-28-9-6-38L0-25L11-52Q32-12 0 0" fill="#ffdf58" />
              </g>
            ))}
          </g>
        )}
        {intensity === 0 && (
          <g transform={`translate(${roof.x} ${ground - 115})`}>
            <circle r="19" fill="#299a6c" stroke="#fffae2" strokeWidth="4" />
            <path
              d="M-9 0L-2 8L11-7"
              fill="none"
              stroke="#fffced"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
        {!!t && (
          <Spray
            fromX={right ? x + 24 * s : pin.x}
            fromY={right ? y - 137 * s : ground - 94}
            toX={right ? roof.x : x - 20 * s}
            toY={right ? ground - 144 : y - 137 * s}
            t={t}
          />
        )}
      </>
    );
  }
  if (id === "tractor")
    return (
      <>
        {series.map((i) => {
          const growth =
            r.completed === 1 ? (r.stop === 0 ? 1 - smooth(t * 3) : 1) : right ? smooth(t * 1.8 - 0.064 * (11 - i)) : 0;
          const size = r.stop === 0 ? smooth(2.4 * t - i / 10) : r.completed === null ? 0 : 1;
          return (
            <g key={i} transform={`translate(${l.w * (0.055 + i * 0.08)} ${l.bottom - 15})`}>
              <ellipse rx={23 * size} ry="7" fill="#a66a3e" />
              {growth > 0 ? (
                <g transform={`scale(${growth})`}>
                  <path d="M0 0Q-4-29 0-47" stroke="#409553" strokeWidth="6" fill="none" />
                  <path d="M0-11Q-22-11-25-30Q-8-28 0-11M0-22Q17-43 22-30Q16-16 0-22" fill="#58b348" />
                  <use
                    href="#leFlw"
                    color="#ffe85b"
                    transform={`translate(0 -47) rotate(${10 * Math.sin(r.clock * 2 + i)}) scale(1.3)`}
                  />
                </g>
              ) : (
                <ellipse cy="-6" rx={7 * size} ry="4" fill="#ffd466" />
              )}
            </g>
          );
        })}
        {t > 0 && right && (
          <Spray fromX={x - dir * 92 * s} fromY={y - 60 * s} toX={l.w * (1 - t)} toY={l.bottom - 24} t={t} />
        )}
      </>
    );
  if (["truck", "excavator", "forklift", "bicycle", "helicopter"].includes(id)) return <Relocate {...props} />;
  if (r.phase === "prepare") {
    const count = 3 - Math.floor((3 * r.elapsed) / r.duration);
    return (
      <g transform={`translate(${l.w * 0.5} ${l.top + l.span * 0.32})`}>
        <circle r="46" fill="#1f453c" stroke="#ffe698" strokeWidth="6" />
        <text y="19" fill="#ffdf6c" fontSize="56" fontWeight="900" textAnchor="middle">
          {count}
        </text>
      </g>
    );
  }
  if (id === "rocket" && right && r.phase === "move" && !r.reduced) {
    const cloud = smooth((f.u - 0.13) * 1.8);
    return (
      <g opacity={arc(cloud) * 0.9}>
        {[-1, 1].map((d) => (
          <use
            key={d}
            href="#leCloud"
            transform={`translate(${x - 61 + d * cloud * 162} ${y - 215 + cloud * 340}) scale(1.43)`}
          />
        ))}
      </g>
    );
  }
  if (id === "train" && right && !r.reduced) {
    const open = smooth(t * 7) * smooth((1 - t) * 7);
    return (
      <>
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(${d === 1 ? 0 : l.w} ${y + 14}) scale(${d * s * open} ${s})`}>
            <path d="M0-182Q83-177 91-39L91 0H0Z" fill="#334955" stroke="#795f54" strokeWidth="10" />
            <path d="M0-185Q78-177 82-34V0H55V-36Q51-131 0-145" fill="#f4c489" stroke="#b07c58" strokeWidth="6" />
            <path d="M0-177Q47-210 76-133Q45-162 0-159" fill="#519369" />
            <path d="M10-162Q68-140 68-15" stroke="#b07c58" strokeWidth="18" strokeDasharray="4 21" fill="none" />
          </g>
        ))}
      </>
    );
  }
  if (id === "car" && (r.stop === 0 || (r.phase === "rest" && r.completed !== 0))) {
    const crossing = crosswalk(route, l);
    const fraction = right || r.stop === null ? 0 : smooth((t - 0.04) * 1.9);
    return (
      <g
        transform={`translate(${crossing.x} ${mix(ground + 32, l.bottom - 15, fraction) - 10 * Math.abs(Math.sin(fraction * 12))}) scale(.58)`}
        opacity={1 - smooth((fraction - 0.76) / 0.24)}
      >
        <Friend bear />
      </g>
    );
  }
  if (!t) return null;
  if (id === "car" && right)
    return (
      <>
        {series.map((i) => {
          const k = (i * 0.41 + t * 1.8) % 1;
          return (
            <circle
              key={i}
              cx={x + Math.sin(i * 7 + t * 4) * 105}
              cy={y - 24 - k * 157}
              r={(17 + (i % 5) * 4) * pulse}
              fill="#a4f2f9"
              opacity=".84"
              stroke="#fffce5"
              strokeWidth="4"
            />
          );
        })}
        <Celebrate x={x} y={y - 90} t={clamp((t - 0.56) * 2.28)} />
      </>
    );
  if (id === "policecar" && !right)
    return (
      <g
        transform={`translate(${crosswalk(route, l).x} ${mix(ground + 4, l.bottom - 24, smooth(t))}) scale(.72)`}
        opacity={smooth(t * 6) * smooth((1 - t) * 6)}
      >
        <Friend />
      </g>
    );
  if (id === "motorcycle" && !right) {
    return (
      <g transform={`translate(${x} ${y + 7})`} opacity={smooth(t * 5) * smooth((1 - t) * 5)}>
        <path
          d="M-157 0V-45A157 144 0 0 1 157-45V0H112V-49A112 90 0 0 0-112-49V0Z"
          fill="#bd9871"
          stroke="#fae1af"
          strokeWidth="8"
        />
        <ellipse cy="-58" rx="114" ry="58" fill="#263943" opacity={pulse * 0.77} />
      </g>
    );
  }
  if (id === "locomotive" && !right)
    return <Spray fromX={pin.x} fromY={ground - 78} toX={f.artX - 67 * dir * s} toY={y - 130 * s} t={t} />;
  if (id === "ship" && !right)
    return (
      <g transform={`translate(${x - 60 * dir} ${y - 26 + 72 * pulse})`}>
        <path
          d={`M0 ${-72 * pulse}V0M-21 8Q0 43 21 8M-17-10H17`}
          stroke="#354554"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  if ((id === "ship" || id === "sailboat") && right) {
    const whale = id === "ship";
    return (
      <g transform={`translate(${x - 210 + 88 * t} ${y + 30 - 97 * pulse}) rotate(${(t - 0.5) * 49})`} opacity={pulse}>
        <path
          d="M-38 1Q-89-2-80-34Q-52-32-43-15Q-56-41-34-48L-29-15Q-4-68 45-44Q95-7 53 18Q-7 45-38 1"
          fill={whale ? "#4382bc" : "#629bb4"}
        />
        <path d="M-25 10Q33 28 67 2Q43 55-25 10" fill="#d4faf8" />
        <Smile x={31} y={-21} size={0.82} />
        {whale && (
          <path
            d="M4-51Q-8-101-35-80M4-51Q18-103 51-91"
            stroke="#c3f6fe"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
        )}
      </g>
    );
  }
  if (id === "airplane" && right)
    return (
      <g opacity={pulse}>
        {[-1, 1].map((d) => (
          <use key={d} href="#leCloud" transform={`translate(${x - 34 + d * t * 146} ${y - 72 + d * 35})`} />
        ))}
      </g>
    );
  if (id === "sailboat" && !right)
    return (
      <g opacity={pulse}>
        {[-1, 0, 1].map((i) => (
          <path
            key={i}
            d="M-80 0H26Q72-18 51-32Q30-45 26-19"
            fill="none"
            transform={`translate(${x - 43 + 100 * t} ${y - 92 + 37 * i})`}
            stroke="#fff7df"
            strokeWidth="6"
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  if ((id === "car" && !right) || (id === "racecar" && !right))
    return (
      <g transform={`translate(${x} ${y - 155})`} opacity={pulse}>
        <rect x="-60" y="-31" width="120" height="44" rx="21" fill="#334657" />
        {[-1, 0, 1].map((i) => (
          <circle
            key={i}
            cx={i * 36}
            cy="-9"
            r="14"
            fill={i === Math.floor(t * 3) - 1 ? ["#ff5a45", "#ffcf3f", "#64ea89"][i + 1] : "#546779"}
          />
        ))}
      </g>
    );
  if (id === "train" || id === "locomotive" || pose.door) return null;
  return <Celebrate x={x} y={y - 82 * s} t={t} />;
}

export function Trails({ route, r, f }: Scene) {
  const { artX: x, y, dir, s, pose: p } = f;
  const moving = p.speed > 0;
  const id = route.id;
  const smoke = id === "locomotive" || id === "ship" || id === "tractor";
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
      {smoke && (moving || p.tap || p.action)
        ? series.slice(0, 6).map((i) => {
            const q = (r.clock * 0.76 + i / 6) % 1;
            return (
              <circle
                key={i}
                cx={(id === "ship" ? -44 : 65) - q * 92}
                cy={(id === "tractor" ? -109 : -132) - q * 108}
                r={9 + 25 * q}
                fill="#fffdf0"
                opacity={(1 - q) * 0.92 * Math.max(p.tap, p.speed, f.pulse)}
              />
            );
          })
        : null}
      {route.surface === "sea" &&
        [-1, 0, 1].map((d) => (
          <path
            key={d}
            d={`M${-118 - 49 * p.speed + d * 21} ${10 + d * 12}q29 -8 59 0t60 0t60 0t60 0`}
            stroke="#d6fbf6"
            opacity={0.62 + d * 0.18}
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
        ))}
      {route.surface === "sea" && moving && (
        <g opacity={p.speed}>
          {series.map((i) => {
            const q = (r.clock * 1.45 + i / 12) % 1;
            const bow = i % 3 === 0;
            return (
              <circle
                key={i}
                cx={bow ? 97 - 46 * q : -58 - 145 * q}
                cy={(i % 2 ? 1 : -1) * q * 22 - (bow ? 32 : 12) * arc(q) - 4}
                r={2 + 5 * (1 - q)}
                fill="#ceffff"
                opacity={1 - q}
              />
            );
          })}
          {[-1, 1].map((d) => (
            <path
              key={d}
              d={`M42 1Q-49 0-202 ${d * 38}`}
              fill="none"
              stroke="#dbffff"
              strokeDasharray="30 16"
              strokeDashoffset={-r.clock * 86}
              strokeWidth="5"
            />
          ))}
        </g>
      )}
      {moving &&
        route.surface !== "orbit" &&
        route.surface !== "sea" &&
        [-1, 0, 1].map((d) => (
          <path
            key={d}
            d={`M-116 ${-31 + d * 17}h${-(d === 0 ? 116 : 72) * p.speed * (id === "racecar" ? 1 + p.tap : 1)}`}
            strokeWidth={d === 0 ? 6 : 4}
            stroke={id === "racecar" && p.tap ? "#ffdc56" : "#fffbe5"}
            opacity={p.speed * 0.75}
            strokeLinecap="round"
          />
        ))}
      {p.tap > 0 && (
        <g opacity={p.tap}>
          <path d="M121-94L144-109M127-73H156M121-52L144-38" stroke="#fff5a1" strokeWidth="8" strokeLinecap="round" />
          {(id === "car" || id === "bus" || id === "taxi" || id === "truck") && (
            <path d="M93-52L242-96V-9L95-41Z" fill="#fff4ac" opacity=".56" />
          )}
        </g>
      )}
      {id === "rocket" &&
        r.phase === "prepare" &&
        series.map((i) => (
          <circle
            key={i}
            cx={(i - 6) * 17}
            cy={Math.sin(r.clock * 8 + i) * 7}
            r={clamp(r.elapsed / 2) * 31}
            fill="white"
            opacity=".54"
          />
        ))}
    </g>
  );
}
