import { memo } from "react";
import { Animal } from "../zoo/AnimalZoo";
import { animalProfiles } from "../animalMotion";
import { dinosaurIllustrationByName } from "../dinosaurMotion";
import { Whole } from "../orchard/FruitArt";
import { gardens, gardenFor } from "../orchard/garden";
import { routeFor, townRoutes } from "../town/routes";
import { VehicleArt } from "../town/Fleet";
import type { Game } from "./games";

export const picture: Record<Game, string> = {
  hide: "小猫",
  feed: "大熊猫",
  ducks: "小鸭",
  animal: "小狗",
  fire: "消防车",
  build: "挖掘机",
  vehicle: "火车",
  juice: "果汁",
  cake: "蛋糕",
  colors: "葡萄",
  hatch: "恐龙蛋",
  tracks: "三角龙",
  features: "腕龙",
  picnic: "小兔子",
};
export const Art = memo(function Art({ name }: { name: string }) {
  if (Object.hasOwn(animalProfiles, name)) return <Animal slug={animalProfiles[name].slug} />;
  if (Object.hasOwn(townRoutes, name))
    return (
      <svg viewBox="-146 -178 292 204" aria-hidden="true">
        <VehicleArt id={routeFor(name).id} />
      </svg>
    );
  if (Object.hasOwn(gardens, name))
    return (
      <svg viewBox="-58 -62 116 120" aria-hidden="true">
        <Whole id={gardenFor(name).id} />
      </svg>
    );
  if (Object.hasOwn(dinosaurIllustrationByName, name)) {
    const slug = dinosaurIllustrationByName[name as keyof typeof dinosaurIllustrationByName];
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt="" draggable={false} src={"/illustrations/dinosaurs/" + slug + ".webp"} />;
  }
  if (name === "恐龙蛋") return <Egg cracks={1} />;
  if (name === "蛋糕") return <Cake toppings={["草莓", "蓝莓", "橙子"]} />;
  if (name === "果汁") return <Juice level={2} color="#ffa233" />;
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
      {name === "竹子" ? (
        <g transform="rotate(29 80 80)">
          <path d="M77 135L77 27" stroke="#337749" strokeWidth="26" />
          <path d="M74 135L74 27" stroke="#90cf42" strokeWidth="18" />
          <path d="M65 54H88M65 102H88" stroke="#378f47" strokeWidth="9" />
          <path d="M66 51H86M66 99H86" stroke="#ddf47f" strokeWidth="5" />
          <path
            d="M89 57Q93 8 137 11Q131 47 89 57M61 100Q0 89 18 46Q50 54 61 100M91 102Q125 66 149 91Q121 120 91 102"
            fill="#37ad58"
          />
        </g>
      ) : name === "胡萝卜" ? (
        <g transform="rotate(34 80 80)">
          <path d="M79 63Q11 8 66 18Q86-26 92 20Q141 10 79 63Z" fill="#46b350" />
          <path d="M45 65C45 31 114 31 114 65Q86 221 45 65" fill="#ff8b1c" stroke="#eb6416" strokeWidth="5" />
          <path d="M52 73H69M86 96H103M65 113H76" stroke="#ffcb60" strokeWidth="8" />
        </g>
      ) : name === "消防栓" ? (
        <>
          <path d="M49 133V50Q52 18 80 18T111 50V133" fill="#f45342" stroke="#bd322d" strokeWidth="5" />
          <path d="M36 49H123M35 135H125M67 15H93M26 84H134" stroke="#c9312c" strokeWidth="16" />
          <path d="M32 70V97M128 70V97" stroke="#ffe18b" strokeWidth="15" />
          <circle cx="80" cy="84" r="24" fill="#ffc856" />
          <circle cx="80" cy="84" r="15" fill="#a94e2a" />
          <path d="M80 104Q38 147 80 148Q122 147 80 104" fill="#56d6ff" stroke="#238eb7" strokeWidth="4" />
        </>
      ) : (
        <g fill="#764a30" transform="translate(80 86) rotate(17)">
          <path d="M-43-21Q-25-13-15-9Q-8-40 0-53Q7-32 12-11Q29-21 44-22Q22 5 19 22C18 55-20 55-21 23Q-24 5-43-21" />
          <path d="M-51-30L-41-44L-28-24M-10-57L0-75L10-57M32-27L48-45L54-27" />
        </g>
      )}
    </svg>
  );
});

export function Egg({ cracks }: { cracks: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 230">
      <ellipse cx="110" cy="195" rx="93" ry="25" fill="#976134" opacity=".45" />
      <path
        d="M17 174Q108 143 203 174Q179 237 110 212Q38 239 17 174"
        fill="#b6763f"
        stroke="#95502d"
        strokeWidth="6"
      />
      <g key={cracks} className={cracks ? "crackle" : ""}>
        <path
          d="M36 134C36 77 75 10 110 10C145 10 184 77 184 134C184 221 36 221 36 134"
          fill="#fff3c9"
          stroke="#9b6139"
          strokeWidth="5"
        />
        <path d="M57 141Q105 192 172 114Q176 194 108 194Q65 190 57 141" fill="#f6d695" />
        <g fill="#47bb9c">
          <ellipse cx="91" cy="61" rx="17" ry="20" />
          <circle cx="145" cy="95" r="23" />
          <circle cx="81" cy="132" r="26" />
          <circle cx="132" cy="160" r="10" />
          <circle cx="128" cy="46" r="8" />
        </g>
        {cracks >= 1 && (
          <path
            d="M111 12L91 54L113 65L93 87L125 96L117 116"
            fill="none"
            stroke="#70432d"
            strokeWidth="7"
            strokeLinejoin="round"
          />
        )}
        {cracks >= 2 && (
          <path
            d="M38 120L69 104L86 124L118 109L145 126L182 111L179 136L145 153L115 132L83 148L63 125L39 142Z"
            fill="#634136"
          />
        )}
        {cracks >= 2 &&
          [92, 126].map((x) => (
            <g key={x}>
              <circle cx={x} cy={132} r="11" fill="#fff" />
              <circle cx={x} cy={131} r="6.5" fill="#372521" />
              <circle cx={x - 2} cy={129} r="2.1" fill="#fff" />
            </g>
          ))}
      </g>
      <path
        d="M18 176Q108 216 202 176M34 192Q91 226 182 196M64 202L109 182M115 192L149 206"
        fill="none"
        stroke="#e4a94a"
        strokeWidth="12"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Bush() {
  return (
    <svg className="shrub" viewBox="0 0 216 124" aria-hidden="true">
      <path
        d="M18 108Q-13 54 28 58Q35 16 76 36C76-7 141-3 149 39Q191 24 186 65Q226 68 196 108Z"
        fill="#268353"
      />
      <path
        d="M9 86Q-2 46 42 59Q40 22 82 36C86-6 146 2 144 47Q182 29 181 72Q211 66 206 94Q180 119 128 95Q88 114 41 99Z"
        fill="#58bd51"
      />
      <path d="M38 83Q62 60 89 86Q87 48 114 46Q141 47 134 78Q166 54 176 88Q130 126 38 83" fill="#8fd956" />
      {[45, 102, 167].map((x, i) => (
        <g key={x} transform={"translate(" + x + " " + [63, 31, 68][i] + ")"}>
          <path d="M-8 0H8M0-8V8" stroke="#ffecc5" strokeWidth="11" strokeLinecap="round" />
          <circle r="5" fill="#ffab40" />
        </g>
      ))}
    </svg>
  );
}

export function Juice({
  level,
  color,
  garnish = "橙子",
}: {
  level: number;
  color: string;
  garnish?: string;
}) {
  return (
    <svg viewBox="0 0 240 240" aria-hidden="true">
      <path
        d="M132 124L160 34L202 19"
        stroke="#dc5273"
        strokeLinecap="round"
        strokeWidth="12"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M47 56H193L169 204Q167 214 155 215H85Q72 215 71 204Z"
        fill="#ecfbff"
        stroke="#4999b2"
        strokeWidth="7"
        fillOpacity=".85"
      />
      {!!level && (
        <g key={level} className="pour">
          <path d={level === 2 ? "M57 78H183L163 203H77Z" : "M66 145H174L163 203H77Z"} fill={color} />
          <ellipse
            cx="120"
            cy={level === 2 ? 78 : 145}
            rx={level === 2 ? 63 : 54}
            ry="9"
            fill={color}
            stroke="#fff"
            strokeOpacity=".34"
            strokeWidth="5"
          />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={89 + i * 17} cy={160 + (i % 2) * 22} r={3 + i} fill="#fffeec" opacity=".7" />
          ))}
        </g>
      )}
      <path d="M69 77L86 186" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".7" />
      {level === 2 && (
        <g transform="translate(56 56) scale(.66)">
          <Whole id={gardenFor(garnish).id} />
        </g>
      )}
    </svg>
  );
}
export function Cake({ toppings }: { toppings: string[] }) {
  return (
    <svg viewBox="0 0 260 220" aria-hidden="true">
      <ellipse cx="130" cy="184" rx="125" ry="25" fill="#35a8b3" />
      <ellipse cx="130" cy="176" rx="125" ry="25" fill="#fff7df" />
      <path d="M26 93H234V165C234 204 26 204 26 165Z" fill="#f1a554" stroke="#c16a38" strokeWidth="4" />
      <path d="M27 135C26 171 234 171 233 135" fill="none" stroke="#eb5477" strokeWidth="17" />
      <path
        d="M26 85Q129 40 234 85V122Q216 157 202 127Q178 160 157 127Q141 177 107 137Q85 157 64 128Q42 150 26 120Z"
        fill="#ffcdcf"
      />
      <ellipse cx="130" cy="87" rx="106" ry="30" stroke="#f9bcae" strokeWidth="4" fill="#fffaea" />
      {toppings.map((name, i) => (
        <g key={i} transform={"translate(" + [72, 185, 130][i] + " " + [70, 72, 56][i] + ") scale(.7)"}>
          <g className="sprinkle">
            <Whole id={gardenFor(name).id} />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function House({ level, fire }: { level: number; fire: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 222">
      <path d="M25 200H195" stroke="#995836" strokeWidth="12" strokeLinecap="round" />
      {level < 2 && (
        <path
          d="M33 192V105L110 46L187 105V192Z"
          fill="#fff8d0"
          fillOpacity=".4"
          stroke="#fff8d0"
          strokeWidth="7"
          strokeDasharray="10 7"
        />
      )}
      {level >= 2 && (
        <g className={fire ? undefined : "wall-up"}>
          <path d="M32 197V100L110 44L188 100V197Z" fill="#ffe0a2" stroke="#b96e3a" strokeWidth="5" />
          <rect x="55" y="117" width="44" height="46" rx="8" fill="#67c8dc" stroke="#fff" strokeWidth="7" />
          <path d="M77 117V163M55 140H99" stroke="#fff" strokeWidth="4" />
          <path d="M120 197V140Q120 105 146 105Q171 106 171 140V197Z" fill="#339d8a" />
          <circle cx="133" cy="153" r="5" fill="#ffd451" />
        </g>
      )}
      {level >= 3 && (
        <g className={fire ? undefined : "roof-drop"}>
          <path
            d="M14 108L110 34L206 108"
            fill="none"
            stroke="#bf5734"
            strokeWidth="28"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 102L110 28L206 102"
            fill="none"
            stroke="#f77e57"
            strokeWidth="24"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
      {fire && (
        <g className="flame">
          <path d="M57 94Q20 62 63 16Q65 49 82 48Q114 38 113 0Q197 100 116 104Z" fill="#ff6735" />
          <path d="M86 96Q58 78 79 54Q87 73 108 44Q151 100 86 96" fill="#ffcf32" />
        </g>
      )}
    </svg>
  );
}
