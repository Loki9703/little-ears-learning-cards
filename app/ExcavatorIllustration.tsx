"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { BOOM_LENGTH, EXCAVATOR_ACTION_SECONDS, excavatorPose, excavatorRoute, SHOULDER, STICK_LENGTH, TRUCK_BED, TRUCK_SCALE, truckSandFill } from "./excavatorMotion";

const rest = excavatorPose(0);
// Outer bounds of the articulated SVG, including rotated links, teeth, and the track shadow.
const machineBounds = { left: -41, top: 14, width: 256, height: 144 };

function DumpTruck({ children }: { children: ReactNode }) {
  return (
    <g className="excavator-dump-truck">
      <ellipse cx="-17" cy="35" rx="58" ry="4" fill="#866645" opacity=".18" />
      <rect x="-74" y="17" width="103" height="8" rx="3" fill="#4b5660" />
      <path d="M-73 18v-17l8-16q1-3 6-3h18q4 0 4 4v32z" fill="#ffce31" stroke="#b77719" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="m-69 0 7-13h14v13z" fill="#83cadb" stroke="#4a7982" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="m-60-11-6 10h4l6-10z" fill="#d9f4f3" opacity=".8" />
      <path d="M-44 1v11m-8-8h4" fill="none" stroke="#c68a1b" strokeWidth="2" strokeLinecap="round" />
      <rect x="-75" y="6" width="6" height="5" rx="1.5" fill="#fff6cf" />
      <rect x="-76" y="15" width="8" height="5" rx="1.5" fill="#636e73" />
      <path d="M-37 -7h71l-4 9h-63z" fill="#c48218" stroke="#9b681a" strokeWidth="1.6" strokeLinejoin="round" />
      {children}
      <path d="M-37 -5l8 5h62l-7 16q-1 3-5 3h-45q-2 0-4-3z" fill="#ffc33b" stroke="#b77b21" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M-23 4h52" stroke="#ffe597" strokeWidth="2.5" strokeLinecap="round" />
      <path d="m-17 7 3 8M0 7l2 8m16-8-1 8" fill="none" stroke="#db951f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="19" r="2.4" fill="#785d3f" />
      {[-58, -10, 16].map(cx => <g key={cx} transform={`translate(${cx} 25)`}>
        <circle r="10" fill="#34434a" /><circle r="5.6" fill="#859399" /><circle r="2.5" fill="#e5dfc9" />
      </g>)}
    </g>
  );
}

export default function ExcavatorIllustration({ isActive, playKey }: { isActive: boolean; playKey: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const lastPaintTime = useRef(0);
  const boomRef = useRef<SVGGElement>(null);
  const stickRef = useRef<SVGGElement>(null);
  const bucketRef = useRef<SVGGElement>(null);
  const pistonRef = useRef<SVGGElement>(null);
  const barrelRef = useRef<SVGGElement>(null);
  const rodRef = useRef<SVGGElement>(null);
  const loadRef = useRef<SVGGElement>(null);
  const soilRef = useRef<SVGGElement>(null);
  const id = useId();
  const gradientIds = { body: `${id}-body`, arm: `${id}-arm`, glass: `${id}-glass` };

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const machine = svg.querySelector<SVGGElement>(".excavator-machine")!;
    const tracks = svg.querySelector<SVGGElement>(".excavator-treads")!;
    const source = svg.querySelector<SVGGElement>(".excavator-source")!;
    const truck = svg.querySelector<SVGGElement>(".excavator-dump-truck")!;
    const cargo = svg.querySelector<SVGGElement>(".truck-sand")!;
    const ground = svg.querySelector<SVGRectElement>(".excavator-ground")!;
    const soil = Array.from(soilRef.current?.querySelectorAll("circle") ?? []);
    if (isActive) lastPaintTime.current = 0;
    let width = 480, height = 260;
    const x = (position: number) => 6 - machineBounds.left + (1 + position) * (width - machineBounds.width - 12) / 2;
    const y = (position: number) => 8 - machineBounds.top + (1 + position * .92) * (height - machineBounds.height - 16) / 2;
    const paint = () => {
      const { position, armTime } = excavatorRoute(lastPaintTime.current);
      const pose = excavatorPose(armTime);
      machine.setAttribute("transform", `translate(${x(position)} ${y(position)})`);
      tracks.setAttribute("stroke-dashoffset", String(x(0) - x(position)));
      const dug = Math.min(1, Math.max(0, (armTime - 1.35) / .7));
      source.setAttribute("transform", `translate(${x(-1) + 19} ${y(-1) + 151}) scale(1 ${1 - dug * .5})`);
      cargo.setAttribute("transform", `scale(1 ${truckSandFill(armTime)})`);
      boomRef.current?.setAttribute("transform", `translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${pose.boom})`);
      stickRef.current?.setAttribute("transform", `rotate(${pose.stick})`);
      bucketRef.current?.setAttribute("transform", `rotate(${pose.bucket})`);
      pistonRef.current?.setAttribute("transform", `translate(104 87) rotate(${pose.pistonAngle})`);
      barrelRef.current?.setAttribute("transform", `scale(1 ${pose.pistonLength * .58 / 28})`);
      rodRef.current?.setAttribute("transform", `translate(0 ${pose.pistonLength * .4}) scale(1 ${pose.pistonLength * .6 / 22})`);
      loadRef.current?.setAttribute("opacity", String(pose.load));
      soil.forEach((particle, index) => {
        particle.setAttribute("cx", String(pose.soil[index].x));
        particle.setAttribute("cy", String(pose.soil[index].y));
        particle.setAttribute("opacity", String(pose.soil[index].opacity));
      });
    };
    const resize = () => {
      const w = svg.clientWidth, h = svg.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(w * .44 / machineBounds.width, h * .63 / machineBounds.height, 1.22);
      width = w / scale;
      height = h / scale;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      truck.setAttribute("transform", `translate(${x(1) + TRUCK_BED.centerX} ${y(1) + TRUCK_BED.rimY}) scale(${TRUCK_SCALE})`);
      const horizon = y(-1) + 129;
      ground.setAttribute("y", String(horizon));
      ground.setAttribute("height", String(height - horizon));
      paint();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(svg);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const started = performance.now();
    const elapsed = () => Math.min(EXCAVATOR_ACTION_SECONDS, (performance.now() - started) / 1000);
    let frame = 0;
    const advance = () => {
      lastPaintTime.current = reduced.matches ? EXCAVATOR_ACTION_SECONDS : elapsed();
      paint();
      if (lastPaintTime.current < EXCAVATOR_ACTION_SECONDS) frame = requestAnimationFrame(advance);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (isActive && lastPaintTime.current < EXCAVATOR_ACTION_SECONDS) advance();
    };
    sync();
    reduced.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      if (isActive) lastPaintTime.current = Math.max(lastPaintTime.current, elapsed());
    };
  }, [isActive, playKey]);

  return (
    <svg ref={svgRef} className="flat-illustration excavator-yard" viewBox="0 0 480 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientIds.body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD600"/>
          <stop offset="100%" stopColor="#FFB300"/>
        </linearGradient>
        <linearGradient id={gradientIds.arm} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFCA28"/>
          <stop offset="100%" stopColor="#FF9800"/>
        </linearGradient>
        <linearGradient id={gradientIds.glass} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B3E5FC"/>
          <stop offset="100%" stopColor="#81D4FA"/>
        </linearGradient>
      </defs>

      <rect className="excavator-ground" x="0" y="125" width="100%" height="135" rx="22" fill="#cfa367" opacity=".17" />
      <g className="excavator-source">
        <path d="M-19 0q3-4 7-6l10-8q5-4 10 0l9 6q8 1 15 8q-25 5-51 0Z" fill="#ca9651" />
        <path d="m-10-5 10-8q4-3 7-1l3 3-6-1Z" fill="#f2c47d" />
      </g>
      <g className="excavator-machine" transform="translate(132 42)">
        <ellipse cx="120" cy="148" rx="95" ry="8" fill="#C8B898" opacity="0.5"/>

        <rect x="35" y="118" width="75" height="28" rx="6" fill="#37474F"/>
        <rect x="38" y="121" width="69" height="22" rx="4" fill="#263238"/>

        <circle cx="48" cy="132" r="7" fill="#455A64"/>
        <circle cx="65" cy="132" r="7" fill="#455A64"/>
        <circle cx="82" cy="132" r="7" fill="#455A64"/>
        <circle cx="99" cy="132" r="7" fill="#455A64"/>

        <rect x="130" y="118" width="75" height="28" rx="6" fill="#37474F"/>
        <rect x="133" y="121" width="69" height="22" rx="4" fill="#263238"/>

        <circle cx="143" cy="132" r="7" fill="#455A64"/>
        <circle cx="160" cy="132" r="7" fill="#455A64"/>
        <circle cx="177" cy="132" r="7" fill="#455A64"/>
        <circle cx="194" cy="132" r="7" fill="#455A64"/>
        <g className="excavator-treads" fill="none" stroke="#74888c" strokeWidth="2" strokeDasharray="3 6" strokeLinecap="round">
          <rect x="37" y="120" width="71" height="24" rx="6" />
          <rect x="132" y="120" width="71" height="24" rx="6" />
        </g>

        <rect x="55" y="72" width="130" height="50" rx="10" fill={`url(#${gradientIds.body})`}/>

        <rect x="60" y="76" width="120" height="18" rx="6" fill="#FFE082" opacity="0.6"/>

        <rect x="115" y="28" width="62" height="48" rx="8" fill={`url(#${gradientIds.body})`}/>
        <rect x="118" y="31" width="56" height="20" rx="5" fill={`url(#${gradientIds.glass})`}/>

        <rect x="120" y="33" width="30" height="8" rx="3" fill="#E1F5FE" opacity="0.7"/>

        <circle cx="155" cy="50" r="5" fill="#FFCC80"/>
        <rect x="150" y="55" width="10" height="8" rx="2" fill="#FF7043"/>

        <rect x="130" y="22" width="12" height="8" rx="3" fill="#FFEB3B"/>
        <ellipse cx="136" cy="22" rx="6" ry="2" fill="#FFF59D"/>

        <rect x="168" y="52" width="6" height="24" rx="2" fill="#78909C"/>
        <ellipse cx="171" cy="50" rx="5" ry="3" fill="#546E7A"/>

        <rect x="125" y="82" width="32" height="32" rx="4" fill="#FF8F00" opacity="0.3"/>
        <rect x="128" y="85" width="26" height="20" rx="3" fill="#FFCA28" opacity="0.4"/>

        <rect x="130" y="92" width="8" height="3" rx="1" fill="#F57C00"/>

        <rect x="55" y="100" width="130" height="4" fill="#FF8F00" opacity="0.5"/>

        <ellipse cx="60" cy="88" rx="5" ry="7" fill="#FFF9C4"/>
        <ellipse cx="60" cy="88" rx="3" ry="4" fill="#FFFFFF"/>

        <rect x="100" y="86" width="16" height="8" rx="2" fill="#E65100" opacity="0.4"/>

        <rect x="160" y="82" width="12" height="12" rx="2" fill="#424242"/>
        <text x="166" y="91" fontSize="8" fill="#FFD600" textAnchor="middle" fontWeight="bold">!</text>
        <g ref={boomRef} transform={`translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${rest.boom})`}>
          <rect x="40" y="58" width="80" height="18" rx="6" fill={`url(#${gradientIds.arm})`} transform={`scale(${BOOM_LENGTH / 80} 1) translate(-40 -67)`} />
          <g transform={`translate(${BOOM_LENGTH} 0)`}>
            <g ref={stickRef} transform={`rotate(${rest.stick})`}>
              <rect x="15" y="42" width="65" height="14" rx="5" fill={`url(#${gradientIds.arm})`} transform={`scale(${STICK_LENGTH / 65} 1) translate(-15 -49)`} />
              <g transform={`translate(${STICK_LENGTH} 0)`}>
                <g ref={bucketRef} transform={`rotate(${rest.bucket})`}>
                  <path d="M-2-3 Q-9-2-12 6 L-14 14 Q-15 19-9 21 L11 25 L20 21 L17 18 L2 16 Q-3 15-3 11 L3 2Z" fill="#394f59" stroke="#32454d" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="M-8 7 L-9 13 Q-9 16-4 17 L13 20" fill="none" stroke="#80969c" strokeWidth="2" strokeLinecap="round" />
                  <g ref={loadRef} opacity="0">
                    <path d="M-12 15 Q-10 10-6 11 Q-2 6 4 11 Q9 12 16 20 L8 24 L-11 20Z" fill="#e5b66e" stroke="#ae7c38" strokeWidth="1.2" />
                    <path d="m-6 13 4-3 4 1" fill="none" stroke="#ffe0a3" strokeWidth="2" strokeLinecap="round" />
                  </g>
                  <path d="M-2-4 Q-8-4-12 2 L-18 14 Q-20 20-13 23 L3 28 Q7 29 12 26 L16 23 L10 21 L-2 19 Q-9 17-8 12 L1 2Z" fill="#66818b" stroke="#344b54" strokeWidth="1.8" strokeLinejoin="round" />
                  <path d="M-9 3 L-14 13 Q-16 17-13 19" fill="none" stroke="#aec4c7" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M2 27 L12 30 L9 25Z M8 25 L18 27 L14 22Z M14 23 L23 24 L19 20Z" fill="#b6c7c8" stroke="#3d555e" strokeWidth="1.4" strokeLinejoin="round" />
                </g>
                <g transform="scale(.5) translate(-48 -49)">
                  <circle cx="48" cy="49" r="8" fill="#F57C00" />
                  <circle cx="48" cy="49" r="4" fill="#FFD54F" />
                </g>
              </g>
            </g>
            <g transform="translate(-48 -49)">
              <circle cx="48" cy="49" r="8" fill="#F57C00" />
              <circle cx="48" cy="49" r="4" fill="#FFD54F" />
            </g>
          </g>
        </g>
        <g ref={pistonRef} transform={`translate(104 87) rotate(${rest.pistonAngle})`}>
          <g ref={rodRef} transform={`translate(0 ${rest.pistonLength * .4}) scale(1 ${rest.pistonLength * .6 / 22})`}>
            <rect x="64" y="50" width="4" height="22" rx="1" fill="#ECEFF1" transform="translate(-66 -50)" />
          </g>
          <g ref={barrelRef} transform={`scale(1 ${rest.pistonLength * .58 / 28})`}>
            <rect x="60" y="48" width="8" height="28" rx="3" fill="#B0BEC5" transform="translate(-64 -48)" />
          </g>
        </g>
        <g transform={`translate(${SHOULDER.x - 80} ${SHOULDER.y - 67})`}>
          <circle cx="80" cy="67" r="10" fill="#F57C00" />
          <circle cx="80" cy="67" r="5" fill="#FFD54F" />
        </g>
      </g>
      <DumpTruck>
        <g ref={soilRef} transform={`scale(${1 / TRUCK_SCALE}) translate(${-TRUCK_BED.centerX} ${-TRUCK_BED.rimY})`}>
          {rest.soil.map((particle, index) => <circle key={index} cx={particle.x} cy={particle.y} r={index % 3 ? 2.2 : 3} fill={index % 2 ? "#c89048" : "#e6b66c"} opacity="0" />)}
        </g>
        <g className="truck-sand" transform="scale(1 0)">
          <path d="M-27 2q7-3 13-8 7-5 13-6 8-1 15 6 6 5 15 8z" fill="#dbab60" stroke="#ae7c38" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="m-10-5 7-4q4-2 9 1" fill="none" stroke="#f8d799" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </DumpTruck>
    </svg>
  );
}
