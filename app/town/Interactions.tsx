import {
  arc,
  clamp,
  cloudTime,
  crosswalk,
  curve,
  doorstep,
  horizon,
  landmark,
  mix,
  passenger,
  smooth,
  type Layout,
  type Ride,
} from "./motion";
import { passengerPath, type Frame } from "./frame";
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
  const person = passengerPath(route, l, r, f);
  if (!person) return null;
  const { x, y, ground, wait, stop, scale, opacity } = person;
  return (
    <g opacity={opacity}>
      <ellipse cx={x} cy={ground} rx={46 * scale} ry={9 * scale} opacity=".22" fill="#32472a" />
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <Friend bear={route.id === "taxi"} hurt={route.id === "ambulance" && stop === 0 && !r.aboard} />
      </g>
      {f.exchange && r.aboard && (
        <Celebrate x={wait.x} y={wait.y - 100 * scale} t={clamp((f.t - 0.62) / 0.38)} hearts />
      )}
    </g>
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
  const { x, y, dir, s, t, pose } = f;
  const id = route.id;
  const delivery = r.stop === 1;
  const delivered = delivery && !pose.loaded && r.aboard;
  const stored = delivered || (r.completed === 1 && !pose.loaded && !delivery);
  const waiting = !pose.loaded && !delivery && (r.completed === null || r.stop === 0);
  const home = landmark(route, l, 0);
  const destination = landmark(route, l, 1);
  // Waiting freight stays put until the load is actually on the vehicle.
  // A completed delivery remains at the destination while the vehicle drives away.
  if (id === "helicopter") {
    const extended = smooth(t / 0.38) * smooth((1 - t) / 0.39);
    const base = delivery ? destination.y : home.y;
    const hang = mix(42, (base - y) / s - 61, extended);
    return (
      <>
        {(t > 0 || pose.loaded) && (
          <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d={`M0 -6V${hang}`} stroke="#394e65" strokeWidth="4" />
            <path d={`M-29 ${hang + 19}L0 ${hang}L29 ${hang + 19}`} fill="none" stroke="#543f42" strokeWidth="4" />
          </g>
        )}
        {[waiting && home, stored && destination, pose.loaded && { x, y: y + (hang + 61) * s }].map(
          (point, i) =>
            point && (
              <g key={i} transform={`translate(${point.x} ${point.y}) scale(${s})`}>
                <Crate />
                <Cross x={0} y={-22} size={0.75} />
              </g>
            ),
        )}
      </>
    );
  }
  if (id === "forklift") {
    return (
      <>
        {waiting && (
          <g transform={`translate(${home.x} ${home.y}) scale(${s})`}>
            <Crate x={31} y={-13} />
          </g>
        )}
        {stored && (
          <g transform={`translate(${destination.x} ${destination.y}) scale(${s})`}>
            <Crate x={-35} y={-51} />
          </g>
        )}
      </>
    );
  }
  if (id === "excavator") {
    const poured = delivery ? smooth((t - 0.5) / 0.22) : stored ? 1 : 0;
    return (
      <g transform={`translate(${destination.x - 55 * s} ${destination.y - 125 * s}) scale(${s})`}>
        <path d="M-51 0Q-2-44 56 0Z" transform={`scale(${poured})`} fill="#d98b3e" />
        {delivery &&
          series.map((i) => {
            const drop = clamp((t - 0.46 - 0.009 * i) / 0.12);
            return (
              <circle
                key={i}
                cx={Math.sin(i * 3) * 25 * drop}
                cy={-34 * (1 - drop * drop)}
                r={7 * arc(drop)}
                fill={i % 2 ? "#eba344" : "#b3652e"}
              />
            );
          })}
      </g>
    );
  }

  const flowers = id === "bicycle";
  const pin = delivery ? destination : home;
  const a = delivery ? 1 - smooth((t - 0.38) / 0.48) : smooth((t - 0.12) / 0.46);
  const items = (side: 0 | 1, progress: number) => {
    const place = side ? destination : home;
    const ground = doorstep(route, l, side).y;
    return (flowers ? [61, 77, 93] : [-86, -24]).map((offset, i) => {
      const dx = flowers ? (i - 1) * 24 : (i ? 33 : -33) * (side ? 1 : -1);
      const px = mix(place.x + dx * s, x + dir * offset * s, progress);
      const py = mix(ground - (flowers ? 16 * s : 0), y - (flowers ? 95 : 66) * s, progress) - arc(progress) * 66 * s;
      return (
        <g key={i} transform={`translate(${px} ${py}) scale(${s})`}>
          {flowers ? <use href="#leFlw" color="#fff3a0" /> : <Crate apples />}
        </g>
      );
    });
  };
  return (
    <>
      {waiting && items(0, a)}
      {stored && items(1, delivery ? a : 0)}
      {flowers &&
        delivery &&
        t > 0.65 &&
        series.slice(0, 7).map((i) => {
          const flight = (t - 0.65) / 0.35;
          return (
            <g
              key={i}
              opacity={arc(flight)}
              transform={`translate(${pin.x + Math.sin(i * 2 + 5 * flight) * 104 * flight} ${pin.y - flight * (92 + ((i * 17) % 109))}) rotate(${i * 73})`}
            >
              <ellipse cx="-9" rx="11" ry="15" fill={shades[i % 4]} />
              <ellipse cx="9" rx="11" ry="15" fill={shades[i % 4]} />
              <ellipse rx="3" ry="10" fill="#675485" />
            </g>
          );
        })}
    </>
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
    const roofY = roof.y - 121 * roof.scale;
    const intensity = r.completed === 1 ? 0 : right ? 1 - smooth((t - 0.18) / 0.59) : 1;
    const hose = `M${pin.x} ${pin.y - 63 * pin.scale} Q${pin.x - 60 * s} ${y + 43 * s} ${x - 74 * dir * s} ${y - 68 * s}`;
    return (
      <>
        {intensity > 0 && (
          <g transform={`translate(${roof.x} ${roofY}) scale(${intensity * roof.scale})`}>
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
          <g transform={`translate(${roof.x} ${roofY})`}>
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
        {!!t &&
          (right ? (
            <Spray fromX={x + 24 * s} fromY={y - 137 * s} toX={roof.x} toY={roofY - 25 * roof.scale} t={t} />
          ) : (
            <g fill="none" strokeLinecap="round" opacity={smooth(t * 8) * smooth((1 - t) * 8)}>
              <path d={hose} stroke="#354554" strokeWidth={15 * s} />
              <path d={hose} stroke="#50d8f4" strokeWidth={9 * s} />
              <path d={hose} stroke="#d6fffe" strokeWidth={5 * s} strokeDasharray="12 15" strokeDashoffset={-t * 450} />
            </g>
          ))}
      </>
    );
  }
  if (id === "tractor") {
    const start = landmark(route, l, 0).x;
    const finish = landmark(route, l, 1).x;
    const plough = x - 126 * s;
    const soil = (px: number) => l.bottom - 40 * s + curve((px + 126 * s) / l.w) - curve(start / l.w);
    return (
      <>
        {series.map((i) => {
          const px = mix(start, finish, (i + 0.5) / series.length) - 126 * s;
          const sown = smooth((plough - px) / (23 * s));
          const growth =
            right && r.phase === "act"
              ? smooth((px - plough) / (23 * s))
              : r.completed === 1
                ? r.stop === 0 && r.phase === "act"
                  ? 1 - sown
                  : 1
                : 0;
          const size = r.completed !== null ? 1 : r.stop === 0 && r.phase === "act" ? sown : 0;
          return (
            <g key={i} transform={`translate(${px} ${soil(px)}) scale(${s})`}>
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
        {t > 0 && right && <Spray fromX={x + dir * 92 * s} fromY={y - 60 * s} toX={plough} toY={soil(plough)} t={t} />}
      </>
    );
  }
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
  if (id === "airplane" && right && r.phase === "move" && !r.reduced) {
    const pass = clamp((f.u - cloudTime + 0.13) / 0.29);
    if (pass === 0 || pass === 1) return null;
    return (
      <g transform={`translate(${pin.x} ${pin.y}) scale(${pin.scale})`} opacity={0.91 * arc(pass)}>
        {[-1, 1].map((d) => (
          <use
            key={d}
            href="#leCloud"
            transform={`translate(${-54 + d * 95 * pass} ${-17 + d * 46 * pass}) scale(.94)`}
          />
        ))}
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
              cx={x + Math.sin(i * 7 + t * 4) * 110 * s}
              cy={y - (24 + k * 122) * s}
              r={(17 + (i % 5) * 4) * pulse * s}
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
  if (id === "motorcycle" && !right)
    return (
      <g transform={`translate(${x} ${y}) scale(${dir * s} ${s}) rotate(${f.tilt})`} opacity={pulse}>
        <path d="M62-84L173-116V-52Z" fill="#fff8a6" opacity=".64" />
        <circle cx="58" cy="-84" r="13" fill="#fffcd8" />
      </g>
    );
  if (id === "locomotive" && !right)
    return <Spray fromX={pin.x} fromY={pin.y - 78 * pin.scale} toX={f.artX - 67 * dir * s} toY={y - 130 * s} t={t} />;
  if (id === "ship" && !right)
    return (
      <g transform={`translate(${x} ${y}) scale(${dir * s} ${s}) translate(-60 ${-26 + 72 * pulse})`}>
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
  if (id === "airplane" && right) return null;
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
        !(id === "motorcycle" && f.hit.width < f.width * s - 0.01) &&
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
