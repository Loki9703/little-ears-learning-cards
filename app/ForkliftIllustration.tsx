"use client";

import { useLayoutEffect, useRef } from "react";
import { FORKLIFT_ACTION_SECONDS, forkliftPose } from "./forkliftMotion";

function Wheel({ x, y, radius }: { x: number; y: number; radius: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={radius} fill="#34494b" />
      <circle r={radius - 3} fill="none" stroke="#526567" strokeWidth="2" />
      <circle r={radius * .55} fill="#f8d372" />
      <g data-wheel-radius={radius} fill="#a6763c">
        <circle cy={-radius * .34} r="1.6" /><circle cx={radius * .3} cy={radius * .17} r="1.6" />
        <circle cx={-radius * .3} cy={radius * .17} r="1.6" />
      </g>
      <circle r="3" fill="#fff0b6" />
    </g>
  );
}

export default function ForkliftIllustration({ isActive, playKey }: { isActive: boolean; playKey: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const lastRun = useRef<number | null>(null);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const truck = svg.querySelector<SVGGElement>(".forklift-truck")!;
    const forks = svg.querySelector<SVGGElement>(".forklift-carriage")!;
    const cargo = svg.querySelector<SVGGElement>(".forklift-pallet")!;
    const pickupPad = svg.querySelector<SVGGElement>(".forklift-pickup-pad")!;
    const deliveryPad = svg.querySelector<SVGGElement>(".forklift-delivery-pad")!;
    const wheels = svg.querySelectorAll<SVGGElement>("[data-wheel-radius]");
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 480, height = 260;
    let frame = 0;
    const started = performance.now();
    if (isActive) lastRun.current = playKey;
    const draw = () => {
      const elapsed = isActive ? (performance.now() - started) / 1000
        : lastRun.current === playKey ? FORKLIFT_ACTION_SECONDS : 0;
      const pose = forkliftPose(media.matches ? 0 : elapsed);
      truck.setAttribute("transform", `translate(${x(pose.x)} ${y(pose.depth)})`);
      forks.setAttribute("transform", `translate(0 ${-pose.lift})`);
      cargo.setAttribute("transform", `translate(${x(pose.cargoX) + 148} ${y(pose.cargoDepth) + 129 - pose.lift})`);
      wheels.forEach(wheel => {
        const angle = (x(pose.x) - x(0)) / Number(wheel.dataset.wheelRadius) * 180 / Math.PI;
        wheel.setAttribute("transform", `rotate(${angle})`);
      });
    };
    const tick = () => {
      draw();
      if (performance.now() - started < FORKLIFT_ACTION_SECONDS * 1000) frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      draw();
      if (isActive && !media.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };
    function x(position: number) { return 6 + (1 + position) * (width - 202 - 12) / 2; }
    function y(depth: number) { return 8 + (1 + depth) * (height - 136 - 16) / 2; }
    const resize = () => {
      const w = svg.clientWidth, h = svg.clientHeight;
      if (!w || !h) return;
      // Size the truck independently of the route. Even a narrow card has room for a full trip.
      const scale = Math.min(w * .44 / 202, h * .63 / 136, 1.2);
      width = w / scale;
      height = h / scale;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      const pickup = forkliftPose(0), delivered = forkliftPose(FORKLIFT_ACTION_SECONDS);
      pickupPad.setAttribute("transform", `translate(${x(pickup.cargoX) + 148} ${y(pickup.cargoDepth) + 130})`);
      deliveryPad.setAttribute("transform", `translate(${x(delivered.cargoX) + 148} ${y(delivered.cargoDepth) + 130})`);
      const horizon = (y(pickup.cargoDepth) + 126) * scale - h * .04;
      svg.closest<HTMLElement>(".scene-forklift")?.style.setProperty("--forklift-horizon", `${horizon}px`);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(svg);
    resize();
    sync();
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [isActive, playKey]);

  return (
    <svg ref={svgRef} className="forklift-yard" viewBox="0 0 480 260" aria-hidden="true">
      <g fill="#88afa1" opacity=".52">
        <g className="forklift-pickup-pad" transform="translate(419 136)">
          <path d="m-6 2 8-5h54l-8 5z" />
        </g>
        <g className="forklift-delivery-pad" transform="translate(396 244)">
          <path d="m-6 2 8-5h54l-8 5z" />
        </g>
      </g>
      <g className="forklift-truck" transform="translate(139 62)">
        <ellipse cx="71" cy="133" rx="68" ry="3.5" fill="#41635a" opacity=".17" />
        {/* Open cab, overhead guard and a seated operator. */}
        <path d="M39 77 43 27h62l12 49" fill="#c4e4df" stroke="#506769" strokeWidth="5" strokeLinejoin="round" />
        <path d="m54 31-5 34 29-34z" fill="#ecfaf3" opacity=".72" />
        <path d="m53 63 4 21h22" fill="none" stroke="#516967" strokeWidth="8" strokeLinecap="round" />
        <path d="M65 81q-4-17 2-21 10-7 18 4l7 9 8-3 2 5-13 6-10-6 3 9" fill="#338678" />
        <path d="M75 79h14l10 10h-9l-14-3z" fill="#3e5c60" />
        <path d="M65 47q0-12 12-12 13 0 13 11l2 5-3 2q-1 9-9 9-13-1-15-15" fill="#e5a579" />
        <path d="M64 46q-1-13 11-14 13-2 15 11l4 1v3l-31 2z" fill="#ffbb32" />
        <path d="M74 34v8" stroke="#ffdc6e" strokeWidth="3" strokeLinecap="round" />
        <circle cx="85" cy="48" r="1.6" fill="#493f36" />
        <path d="m105 84-6-16m-5 1 10-4" fill="none" stroke="#435756" strokeWidth="4" strokeLinecap="round" />
        <path d="M35 22q0-3 4-3h67q4 0 5 4l1 5H35z" fill="#e49327" />
        <path d="M38 20h68" stroke="#ffd66d" strokeWidth="4" strokeLinecap="round" />
        <path d="M44 17v-5q0-4 4-4h2q4 0 4 4v5z" fill="#ed9552" />
        {/* Counterweight and the recessed step below the cab. */}
        <path d="M7 85q0-9 11-10l38-1q8 0 10 8l2 7h30l8-16h17q9 0 11 10l5 24-9 12H22Q6 117 5 106z" fill="#f5b539" />
        <path d="M9 84q2-5 10-5h32" fill="none" stroke="#ffdb79" strokeWidth="5" strokeLinecap="round" />
        <path d="M5 102h54l9 6h65v9H23Q7 117 5 110z" fill="#d58a2b" />
        <path d="M67 90h33l-5 9H70z" fill="#546666" />
        <rect x="7" y="88" width="5" height="9" rx="2" fill="#cf674a" />
        <path d="M22 88h15m-15 6h12" stroke="#b98034" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="117" y="76" width="10" height="6" rx="2" fill="#fff0ab" />
        {/* Fixed mast and sliding fork carriage. */}
        <path d="M124 111V14h8v96zm12 5V9h6v111z" fill="#405658" />
        <path d="M139 13v101m-11-96v84" stroke="#8da1a0" strokeWidth="2" />
        <rect x="123" y="9" width="20" height="6" rx="2" fill="#596e6e" />
        <g className="forklift-carriage">
          <path d="M139 87h7v30h43l5 3-54 1z" fill="#91a19f" />
          <rect x="129" y="85" width="17" height="21" rx="3" fill="#647879" />
          <path d="M138 91h9v32h49l5 3-4 2h-56q-4 0-4-4z" fill="#455c60" />
        </g>
        <Wheel x={32} y={116} radius={16} /><Wheel x={112} y={112} radius={20} />
      </g>
      <g className="forklift-pallet" transform="translate(419 135)">
        <path d="M1-44 9-50h39l5 5-8 5z" fill="#e5bb80" />
        <path d="M1-44h44v32H1z" fill="#d6a268" />
        <path d="m45-44 8-5v31l-8 6z" fill="#b88350" />
        <path d="M19-44h8v32h-8z" fill="#77a899" />
        <path d="m19-44 8-6h8l-8 6z" fill="#a1c6b1" />
        <path d="M4-26v-7m-3 3 3-3 3 3" fill="none" stroke="#946438" strokeWidth="1.5" transform="translate(4 4)" />
        <rect x="0" y="-13" width="53" height="5" rx="1.5" fill="#b78554" />
        <path d="M2-8h8v6H2zm22 0h7v6h-7zm20 0h7v6h-7z" fill="#92683f" />
        <rect x="0" y="-3" width="53" height="3" rx="1" fill="#bf915e" />
      </g>
    </svg>
  );
}
