"use client";

import { useLayoutEffect, useRef } from "react";
import NotoLottieAnimation from "./NotoLottieAnimation";

type Journey = { scene: "road" | "water" | "sky"; loopEndFrame?: number };
// Loop the wheel and pedal motion before the source artwork drives off its own canvas.
export const vehicleJourneys: Partial<Record<string, Journey>> = {
  摩托车: { scene: "road", loopEndFrame: 42.8 },
  自行车: { scene: "road", loopEndFrame: 180 },
  轮船: { scene: "water" },
  直升机: { scene: "sky" },
  出租车: { scene: "road", loopEndFrame: 32 },
  货车: { scene: "road", loopEndFrame: 24 },
};
export const VEHICLE_JOURNEY_SECONDS = 5.2;

type Props = {
  journey: Journey;
  src: string;
  animatedSrc: string;
  isActive: boolean;
  playKey: number;
};

export default function VehicleJourney({ journey, src, animatedSrc, isActive, playKey }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const stage = root.current;
    if (!stage || !isActive) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;

    const position = () => Number(getComputedStyle(stage).getPropertyValue("--travel-position"));
    const from = position();
    const to = from < .5 ? 1 : 0;
    stage.style.setProperty("--travel-facing", to === 1 ? "-1" : "1");
    const drive = stage.animate([{ "--travel-position": from }, { "--travel-position": to }], {
      duration: VEHICLE_JOURNEY_SECONDS * 1000 * Math.abs(to - from),
      easing: "ease-in-out", fill: "forwards",
    });
    // Park at the current location on a replay, interruption or motion preference change.
    const park = () => {
      stage.style.setProperty("--travel-position", String(position()));
      drive.cancel();
    };
    preference.addEventListener("change", park);
    return () => {
      park();
      preference.removeEventListener("change", park);
    };
  }, [isActive, playKey]);

  return (
    <div ref={root} className={`vehicle-journey journey-${journey.scene}`} aria-hidden="true">
      {journey.scene === "road" && (
        <svg className="journey-road-track" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path className="journey-asphalt" d="M-100 100H0C33.333 100 66.667 0 100 0H200" />
          <path className="journey-lane" d="M-100 100H0C33.333 100 66.667 0 100 0H200" />
        </svg>
      )}
      {journey.scene === "water" && <span className="journey-sea" />}
      <span className="journey-vehicle">
        {journey.scene === "water" && <span className="journey-wake" />}
        {animatedSrc ? <NotoLottieAnimation animationSrc={animatedSrc} fallbackSrc={src}
          isPlaying={isActive} playKey={playKey} loopEndFrame={journey.loopEndFrame} />
          : <img src={src} className="flat-illustration" alt="" draggable={false} />}
        {journey.scene === "sky" && <span className="journey-rotor" />}
      </span>
    </div>
  );
}
