"use client";

import { useEffect, useState, type CSSProperties } from "react";
import "./rocketLaunch.css";

export const ROCKET_COUNTDOWN_MS = 5000;
const CLIMB_MS = 3900;
export const ROCKET_ACTION_MS = ROCKET_COUNTDOWN_MS + CLIMB_MS;

export default function RocketLaunch({ ignitionAt }: { ignitionAt: number | null }) {
  const [count, setCount] = useState(ROCKET_COUNTDOWN_MS / 1000);
  const [flightDelay, setFlightDelay] = useState(0);
  useEffect(() => {
    if (ignitionAt === null) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const remaining = ignitionAt - performance.now();
      const seconds = Math.max(0, Math.ceil(remaining / 1000));
      setCount(seconds);
      if (seconds > 0) timer = setTimeout(tick, remaining - (seconds - 1) * 1000);
      else setFlightDelay(Math.max(-CLIMB_MS, remaining));
    };
    tick();
    return () => clearTimeout(timer);
  }, [ignitionAt]);

  const phase = ignitionAt === null ? "ready" : count > 0 ? "countdown" : "flight";
  const style = { "--climb-time": `${CLIMB_MS}ms`, "--flight-delay": `${flightDelay}ms` } as CSSProperties;
  return (
    <div className="flat-scene scene-rocket" data-phase={phase} style={style}>
      <svg className="launch-sky" viewBox="0 0 500 500" preserveAspectRatio="none" aria-hidden="true">
        <g fill="#fff" opacity=".82">
          <path d="m70 53 2 6 6 2-6 2-2 6-2-6-6-2 6-2zM202 102l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z"/>
          <circle cx="34" cy="134" r="1.4"/><circle cx="277" cy="59" r="1.7"/><circle cx="348" cy="115" r="1.5"/>
          <circle cx="234" cy="26" r="1.3"/><circle cx="455" cy="173" r="1.7"/>
        </g>
        <g fill="#fff" opacity=".55">
          <path d="M-12 189q2-9 12-8 4-15 19-12 10 1 14 10 14-3 17 10z"/>
          <path d="M179 278q2-7 11-7 6-13 18-9 6 1 8 7 12-2 15 9z"/>
          <path d="M424 139q2-8 12-8 5-14 18-10 7 1 10 8 13-2 16 10z"/>
        </g>
        <path d="M0 455q50-34 114-6t143 5q95-45 160-15t93 2v62H0z" fill="#b3bfd7"/>
        <path d="M0 475q89-31 178-6t192-3q90-23 142-4v42H0z" fill="#98a9c4"/>
      </svg>
      <span className="launch-moon" aria-hidden="true" />
      <svg className="launch-pad" viewBox="0 0 160 31" aria-hidden="true">
        <ellipse cx="80" cy="26" rx="77" ry="5" fill="#667894" opacity=".26"/>
        <path d="M16 12h128v9q0 6-64 6t-64-6z" fill="#67758e"/>
        <ellipse cx="80" cy="12" rx="64" ry="10" fill="#b5c2d7" stroke="#8594af" strokeWidth="2"/>
        <ellipse cx="80" cy="12" rx="41" ry="5" fill="#8999b5"/>
        <path d="M37 21l8 1m8 1h8m8 1h8" stroke="#ffda83" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
      <div className="launch-vehicle" aria-hidden="true">
        <svg viewBox="0 0 90 150" className="launch-rocket" overflow="visible">
          <defs>
            <linearGradient id="rocket-shell"><stop stopColor="#b4c8df"/><stop offset=".32" stopColor="#fffdf3"/><stop offset=".64" stopColor="#edf3f4"/><stop offset="1" stopColor="#95aec9"/></linearGradient>
            <linearGradient id="rocket-red"><stop stopColor="#ca494e"/><stop offset=".37" stopColor="#ff8a70"/><stop offset="1" stopColor="#d74950"/></linearGradient>
          </defs>
          <g className="launch-flame">
            <path d="M32 135q-4 19 13 46 18-26 13-46z" fill="#ff9a48"/>
            <path d="M38 136q-1 14 7 30 10-16 8-30z" fill="#ffe58d"/>
          </g>
          <path d="M25 83Q8 99 5 137q1 5 5 1l16-15 8-22zm40 0q17 16 20 54-1 5-5 1l-16-15-8-22z" fill="url(#rocket-red)" stroke="#ae4c56" strokeWidth="2"/>
          <path d="M45 3C20 25 17 63 20 94q2 22 13 36h24q11-14 13-36C73 62 70 25 45 3z" fill="url(#rocket-shell)" stroke="#667b96" strokeWidth="2.5"/>
          <path d="M45 3Q31 15 25 34q19 6 40 0Q59 15 45 3z" fill="url(#rocket-red)"/>
          <path d="M25 34q19 6 40 0" stroke="#b64d52" fill="none" strokeWidth="2"/>
          <circle cx="45" cy="68" r="14" fill="#758da7"/><circle cx="45" cy="68" r="10.5" fill="#509bc0" stroke="#e0e9ea" strokeWidth="2"/>
          <path d="M39 66q1-5 6-6" fill="none" stroke="#c2f1ff" strokeWidth="3" strokeLinecap="round"/>
          <path d="M23 106q22 5 44 0l-2 7q-20 5-40 0z" fill="#e7635c"/>
          <path d="M34 129h22l3 9q-14 5-28 0z" fill="#5e6e82"/>
          <path d="M45 106q-5 10-4 27l4 12 4-12q1-17-4-27z" fill="url(#rocket-red)"/>
        </svg>
      </div>
      {phase === "countdown" && <div className="launch-count" role="timer" aria-live="polite" aria-atomic="true">
        <span>发射倒计时</span><strong>{count}</strong>
      </div>}
    </div>
  );
}
