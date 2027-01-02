import { useLayoutEffect, useRef, useState, type Ref, type RefObject } from "react";
import type { AnimalSlug } from "../animalMotion";
import { spoken as cue, type Entry } from "../play/games";
import type { Say } from "../play/useClips";
import { Icon } from "../valley/ExplorerControls";
import { PortraitIcon } from "./IslandBook";
import { beginWalk, designs, lamp, loadLights, saveLights, shapes, skyOrder } from "./lights";
import { createNight } from "./night";
import { places, type Region } from "./places";
import { friends } from "./post";
import { names } from "./railway";
import { nextCourt, team, type Court } from "./relay";
import type { createIsland } from "./stage";
import "./glow.css";

type Stage = RefObject<ReturnType<typeof createIsland> | null>;

export function useStarWalk(stage: Stage, items: Entry[], say: Say, clear: () => void, fireworksOnly: boolean) {
  const [saved, setSaved] = useState(loadLights);
  const [walk, setWalk] = useState<ReturnType<typeof beginWalk> | null>(null);
  // Fireworks can sit over a walk or open on their own without starting one.
  const [sky, setSky] = useState<Region | null>(fireworksOnly ? "pond" : null);
  const area = sky ?? walk?.area ?? "pond";
  const lit = walk?.lit ?? [];
  const court: Court | null = sky ? "all" : walk?.area ?? null;
  const fromWalk = !!sky && !!walk;
  const teamHere = friends[area];
  const missing = teamHere.find(id => !lit.includes(id));
  const complete = saved.length === team.length;
  const next = nextCourt(area, saved);
  function play(to: Region) {
    clear();
    setWalk(beginWalk(to, saved));
    say([cue(walk ? "glowMore" : "glowHello")]);
  }
  function start(to: Region) {
    const done = friends[to].every(id => saved.includes(id));
    play(done && !complete ? nextCourt(to, saved) : to);
  }
  function reveal(ids: AnimalSlug[]) {
    if (!walk || sky) return;
    const fresh = ids.filter(id => !lit.includes(id));
    const last = fresh.at(-1) ?? ids.at(-1);
    if (!last) return;
    stage.current?.cheer(fresh.length ? fresh : [last]);
    const found = [...new Set([...lit, ...fresh])];
    const progress = [...new Set([...saved, ...fresh])];
    if (progress.length !== saved.length) {
      saveLights(progress);
      setSaved(progress);
    }
    if (fresh.length) setWalk({ area, lit: found });
    const name = items.find(item => item.name === names.get(last))?.audio;
    if (fresh.length && found.length === teamHere.length)
      say([cue(progress.length === team.length ? "glowAll" : "glowDone")]);
    else if (name) say([{ src: name }]);
  }
  function show(to: Region) {
    clear();
    setSky(to);
    if (walk) say([cue("glowDraw")]);
  }
  function close() { clear(); setSky(null); setWalk(null); }
  function back() {
    if (!fromWalk) return close();
    clear();
    setSky(null);
  }
  return { stage, saved, area, court, fromWalk, lit, complete, missing, next, start, play, reveal, show, back, close };
}
type Game = ReturnType<typeof useStarWalk>;

function StarFace() {
  return <svg viewBox="0 0 100 100" aria-hidden="true" className="glow-star">
    <path d="M41 13Q50 -2 59 13L70 32L91 36Q104 40 94 52L78 68L80 87Q80 100 65 93L50 85L32 94Q18 98 20 82L22 66L6 51Q-3 40 10 36L31 32Z"
      fill="#ff9a35" stroke="#fff9c6" strokeWidth="4" strokeLinejoin="round"/>
    <path d="M42 15Q50 1 58 15L68 34L89 38Q99 40 89 51L73 65L75 82Q76 94 64 86L50 78L32 88Q22 90 26 77L28 64L10 48Q5 40 16 38L34 35Z" fill="#ffdf52"/>
    <path d="M40 33L48 18" stroke="#fffac0" strokeWidth="7" strokeLinecap="round"/>
    {[36,64].map(x => <g key={x}>
      <ellipse cx={x} cy="50" rx="4.6" ry="6.4" fill="#673131"/>
      <circle cx={x-1} cy="48" r="1.7" fill="#fff"/>
      <ellipse cx={x < 50 ? 28 : 72} cy="58" rx="6.7" ry="3.7" fill="#ff9170"/>
    </g>)}
    <path d="M44 58Q50 66 56 58" fill="none" stroke="#843c32" strokeWidth="3.5" strokeLinecap="round"/>
  </svg>;
}

function Lamp() {
  return <svg viewBox="0 0 100 110" aria-hidden="true" className="glow-lamp" strokeLinejoin="round">
    <path d="M49 85V103M39 99H59" stroke="#974037" strokeWidth="8" strokeLinecap="round"/>
    <path d="M32 26C28-4 72-4 68 26" stroke="#75315a" strokeWidth="6" fill="none"/>
    <rect x="28" y="18" width="44" height="73" rx="9" fill="#face58" stroke="#963751" strokeWidth="4"/>
    <rect x="10" y="27" width="80" height="56" rx="26" fill="#ff665b" stroke="#9d3854" strokeWidth="4"/>
    <ellipse cx="50" cy="55" rx="27" ry="28" fill="#ed4444" stroke="#ffb967" strokeWidth="3"/>
    <path d="M19 49Q21 40 29 37M72 37Q78 41 80 47" stroke="#ffe4b2" strokeWidth="5" strokeLinecap="round" fill="none"/>
    <g transform="translate(21 25) scale(.57)"><StarFace/></g>
    <path d="M87 2L90 13L99 16L90 19L87 30L84 19L75 16L84 13Z" stroke="#fff8bf" strokeWidth="2" fill="#ffcf3d"/>
  </svg>;
}

export function PathLamp() {
  return <button type="button" data-lamp="" data-cue="glowLamp" className="path-lamp"
    aria-label="点亮小岛，玩星星和烟花"
    style={{ left: lamp.x - lamp.size/2, top: lamp.y - lamp.size/2, width: lamp.size, height: lamp.size }}>
    <Lamp/>
  </button>;
}

export function GlowDoor({ game, region, close }: { game: Game; region: Region; close?: () => void }) {
  return <button type="button" className="glow-door" data-cue="glowLamp" onClick={() => { close?.(); game.start(region); }}
    aria-label={`点亮小岛，已点亮${game.saved.length}颗星星，共${team.length}颗`}>
    <Lamp/><span>点亮小岛</span>
  </button>;
}

export function FireworkDoor({ open, ref }: { open: () => void; ref?: Ref<HTMLButtonElement> }) {
  return <button type="button" ref={ref} className="firework-door" onClick={open}>
    <svg viewBox="0 0 44 44" fill="none" strokeLinecap="round" aria-hidden="true">
      <path d="M19 41Q25 33 22 24" stroke="#ffe898" strokeWidth="2.8"/>
      {["#ffe568","#ff96ac","#78fff3","#ffd274","#ff9dca","#9ce3ff","#ffd274","#ff96ac"].map((ink, i) =>
        <g key={i} transform={`rotate(${i * 45} 22 19)`} stroke={ink}>
          <path d="M22 13Q23 10 22 6" strokeWidth="3.1"/>
          <path d="M28 6L29 4" strokeWidth="2.6"/>
        </g>)}
      <path d="M22 11L24 17L30 19L24 21L22 27L20 21L14 19L20 17Z" fill="#fff8bf"/>
      <path d="M37 24L38.5 28.5L43 30L38.5 31.5L37 36L35.5 31.5L31 30L35.5 28.5Z" fill="#fff"/>
    </svg>
    放烟花
  </button>;
}

function Design({ id }: { id: Region }) {
  return <svg viewBox="-1.35 -1.35 2.7 2.7" aria-hidden="true">
    <polygon points={shapes.get(id)!.map(p => p.x.toFixed(3) + "," + p.y.toFixed(3)).join(" ")}
      stroke="#fffad5" strokeWidth=".12" strokeLinejoin="round" fill={designs[id].color}/>
    {[-1,1].map(i => <circle key={i} cx={i*.23} cy={id === "farm" ? .23 : 0} r=".085" fill="#371c46"/>)}
  </svg>;
}

export function GlowProgress({ game }: { game: Game }) {
  const { court, area, saved, lit, complete, missing } = game;
  const show = court === "all";
  return <div className="glow-progress" role="status">
    <Lamp/>
    <span>{show ? "放烟花" : !missing ? "点亮啦" : places[area].title}
      <small>{show ? complete && game.fromWalk ? "全岛亮啦" : "点一点，画一画" : `全岛 ${saved.length}/${team.length}`}</small>
    </span>
    {!show && <div className="glow-badges" aria-label={`这里点亮了${lit.length}颗星星`}>
      {friends[area].map(id => <span key={id} data-lit={lit.includes(id)}>
        {lit.includes(id) ? <PortraitIcon slug={id}/> : <StarFace/>}
      </span>)}
    </div>}
  </div>;
}

type Props = { game: Game; dialog: boolean; paused: boolean; audible: boolean; baby: boolean; onPlay: () => void };
export function GlowField({ game, dialog, paused, audible, baby, onPlay }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const night = useRef<ReturnType<typeof createNight> | null>(null);
  const { area, court, missing, reveal, lit, complete } = game;
  const show = court === "all";
  const guide = baby && !dialog && !paused;
  const [design, setDesign] = useState(area);
  const options = { area, show, lit, complete, reveal, dialog, paused, audible, onPlay };
  useLayoutEffect(() => {
    if (night.current) night.current.configure(options);
    else {
      night.current = createNight(root.current!, game.stage, options);
      root.current?.focus({ preventScroll: true });
    }
  });
  useLayoutEffect(() => () => { night.current?.dispose(); night.current = null; }, []);
  return <>
    <div ref={root} className="glow-field" role="group" tabIndex={-1}
      aria-label={show ? "点天空放烟花，也可以自己画，松手让烟花绽放。" : "点星星，或划过动物点亮小岛。也可以按空格。"}>
      <canvas aria-hidden="true"/>
      {!show && friends[area].map(id => <button type="button" key={id} data-light={id}
        data-guide={guide && missing === id || undefined} aria-pressed={lit.includes(id)}
        aria-label={(lit.includes(id) ? "和" + names.get(id) + "打招呼" : "点亮" + names.get(id))}
        onClick={e => { if (!e.detail) reveal([id]); }}>
        <StarFace/>
      </button>)}
    </div>
    <footer className="glow-controls">
      {show ? skyOrder.map(id => <button type="button" key={id} data-design={id} aria-pressed={design === id}
        data-guide={guide && design === id || undefined} aria-label={"放" + designs[id].name + "烟花"}
        onClick={() => { setDesign(id); night.current?.launch(id); }}>
        <Design id={id}/>{designs[id].name}
      </button>) : <>
        <button type="button" className="glow-help" onClick={() => missing ? reveal([missing]) : game.play(area)}>
          {missing ? <><PortraitIcon slug={missing}/>帮我点</> : <><StarFace/>再玩一次</>}
        </button>
        <button type="button" className="glow-show" data-guide={guide && !missing && complete || undefined} onClick={() => game.show(area)}>
          <Design id={area}/>放烟花
        </button>
        <button type="button" className="glow-next" data-guide={guide && !missing && !complete || undefined}
          onClick={() => game.play(game.next)}>
          去{places[game.next].title}<Icon name="right"/>
        </button>
      </>}
    </footer>
  </>;
}
