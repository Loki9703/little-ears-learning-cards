import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Cue, Entry } from "../play/games";
import type { Say } from "../play/useClips";
import { Icon } from "../valley/ExplorerControls";
import { PortraitIcon, ToyIcon } from "./IslandBook";
import { Chest, Gem, KiteArt } from "./KiteArt";
import { narration, places, regions, toys, type Region } from "./places";
import { names } from "./railway";
import type { createIsland } from "./stage";
import {
  chests, chestSize, clues, clueVoice, kites, landmark, loadCollection, nextHunt, progress,
  saveCollection, type Clue, type Hunt,
} from "./treasure";
import type { Point } from "./world";
import "./treasure.css";

const voice = (id: Cue) => ({ src: "/audio/play/" + id + ".wav" });
type Stage = RefObject<ReturnType<typeof createIsland> | null>;
type Session = Hunt & { origin?: Point };

export function useTreasure(stage: Stage, items: Entry[], say: Say, clear: () => void) {
  const [collection, setCollection] = useState(loadCollection);
  const [session, setSession] = useState<Session | null>(null);
  const area = session?.area ?? "pond";
  const { round, gems } = progress(collection[area]);
  const target = session?.target;
  function earn() {
    const next = { ...collection, [area]: collection[area] + 1 };
    saveCollection(next);
    setCollection(next);
  }
  function seek(to: Region) {
    clear();
    const { round, gems } = progress(collection[to]);
    const clue = clues(to, round)[gems] ?? null;
    setSession({ area: to, target: clue, hint: false, flying: false });
    say([voice(clue ? clueVoice(clue) : "kiteReady")]);
  }
  function close() {
    clear();
    setSession(null);
  }
  function launch(to: Region) {
    clear();
    setSession({ area: to, hint: false, target: null, flying: true });
    say([voice(kites[to].cue), voice("kiteSky")]);
  }
  function encounter(id: Clue, origin: Point) {
    if (!target || !session) return;
    const right = id === target;
    if (right) {
      earn();
      setSession({ ...session, target: null, hint: false, origin });
    } else {
      setSession({ ...session, hint: true });
    }
    // Let the scene finish speaking before inviting the child to open the chest.
    if (right && landmark(id)) {
      const story = voice(narration[id]);
      return say(gems === 2 ? [story, voice("kiteReady")] : [story]);
    }
    const audio = !landmark(id) && items.find(item => item.name === names.get(id))?.audio;
    say([...(audio ? [{ src: audio }] : []),
      voice(right ? gems === 2 ? "kiteReady" : "kiteGem" : clueVoice(target))]);
  }
  function help() {
    if (!session || !target) return;
    if (session.hint) return stage.current?.solve(target);
    setSession({ ...session, hint: true });
    stage.current?.showClue(target);
    say([voice("kiteHelp"), voice(clueVoice(target))]);
  }
  return {
    collection, session, area, gems, round, encounter, close, seek, help,
    flying: !!session?.flying, active: !!session,
    choose: (to: Region) => collection[to] >= 4 ? launch(to) : seek(to),
    repeat() {
      if (!target) return;
      stage.current?.showClue(target);
      say([voice(clueVoice(target))]);
    },
    advance() {
      if (gems < 3) return seek(area);
      earn();
      launch(area);
    },
    next: () => seek(nextHunt(collection, places[area].next)),
    celebrate: () => say([voice("kiteRainbow")]),
  };
}
type Treasure = ReturnType<typeof useTreasure>;

export function MapChest({ area, count }: { area: Region; count: number }) {
  const { x, y } = chests[area];
  const { round, gems } = progress(count);
  return <button type="button" data-chest={area} aria-label={places[area].title + "寻宝，" +
    (gems === 3 ? "打开宝箱" : gems ? "已找到" + gems + "颗宝石" : round ? "再玩一次" : "开始寻宝")}
    data-cue="kiteChest" className="treasure-crate" style={{
      left: x - chestSize/2, top: y - chestSize/2, width: chestSize, height: chestSize,
    }}>
    <Chest open={gems === 3}/>
    {gems > 0 ? <span className="chest-gems">{Array.from({ length: gems }, (_, i) => <Gem key={i} index={i}/>)}</span>
      : round > 0 && <KiteArt id={area}/>}
  </button>;
}

export function HuntDoor({ hunt, region }: { hunt: Treasure; region: Region }) {
  const area = nextHunt(hunt.collection, region);
  const { gems } = progress(hunt.collection[area]);
  return <button type="button" className="hunt-door" onClick={() => hunt.seek(area)}>
    <Chest/><span>{gems === 3 ? "开宝箱" : gems ? "继续寻宝" : "小岛寻宝"}</span>
  </button>;
}

export function KiteShelf({ hunt, region, close }: { hunt: Treasure; region: Region; close: () => void }) {
  const count = regions.filter(to => hunt.collection[to] >= 4).length;
  return <div className="kite-shelf" role="group" aria-label={"风筝收藏，已找到" + count + "只"}>
    <button type="button" className="shelf-hunt" onClick={() => {
      close();
      hunt.seek(nextHunt(hunt.collection, region));
    }}>
      <Chest/><span>寻宝<small>风筝 {count}/5</small></span>
    </button>
    {regions.map(to => {
      const { gems, round } = progress(hunt.collection[to]);
      return <button type="button" key={to} data-kite={to} data-owned={!!round}
        aria-label={round ? "放" + kites[to].name + "风筝" : "去" + places[to].title + "寻宝，已找到" + gems + "颗宝石"}
        onClick={() => { close(); hunt.choose(to); }}>
        <KiteArt id={to}/>{!round && <Chest/>}
      </button>;
    })}
  </div>;
}

export function HuntProgress({ hunt }: { hunt: Treasure }) {
  const slots = useRef<HTMLDivElement>(null);
  const { area, gems, session } = hunt;
  const origin = session?.origin;
  useLayoutEffect(() => {
    if (!origin || !slots.current || !gems || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = slots.current.querySelectorAll(".gem-slot")[gems - 1];
    if (!node?.animate) return;
    const r = node.getBoundingClientRect();
    const x = origin.x - r.x - r.width/2, y = origin.y - r.y - r.height/2;
    const animation = node.animate([
      { transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0 },
      { transform: `translate(${x}px,${y-25}px) scale(1.75)`, opacity: 1, offset: .2 },
      { transform: `translate(${x*.68+36}px,${y*.35}px) scale(1.5) rotate(-14deg)`, offset: .53 },
      { transform: "scale(1.24)", offset: .86 }, { transform: "none" },
    ], { duration: 780, easing: "ease-out" });
    return () => animation.cancel();
  }, [origin, gems]);
  return <div className="hunt-progress" ref={slots} role="status">
    {hunt.flying ? <><KiteArt id={area}/><strong>{kites[area].name}风筝</strong></> : <>
      <strong>{places[area].title}</strong>
      {[0,1,2].map(i => <span className="gem-slot" key={i}><Gem index={i} empty={gems <= i}/></span>)}
      <span className="sr-only">找到{gems}颗宝石，共三颗</span>
    </>}
  </div>;
}

export function HuntTray({ hunt, guide }: { hunt: Treasure; guide: boolean }) {
  const { gems, session } = hunt;
  const target = session?.target;
  return <footer className="hunt-tray">
    {target ? <>
      <button className="hunt-clue" type="button" data-clue={target} onClick={hunt.repeat}>
        <span className="hunt-picture">
          {landmark(target) ? <ToyIcon id={target}/> : <PortraitIcon slug={target}/>}
        </span>
        <strong aria-live="polite">{landmark(target) ? toys[target].label : "找找" + names.get(target)}</strong>
        <Icon name="sparkle"/>
      </button>
      <button className="hunt-help" type="button" onClick={hunt.help}>
        <Icon name="bulb"/>{session.hint ? "帮我找" : "提示"}
      </button>
    </> : <button type="button" className="hunt-next" data-guide={guide || undefined} onClick={hunt.advance}>
      {gems === 3 ? <><Chest open/>开宝箱</> : <><Gem index={gems-1}/>下一条线索</>}<Icon name="right"/>
    </button>}
  </footer>;
}
