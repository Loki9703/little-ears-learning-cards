"use client";

import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { createMapCamera } from "../island/camera";
import { spoken } from "../play/games";
import { useClips } from "../play/useClips";
import { Icon } from "../valley/ExplorerControls";
import { Friend } from "./Friends";
import { activityAt, discoveries, Discoveries, type Discovery } from "./Discoveries";
import { animals, grid, landmarks, passportKey, portrait, readVisits, shortcuts, startCamera, stops, views, zones,
  type Animal, type Species } from "./park";
import { background } from "./scenery";
import { fishFrame } from "./LakeFish";
import { greetingClips } from "./sounds";
import { wildlife } from "./wildlife";
import { behaviour, swims, within } from "./movement";
import { shuttle, type Ride } from "./tour";
import "./park.css";

function Bus() {
  return <svg viewBox="0 0 110 76" stroke="#623a26" strokeWidth="3.2" strokeLinejoin="round" aria-hidden="true">
    <ellipse cx="55" cy="66" rx="50" ry="7" stroke="none" fill="#5a3f2744"/>
    <path d="M8 51V25Q8 10 21 10H80Q94 10 95 34L104 42V57Q103 62 94 62H15Q8 62 8 51" fill="#ffbc2d"/>
    <path d="M12 39V23Q12 17 19 17H78Q87 17 90 39Z" fill="#aeeaf4"/>
    <path d="M31 17V39M52 17V39M72 17V39M9 46H76"/>
    <path d="M15 16Q8 1 24 5L29 11M71 11Q82 0 87 11L85 18" fill="#e8932b"/>
    <path d="M9 50H75L83 60H12Z" fill="#ff8c22" stroke="none"/>
    <path d="M16 52h5M43 52h6M57 52h2M93 47h3" strokeLinecap="round" strokeWidth="5"/>
    <ellipse cx="99" cy="55" rx="6" ry="5" fill="#fff1bc"/>
    {[28,80].map(x=><g key={x}><circle cx={x} cy="60" r="11" fill="#3d4052"/><circle cx={x} cy="60" r="5" fill="#fff7c9" stroke="none"/></g>)}
  </svg>;
}

function Atlas() {
  return <svg viewBox="0 0 40 38" fill="none" stroke="#266047" strokeWidth="2.1" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10L14 6L26 10L37 6V31L26 35L14 31L3 35Z" fill="#a7db62"/>
    <path d="M14 6V31L26 35V10Z" fill="#ffe299"/>
    <path d="M5 23L14 20L26 24L35 20" stroke="#fffcdd" strokeWidth="6"/>
    <path d="M5 23L14 20L26 24L35 20" stroke="#4bc3e0" strokeWidth="3"/>
    <path d="M20 22Q4 2 20 2Q36 2 20 22Z" fill="#ff7453" stroke="#b64422"/>
    <circle cx="20" cy="9" r="3" fill="#fff9de" stroke="none"/>
  </svg>;
}

function loadBook() {
  try { return readVisits(localStorage.getItem(passportKey)); } catch { return []; }
}

type Props = { speakerOn: boolean; onSound: () => void; onExit: () => void };

export default function Shangfangshan({ speakerOn, onSound, onExit }: Props) {
  const field = useRef<HTMLDivElement>(null);
  const residents = useRef<ReturnType<typeof wildlife>>(null);
  const bus = useRef<HTMLButtonElement>(null);
  const book = useRef<HTMLDialogElement>(null);
  const lesson = useRef<HTMLDivElement>(null);
  const camera = useRef<ReturnType<typeof createMapCamera>>(null);
  const nearby = useRef<typeof startCamera>(startCamera);
  const [overview,setOverview] = useState(false);
  const tour = useRef<ReturnType<typeof shuttle>>(null);
  const [selected, setSelected] = useState<Animal | null>(null);
  const [toy, setToy] = useState<Discovery>();
  const [visits, setVisits] = useState<Species[]>(loadBook);
  const [ride, setRide] = useState<Ride | null>(null);
  const [greeting, setGreeting] = useState(0);
  const { say, stop, speaker } = useClips(speakerOn);

  function release() {
    residents.current?.select(null);
    if (ride) tour.current?.stop();
    if (ride || selected || toy) stop();
    setSelected(null);
    setToy(undefined);
  }
  function greet(cue: Species | Discovery) {
    // Repeated taps on the same animal should start a fresh call, even
    // while its last introduction is still playing.
    if (selected?.cue === cue || toy === cue) stop();
    setGreeting(n => n + 1);
    say(greetingClips(cue));
  }
  function play(id: Discovery) {
    residents.current?.select(null);
    if (ride) tour.current?.stop();
    setSelected(null);
    setToy(id);
    if (id==="shanFish") residents.current?.swim();
    if (id==="shanCarousel") camera.current?.frame(s => ({
      ...discoveries[id],
      scale: Math.max(views.overview(s)*2,Math.min(1,Math.min(s.width,s.height)/490)),
    }));
    greet(id);
  }
  function visit(animal: Animal) {
    if (ride) tour.current?.stop();
    if (book.current?.open) {
      book.current.close();
      field.current?.focus({ preventScroll: true });
    }
    residents.current?.select(animal);
    setToy(undefined);
    setSelected(animal);
    greet(animal.cue);
    if (!visits.includes(animal.cue)) {
      const next = [...visits, animal.cue];
      setVisits(next);
      try { localStorage.setItem(passportKey, JSON.stringify(next)); } catch { /* in-memory album */ }
    }
  }
  // Only explicit navigation moves the map. Tapping or replaying a resident
  // should never disturb the view the child chose.
  function findAnimal(animal: Animal) {
    visit(animal);
    camera.current?.centerOn(animal);
  }
  function all() {
    if (!overview && camera.current) nearby.current = ride ? startCamera : camera.current.currentFrame();
    release();
    camera.current?.fit();
  }
  function toggleOverview() {
    if (!overview) return all();
    camera.current?.frame(selected ? portrait(selected) : toy==="shanFish" ? fishFrame : nearby.current);
  }
  function board() {
    residents.current?.select(null);
    setSelected(null);
    setToy(undefined);
    tour.current?.start();
  }
  function showBook() {
    tour.current?.pause(true);
    stop();
    residents.current?.pause(true);
    book.current?.showModal();
  }

  const onTap = useEffectEvent((point: { x: number; y: number }, a?: Animal) => {
    if (a) return visit(a);
    const spot = activityAt(point.x, point.y);
    if (spot) return play(spot);
    if (!ride && Math.hypot(point.x - stops[0].x, point.y - stops[0].y) < 95) return board();
    if (selected && within(selected,point)) return residents.current?.call(point);
    release();
    camera.current?.focus(point);
    const wave = field.current?.querySelector<HTMLElement>(".sf-ripple");
    if (wave) {
      wave.style.left = point.x + "px";
      wave.style.top = point.y + "px";
      wave.hidden = false;
      for (const animation of wave.getAnimations()) animation.currentTime = 0;
    }
  });
  const onPan = useEffectEvent(release);
  const escape = useEffectEvent(() => {
    if (ride || selected || toy) all();
    else onExit();
  });

  useLayoutEffect(() => {
    const element = field.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const cast = wildlife(element,reduced);
    residents.current = cast;
    const scene = background(element);
    const view = createMapCamera(element, reduced, (eye, screen, settled) => {
      const {scale} = eye;
      cast.view(eye,screen);
      scene.view(eye,screen,settled);
      const mode = scale < .17 ? "tiny" : scale < .47 ? "map" : "near";
      if (element.dataset.zoom !== mode) {
        element.dataset.zoom = mode;
      }
      const fit = scale === views.overview(screen);
      if (element.hasAttribute("data-fit") !== fit) {
        element.toggleAttribute("data-fit", fit);
        setOverview(fit);
      }
    }, (p, scale, target) => {
      const catchBubble = cast.catchAt(p,scale);
      if (catchBubble) return catchBubble;
      // A tall ear, outstretched leg or name can be outside the centre hit
      // circle. Treat those taps as part of the animal, not a map gesture.
      const button = target instanceof Element ? target.closest<HTMLElement>(".sf-animal") : null;
      const animal = cast.hit(p,scale) ?? (button && !activityAt(p.x,p.y)
        ? animals.find(a => a.cue===button.dataset.species) : undefined);
      return () => onTap(p,animal);
    }, views, () => onPan());
    camera.current = view;
    const trip = shuttle(view, bus.current!, reduced, setRide, i => say([spoken(stops[i].cue)]));
    tour.current = trip;
    element.focus({ preventScroll: true });
    const hide = () => { if (document.hidden) trip.pause(true); };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !book.current?.open && !e.defaultPrevented) escape();
    };
    document.addEventListener("visibilitychange", hide);
    document.addEventListener("keydown", key);
    return () => {
      trip.dispose();
      cast.dispose();
      scene.dispose();
      residents.current = null;
      view.dispose();
      camera.current = null;
      tour.current = null;
      document.removeEventListener("visibilitychange", hide);
      document.removeEventListener("keydown", key);
    };
  }, [say]);

  useLayoutEffect(() => { residents.current?.mute(!speakerOn); }, [speakerOn, say]);

  // Put the controls in the title's space if they would hide the animal
  // or cover the lower row of shortcuts on a short phone.
  useLayoutEffect(() => {
    const panel = lesson.current;
    const animal = field.current?.querySelector('.sf-animal[aria-pressed="true"]');
    if (!panel || !animal) return;
    const arrange = () => {
      panel.removeAttribute("data-top");
      const a = animal.getBoundingClientRect(), b = panel.getBoundingClientRect();
      const coversAnimal = !camera.current?.flying && a.bottom > b.top && a.top < b.bottom &&
        a.left < b.right && a.right > b.left;
      const shortcuts = overview && panel.closest(".sf-park")?.querySelector(".sf-jumps div:last-child");
      const coversShortcuts = shortcuts && shortcuts.getBoundingClientRect().bottom > b.top - 8;
      panel.toggleAttribute("data-top", coversAnimal || !!coversShortcuts);
    };
    arrange();
    window.addEventListener("resize", arrange);
    return () => window.removeEventListener("resize", arrange);
  }, [selected, overview]);

  return (
    <main className="sf-park" aria-label="上方山森林动物世界" data-riding={!!ride} data-paused={ride?.paused}>
      <audio hidden ref={speaker}/>
      <div ref={field} className="sf-field" tabIndex={-1} role="group"
        aria-label="拖动地图，双指缩放，点动物听介绍。也可以用方向键移动，按数字零看全园。">
        <div data-map-layer="">
          <canvas className="sf-base" aria-hidden="true"/>
          <canvas className="sf-detail" aria-hidden="true"/>
          {landmarks.map(([label,x,y,detail]) => <span className="sf-label" key={label} data-place={label} data-detail={detail}
            style={{ left: x*grid, top: y*grid }} aria-hidden="true">{label}</span>)}
          <i className="sf-ripple" hidden aria-hidden="true"/>
          <div className="sf-bubble" aria-hidden="true" hidden>
            <svg viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="33" fill="#90e9ffab" stroke="#fff" strokeWidth="4"/>
              <path d="M12 45Q41 83 68 42Q65 70 40 71Q14 68 12 45" fill="#fa96cf"/>
              <path d="M17 32Q24 14 44 14" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round"/>
              <circle cx="55" cy="22" r="4" fill="#fff"/>
              <path d="M40 23L44 35L56 40L44 44L40 57L36 44L24 40L36 35Z" fill="#fff39e"/>
            </svg>
            <svg viewBox="0 0 80 80">
              <path fill="#fc6389" stroke="#fff5d7" strokeWidth="3" d="M40 28C19 6-1 36 40 62Q82 35 61 23Q50 17 40 28"/>
              <path d="M5 18L14 23M40 3V11M73 19L66 24M12 61L17 56M66 58L73 63" stroke="#ffce47" strokeWidth="6" strokeLinecap="round"/>
            </svg>
          </div>
          <Discoveries current={toy} play={play} focus={id => camera.current?.centerOn(discoveries[id])} greeting={greeting}/>
          {animals.map(a => {
            const active = selected === a;
            const {floor} = behaviour[a.cue];
            return <button type="button" className="sf-animal" data-species={a.cue} key={a.cue}
              aria-label={a.name + "，" + a.zone} aria-pressed={active}
              style={{ left: a.x, top: a.y, width: a.size, height: a.size }}
              onFocus={e => { if (e.currentTarget.matches(":focus-visible")) camera.current?.centerOn(a); }}
              onClick={e => { if (e.detail === 0) visit(a); }}>
              <i aria-hidden="true" data-water={swims(a)} style={{top:floor/1.28+"%"}}/>
              <span style={{transformOrigin:"50% "+floor/1.28+"%"}}><Friend id={a.cue}/></span>
              {swims(a) && <svg viewBox="0 0 128 128" className="sf-wake" aria-hidden="true">
                <g className="sf-wavelet" transform="translate(0 0)">
                  <g transform={"translate(64 "+floor+")"}>
                    <path fill="#38b9cc75" d="M-51 0Q-39-5-12-1Q13 2 49-2Q47 13 0 12Q-40 11-51 0"/>
                    <path d="M-56 0Q-43-4-17 0T47-1M-30 6Q-5 12 33 6" stroke="#e2fffe" strokeWidth="2.6" fill="none" strokeLinecap="round"/>
                  </g>
                </g>
              </svg>}
              <b aria-hidden="true">{a.name}</b>
            </button>;
          })}
          <button type="button" ref={bus} aria-label="在主入口坐观光车" className="sf-shuttle" style={{left:stops[0].x,top:stops[0].y}}
            tabIndex={ride ? -1 : 0} onFocus={() => { if (!ride) camera.current?.focus(stops[0]); }}
            onClick={e=>{ if (!ride && e.detail === 0) board(); }}><Bus/></button>
        </div>
      </div>

      <header className="sf-header">
        <button type="button" aria-label="返回动物园" onClick={onExit}><Icon name="back"/></button>
        <h1>上方山森林动物世界</h1>
        <button type="button" aria-label={speakerOn ? "关闭声音" : "打开声音"} onClick={onSound}>
          <Icon name={speakerOn ? "volume" : "mute"}/>
        </button>
      </header>
      {!ride && <nav className="sf-jumps" aria-label="按展区找动物">
        {shortcuts.map(row => <div key={row[0]}>
          {row.map(id=>{
            const face = animals.find(a => a.cue === id)!;
            return <button type="button" key={id} onClick={()=>{
              release();
              camera.current?.focus(face);
              field.current?.focus({ preventScroll: true });
            }}><Friend id={face.cue}/>{face.zone}</button>;
          })}
        </div>)}
      </nav>}
      {!ride && <div className="sf-zoom">
        <button type="button" aria-label="放大地图" onClick={()=>{ release(); camera.current?.zoom(1.52); }}>+</button>
        <button type="button" aria-label="缩小地图" onClick={()=>{ release(); camera.current?.zoom(1/1.52); }}>−</button>
      </div>}

      <footer className="sf-footer">
        {selected && <div ref={lesson} className="sf-learn">
          <button type="button" aria-label={"再听一遍" + selected.name} onClick={()=>visit(selected)}>
            <Icon name={speakerOn ? "audio" : "mute"}/>
            <span aria-live="polite"><strong>{selected.name}</strong><small>{selected.line}</small></span>
          </button>
          <button type="button" className="sf-call" onClick={()=>residents.current?.call()}>
            <svg viewBox="0 0 36 32" width="26" height="24" fill="currentColor" aria-hidden="true">
              <ellipse cx="9" cy="9" rx="4" ry="5"/><ellipse cx="19" cy="6" rx="4" ry="5"/>
              <ellipse cx="28" cy="11" rx="4" ry="5"/><path d="M4 23Q18 3 31 24Q34 33 20 29Q1 34 4 23"/>
            </svg>
            {behaviour[selected.cue].label}
          </button>
          <button type="button" aria-label="下一只动物" onClick={() => findAnimal(animals[(animals.indexOf(selected)+1)%animals.length])}>
            <Icon name="right"/>
          </button>
        </div>}
        {ride ? <div className="sf-drive">
          <button type="button" onClick={all}>下车</button>
          <strong aria-live="polite">{ride.finished ? "到站啦" : stops[ride.index].name}</strong>
          {ride.finished ? <button type="button" onClick={board}>再坐一圈</button> : <>
            <button type="button" aria-label={ride.paused ? "继续乘车" : "暂停乘车"}
              onClick={()=>{ stop(); tour.current?.pause(!ride.paused); }}>
              <Icon name={ride.paused ? "play" : "pause"}/>
            </button>
            <button type="button" onClick={()=>tour.current?.next()}>下一站<Icon name="right"/></button>
          </>}
        </div> : <nav aria-label="探索动物园">
          <button type="button" onClick={toggleOverview} aria-label={overview?"返回近看":"查看全园"}>
            <Atlas/>{overview?"近看":"全园"}
          </button>
          <button type="button" className="sf-start" onClick={board}><Bus/>坐观光车</button>
          <button type="button" aria-haspopup="dialog" aria-label={`动物图鉴，已发现${visits.length}种，共${animals.length}种`} onClick={showBook}>
            <Friend id="shanPanda"/><span>图鉴<small>{visits.length}/{animals.length}</small></span>
          </button>
        </nav>}
      </footer>
      <dialog ref={book} onClose={()=>residents.current?.pause(false)} className="sf-book" aria-label="动物图鉴">
        <div className="sf-book-title">
          <h2>动物图鉴 <small>{visits.length} / {animals.length}</small></h2>
          <button type="button" aria-label="合上图鉴" onClick={()=>book.current?.close()}><Icon name="close"/></button>
        </div>
        <div className="sf-pages">
          {zones.map(zone=><section key={zone}>
            <h3>{zone}</h3>
            <div>{animals.filter(a=>a.zone === zone).map(a=><button type="button"
              key={a.cue} onClick={()=>findAnimal(a)} data-visited={visits.includes(a.cue)}
              aria-label={a.name + (visits.includes(a.cue) ? "，已见过" : "，去看看")}>
              <Friend id={a.cue}/>{a.name}
            </button>)}</div>
          </section>)}
          <p>参照苏州上方山森林动物世界绘制。道路和展区做了简化，动物位置以现场为准。</p>
        </div>
      </dialog>
    </main>
  );
}
