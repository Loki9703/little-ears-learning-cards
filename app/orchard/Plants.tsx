import { memo } from "react";
import { indices, Leaf } from "./FruitArt";
import type { Garden, Layout } from "./garden";

type PlantProps = { g: Garden; l: Layout };
export function Blossom({ x, y, fill, s = 1 }: { x: number; y: number; fill: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {indices(5).map((i) => (
        <ellipse key={i} rx="5.7" ry="8" cy="-7" transform={`rotate(${i * 72})`} fill={fill} />
      ))}
      <circle r="5.2" fill="#ffbc3a" />
      <circle r="2" cx="-1" cy="-1" fill="#ffe98a" />
    </g>
  );
}
function FruitTree({ g }: { g: Garden }) {
  const bloom = g.id === "peach" || g.id === "cherry" || g.id === "pear";
  const sprays = [
    [46, 207, 43],
    [106, 103, -30],
    [136, 173, -56],
    [227, 84, 13],
    [236, 212, 32],
    [285, 107, -12],
    [355, 134, 28],
    [186, 211, -20],
    [35, 163, -20],
    [70, 88, -8],
    [301, 233, 15],
    [351, 114, 23],
    [261, 179, -26],
    [108, 241, 5],
  ];
  return (
    <>
      <ellipse cx="186" cy="368" rx="165" ry="24" fill="#286643" opacity=".29" />
      <path
        d="M103 376Q161 344 158 231L75 167L108 137L183 199L287 137L308 162L226 242Q214 346 253 377Q177 361 103 376"
        fill="#905132"
      />
      <path d="M145 364Q185 316 163 208L203 202Q181 314 218 362Q174 345 145 364" fill="#be7041" />
      <path d="M181 256Q201 280 180 326" fill="none" stroke="#de9858" strokeWidth="9" strokeLinecap="round" />
      <path
        d="M87 256C-12 272-46 176 27 133C8 78 83 31 143 64C177 15 280 39 291 89C375 53 428 116 387 173C439 238 340 282 295 249C264 298 143 291 133 251Q112 264 87 256"
        fill={g.shade}
      />
      <path
        d="M69 233C-29 229-34 141 32 127C14 88 89 33 143 64C177 15 280 39 291 89C376 51 430 117 387 173Q377 237 286 223C240 269 156 261 133 225Q99 243 69 233"
        fill={g.leaves}
      />
      <path
        d="M34 127Q18 47 142 63Q165 18 238 47Q184 42 164 86Q73 71 34 127M205 143Q260 69 329 86Q425 100 392 162Q370 112 318 132Q273 107 205 143"
        fill="#c2f667"
        opacity=".54"
      />
      {sprays.map(([x, y, r], i) => (
        <Leaf key={i} x={x} y={y} r={r} s={g.id === "mango" ? 1.25 : 0.83} fill={i % 2 ? "#a9df66" : g.shade} />
      ))}
      {[
        [46, 121],
        [268, 155],
        [149, 225],
        [111, 73],
        [315, 108],
        [37, 198],
        [275, 232],
        [216, 200],
        [170, 64],
        [372, 151],
        [70, 89],
        [129, 163],
        [363, 118],
        [107, 242],
      ]
        .slice(0, bloom ? 14 : 3)
        .map(([x, y], i) => (
          <Blossom key={i} x={x} y={y} s={0.75 + (i % 3) * 0.22} fill={g.flower} />
        ))}
      <use href="#leBush" transform="translate(60 369) scale(1.37)" />
      <use href="#leFlw" x="88" y="347" color={g.flower} />
      <use href="#leFlw" x="51" y="357" color="#ff8b7c" />
      {bloom &&
        indices(7).map((i) => (
          <g key={i} transform={`translate(${38 + i * 52} ${185 + (i % 3) * 33})`}>
            <ellipse
              rx="6"
              ry="3.7"
              fill={g.flower}
              opacity="0"
              className="orchard-petal"
              style={{ animationDelay: `${-i * 0.97}s` }}
            />
          </g>
        ))}
    </>
  );
}

function Trellis({ g }: { g: Garden }) {
  return (
    <>
      <ellipse cx="184" cy="365" rx="190" ry="17" fill="#35774b" opacity=".26" />
      {[54, 304].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x="-13" y="57" width="28" height="307" rx="6" fill="#9f542b" />
          <rect x="-9" y="57" width="14" height="305" rx="6" fill="#e7984e" />
          <path d="M9 351C-43 316 53 265-5 247C-56 225-8 123 8 96" fill="none" stroke="#398647" strokeWidth="11" />
          <Leaf x={-3} y={259} r={-129} fill={g.leaves} />
          <Leaf x={3} y={305} r={8} fill={g.shade} />
        </g>
      ))}
      <rect x="10" y="75" width="371" height="30" rx="8" fill="#a86637" />
      <rect x="10" y="75" width="371" height="16" rx="6" fill="#eabc6d" />
      <path
        d="M6 94Q60 126 116 95T221 94T373 97M69 91Q57 103 67 178M200 95L195 144M330 101L325 178M76 128Q171 242 219 106Q263 192 355 111"
        fill="none"
        stroke={g.shade}
        strokeWidth="7"
      />
      {indices(13).map((i) => (
        <g
          key={i}
          transform={`translate(${15 + i * 29} ${93 + 14 * Math.sin(i * 0.8)}) rotate(${((i * 37) % 50) - 25})`}
        >
          <path
            d="M0-5Q-55-39-11-47Q17-67 31-24L4 0Q44 2 32 28L18 25Q10 49-8 51Q-36 26-35 9Q-13-7 0-5"
            fill={i % 2 ? g.shade : g.leaves}
          />
          <Leaf r={i % 2 ? 24 : -112} />
        </g>
      ))}
      {[27, 121, 235, 345].map((x, i) => (
        <Blossom key={i} x={x} y={111 + (i % 2) * 17} s={0.75} fill={g.flower} />
      ))}
      <use href="#leBush" transform="translate(76 363) scale(1.47)" />
    </>
  );
}

function BananaPlant() {
  return (
    <>
      <ellipse cx="161" cy="363" rx="131" ry="23" fill="#35794c" opacity=".24" />
      <path d="M117 366Q175 253 159 110L210 96Q193 290 196 367" fill="#64802b" />
      <path
        d="M144 358Q173 282 168 185L195 196L177 361M145 301L183 250L154 255M165 225L201 208L202 235"
        fill="#b9c845"
      />
      {[-154, -110, -69, -29, 11, 53].map((r, i) => (
        <g
          key={r}
          transform={`translate(178 126) rotate(${r}) scale(${i === 2 ? 0.53 : i === 1 ? 0.56 : i === 3 ? 0.73 : 1})`}
        >
          <path
            d="M0 0Q77-118 148-70L129-52L159-58Q193-32 180 9Q148-8 124-3L112-20L111-1Q87 13 72 8L69-9L62 12Q28 13 0 0"
            fill={i % 2 ? "#1f9853" : "#48b74f"}
          />
          <path d="M0 0Q84-64 154-26Q89-47 0 6" fill="#b8e969" />
        </g>
      ))}
      <path
        d="M182 120Q112 108 103 151M180 88L221 96M181 130Q252 73 350 140"
        fill="none"
        stroke="#508834"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <use href="#leBush" transform="translate(59 354) scale(1.67)" />
    </>
  );
}
function GroundPlant({ g, l }: { g: Garden; l: Layout }) {
  const pine = g.crop === "rosette",
    bush = g.crop === "berry";
  return (
    <>
      <path
        d="M-12 337Q-2 268 98 279Q115 141 209 145Q307 164 321 303Q356 366 167 365Q-12 381-12 337"
        fill={bush ? g.shade : "#b18a49"}
        opacity={bush ? 1 : 0.67}
      />
      {!pine && !bush && (
        <path
          d="M4 310C179 189 315 345 260 257Q185 118 122 182Q79 227 117 237Q140 244 132 224M51 299Q160 368 325 295"
          fill="none"
          stroke={g.shade}
          strokeWidth="8"
          strokeLinecap="round"
        />
      )}
      {l.spots.map((pt, i) => {
        const x = (pt.x - l.ox) / l.ps,
          y = (pt.y - l.oy) / l.ps;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {pine ? (
              <g transform="translate(0 90)">
                {indices(9).map((j) => (
                  <g key={j} transform={`rotate(${(j - 4) * 19})`}>
                    <path d="M-5 0Q-36-62-6-118Q8-67 17-12L9 0Z" fill={j % 2 ? g.shade : g.leaves} />
                    <path d="M1-4L-6-100L8-4" fill="#a3dc86" opacity=".8" />
                  </g>
                ))}
              </g>
            ) : (
              indices(12).map((j) => (
                <g key={j} transform={`rotate(${j * 30 + 9 * i}) translate(22 0)`}>
                  <path
                    d={bush ? "M0 0C18-44 51-35 65-6Q68 38 0 0" : "M0 0Q41-43 46-21Q83-31 72-1Q60 21 46 19Q28 33 0 0"}
                    fill={j % 2 ? g.leaves : g.shade}
                  />
                  <path d="M0 0L54-6L18 4" fill="#c0ed72" opacity=".6" />
                </g>
              ))
            )}
            {!pine && (
              <>
                <Blossom x={-41} y={-52} fill={g.flower} />
                <Blossom x={55} y={34} s={0.79} fill={g.flower} />
              </>
            )}
            {bush ? (
              <path d="M5-35L-16-68" stroke="#488337" strokeWidth="6" />
            ) : (
              <ellipse cy="38" rx="50" ry="15" opacity=".38" fill="#19532d" />
            )}
          </g>
        );
      })}
    </>
  );
}
export const Plant = memo(function Plant({ g, l }: PlantProps) {
  return (
    <g transform={`translate(${l.ox} ${l.oy}) scale(${l.ps})`}>
      {g.crop === "tree" ? (
        <FruitTree g={g} />
      ) : g.crop === "palm" ? (
        <BananaPlant />
      ) : g.crop === "vine" ? (
        <Trellis g={g} />
      ) : (
        <GroundPlant g={g} l={l} />
      )}
    </g>
  );
});
