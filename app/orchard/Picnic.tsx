import { memo } from "react";
import { blend, ease, slots, wave, type Garden, type Layout, type Point, type Slot } from "./garden";
import { nearBasket, nearPlate, progress, type Harvest } from "./harvest";
import { Whole } from "./FruitArt";
import { Bite, Treat } from "./Treats";
import { Plant } from "./Plants";
import { Landscape } from "./Landscape";

const PicnicMat = memo(function PicnicMat({ l }: { l: Layout }) {
  const { basket: b, bunny: r } = l;
  const width = r.x - b.x + 218 * b.s;
  return (
    <g transform={`translate(${b.x - 116 * b.s} ${b.y - 44 * b.s}) scale(${width / 430} ${b.s})`}>
      <path d="M2 63L52 0H361L419 63Q427 78 392 78H18Q-7 78 2 63" fill="#ffb495" />
      <path
        d="M50 17H368M28 41H394M9 66H412M82 4L49 74M141 4L123 73M201 4V74M258 4L275 74M322 4L354 74"
        stroke="#ffefd2"
        strokeWidth="11"
        opacity=".65"
      />
    </g>
  );
});
function Basket({ front = false }: { front?: boolean }) {
  return front ? (
    <g>
      <path d="M-81-54H81L66-5Q0 11-66-5Z" fill="url(#leWood)" stroke="#aa5426" strokeWidth="4" />
      <path
        d="M-69-31H69M-60-15H60M-47-49L-40-6M-23-49L-20-6M47-49L40-6M23-49L20-6"
        fill="none"
        stroke="#b85e2b"
        strokeWidth="5"
        opacity=".65"
      />
      <rect x="-88" y="-60" width="176" height="17" rx="8" fill="#ffd075" stroke="#be6b39" strokeWidth="4" />
      <use href="#leHeart" transform="translate(0 -27) scale(1.12)" />
    </g>
  ) : (
    <g>
      <ellipse cy="6" rx="90" ry="12" fill="#aa5133" opacity=".3" />
      <path d="M-55-32C-60-136 60-136 55-32" fill="none" stroke="#a96036" strokeWidth="14" strokeLinecap="round" />
      <path d="M-55-32C-60-136 60-136 55-32" fill="none" stroke="#ffc868" strokeWidth="7" strokeLinecap="round" />
      <path d="M-81-53Q0-84 81-53L52-7H-52Z" fill="#8a4327" />
    </g>
  );
}
function Spark({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="orchard-glint" fill="#fffbbc">
        <path d="M0-19Q1-1 16 0Q1 1 0 19Q-1 1-16 0Q-1-1 0-19" />
        <circle cx="15" cy="-16" r="4.6" />
      </g>
    </g>
  );
}
function Rabbit({ l, joy, waiting, lean }: { l: Layout; joy: number; waiting: boolean; lean: number }) {
  const { x, y, s } = l.bunny;
  const bounce = Math.sin(joy * 2 * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="4" rx="57" ry="12" fill="#9e632f" opacity=".28" />
      <g transform={`translate(0 ${-Math.abs(bounce) * 14}) rotate(${-bounce * 6 - 7 * lean})`}>
        <g className="orchard-bob">
          <use href="#leRabbit" className={joy > 0 || lean > 0 ? "orchard-helping" : undefined} />
          {(joy > 0 || lean > 0) &&
            [-1, 1].map((d) => (
              <ellipse
                key={d}
                cx={d * (29 - 19 * Math.abs(bounce)) - lean * 9}
                cy={-31 - 4 * lean}
                rx="10"
                ry="12"
                fill="#fffaf1"
                stroke="#f2d2b1"
                strokeWidth="1.4"
              />
            ))}
          {joy > 0.06 && joy < 0.89 && (
            <>
              <ellipse cy="-73" cx="-18" rx="9" ry="10" fill="#fffaf1" />
              <ellipse cy="-73" cx="18" rx="9" ry="10" fill="#fffaf1" />
              <path
                d="M-25-71Q-18-80-11-71M11-71Q18-80 25-71"
                stroke="#512e38"
                strokeWidth="3.6"
                fill="none"
                strokeLinecap="round"
              />
              <path d="M-7-58Q0-54 7-58Q0-42-7-58" fill="#f77e86" stroke="#8a4742" strokeWidth="1.5" />
            </>
          )}
        </g>
      </g>
      {waiting && <Spark x={-44} y={-112} />}
      {joy > 0 && (
        <g transform={`translate(0 ${-20 * joy})`} opacity={wave(joy)}>
          <use href="#leHeart" x="52" y="-130" />
          <use href="#leHeart" transform="translate(65 -104) scale(.62)" />
          <use href="#leHeart" transform="translate(-45 -136) scale(.71)" />
        </g>
      )}
    </g>
  );
}

export type Drag = { slot: Slot; point: Point; bite: boolean };
type Props = { g: Garden; l: Layout; game: Harvest; drag: Drag | null; reduced: boolean };
export default function Picnic({ g, l, game, drag, reduced }: Props) {
  const { basket: b, bowl, plate } = l;
  const { phase, slot, from } = game;
  const t = reduced ? 1 : progress(game, g);
  const k = ease(t);
  const joy = phase === "happy" ? (reduced ? 0.5 : t) : 0;
  const origin = from ? { x: from.x * l.w, y: from.y * l.h } : l.spots[slot];
  const picking = phase === "pick";
  const serving = phase === "serve";
  const prepared = phase === "ready" || serving || phase === "happy";
  const bx = bowl.x,
    by = bowl.y;
  const size = blend(l.fs, b.s, k) + 0.12 * wave(t);
  const fx = blend(origin.x, bx, k),
    fy =
      blend(origin.y, by, t) -
      wave(t) * Math.min(72, Math.hypot(origin.x - bx, origin.y - by) * 0.35, Math.max(0, origin.y - l.top - 46));
  const snackX = bx + (["apple", "watermelon", "peach", "cherry"].includes(g.id) ? 34 : 0) * b.s;
  const biteFrom = from ? origin : { x: snackX, y: by };
  const destination = { x: plate.x, y: plate.y - 27 * plate.s };
  const biteLift = from
    ? Math.min(24, Math.hypot(origin.x - destination.x, origin.y - destination.y) * 0.23)
    : 68 * b.s;
  const lean = phase === "prepare" ? 0.85 : phase === "whole" ? 0.56 : picking ? wave(t) : 0;
  const board = phase === "whole" || phase === "prepare" || phase === "ready" || serving;
  const amount = phase === "whole" ? game.work : phase === "prepare" ? (reduced ? 1 : progress(game, g)) : 1;
  const basketAt = `translate(${b.x} ${b.y}) scale(${b.s})`;
  return (
    <svg className="orchard-view" viewBox={`0 0 ${l.w} ${l.h}`} aria-hidden="true">
      <Landscape g={g} l={l} />
      <Plant g={g} l={l} />
      <PicnicMat l={l} />
      {slots.map((i) => {
        const picked = slot === i && phase !== "idle";
        const scale = drag?.slot === i ? 0 : !picked ? 1 : joy ? ease(joy * 1.55) : 0;
        const point = l.spots[i];
        return (
          scale > 0 && (
            <g key={i} transform={`translate(${point.x} ${point.y}) scale(${l.fs * scale})`}>
              <g className="orchard-ripe" style={{ animationDelay: -i * 0.75 + "s" }}>
                <Whole id={g.id} />
              </g>
              {i === slot && phase === "idle" && !drag && <Spark x={41} y={-33} />}
            </g>
          )
        );
      })}
      <Rabbit l={l} joy={joy} lean={lean} waiting={phase === "ready" || !!drag} />
      <g transform={`translate(${plate.x} ${plate.y}) scale(${plate.s})`}>
        <ellipse cy="5" rx="66" ry="14" fill="#813936" opacity=".23" />
        <path d="M-64-6Q-56 17 0 17T64-6" fill="#4db6bc" />
        <ellipse
          cy="-6"
          rx="64"
          ry="15"
          fill="#fffdf2"
          stroke={drag && nearPlate(drag.point, l) ? "#ffd13c" : "#5ac9bf"}
          strokeWidth="5"
        />
        <ellipse cy="-5" rx="49" ry="9" fill="#d4f4ed" />
        {game.plated && (
          <g transform="translate(0 -27)">
            <Bite id={g.id} />
          </g>
        )}
      </g>
      <g transform={basketAt}>
        {drag && !drag.bite && nearBasket(drag.point, l) && (
          <ellipse cy="-26" rx="99" ry="30" fill="#fff7b5" stroke="#ffd13c" strokeWidth="6" />
        )}
        {board ? (
          <>
            <ellipse cy="-48" rx="96" ry="22" fill="#93421e" opacity=".3" />
            <rect x="-94" y="-79" width="188" height="51" rx="23" fill="#ba672e" />
            <rect x="-94" y="-86" width="188" height="50" rx="23" fill="#ffe2a0" stroke="#e89948" strokeWidth="4" />
            <path d="M-66-69H-42M42-52H71M-62-48H-55" stroke="#f7bd6b" strokeWidth="5" strokeLinecap="round" />
            {phase === "whole" && (
              <g strokeWidth="6" strokeLinecap="round">
                <path d="M-64-24H64" stroke="#855532" />
                {amount > 0 && <path d={`M-64-24h${amount * 128}`} stroke="#fffbb7" />}
              </g>
            )}
          </>
        ) : (
          <Basket />
        )}
      </g>
      {picking && (
        <g transform={`translate(${fx} ${fy}) rotate(${-22 * wave(t)}) scale(${size})`}>
          <Whole id={g.id} />
        </g>
      )}
      {!drag?.bite && board && !from && (
        <g transform={`translate(${bx} ${by}) scale(${b.s})`} opacity={serving ? 1 - ease(t * 1.5) : 1}>
          <Treat id={g.id} t={prepared ? 1 : amount} picked={game.picked} />
          {phase === "ready" && (
            <>
              <Spark x={-62} y={-50} />
              <ellipse
                className="orchard-focus"
                cx={["apple", "peach", "watermelon", "cherry"].includes(g.id) ? 32 : 0}
                cy="-6"
                rx="26"
                ry="24"
                fill="none"
                stroke="#fffbb4"
                strokeWidth="3"
                strokeDasharray="4 7"
              />
              <Spark x={50} y={-64} />
            </>
          )}
        </g>
      )}
      <g transform={basketAt}>
        {!board && <Basket front />}
        {(phase === "whole" || (drag && !drag.bite)) && <Spark x={72} y={-96} />}
      </g>
      {serving && (
        <g
          transform={`translate(${blend(biteFrom.x, destination.x, k)} ${blend(biteFrom.y, destination.y, k) - wave(t) * biteLift}) rotate(${16 * wave(k)}) scale(${b.s})`}
        >
          <Bite id={g.id} />
        </g>
      )}
      {drag && (
        <g transform={`translate(${drag.point.x} ${drag.point.y}) rotate(8) scale(${l.fs * 1.06})`}>
          {drag.bite ? <Bite id={g.id} /> : <Whole id={g.id} />}
        </g>
      )}
    </svg>
  );
}
