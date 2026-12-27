import {
  Banana,
  Berry,
  Bunch,
  Crown,
  Pine,
  Whole,
  avocadoShape,
  blueSites,
  indices,
  mangoShape,
  peachShape,
} from "./FruitArt";
import { ease, grapeRise, grapeSites, wave, type Fruit } from "./garden";

type Step = { id: Fruit; t: number; picked?: number[] };
const both = [-1, 1];

function Section({ id, right = true }: { id: Fruit; right?: boolean }) {
  switch (id) {
    case "apple":
      return (
        <>
          <path
            d="M-35-16Q-16-40 1-25Q18-37 34-22Q43 9 17 29Q0 25-12 31Q-40 22-35-16"
            fill="#fff4cf"
            stroke="#f55035"
            strokeWidth="5"
          />
          <path d="M0-24Q-3-34 5-40" fill="none" stroke="#743e28" strokeWidth="4" />
          <path d="M-2 3Q-15-6-12 7Q-9 15-2 3M2 3Q15-6 12 7Q9 15 2 3" fill="#8c4930" />
        </>
      );
    case "peach":
      return (
        <>
          <path d={peachShape} fill="#ffe4a1" stroke="#ff817f" strokeWidth="6" />
          <ellipse cy="5" rx="12" ry="18" fill="#ffa964" />
        </>
      );
    case "cherry":
      return (
        <>
          <circle r="27" fill="#ff8267" stroke="#d5214f" strokeWidth="5" />
          <circle r="10" fill="#ffc49d" />
          <path d="M-10-24Q-12-46 4-54" fill="none" stroke="#6e8d35" strokeWidth="5" />
        </>
      );
    case "avocado":
      return (
        <>
          <path d={avocadoShape} fill="#c3e760" stroke="#207745" strokeWidth="5" />
          <circle cy="12" r="19" fill="#ffe693" />
        </>
      );
    case "watermelon":
      return (
        <g transform={right ? "rotate(-12)" : "rotate(12)"}>
          <path d="M0-41L43 23Q2 50-42 23Z" fill="#ff5660" stroke="#faf8a3" strokeWidth="4" strokeLinejoin="round" />
          <path d="M-43 23Q0 50 43 23" stroke="#1e9557" strokeLinecap="round" strokeWidth="8" fill="none" />
          {[
            [-20, 15],
            [-9, -1],
            [0, 18],
            [8, -12],
            [20, 13],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="2.5" ry="4" fill="#4f3237" transform={`rotate(${-x * 1.2} ${x} ${y})`} />
          ))}
        </g>
      );
  }
}
function Segment() {
  return (
    <g transform="rotate(12)">
      <path d="M-28-9Q-26 23 1 23Q26 23 29-9L0-14Z" stroke="#ffbc33" strokeWidth="4" fill="#ff9520" />
      <path d="M-25-8L0-13L25-9M0-13V20M-16 14L0-13L17 15" fill="none" stroke="#ffefab" strokeWidth="3" />
    </g>
  );
}
function Ring() {
  return (
    <>
      <circle r="23" stroke="#ffb218" strokeWidth="17" fill="none" />
      <circle r="22" stroke="#ffec64" strokeWidth="13" fill="none" />
      <circle r="13" stroke="#edac1d" strokeWidth="2" fill="none" />
    </>
  );
}
function Kiwi({ t = 1 }: { t?: number }) {
  return (
    <>
      <circle r="37" fill="#a4e541" stroke="#b37642" strokeWidth="5" />
      {indices(18).map((i) => (
        <g key={i} transform={`rotate(${i * 20})`}>
          <path d="M0 0V30" stroke="#dbef71" strokeWidth="2.3" />
          <ellipse cy="19" rx="2.1" ry="3.7" fill="#362e2d" opacity={ease(t * 3 - i / 9)} />
        </g>
      ))}
      <ellipse rx="10" ry="14" fill="#fff9c5" />
    </>
  );
}
function Pit({ id }: { id: Fruit }) {
  return (
    <g transform={`scale(${id === "cherry" ? 0.53 : 1})`}>
      {id === "peach" ? (
        <>
          <path d="M0-24Q26 0 0 25Q-29 1 0-24" fill="#b8642e" />
          <path d="M0-14Q-9-2-2 15M4-7L5 5" stroke="#e79946" strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle r="17" fill="#97522b" />
          <ellipse cx="-4" cy="-5" rx="8" ry="6" fill="#d48345" />
        </>
      )}
    </g>
  );
}

function Split({ id, t }: { id: Fruit; t: number }) {
  const open = ease(t * (id === "apple" || id === "watermelon" ? 1 : 2.2));
  const stone = id === "peach" || id === "cherry" || id === "avocado";
  const pop = ease((t - 0.45) / 0.55);
  return (
    <>
      {both.map((d) => (
        <g
          key={d}
          transform={`translate(${d * (id === "watermelon" ? 39 : 34) * open} ${-6 - 21 * wave(open)}) rotate(${d * 15 * open}) scale(${id === "watermelon" ? 0.85 : 0.96})`}
        >
          <Section id={id} right={d === 1} />
          {stone && (id === "cherry" || d === 1) && pop < 1 && (
            <g
              transform={`translate(${d * 42 * pop} ${(id === "avocado" ? 12 : 0) - 72 * wave(pop) - 10 * pop}) scale(${1 - pop * pop})`}
            >
              <Pit id={id} />
            </g>
          )}
        </g>
      ))}
    </>
  );
}
function Glass({ id, t }: Step) {
  const lemon = id === "lemon";
  const juice = lemon ? "#ffe44a" : "#d1ec79";
  const squash = wave((t * 2) % 1);
  return (
    <>
      <path d="M-35-36H35L28 32Q0 39-28 32Z" fill="#cdf9ff" stroke="#73bfcd" strokeWidth="4" />
      <g transform={`translate(0 30) scale(1 ${ease(t * 1.28)})`}>
        <path d="M-31-49Q-14-55 0-48T31-49L25 0H-25Z" fill={juice} />
      </g>
      <path d="M-24-23L-21 12M15-12L32-57H51" stroke="#fffdf6" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M15-12L32-57H51" stroke="#ff8180" strokeWidth="4" strokeLinecap="round" fill="none" />
      {indices(6).map((i) => (
        <circle
          key={i}
          r={2 + (i % 3)}
          cx={((i * 17) % 36) - 16}
          cy={22 - ((t * 70 + i * 17) % 40)}
          fill="#fffce8"
          opacity={ease(t * 3)}
        />
      ))}
      {lemon ? (
        indices(4).map((i) => (
          <path
            key={i}
            d="M0-8Q12 6 0 7Q-12 6 0-8"
            transform={`translate(${(i % 2) * 14 - 11} ${-66 + ((t * 195 + i * 17) % 56)}) scale(${wave(t)})`}
            fill={juice}
            stroke="#ffbd34"
            strokeWidth="2"
          />
        ))
      ) : (
        <g opacity={1 - ease(t * 6 - 5)}>
          <path d="M0-75V-12" stroke={juice} strokeWidth={10 * wave(t)} strokeLinecap="round" />
          <path d="M-52-94L-22-52H22L52-94" fill="#80dee3" stroke="#437687" strokeWidth="4" strokeLinejoin="round" />
          <path d="M-46-89H46" stroke="#c9fcfc" strokeWidth="6" strokeLinecap="round" />
          <g transform={`translate(0 ${25 * squash})`}>
            <path
              d="M0-163V-133M-29-164H29M-43-136H43"
              stroke="#396c77"
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
            />
            <path d="M-28-165H28" stroke="#ff9965" strokeWidth="8" strokeLinecap="round" />
          </g>
        </g>
      )}
      {t < 1 && (
        <g
          transform={`translate(-5 ${lemon ? -83 + 6 * squash : -105 + 16 * squash}) rotate(${lemon ? 5 : 20}) scale(${(0.87 + 0.1 * squash) * (1 - ease(t * 5 - 4))} ${(0.82 - 0.24 * squash) * (1 - ease(t * 5 - 4))})`}
        >
          <Whole id={id} />
        </g>
      )}
      {lemon && (
        <g transform={`translate(-30 -28) scale(${ease(t * 4 - 3)})`}>
          <circle r="22" fill="#ffd438" stroke="#fffab9" strokeWidth="4" />
          {indices(4).map((i) => (
            <path key={i} d="M0-21V21" stroke="#fffad5" strokeWidth="2.5" transform={`rotate(${45 * i})`} />
          ))}
        </g>
      )}
    </>
  );
}
function Shake({ id, t, picked = [] }: Step) {
  const blue = id === "blueberry",
    sites = blue ? blueSites : grapeSites;
  const count = sites.length;
  const order = picked.concat(
    indices(count)
      .reverse()
      .filter((i) => !picked.includes(i)),
  );
  const rise = blue ? 74 : grapeRise(t);
  return (
    <>
      {blue && (
        <g>
          <path d="M-51-9H51Q46 33 0 33Q-46 33-51-9" fill="#f19ab4" stroke="#b15d7c" strokeWidth="3" />
          <ellipse cy="-10" rx="50" ry="13" fill="#fff5fb" stroke="#ffc3d7" strokeWidth="4" />
          <g
            transform={`translate(${31 * Math.sin(t * Math.PI * 4)} ${-9 - 6 * Math.cos(t * Math.PI * 4)}) rotate(${18 * Math.sin(t * Math.PI * 4)})`}
          >
            <path d="M0 0L-24-51" stroke="#54b4ce" strokeWidth="8" strokeLinecap="round" />
            <ellipse rx="12" ry="6" fill="#efd0ec" />
          </g>
        </g>
      )}
      {t < 0.98 && (
        <g
          transform={`translate(0 ${-rise}) rotate(${blue ? 12 * Math.sin(t * 28) : 0}) scale(${0.86 * (1 - ease(t * 6 - 5))})`}
        >
          <Bunch blue={blue} count={0} />
        </g>
      )}
      {sites.map(([x, y], i) => {
        const rank = order.indexOf(i);
        const q = blue ? ease((t - ((count - i - 1) * 0.47) / count) * 3) : ease(t * count - rank);
        const tx = blue ? (i - 1) * 24 + 10 * Math.sin(t * 12 + i * 2) : ((rank % 3) - 1) * 31,
          ty = blue ? -10 + 5 * Math.cos(t * 12 + i * 2) : 18 - Math.floor(rank / 3) * 24;
        return (
          <g
            key={i}
            transform={`translate(${x + (tx - x) * q} ${y - rise + (ty - y + rise) * q - 14 * wave(q)}) scale(${blue ? 0.86 : 1})`}
          >
            <Berry kind={blue ? "blue" : "grape"} />
          </g>
        );
      })}
    </>
  );
}
function Toast({ t }: { t: number }) {
  return (
    <>
      <path
        d="M-38-27C-65-61-14-72 0-64C44-71 59-49 38-27V22Q38 34 26 34H-27Q-38 34-38 21Z"
        fill="#fff0b7"
        stroke="#db8639"
        strokeWidth="9"
      />
      {indices(4).map((i) => (
        <path
          key={i}
          d={`M-25 ${-38 + i * 16}h${50 * ease(t * 4 - i * 0.85)}`}
          stroke={i % 2 ? "#94c64e" : "#b2d85c"}
          strokeWidth="17"
          strokeLinecap="round"
          opacity={ease(t * 5 - i)}
        />
      ))}
      {t < 1 && (
        <g transform={`translate(${-22 + 53 * ((t * 3) % 1)} ${-40 + t * 52}) rotate(32)`}>
          <path d="M0 0V-63" stroke="#6abaca" strokeWidth="9" strokeLinecap="round" />
          <ellipse rx="11" ry="16" fill="#aee4ed" />
        </g>
      )}
    </>
  );
}

function Prepare({ id, t, picked }: Step) {
  const p = ease(t);
  switch (id) {
    case "apple":
    case "watermelon":
    case "peach":
    case "cherry":
      return <Split id={id} t={t} />;
    case "banana":
      return (
        <g transform="translate(0 -13)">
          <Banana peeled={t} />
        </g>
      );
    case "orange": {
      const spread = ease((t - 0.35) / 0.65);
      return (
        <>
          {t < 0.35 && (
            <g transform={`translate(0 ${t * 146})`} opacity={1 - ease(t / 0.35)}>
              <Whole id="orange" />
            </g>
          )}
          {indices(6).map((i) => {
            const a = (i * Math.PI) / 3;
            return (
              <g
                key={i}
                transform={`translate(${Math.sin(a) * (23 + 26 * spread)} ${-12 + Math.cos(a) * (20 + 19 * spread) - 12 * wave(t)}) rotate(${-i * 60}) scale(${0.68 + 0.1 * spread})`}
              >
                <Segment />
              </g>
            );
          })}
        </>
      );
    }
    case "strawberry":
      return (
        <>
          <ellipse cy="12" rx="65" ry="25" fill="#8eeaf3" stroke="#efffff" strokeWidth="5" />
          <g transform={`translate(0 ${-8 - 4 * wave(p)}) rotate(${wave(p) * 13 * Math.sin(p * 21)})`}>
            <Whole id="strawberry" />
          </g>
          <path
            d="M-64 13Q-56 47 0 46Q55 47 64 13Q25 33 0 21Q-26 32-64 13"
            fill="#47cbe0"
            opacity=".84"
            stroke="#f0fcff"
            strokeWidth="3"
          />
          {indices(15).map((i) => (
            <path
              key={i}
              d="M0-11Q14 6 0 7Q-14 6 0-11"
              transform={`translate(${((i * 29) % 119) - 59} ${-106 + ((t * 268 + i * 41) % 126)}) scale(${wave(t)})`}
              fill="#79e4ff"
              stroke="#d9fbff"
              strokeWidth="2"
            />
          ))}
          {[-1, 1].map((i) => (
            <path
              key={i}
              transform={`translate(${i * 48} ${-14 + i * 20}) scale(${ease(t * 3 - 2)})`}
              d="M0-16Q1 0 14 0Q0 1 0 16Q0 1-14 0Q0 0 0-16"
              fill="#fffed1"
            />
          ))}
        </>
      );
    case "pear":
    case "lemon":
      return <Glass id={id} t={t} />;
    case "blueberry":
    case "grape":
      return <Shake id={id} t={t} picked={picked} />;
    case "pineapple":
      return (
        <>
          {t < 0.61 && (
            <g opacity={1 - ease(4 * t - 1.4)}>
              <Pine crown={false} />
              {t > 0.31 && (
                <rect x="-31" y="-30" rx="21" width="62" height={64 * ease((t - 0.31) / 0.25)} fill="#ffe668" />
              )}
              <g transform={`translate(0 ${-16 - 70 * ease(t / 0.32)}) rotate(${t * 240})`}>
                <Crown />
              </g>
            </g>
          )}
          {[-1, 0, 1].map((i) => (
            <g
              key={i}
              transform={`translate(${i * 42 * ease(t * 2 - 1)} ${i === 0 ? -30 : 2}) rotate(${i * 15}) scale(${0.86 * ease((t - 0.58) * 3 - i * 0.18)})`}
            >
              <Ring />
            </g>
          ))}
        </>
      );
    case "mango": {
      const lift = ease((t - 0.6) / 0.4);
      return (
        <g transform="translate(0 -12) rotate(16)">
          <path d={mangoShape} fill="#ffa520" stroke="#fe7a20" strokeWidth="5" />
          {[-10, 10].map((n) => (
            <path
              key={n}
              d={`M${n} -33v${66 * ease(t / 0.3)}M-31 ${n}h${62 * ease((t - 0.3) / 0.3)}`}
              fill="none"
              stroke="#ffed85"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
          ))}
          {t > 0.58 &&
            indices(9).map((i) => {
              const dx = (i % 3) - 1,
                dy = Math.floor(i / 3) - 1;
              return (
                <g
                  key={i}
                  opacity={ease((t - 0.58) * 7)}
                  transform={`translate(${dx * (19 + 10 * lift)} ${dy * (20 + 8 * lift) - (1 - Math.abs(dx)) * 12 * lift})`}
                >
                  <rect x="-11" y="-10" width="23" height="24" rx="5" fill="#e88117" />
                  <rect x="-11" y={-10 - 6 * lift} width="23" height="21" rx="5" fill="#ffdc43" />
                  <path d={`M-7 ${-4 - 6 * lift}h11`} stroke="#fff588" strokeWidth="4" strokeLinecap="round" />
                </g>
              );
            })}
        </g>
      );
    }
    case "kiwi":
      return (
        <g transform={`translate(0 -8) scale(1.22)`}>
          <Kiwi t={t} />
          {t < 1 && (
            <g
              transform={`translate(${25 * Math.sin(t * 6.28)} ${-25 * Math.cos(t * 6.28)}) rotate(40)`}
              opacity={1 - ease(t * 8 - 7)}
            >
              <rect x="-4" y="-54" width="8" height="49" rx="4" fill="#52acc0" />
              <ellipse rx="11" ry="15" fill="#e3fbff" stroke="#73ccda" strokeWidth="3" />
              <ellipse rx="7" ry="10" fill="#a4e541" />
            </g>
          )}
        </g>
      );
    case "melon":
      return (
        <>
          <ellipse cy="-9" rx="54" ry="39" fill="#ffb663" stroke="#94b649" strokeWidth="7" />
          <ellipse cy="-8" rx="28" ry="14" fill="#ff964d" />
          {indices(8).map((i) => (
            <ellipse key={i} cx={(i % 4) * 12 - 17} cy={i < 4 ? -14 : -3} rx="4" ry="2.5" fill="#fff0a7" />
          ))}
          {[-1, 0, 1].map((i) => {
            const v = ease(t * 3 - i - 1);
            return (
              <g key={i} transform={`translate(${i * (14 + 24 * v)} ${-17 - v * 40 - wave(v) * 22}) scale(${v})`}>
                <circle r="17" fill="#ffb658" stroke="#fff6bc" strokeWidth="3" />
                <ellipse cy="-5" cx="-4" rx="6" ry="4" fill="#ffe095" />
              </g>
            );
          })}
          {t < 1 && (
            <g transform={`translate(${-26 + 54 * t} ${-23 - 25 * wave((t * 3) % 1)}) rotate(42)`}>
              <rect x="-4" y="-68" width="8" height="62" rx="4" fill="#90e6fa" />
              <ellipse rx="13" ry="17" fill="#ceedff" stroke="#90d2e5" strokeWidth="3" />
            </g>
          )}
        </>
      );
    case "avocado":
      return t < 0.56 ? <Split id={id} t={t / 0.56} /> : <Toast t={(t - 0.56) / 0.44} />;
  }
}
export function Treat({ id, t, picked }: Step) {
  const open = ease(t * (id === "grape" ? 9 : 6));
  return (
    <g>
      {open < 1 && (
        <g opacity={1 - open}>
          <Whole id={id} />
        </g>
      )}
      {open > 0 && (
        <g opacity={open}>
          <Prepare id={id} t={t} picked={picked} />
        </g>
      )}
    </g>
  );
}
// A prepared portion rests on the picnic plate.
export function Bite({ id }: { id: Fruit }) {
  switch (id) {
    case "apple":
    case "watermelon":
    case "cherry":
    case "peach":
      return <Section id={id} />;
    case "orange":
      return <Segment />;
    case "pineapple":
      return <Ring />;
    case "banana":
      return <ellipse rx="26" ry="21" fill="#ffefb2" stroke="#ffe084" strokeWidth="4" />;
    case "blueberry":
      return (
        <g transform="scale(.74)">
          <Shake id="blueberry" t={1} />
        </g>
      );
    case "grape":
      return (
        <g transform="scale(1.4)">
          {[-1, 0, 1].map((i) => (
            <g key={i} transform={`translate(${i * 14} ${i === 0 ? -9 : 6}) scale(.75)`}>
              <Berry kind="grape" />
            </g>
          ))}
        </g>
      );
    case "melon":
      return <circle r="21" fill="#ffad48" stroke="#ffeab1" strokeWidth="5" />;
    case "kiwi":
      return <Kiwi />;
    case "mango":
      return <rect x="-19" y="-19" width="38" height="38" rx="6" fill="#ffdd35" stroke="#ff9f18" strokeWidth="4" />;
    case "avocado":
      return (
        <g transform="scale(.67)">
          <Toast t={1} />
        </g>
      );
    case "lemon":
    case "pear":
      return (
        <g transform="scale(.69)">
          <Glass id={id} t={1} />
        </g>
      );
    case "strawberry":
      return (
        <g transform="scale(.69)">
          <Whole id={id} />
        </g>
      );
  }
}
