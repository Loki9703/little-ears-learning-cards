"use client";

import { useLayoutEffect, useRef, useState } from "react";
import NotoLottieAnimation from "./NotoLottieAnimation";
import VehicleCircuit from "./VehicleCircuit";

export const FIRE_RESCUE_SECONDS = 8;
const FIRE_OUT_AT = .80;

// One timeline drives the truck, water and fire so a replay cannot spray
// before arrival. The parked pose is a side view with the nozzle facing right.
function rescueFrames(stationary: boolean) {
  const frame = (offset: number, degrees: number, fire: number, stream: number) => ({
    offset, easing: "ease-in-out", "--car-lap": `${stationary ? 0 : degrees}deg`,
    "--rescue-fire": fire, "--rescue-stream": stream,
  });
  return [
    frame(0, 42, 1, 0),
    frame(.55, 360, 1, 0),
    frame(.58, 360, 1, 1),
    frame(FIRE_OUT_AT, 360, 0, 1),
    frame(.84, 360, 0, 0),
    frame(1, 402, 0, 0),
  ];
}

export default function FireRescueCircuit({ isActive, playKey }: { isActive: boolean; playKey: number }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [completedRescue, setCompletedRescue] = useState<number | null>(null);
  const extinguished = completedRescue === playKey;
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !isActive) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const duration = reduced.matches ? 1000 : FIRE_RESCUE_SECONDS * 1000;
    const action = root.animate(rescueFrames(reduced.matches), {
      duration, fill: "forwards",
    });
    action.onfinish = () => setCompletedRescue(playKey);
    const finishOnReduce = () => { if (reduced.matches) action.finish(); };
    reduced.addEventListener("change", finishOnReduce);
    return () => {
      // Switching lesson mode can stop the truck during the return trip.
      if (Number(action.currentTime) >= duration * FIRE_OUT_AT) setCompletedRescue(playKey);
      action.onfinish = null;
      action.cancel();
      reduced.removeEventListener("change", finishOnReduce);
    };
  }, [isActive, playKey]);

  return (
    <VehicleCircuit vehicle="firetruck" rootRef={rootRef}>
      <svg className="rescue-house" viewBox="0 0 100 88">
        <ellipse cx="50" cy="83" rx="49" ry="4" fill="#bbc999" />
        <path d="M5 13h90v68H5z" fill="#d89577" />
        <path d="M83 13h12v68H83z" fill="#bd7d64" />
        <path d="M3 7h94v9H3z" fill="#b26955" />
        <path d="M1 5h98v5H1z" fill="#f1c29a" />
        {[13, 40, 67].map(x => (
          <g key={x} fill="#637e87" stroke="#ffe2b9" strokeWidth="3">
            <rect x={x} y="24" width="17" height="18" rx="2" />
            <rect x={x} y="51" width="17" height="18" rx="2" />
          </g>
        ))}
        <path d="M4 80h92" stroke="#ab7961" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <span className="rescue-flames" data-out={extinguished}>
        <NotoLottieAnimation animationSrc="/animations/noto/fire.json" fallbackSrc="/illustrations/fire.svg"
          isPlaying={!extinguished} playKey={playKey} continuousPlayback />
      </span>
      <svg className="rescue-jet" viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible">
        <path d="M0 100 Q63 -30 100 0" fill="none" stroke="#60b9de" strokeWidth="4.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path className="rescue-water-glints" d="M0 100 Q63 -30 100 0" fill="none" stroke="#cef4ff" strokeWidth="2"
          strokeDasharray="5 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="rescue-splash" viewBox="0 0 32 23" fill="none" stroke="#74c9ec" strokeWidth="3" strokeLinecap="round">
        <path d="m4 12 3 3m10-12v4m11 1-3 4" />
      </svg>
    </VehicleCircuit>
  );
}
