import { memo } from "react";
import type { Game } from "./games";

export const Scenery = memo(function Scenery({ game }: { game: Game | null }) {
  const pond = game === "ducks";
  const street = game === "build" || game === "fire";
  const valley = game === "tracks" || game === "hatch" || game === "features";
  return (
    <div className="play-view" aria-hidden="true">
      <div className="play-sun" />
      <svg className="vista" viewBox="0 0 1000 640" preserveAspectRatio="none">
        <path d="M0 282Q220 70 496 229Q777 59 1000 243V422H0Z" fill="var(--distant)" />
        <path d="M0 214Q209 156 503 286Q800 159 1050 200V385H0Z" fill="var(--near)" />
        <path d="M0 280Q280 241 470 289Q690 330 1000 262V650H0Z" fill="var(--land)" />
        {street ? (
          <>
            <path
              d="M-30 390Q400 260 1050 365V573Q410 436 -30 584Z"
              fill="#82959f"
              stroke="#fff5c8"
              strokeWidth="12"
            />
            <path
              d="M-30 484Q422 350 1050 469"
              fill="none"
              stroke="#fff1c3"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray="42 37"
            />
          </>
        ) : pond ? (
          <>
            <path d="M0 310Q513 230 1000 299V650H0Z" fill="var(--pond)" stroke="#d0fdf5" strokeWidth="12" />
            {[0, 1, 2, 3, 4].map((i) => (
              <path
                key={i}
                d={"M" + i * 196 + " " + (374 + (i % 3) * 75) + "q48 20 105 0"}
                stroke="#a8f2e7"
                strokeWidth="9"
                fill="none"
                strokeLinecap="round"
              />
            ))}
          </>
        ) : (
          <path d="M-50 569Q180 418 522 522Q780 580 1030 456V660H0Z" fill="var(--low)" />
        )}
      </svg>
      {valley && (
        <svg className="peaks" viewBox="0 0 900 220" preserveAspectRatio="none">
          <path
            d="M0 210L165 15L310 178L390 81L523 220L644 119L701 151L799 58L900 200V220H0"
            fill="var(--distant)"
          />
          <path d="M108 83L165 15L235 94L182 73L158 89L143 71Z" fill="#ecfff3" />
        </svg>
      )}
      {[0, 1].map((i) => (
        <svg key={i} className={"play-edge edge-" + i} viewBox="0 0 280 400">
          <path d="M72 319Q95 215 63 139L92 123L111 191L155 145L164 167L113 232L125 327Z" fill="#a56744" />
          <path
            d="M7 156Q-16 100 29 89Q16 31 81 38Q131-19 181 43Q238 43 211 116C285 185 163 225 128 188Q32 220 7 156"
            fill="#339e6d"
          />
          <path
            d="M7 132Q-16 83 29 77Q16 25 81 28Q131-26 181 36Q238 36 211 101C274 158 163 200 128 158Q32 194 7 132"
            fill={i ? "#72bf5b" : "#54b771"}
          />
          <path d="M90 67Q104 39 130 49Q124 76 90 67M140 80Q168 45 188 79Q163 103 140 80" fill="#a7df6a" />
          <path d="M0 238Q78 185 102 262Q176 206 187 289Q234 250 268 321Q247 385 0 354" fill="#379957" />
          <path d="M0 313Q43 259 76 308Q94 266 146 291Q220 256 238 338Q206 386 0 370" fill="#7cc551" />
          {[52, 116, 191].map((x, j) => (
            <g key={x} transform={"translate(" + x + " " + (328 - (j % 2) * 30) + ")"}>
              <path
                d="M-11 0H11M0-11V11"
                stroke={j === 1 ? "#ffb9b0" : "#fff7d5"}
                strokeWidth="14"
                strokeLinecap="round"
              />
              <circle r="7" fill="#ffbb39" />
            </g>
          ))}
        </svg>
      ))}
      <span className="puff-cloud" />
      <span className="puff-cloud second-cloud" />
    </div>
  );
});
