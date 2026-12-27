import { memo } from "react";
import { landmark, railway, type Layout } from "./motion";
import type { Route } from "./routes";

function Track({ y, end, scale }: { y: number; end: number; scale: number }) {
  return (
    <g transform={`translate(0 ${y}) scale(${scale})`}>
      <rect width={end / scale} y="-29" height="54" fill="#be9165" />
      <rect width={end / scale} y="-25" height="46" fill="url(#town-sleepers)" />
      {[-21, 0].map((line) => (
        <g key={line}>
          <rect width={end / scale} y={line} height="10" fill="#465268" />
          <rect width={end / scale} y={line - 1} height="4" fill="#dbe1d9" />
        </g>
      ))}
    </g>
  );
}

function Portal({ out }: { out: boolean }) {
  return (
    <>
      <path d="M-99 17V-51A89 89 0 0 1 79-51V17" fill="#af7750" stroke="#80583f" strokeWidth="6" />
      <path d="M-93 13V-52A83 83 0 0 1 73-52V13" fill="#f8d290" />
      <path d="M-84 10V-52A74 74 0 0 1 64-52V10" fill="#be855d" />
      <path
        d="M-97-24H-82M-96-56H-81M-87-93L-73-85M-60-124L-51-110M38-125L30-111M68-94L54-85M80-57H62M80-24H62"
        stroke="#92603f"
        strokeWidth="4"
      />
      <path d="M-76 13V-51A66 66 0 0 1 56-51V13" fill="#614e50" stroke="#ffe4ad" strokeWidth="7" />
      <path d="M-50 13V-54Q-50-109 2-112Q50-105 53-51V13" fill="#30364c" />
      <path d="M-32-146H12L8-119H-28Z" fill="#ffe4ad" />
      <path
        transform={`translate(-10 -133) scale(${out ? -1 : 1} 1)`}
        d="M-11 0H10M3-7L10 0L3 7"
        fill="none"
        stroke="#87522f"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

function MountainRailway({ l, route }: { l: Layout; route: Route }) {
  const { upper, lower, portal, edge } = railway(l);
  const station = landmark(route, l, 0);
  const s = l.size;
  const rise = (lower - upper) / s;
  return (
    <>
      <defs>
        <clipPath id="town-rail-window">
          <rect width={edge} height={l.h} />
        </clipPath>
        <linearGradient id="town-rail-shade">
          <stop stopColor="#172137" stopOpacity="0" />
          <stop offset="1" stopColor="#172137" stopOpacity=".97" />
        </linearGradient>
      </defs>
      <g transform={`translate(${portal} ${upper}) scale(${s})`}>
        <path
          d={`M-168 23Q-123-188-17-180Q61-216 129-126V${rise + 27}H-207Q-182 ${rise - 97}-132 18Z`}
          fill="#3e8067"
        />
        <path
          d={`M-168 23Q-120-189-17-180Q33-204 72-168Q-16-183-49-130L-85-80L-110 29L-132 ${rise - 60}L-192 ${rise + 24}H-212Q-193 ${rise - 87}-141 23Z`}
          fill="#64a974"
        />
        <path
          d="M-90-136Q-71-158-47-162M10-168L29-171"
          stroke="#9cc871"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
        />
        <use href="#leBush" transform={`translate(-178 ${rise - 22}) scale(1.25)`} />
        <path
          d={`M-109 69l13-13M-91 74l11-11M34 ${rise - 159}l14-12`}
          stroke="#87be74"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>
      <g transform={`translate(${station.x} ${lower}) scale(${s})`}>
        <rect x="-151" y="-15" width="303" height="18" rx="5" fill="#ac7047" />
        <path d="M-117-14V-102M118-14V-102M-6-14V-102" stroke="#96533b" strokeWidth="10" />
        <path d="M-143-122H143L155-99H-155Z" fill="#f77b54" />
        <path d="M-152-99H152" stroke="#a74933" strokeWidth="8" strokeLinecap="round" />
        <path d="M-116-91L-92-69M117-91L93-69" stroke="#ffe6ab" strokeWidth="6" />
        <path d="M-127-107H126" stroke="#ffb46c" strokeWidth="5" strokeDasharray="17 12" />
        {[-61, 57].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M0-96V-79" stroke="#724738" strokeWidth="5" />
            <circle cy="-75" r="8" fill="#ffe69d" stroke="#bd6a41" strokeWidth="3" />
            <path d="M-30-28V-43M30-28V-43" stroke="#684c43" strokeWidth="6" />
            <path d="M-40-45H40M-36-58H36" stroke="#faad4b" strokeWidth="9" strokeLinecap="round" />
          </g>
        ))}
      </g>
      {[upper, lower].map((y) => (
        <g key={y}>
          <g transform={`translate(${portal} ${y}) scale(${s})`}>
            <Portal out={y === lower} />
          </g>
          <Track y={y} end={edge} scale={s} />
        </g>
      ))}
    </>
  );
}

// The near jamb and the shadow stay in front of the vehicle on both lines.
export const PortalFront = memo(function PortalFront({ l }: { l: Layout }) {
  const { upper, lower, portal } = railway(l);
  return [upper, lower].map((y) => (
    <g key={y} transform={`translate(${portal} ${y}) scale(${l.size})`}>
      <path d="M-53 25V-67Q-49-104-9-105Q43-105 43-66V25Z" fill="url(#town-rail-shade)" />
      <path d="M43 22V-65Q43-91 14-111Q57-93 57-50V22" fill="#5b4746" />
      <path d="M56-50V21H78V-50" fill="#db9d60" stroke="#976042" strokeWidth="4" />
      <path d="M58-43V19" stroke="#ffe4ad" strokeWidth="7" />
      <path d="M48 23H82" stroke="#8b593d" strokeWidth="8" strokeLinecap="round" />
      <circle cx="68" cy="-50" r="11" fill="#574756" />
      <circle cx="68" cy="-50" r="6" fill={y === lower ? "#ffcf5a" : "#88f3b8"} />
    </g>
  ));
});

// The deck carries the track. Its supports sit below both rails.
function RailBridge({ l, route }: { l: Layout; route: Route }) {
  const { x, y } = landmark(route, l, 1);
  const s = l.size;
  return (
    <>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-192 20Q-156 64-172 94Q0 115 170 94Q138 60 192 20Z" fill="var(--town-water)" />
        <path d="M-100 76H-56M-33 60H-3M18 84H62M83 64H118" stroke="#cef2f4" strokeWidth="6" strokeLinecap="round" />
        <path d="M-119 88V-115M119 88V-115" stroke="#a84f3c" strokeWidth="16" />
        <path d="M-194-12L-120-111Q0-6 120-111L194-12" fill="none" stroke="#d65d3c" strokeWidth="8" />
        {[-2, -1, 0, 1, 2].map((i) => (
          <path key={i} d={`M${i * 40} -18V${-58 - 5.85 * i * i}`} stroke="#e76644" strokeWidth="5" />
        ))}
        <rect x="-191" y="14" width="382" height="22" rx="6" fill="#a84f3c" />
        <path d="M-180 29H180" stroke="#ffb05e" strokeWidth="6" strokeDasharray="17 9" />
      </g>
      <Track y={y} end={l.w} scale={s} />
    </>
  );
}

export function Railway({ l, route }: { l: Layout; route: Route }) {
  return (
    <>
      <defs>
        <pattern id="town-sleepers" width="39" height="46" patternUnits="userSpaceOnUse" y="-25">
          <rect width="22" height="46" rx="4" fill="#775141" />
        </pattern>
      </defs>
      {route.id === "train" ? <MountainRailway l={l} route={route} /> : <RailBridge l={l} route={route} />}
    </>
  );
}
