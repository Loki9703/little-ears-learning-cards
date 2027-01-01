"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { AnimalSlug } from "../animalMotion";
import type { Cue, Entry } from "../play/games";
import type { Say } from "../play/useClips";
import { useFamily } from "../play/useFamily";
import { Icon } from "../valley/ExplorerControls";
import { places, regions, type Region } from "./places";
import { carriages, loadRailway, names, saveRailway, seatFriend, seats, takePhoto, type Railway, type Ticket } from "./railway";
import { createRide } from "./ride";
import type { createIsland } from "./stage";
import { Carriage, Engine, SnapshotIcon, Star } from "./TrainArt";

const cue = (id: Cue) => ({ src: "/audio/play/" + id + ".wav" });
const whistle = { src: "/audio/effects/train.mp3", volume: .37, limit: 820 };
const arrivals: Record<Region, Cue> = {
  pond: "railPond", farm: "railFarm", garden: "railGarden", woods: "railWoods", plain: "railPlain",
};
type Scene = RefObject<ReturnType<typeof createIsland> | null>;

export function useTrain(stage: Scene, items: Entry[], say: Say, clear: () => void) {
  const { sky, weather } = useFamily();
  const [data, setData] = useState(loadRailway);
  const [active, setActive] = useState(false);
  const [fullHint, setFullHint] = useState(false);
  const [page, setPage] = useState<number | null>(null);
  // Multiple stars can be crossed before React paints a frame.
  const latest = useRef(data);
  const { ticket, photos } = data;
  const { crew, riding, stars } = ticket;
  const complete = stars.length === regions.length;
  const mode = !active ? null : riding ? "riding" as const : "boarding" as const;
  const photo = page === null ? null : photos[page];
  function save(next: Railway) {
    latest.current = next;
    setData(next);
    saveRailway(next);
  }
  function change(patch: Partial<Ticket>) {
    setFullHint(false);
    const current = latest.current;
    save({ ...current, ticket: { ...current.ticket, ...patch } });
  }
  function voice(slug: AnimalSlug) {
    const audio = items.find(a => a.name === names.get(slug))?.audio;
    return audio ? { src: audio, volume: .84 } : cue("railBoard");
  }
  function invite(slug: AnimalSlug, index?: number) {
    const current = latest.current.ticket;
    const passengers = current.crew;
    if (passengers.includes(slug)) return say([voice(slug)]);
    if (passengers.length >= seats) {
      setFullHint(true);
      return say([cue("railFull")]);
    }
    const next = seatFriend(current, slug, index);
    change(next);
    say(next.crew.length === seats ? [voice(slug), cue("railReady")] : [voice(slug)]);
  }
  function board(selected?: AnimalSlug) {
    clear();
    setActive(true);
    setFullHint(false);
    if (riding) say([cue(complete ? "railComplete" : "railAgain")]);
    else if (!crew.length && selected) invite(selected);
    else say([cue(crew.length === seats ? "railReady" : "railWelcome")]);
  }
  function seat(index: number) {
    const current = latest.current.ticket;
    const slug = carriages(current)[index];
    if (slug) {
      change(seatFriend(current, undefined, index));
      say([voice(slug)]);
    } else {
      const nearby = stage.current?.passenger();
      if (nearby) invite(nearby, index);
    }
  }
  function depart({ crew: friends, slots }: Pick<Ticket, "crew" | "slots"> = latest.current.ticket) {
    clear();
    setPage(null);
    const party = friends.length ? friends : [stage.current?.passenger() ?? "duck" as const];
    change({ crew: party, slots: friends.length ? slots : undefined, riding: true });
    say([whistle,
      cue(complete ? "railComplete" : ticket.round || stars.length ? "railAgain" : "railRide")]);
  }
  function collect(ids: Region[]) {
    const t = latest.current.ticket;
    if (!t.riding) return;
    const visited = [...new Set([...t.stars, ...ids])];
    if (visited.length === t.stars.length) return;
    change({ stars: visited });
    say([cue(visited.length === regions.length ? "railComplete" : arrivals[visited[visited.length - 1]])]);
  }
  function snapshot() {
    if (!complete) return;
    const night = sky === "night" || (sky === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    save(takePhoto(latest.current, night, weather));
    setPage(0);
    say([cue("railPhoto")]);
  }
  function browse(n: number | null) {
    clear();
    setPage(n);
  }
  function close() {
    clear();
    setPage(null);
    setActive(false);
  }
  function greet(slug?: AnimalSlug) {
    if (slug) return say([voice(slug)]);
    const last = latest.current.ticket.stars.at(-1);
    say(last ? [whistle, cue(arrivals[last])] : [whistle]);
  }
  return {
    mode, active, crew, photos, photo, page, ticket, complete, fullHint,
    invite, board, seat, depart, collect, snapshot, browse, close, greet,
    swap: () => { clear(); change({ riding: false }); say([cue("railWelcome")]); },
    listen: (slug: AnimalSlug) => say([voice(slug)]),
  };
}
export type TrainState = ReturnType<typeof useTrain>;

export function TrainDoor({ train, selected }: { train: TrainState; selected?: AnimalSlug }) {
  return <button type="button" className="island-train" aria-label={train.ticket.riding ? "继续开彩虹小火车" : "开彩虹小火车"}
    onClick={() => train.board(selected)}>
    <Engine/><span>{train.ticket.riding ? "继续开" : "开火车"}</span>
  </button>;
}

function BoardingSeat({ train, index }: { train: TrainState; index: number }) {
  const seat = useRef<HTMLButtonElement>(null);
  const slug = carriages(train.ticket)[index];
  const previous = useRef(slug);
  useLayoutEffect(() => {
    const arrived = slug && !previous.current;
    previous.current = slug;
    if (!arrived || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rider = seat.current?.querySelector<HTMLElement>(".rail-passenger");
    const animal = seat.current?.closest("main")?.querySelector<HTMLElement>(`[data-resident="${slug}"]`);
    if (!animal || !rider || !rider.animate) return;
    const to = rider.getBoundingClientRect(), from = animal.getBoundingClientRect();
    const x = from.left + from.width / 2, y = from.top + from.height / 2;
    if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) return;
    const dx = x - to.left - to.width / 2, dy = y - to.top - to.height / 2;
    const animation = rider.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${Math.min(2, from.width / to.width)})` },
      { transform: `translate(${dx * .58}px,${dy * .63 - 60}px) scale(1.4) rotate(-10deg)`, offset: .43 },
      { transform: "translateY(2px)", offset: .88 }, { transform: "none" },
    ], { duration: 610, easing: "ease-in-out" });
    return () => animation.cancel();
  }, [slug]);
  return <button ref={seat} type="button" className="rail-place"
    aria-label={slug ? `请${names.get(slug)}下车` : "邀请附近的朋友上车"} onClick={() => train.seat(index)}>
    <Carriage slug={slug} index={index}/>
  </button>;
}

export function Platform({ train, showGuide }: { train: TrainState; showGuide: boolean }) {
  const full = train.crew.length === seats;
  return <footer className="rail-platform">
    <div className="rail-line" data-swap={train.fullHint || undefined}>
      <span className="rail-sign" aria-live="polite">{train.fullHint ? "坐满啦，点车厢换伙伴" : full ? "坐好啦，点车头出发" : train.crew.length
        ? "再选朋友，或点车头出发" : "点小动物上车"}</span>
      {Array.from({ length: seats }, (_, i) => <BoardingSeat key={i} train={train} index={i}/>)}
      <button type="button" className="rail-start" aria-label="开火车出发" data-ready={showGuide && !!train.crew.length}
        onClick={() => train.depart()}>
        <Engine/><span>出发<Icon name="right"/></span>
      </button>
    </div>
  </footer>;
}

export function Progress({ train }: { train: TrainState }) {
  return <div className="rail-progress" role="status" aria-live="polite">
    <span className="sr-only">收集了{train.ticket.stars.length}颗星星，共五颗</span>
    {regions.map(id => <Star key={id} id={id} small empty={!train.ticket.stars.includes(id)} />)}
  </div>;
}

export function TrainRide({ train, paused, dialog }: { train: TrainState; paused: boolean; dialog: boolean }) {
  const { baby } = useFamily();
  const field = useRef<HTMLDivElement>(null);
  const ride = useRef<ReturnType<typeof createRide> | null>(null);
  const [first] = useState(train.ticket);
  const { complete, ticket } = train;
  useLayoutEffect(() => {
    const game = createRide(field.current!, first);
    ride.current = game;
    field.current?.focus({ preventScroll: true });
    return () => {
      game.dispose();
      ride.current = null;
    };
  }, [first]);
  useLayoutEffect(() => {
    ride.current?.configure({ paused, dialog, baby, collect: train.collect, greet: train.greet });
  });
  const lastStop = ticket.stars.at(-1);
  return <>
    <div ref={field} className="rail-field" tabIndex={-1} role="group"
      aria-label="点星星开火车，或用手画轨道。也可以用方向键。">
      <canvas aria-hidden="true" />
      {regions.map(id => <button type="button" key={id} data-station={id} hidden={ticket.stars.includes(id)}
        aria-label={"开去" + places[id].title + "摘星星"} onClick={e => { if (!e.detail) ride.current?.visit(id); }}>
        <Star id={id} />
      </button>)}
      <button type="button" className="rail-part" aria-label="点车头鸣笛"
        onClick={e => { if (!e.detail) ride.current?.salute(0); }}><Engine/></button>
      {ticket.crew.map((slug, index) => <button type="button" className="rail-part" key={slug}
        aria-label={"和" + names.get(slug) + "打招呼"} onClick={e => { if (!e.detail) ride.current?.salute(index + 1); }}>
        <Carriage index={ticket.slots?.[index] ?? index} slug={slug}/>
      </button>)}
      <span className="rail-speech" role="status" />
    </div>
    <footer className="rail-controls">
      <button type="button" className="rail-swap" onClick={train.swap}><Icon name="back"/>换伙伴</button>
      <button type="button" className="rail-go" data-guide={complete && baby && !paused && !dialog || undefined}
        onClick={() => complete ? train.snapshot() : ride.current?.visit()}>
        {complete ? <><SnapshotIcon/>拍合照</> : <><Engine/>{lastStop ? "下一颗" : "去摘星"}</>}
      </button>
      <button type="button" className="rail-arrival" onClick={() => ride.current?.salute(0)}
        aria-label={lastStop ? "鸣笛，再听一遍" + places[lastStop].title : "鸣笛"}>
        <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" strokeLinecap="round" strokeWidth="2.2">
          <path d="M8 16L12 25H7L4 16" fill="#e46141" stroke="#a84125"/>
          <path d="M8 10L18 5V23L8 18H4Q1 18 1 14Q1 10 4 10Z" fill="#ffba35" stroke="#9a632a"/>
          <path d="M21 11Q24 14 21 17M24 8Q30 14 24 20" stroke="#167b94"/>
        </svg>
        <span aria-live="polite">{lastStop ? places[lastStop].title : "鸣笛"}</span>
      </button>
    </footer>
  </>;
}
