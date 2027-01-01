import { createContext, useContext, useEffect, useState } from "react";
import type { AnimalSlug } from "../animalMotion";
import { Animal } from "../zoo/AnimalZoo";
import { discoveries, discoveryLabel, isActivity, loadStickers, saveStickers, type Discovery } from "./discovery";
import { GiftArt } from "./GiftArt";
import { toys, type Activity } from "./places";
import type { StoryId } from "./stories";
import "./book.css";

// Capture the original pose before the first animation frame. A tiny SVG
// image keeps its own gradients even when its home is hidden off-screen.
// Reopening either page then needs no network and no new joint trees.
export type Portraits = ReadonlyMap<AnimalSlug, string>;
export const BookArt = createContext<Portraits | undefined>(undefined);
export function capturePortraits(field: HTMLElement): Portraits {
  const pictures = new Map<AnimalSlug, string>();
  const serializer = new XMLSerializer();
  for (const animal of field.querySelectorAll<HTMLElement>("[data-resident]")) {
    const art = animal.querySelector(".island-art svg")!;
    pictures.set(animal.dataset.resident as AnimalSlug,
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(serializer.serializeToString(art)));
  }
  return pictures;
}
export function PortraitIcon({ slug }: { slug: AnimalSlug }) {
  const image = useContext(BookArt)?.get(slug);
  const [fallback, setFallback] = useState(false);
  if (!image || fallback) return <Animal slug={slug}/>;
  return <svg aria-hidden="true" className="flat-illustration" viewBox="0 0 100 100">
    <image href={image} width="100" height="100" onError={() => setFallback(true)}/>
  </svg>;
}

export function ToyIcon({ id }: { id: Activity }) {
  if (id === "fall") return <svg aria-hidden="true" viewBox="0 0 50 48" strokeLinejoin="round" strokeWidth="2">
    <path d="M4 21L25 5L46 21L36 37H14Z" fill="#ffd858" stroke="#b66f27" />
    <path d="M1 17L36 36H14Z" fill="#ff6f53" stroke="#b04c31" />
    <path d="M49 17L14 37H36Z" fill="#fffcef" stroke="#ae7135" />
    <path d="M4 41Q10 44 18 41T32 41T46 41" stroke="#26b4d5" strokeWidth="4" fill="none" />
  </svg>;
  if (id === "shade") return <svg aria-hidden="true" viewBox="0 0 50 48">
    <g transform="rotate(14 25 25)">
      <path d="M25 8V42" strokeWidth="4" stroke="#ad6228" strokeLinecap="round"/>
      <path d="M2 23Q25-14 48 23Q43 29 37 23Q31 29 25 23Q19 29 13 23Q8 29 2 23Z" fill="#ff6550" stroke="#a73324" strokeWidth="2"/>
      <path d="M12 23Q15 11 25 5Q20 15 20 25L25 22L31 25Q31 12 25 5Q36 14 37 23L32 25" fill="#fff6dc" />
    </g>
  </svg>;
  if (id === "sail" || id === "ocean") return <svg aria-hidden="true" viewBox="0 0 50 48" strokeLinejoin="round" strokeWidth="2">
    <path d="M25 2V35" stroke="#c67533" strokeWidth="3.5"/>
    <path d="M22 5Q9 16 5 29H22Z" fill={id === "sail" ? "#ff6951" : "#9171f6"} stroke={id === "sail" ? "#bc4434" : "#6c45bd"}/>
    <path d="M28 9Q42 19 45 29H28Z" fill="#fbfdf4" stroke="#2594bc"/>
    <path d="M3 34H47L36 43H14Z" fill="#e7893a" stroke="#a95720"/>
  </svg>;
  if (id === "lotus" || id === "bloom" || id === "bud") {
    return <svg aria-hidden="true" viewBox="0 0 50 48">
      <path d="M24 41Q3 45 1 31Q18 28 25 36Q35 26 49 31Q46 45 24 41" fill="#38af72" stroke="#2c8663" strokeWidth="2"/>
      {[-2,-1,0,1,2].map(n => <path key={n} d="M25 36Q7 26 25 3Q43 26 25 36"
        fill={id === "bud" ? n%2 ? "#ff8836" : "#ffc549" : n%2 ? "#ff6998" : "#ffb5c8"}
        stroke={id === "bud" ? "#ce6228" : "#cd4474"} strokeWidth="1.7"
        transform={`rotate(${n * (id === "bud" ? 10 : id === "lotus" ? 29 : 37)} 25 35)`} />)}
      <ellipse cx="25" cy="34" rx="9" ry="4" fill="#ffdd54"/>
    </svg>;
  }
  if (id === "bell") return <svg aria-hidden="true" viewBox="0 0 50 48" stroke="#ac5c27" strokeWidth="2.5">
    <circle cx="25" cy="38" r="6" fill="#ec7b34"/><circle cx="25" cy="8" r="5" fill="#ffbd3f"/>
    <path d="M6 33Q11 29 11 22C11 4 39 4 39 22Q39 29 44 33Q47 39 25 39Q3 39 6 33Z" fill="#ffc831"/>
    <path d="M17 24Q17 17 22 16" strokeLinecap="round" stroke="#fff9c7" strokeWidth="4"/>
  </svg>;
  if (id === "mill") return <svg aria-hidden="true" viewBox="0 0 50 48">
    {[0,90,180,270].map(a => <g key={a} transform={`rotate(${a} 25 24)`}>
      <path d="M25 24L10 5L18 1L26 23Z" fill="#ff7452" stroke="#aa4a33" strokeWidth="2"/>
      <path d="M17 13L13 6L17 4L20 11Z" fill="#fffadb"/>
    </g>)}
    <circle cx="25" cy="24" r="6" fill="#ffcf4e" stroke="#ac5c27" strokeWidth="2"/>
  </svg>;
  const art = { bamboo: "panda", apple: "horse", ball: "dog", banana: "monkey" } as const;
  return <GiftArt slug={art[id]}/>;
}

const friends: Record<Exclude<StoryId, Activity | "trail">, [AnimalSlug, AnimalSlug]> = {
  parade: ["duck", "goose"], race: ["horse", "sheep"], visit: ["bird", "bear"],
  river: ["turtle", "fish"], echo: ["lion", "elephant"],
};

export function PlayIcon({ id }: { id: Discovery }) {
  if (id === "trail" || id === "bubbles") return <Picture id={id}/>;
  return isActivity(id) ? <ToyIcon id={id}/> : <Animal slug={friends[id][0]}/>;
}

function SeaLife({ crab }: { crab: boolean }) {
  return crab ? <svg aria-hidden="true" viewBox="0 0 100 90" strokeWidth="3" stroke="#ac3f2d" strokeLinejoin="round">
    {[-1, 1].map(s => <g key={s} transform={s < 0 ? "translate(100 0) scale(-1 1)" : undefined}>
      <path d="M29 57Q10 63 10 76M29 65Q18 72 19 81M28 51L13 33" fill="none" strokeWidth="6" strokeLinecap="round"/>
      <path d="M22 41Q0 48 2 18L15 26L19 13Q35 27 22 41Z" fill="#ff6547"/>
    </g>)}
    <ellipse cx="50" cy="57" rx="33" ry="22" fill="#ff694e"/>
    {[37,63].map(x => <g key={x}><circle cx={x} cy="38" r="11" fill="#fff"/><circle cx={x} cy="39" r="5.7" stroke="none" fill="#462630"/></g>)}
    <path d="M39 55Q50 70 61 55Z" fill="#fff5e3"/>
  </svg> : <svg viewBox="0 0 100 90" aria-hidden="true" strokeLinejoin="round" stroke="#286aa4" strokeWidth="3">
    <path d="M82 64Q77 32 50 24L61 12Q43 7 35 23Q12 22 12 44L2 50Q3 61 24 60C40 68 50 61 57 50Q69 50 78 68Q65 67 65 82L81 75L96 80Q96 65 82 64Z" fill="#51c6ff"/>
    <path d="M6 55Q19 55 31 49Q47 39 58 49Q49 67 21 59Z" stroke="none" fill="#f8ffff"/>
    <path d="M38 50Q38 70 58 67Q46 58 50 51" fill="#45a8eb"/>
    <circle cx="25" cy="38" r="6" fill="#22375c" stroke="none"/><circle cx="23" cy="36" r="2.3" fill="white" stroke="none"/>
  </svg>;
}
function Picture({ id }: { id: Discovery }) {
  if (id === "trail") return <svg viewBox="0 0 100 90" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 67Q21 81 33 71T54 64" stroke="#359a67" strokeWidth="5" fill="none"/>
    {[0, 1].map(i => <g key={i} transform={i ? "translate(36 54)" : "translate(14 39)"}>
      <path d="M0 5V21" stroke="#3d9865" strokeWidth="4"/>
      {[0,72,144,216,288].map(angle => <circle key={angle} cy="-7" r="5.5"
        transform={`rotate(${angle})`} fill={i ? "#ff7655" : "#fa5595"} />)}
      <circle r="5" fill="#fff75e"/>
    </g>)}
    <g transform="translate(71 39) rotate(34)" stroke="#923e29" strokeWidth="3">
      <path d="M-12-28Q0-40 12-28V15L0 35L-12 15Z" fill="#ffc431"/>
      <path d="M-12 14H12L0 35Z" fill="#ffe5ab"/>
      <path d="M-5 27H5L0 35Z" fill="#763123"/>
      <path d="M-12-16V-28Q0-40 12-28V-16Z" fill="#fa7477"/>
      <path d="M-5-9V7" stroke="#fff9bc" strokeWidth="4"/>
    </g>
  </svg>;
  if (id === "bubbles") return <svg aria-hidden="true" viewBox="0 0 100 90">
    {[[33,52,28],[71,29,20],[78,69,12]].map(([x,y,r]) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${r/26})`}>
        <circle r="26" fill="#86dcfa" stroke="#2d96bd" strokeWidth="3"/>
        <path d="M-18-4Q-14-16-3-18" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round"/>
        <path d="M-13 14Q0 25 16 10" stroke="#ffbede" strokeWidth="6" fill="none"/>
        <circle cx="10" cy="-8" r="5" fill="#fff4aa"/>
      </g>)}
  </svg>;
  if (id === "sail") return <ToyIcon id="sail"/>;
  if (id === "ocean" || id === "shade") return <><SeaLife crab={id === "shade"}/><ToyIcon id={id}/></>;
  if (isActivity(id)) return <><PortraitIcon slug={toys[id].slug}/><ToyIcon id={id}/></>;
  const [main, side] = friends[id];
  return <><PortraitIcon slug={main}/><PortraitIcon slug={side}/></>;
}

export function useStickers() {
  const [{ stamps, fresh }, setBook] = useState(() => ({ stamps: loadStickers(), fresh: false }));
  useEffect(() => {
    if (!fresh) return;
    saveStickers(stamps);
    const timer = setTimeout(() => setBook(current => current.stamps === stamps ? { stamps, fresh: false } : current), 2200);
    return () => clearTimeout(timer);
  }, [stamps, fresh]);
  const discover = (id: Discovery) => {
    setBook(previous => previous.stamps.has(id) ? previous : { stamps: new Set(previous.stamps).add(id), fresh: true });
  };
  return { stamps, discover, fresh };
}

function Sticker() {
  return <svg className="island-stamp" aria-hidden="true" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill="#fdb538" stroke="#fff9d4" strokeWidth="3"/>
    <path d="M20 6L24 15L34 16L27 23L29 33L20 28L11 33L13 23L6 16L16 15Z" fill="#fffdeb"/>
  </svg>;
}

export function StampCount({ count }: { count: number }) {
  return <span className="island-stamp-count" key={count}>
    <Sticker/>{count === discoveries.length ? "集齐啦" : count + "/" + discoveries.length}
  </span>;
}

export function BookTabs({ activities, choose, count }: { activities: boolean; choose: (value: boolean) => void; count: number }) {
  return <div role="group" aria-label="翻图鉴" className="island-tabs">
    <button type="button" aria-pressed={!activities} onClick={() => choose(false)}>
      <PortraitIcon slug="duck"/>找动物
    </button>
    <button type="button" aria-pressed={activities} onClick={() => choose(true)}>
      <ToyIcon id="mill"/><span>找玩法<small>{count}/{discoveries.length}</small></span>
    </button>
  </div>;
}

export function IslandBook({ stamps, play }: { stamps: Set<Discovery>; play: (id: Discovery) => void }) {
  return <div className="island-book" role="group" aria-label="选一个玩法">
    {discoveries.map(id => <button key={id} type="button" data-discovery={id}
      aria-label={discoveryLabel(id) + (stamps.has(id) ? "，玩过啦" : "")} onClick={() => play(id)}>
      <span className="island-picture" aria-hidden="true"><Picture id={id}/></span>
      <span>{discoveryLabel(id)}</span>
      {stamps.has(id) && <Sticker/>}
    </button>)}
  </div>;
}
