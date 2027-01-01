import { useLayoutEffect, useRef, useState } from "react";
import type { AnimalSlug } from "../animalMotion";
import { tapSlop } from "../play/touch";
import { Icon } from "../valley/ExplorerControls";
import { bindZooFigure } from "../zoo/figure";
import type { TrainState } from "./RainbowTrain";
import { names, type Photo } from "./railway";
import { Carriage, Engine, Star } from "./TrainArt";
import { greeting } from "./stories";
import { initialPosition } from "./world";
import "./album.css";

function Voyage({ photo }: { photo: Photo }) {
  const { night, weather } = photo;
  const snow = weather === "snow";
  return <svg aria-hidden="true" viewBox="0 0 640 338" className="rail-hills" preserveAspectRatio="none">
    <rect width="640" height="338" fill={night ? "#233c79" : weather === "rain" ? "#70b7de" : "#79d7f6"}/>
    {night ? <>
      <path d="M90 25C31 10 20 100 92 87Q43 60 90 25" fill="#fff3a2"/>
      {Array.from({ length: 27 }, (_, i) =>
        <circle key={i} cx={i * 137 % 630} cy={12 + i * 99 % 130} r={1 + i % 3} fill="#fffbba"/>)}
    </> : <circle cx="83" cy="67" r="39" fill="#ffe06a" stroke="#fff6b3" strokeWidth="8"/>}
    {["#ff8067","#ffaf52","#fff376","#a0ef8c","#89ccff","#caa5fc"].map((color, i) => {
      const r = 202 - i * 13;
      return <path key={i} d={`M${324-r} 247a${r} ${r} 0 0 1 ${2*r} 0`} fill="none" stroke={color} strokeWidth="14"/>;
    })}
    <g fill={night ? "#bbcbe9" : "#fffdf1"}>
      <path d="M-5 121Q8 86 56 98Q88 43 131 86Q180 77 199 121ZM463 92Q477 64 510 67Q541 22 581 64Q614 53 637 92Z"/>
      <path d="M250 157Q268 127 304 136Q336 101 368 131Q411 120 427 157Z"/>
    </g>
    <path d="M0 237L119 124L204 200L268 136L358 219L470 122L524 173L576 132L640 197V320H0Z" fill={night ? "#316484" : "#52b3a5"}/>
    <path d="M71 170L119 124L160 161L125 151L116 165L100 151M423 163L470 122L507 158L472 144L462 155L452 146" fill="#effffd"/>
    <path d="M0 211Q132 172 301 232Q485 160 640 207V338H0Z" fill={snow ? "#e5fbff" : night ? "#3d8366" : "#aede64"}/>
    <path d="M0 245Q155 194 320 243T640 238V338H0Z" fill={night ? "#48a3b7" : "#4fc4de"}/>
    <path d="M0 265H640V344H570A70 70 0 0 0 430 344H389A70 70 0 0 0 249 344H208A70 70 0 0 0 68 344H0Z" fill="#b56340"/>
    <path d="M0 261H640M0 273H640" stroke="#74412a" strokeWidth="7"/>
    {Array.from({ length: 28 }, (_, i) => <path key={i} d={`M${i*24} 267h18`} stroke="#ffc579" strokeWidth="9"/>)}
    {weather !== "clear" && Array.from({ length: 55 }, (_, i) =>
      <path key={i} d={`M${i*197%640} ${i*61%328}l${snow ? "0 .5" : "-4 12"}`}
        stroke="#fff" opacity=".8" strokeLinecap="round" strokeWidth={snow ? 4+i%5 : 3} />)}
  </svg>;
}

function PhotoFriend({ slug, index, nameIt }: { slug: AnimalSlug; index: number; nameIt: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const wave = useRef<() => void>(null);
  useLayoutEffect(() => {
    const svg = button.current!.querySelector<SVGSVGElement>(".rail-passenger svg")!;
    const figure = bindZooFigure(svg, slug);
    const position = { ...initialPosition(slug), direction: 1 as const };
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    figure.draw(0, null, position);
    wave.current = () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      function greet(now: number) {
        const t = reduced.matches ? .45 : Math.min(1, Math.max(0, (now - start) / 1700));
        figure.draw(t, greeting(slug, position, t), position);
        if (!reduced.matches && t < 1 && !document.hidden) frame = requestAnimationFrame(greet);
      }
      greet(start);
    };
    return () => { cancelAnimationFrame(frame); wave.current = null; };
  }, [slug]);
  return <button type="button" ref={button} aria-label={"和" + names.get(slug) + "打招呼"}
    onClick={() => { nameIt(); wave.current?.(); }}>
    <Carriage slug={slug} index={index}/>
  </button>;
}

export function TrainAlbum({ train }: { train: TrainState }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [reading, setReading] = useState<AnimalSlug>();
  const photo = train.photo!, page = train.page!, total = train.photos.length;
  const travel = train.complete ? "去合照" : train.ticket.stars.length ? "接着开" : "再开一圈";
  function flip(delta: number) {
    drag.current = null;
    if (document.activeElement?.closest(".rail-print")) dialog.current?.focus({ preventScroll: true });
    setReading(undefined);
    train.browse((page + total + delta) % total);
  }
  const leave = () => train.browse(null);
  useLayoutEffect(() => {
    const card = dialog.current!;
    card.showModal();
    return () => card.close();
  }, []);
  return <dialog ref={dialog} className="rail-album" aria-labelledby="rail-photo-title" onCancel={leave}
    onKeyDown={e => {
      if (total < 2 || e.altKey || e.ctrlKey || e.metaKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      flip(e.key === "ArrowLeft" ? -1 : 1);
    }}>
    <div className="rail-album-head">
      <h2 id="rail-photo-title">彩虹小火车</h2>
      <button type="button" aria-label="收好合照，回到车站" onClick={leave}><Icon name="close"/></button>
    </div>
    <div className="rail-print" key={page}
      onPointerDown={e => {
        drag.current = total > 1 && e.isPrimary && e.button === 0
          ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
      }}
      onPointerMove={e => {
        // Leave a short tap on the animal. Take over only once the finger
        // is deliberately swiping, so flipping never plays an animal clip.
        const start = drag.current;
        if (start?.id !== e.pointerId) return;
        if (!e.buttons) { drag.current = null; return; }
        if (Math.abs(e.clientX - start.x) > tapSlop &&
            !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => { drag.current = null; }}
      onPointerUp={e => {
        const start = drag.current;
        drag.current = null;
        if (start?.id !== e.pointerId) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.3)) flip(dx < 0 ? 1 : -1);
      }}>
      <Voyage photo={photo}/>
      <div className="rail-awards">{photo.stars.map(id => <Star key={id} id={id}/>)}</div>
      <div className="rail-portrait">
        {photo.crew.map((slug, i) => <PhotoFriend key={slug} slug={slug} index={photo.slots?.[i] ?? i} nameIt={() => {
          setReading(slug);
          train.listen(slug);
        }}/>)}
        <Engine/>
      </div>
    </div>
    <div className="rail-pages">
      {total > 1 && <button type="button" aria-label="上一张合照" onClick={() => flip(-1)}><Icon name="left"/></button>}
      <span aria-live="polite">{reading ? names.get(reading) + "来啦" : "点点好朋友"}{total > 1 && <small>{page+1} / {total}</small>}</span>
      {total > 1 && <button type="button" aria-label="下一张合照" onClick={() => flip(1)}><Icon name="right"/></button>}
    </div>
    <div className="rail-album-actions">
      <button type="button" onClick={train.close}><Icon name="back"/>自由玩</button>
      <button type="button" onClick={() => train.depart(photo)}><Engine/>{travel}</button>
    </div>
  </dialog>;
}
