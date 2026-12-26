import { memo } from "react";
import { ease, type Fruit } from "./garden";

const paint = {
  gold: ["#fff583", "#ffcc28", "#f58b13"],
  orange: ["#ffcc54", "#ff9418", "#ed5b09"],
  pear: ["#ebf650", "#c7de3e", "#80b324"],
  mango: ["#ff7045", "#ffc627", "#ffea59"],
  kiwi: ["#dfac6a", "#b8753e", "#894a2b"],
  peach: ["#ffdeb0", "#ff9589", "#ef526f"],
  grape: ["#d09bff", "#9751d2", "#6025a5"],
  cherry: ["#ff7472", "#ea2351", "#a4143c"],
  blue: ["#aaaafb", "#5b66cb", "#333b8a"],
  melon: ["#f1fc9d", "#bbc863", "#8caa46"],
  green: ["#8ed451", "#39a659", "#10825a"],
  avocado: ["#6eba49", "#277942", "#17543e"],
  leaf: ["#c5ef5c", "#8bdb42", "#42a33c"],
  red: ["#ff8f74", "#fa4551", "#da1841"],
};
export const indices = (n: number) => Array.from({ length: n }, (_, i) => i);
export function FruitColors() {
  return (
    <svg width="0" height="0" className="orchard-defs" aria-hidden="true">
      <defs>
        {Object.entries(paint).map(([key, colors]) => (
          <linearGradient key={key} id={"fruit-" + key} x1=".25" x2=".66" y2="1">
            {colors.map((stopColor, i) => (
              <stop key={i} offset={i * 0.5} stopColor={stopColor} />
            ))}
          </linearGradient>
        ))}
        <pattern id="melon-net" width="17" height="19" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
          <path d="M0 10Q5 7 8 0Q10 6 17 10Q11 14 8 19Q5 12 0 10" fill="none" stroke="#edf8b3" strokeWidth="1.8" />
        </pattern>
      </defs>
    </svg>
  );
}

export function Leaf({
  x = 0,
  y = 0,
  r = 0,
  s = 1,
  fill = "url(#fruit-leaf)",
}: {
  x?: number;
  y?: number;
  r?: number;
  s?: number;
  fill?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0Q6-21 36-14Q26 9 0 0" fill={fill} />
      <path
        d="M1 0Q12-7 26-10"
        stroke="#247942"
        strokeOpacity=".43"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}
function Stem({ y = -32, leaf = true }: { y?: number; leaf?: boolean }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <path d="M0 9Q-2-10 6-15" fill="none" stroke="#794527" strokeWidth="5.2" strokeLinecap="round" />
      {leaf && <Leaf x={1} y={-5} s={0.91} r={10} />}
    </g>
  );
}
function Gleam({ x = -24, y = -7, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 0Q2-10 12-14"
      fill="none"
      stroke="#fff9d1"
      strokeOpacity=".82"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
  );
}
export function Berry({ kind }: { kind: "blue" | "grape" | "cherry" }) {
  return (
    <>
      <circle
        r="15"
        fill={`url(#fruit-${kind})`}
        stroke={kind === "cherry" ? "#c9204b" : "#482b94"}
        strokeOpacity=".43"
        strokeWidth="1.25"
      />
      {kind === "blue" && <path d="M2-11L6-8L11-9L9-5L12-2L7-2L5 2L3-2L-1-3L2-6Z" fill="#383e84" />}
      <Gleam x={-9} y={-2} s={0.43} />
    </>
  );
}
export const grapeSites = [
  [-26, -13],
  [1, -20],
  [25, -12],
  [-13, -3],
  [14, 1],
  [-20, 12],
  [19, 15],
  [1, 18],
  [0, 34],
];
export const blueSites = [
  [0, -16],
  [-20, 7],
  [18, 10],
];
export function Bunch({ blue = false, count = blue ? 3 : 9 }: { blue?: boolean; count?: number }) {
  const points = blue ? blueSites : grapeSites;
  return (
    <>
      <path
        d={blue ? "M1-9Q9-30 4-37" : "M0-18Q5-42-6-46M0-35Q-16-26-23-16M0-32Q16-30 24-14"}
        fill="none"
        stroke="#65852c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Leaf x={blue ? 6 : 1} y={blue ? -31 : -37} r={2} />
      {blue && <Leaf x={3} y={-30} r={-128} s={0.84} />}
      {points.slice(0, count).map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${blue ? 1.44 : 1})`}>
          <Berry kind={blue ? "blue" : "grape"} />
        </g>
      ))}
    </>
  );
}
export function Crown() {
  return (
    <g strokeLinejoin="round">
      <path d="M0 0Q-26-9-31-31Q-12-27-8-19L0-46Q12-30 10-18Q18-29 32-29Q26-6 0 0" fill="#1e864e" />
      <path d="M-2 0Q-15-4-27-17Q-14-18-8-12L-7-35Q5-29 5-10L22-23Q21-7 1 0" fill="url(#fruit-leaf)" />
    </g>
  );
}
export function Pine({ crown = true }: { crown?: boolean }) {
  return (
    <>
      {crown && (
        <g transform="translate(0 -18) scale(.85)">
          <Crown />
        </g>
      )}
      <rect x="-32" y="-24" width="64" height="67" rx="27" fill="url(#fruit-gold)" />
      <path
        d="M-26-10L21 34M-9-21L30 15M-30 9L2 40M-26 29L25-11M-30 13L9-21M-8 39L30 6"
        stroke="#d87a11"
        strokeWidth="3"
        strokeOpacity=".66"
        fill="none"
        strokeLinecap="round"
      />
      <Gleam x={-22} y={-1} s={0.8} />
    </>
  );
}
export const pearShape = "M-15-24C-13-44 13-43 16-23C19-7 36-5 36 15C36 49-35 49-35 15C-35-4-20-6-15-24Z";
export const peachShape = "M0-22C-24-45-51-13-34 14Q-23 32 1 39C61 13 37-46 0-22Z";
export const avocadoShape = "M-20-23C-14-53 16-52 21-20C24-7 34 1 34 14C34 55-35 54-35 14C-35-3-24-10-20-23Z";
export const mangoShape = "M-28-21C-25-49 28-45 36-8C44 24 21 47-21 36C-46 30-29 16-28-21";
export function Banana({ peeled = 0 }: { peeled?: number }) {
  return (
    <g transform={`rotate(${-32 * peeled}) translate(0 ${-9 * peeled})`}>
      <path
        d="M-42 2Q15 24 19-37L29-39Q53 9 9 30Q-24 41-43 10Z"
        fill={peeled ? "#fff7c4" : "url(#fruit-gold)"}
        stroke={peeled ? "#ffdc80" : "#efa01e"}
        strokeWidth="3"
      />
      <path d="M-32 11Q10 23 22-16" stroke="#fffadd" strokeWidth="5" fill="none" strokeLinecap="round" />
      {!peeled && (
        <path
          d="M21-35L19-43H29L28-36M-44 2L-40 11"
          fill="#8d6331"
          stroke="#8d6331"
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
      {peeled > 0 && (
        <>
          <path
            transform={`rotate(${68 * ease(peeled * 3)} 0 26)`}
            d="M-5 21Q32 3 22-37L31-38Q48 7 9 29L-6 30Z"
            fill="url(#fruit-gold)"
          />
          <path
            transform={`rotate(${-57 * ease(peeled * 3 - 1)} -14 22)`}
            d="M-8 28Q-43 18-47 2L-40-2Q-20 14-1 8Z"
            fill="#ffd92e"
            stroke="#edab22"
            strokeWidth="2"
          />
          <path
            d="M-26 15Q-5 10 8 17Q24 48-5 55Q4 24-21 28"
            fill="url(#fruit-gold)"
            transform={`translate(-7 20) scale(1 ${ease(peeled * 3 - 2)}) translate(7 -20)`}
          />
        </>
      )}
    </g>
  );
}

export const Whole = memo(function Whole({ id }: { id: Fruit }) {
  switch (id) {
    case "apple":
      return <use href="#leApple" />;
    case "banana":
      return <Banana />;
    case "orange":
      return (
        <>
          <circle r="38" fill="url(#fruit-orange)" />
          <Stem />
          <path d="M-10-29L-3-35L-2-39L4-35L12-32L2-30L-4-27" fill="#678f32" />
          <Gleam />
          <g fill="#ffcb63">
            <circle cx="13" cy="21" r="2.7" />
            <circle cx="21" cy="12" r="2" />
            <circle cx="24" cy="20" r="1.6" />
          </g>
        </>
      );
    case "lemon":
      return (
        <g transform="rotate(-25)">
          <Leaf y={-21} r={-132} />
          <path d="M-43 6Q-53-1-41-6C-29-41 23-44 40-7Q54 0 41 7C24 43-32 40-43 6" fill="url(#fruit-gold)" />
          <Gleam />
          <circle cx="20" cy="12" r="2.5" fill="#ffef84" />
        </g>
      );
    case "pear":
      return (
        <>
          <Stem y={-35} />
          <path d={pearShape} fill="url(#fruit-pear)" />
          <Gleam y={11} x={-24} />
          <path d="M14 12h1M21 20h1M11 24h1" stroke="#b08732" strokeWidth="3.4" strokeLinecap="round" />
        </>
      );
    case "peach":
      return (
        <>
          <Leaf x={-5} y={-19} r={-137} />
          <Leaf y={-22} r={-23} />
          <path d={peachShape} fill="url(#fruit-peach)" />
          <path d="M-3-25Q23-18 6 30Q13-13-3-25" fill="#ed6378" />
          <Gleam x={-27} y={-5} s={0.8} />
        </>
      );
    case "avocado":
      return (
        <>
          <Stem y={-40} leaf={false} />
          <path d={avocadoShape} fill="url(#fruit-avocado)" stroke="#9ade5c" strokeWidth="2.5" />
          <Gleam y={6} x={-22} s={0.85} />
          {indices(11).map((i) => (
            <circle key={i} cx={7 + ((i * 17) % 19)} cy={8 + ((i * 11) % 23)} r="1.8" fill="#104d33" opacity=".55" />
          ))}
        </>
      );
    case "mango":
      return (
        <>
          <Stem />
          <path d={mangoShape} fill="url(#fruit-mango)" />
          <Gleam x={-18} y={-13} />
          <ellipse cx="12" cy="25" rx="7" ry="3" fill="#fff78a" />
        </>
      );
    case "grape":
      return <Bunch />;
    case "blueberry":
      return <Bunch blue />;
    case "kiwi":
      return (
        <g transform="rotate(21)">
          <ellipse rx="32" ry="42" fill="url(#fruit-kiwi)" />
          <ellipse cy="-37" rx="10" ry="4.5" fill="#764531" />
          <Gleam />
          {indices(29).map((i) => (
            <path
              key={i}
              d={`M${((i * 23) % 48) - 24} ${((i * 41) % 49) - 22}l2 3`}
              stroke="#683e29"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity=".44"
            />
          ))}
        </g>
      );
    case "pineapple":
      return <Pine />;
    case "cherry":
      return (
        <>
          <path d="M-23 10Q-23-21 9-39L20 17" fill="none" stroke="#56842b" strokeWidth="5" strokeLinecap="round" />
          <Leaf x={8} y={-36} r={-152} />
          {[-1, 1].map((i) => (
            <g key={i} transform={`translate(${21 * i} ${12 + 5 * i}) scale(1.46)`}>
              <Berry kind="cherry" />
            </g>
          ))}
        </>
      );
    case "watermelon":
      return (
        <>
          <ellipse rx="46" ry="37" fill="url(#fruit-green)" />
          <path
            d="M-4-36Q-18-2-5 36H5Q-7 4 5-36M24-31Q48-6 26 30Q33 4 13-35M-22-32Q-48-4-25 30Q-32-4-13-35"
            fill="#bcf264"
            opacity=".8"
          />
          <path d="M0-34q9-16-1-16q-9-1-7 6" fill="none" stroke="#527e2d" strokeWidth="4" strokeLinecap="round" />
          <Gleam x={-31} />
        </>
      );
    case "melon":
      return (
        <>
          <circle r="38" fill="url(#fruit-melon)" />
          <circle r="37" fill="url(#melon-net)" />
          <path d="M0-34L3-46M-13-50L18-43" stroke="#6c8e34" strokeWidth="6" strokeLinecap="round" />
          <Gleam />
        </>
      );
    case "strawberry":
      return (
        <>
          <path d="M-36-4C-45-40 41-45 36-5Q29 28 0 42Q-29 29-36-4" fill="url(#fruit-red)" />
          {[-11, 1, 13, 24].map((y, i) =>
            indices(5 - i).map((n) => (
              <ellipse key={y + "-" + n} cx={(n - 2 + i / 2) * 12} cy={y} rx="1.85" ry="3.2" fill="#fff5a1" />
            )),
          )}
          <Gleam x={-26} y={-2} s={0.63} />
          <path
            d="M0-30L-3-44H3L5-30Q24-40 35-25L14-24L25-12L5-20L0-10L-8-20L-28-13L-17-25L-35-25Q-25-39 0-30"
            fill="url(#fruit-leaf)"
            stroke="#519537"
            strokeWidth="1.4"
          />
        </>
      );
  }
});
