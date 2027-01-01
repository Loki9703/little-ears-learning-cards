import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { AnimalSlug } from "../animalMotion";
import type { Cue, Entry } from "../play/games";
import type { Say } from "../play/useClips";
import { Icon } from "../valley/ExplorerControls";
import { PortraitIcon } from "./IslandBook";
import { BallArt, Medal } from "./RelayArt";
import { createPitch } from "./pitch";
import { places, regions, type Region } from "./places";
import { friends } from "./post";
import { names } from "./railway";
import { homeTeam, loadRelay, nextCourt, saveRelay, team, type Court } from "./relay";
import type { createIsland } from "./stage";
import "./relay.css";

type Stage = RefObject<ReturnType<typeof createIsland> | null>;
type Round = { area: Region; first?: AnimalSlug; show?: boolean; take?: number };
const voice = (id: Cue) => ({ src: "/audio/play/" + id + ".wav" });

export function useRelay(stage: Stage, items: Entry[], say: Say, clear: () => void) {
  const pitchRef = useRef<ReturnType<typeof createPitch> | null>(null);
  const [order, setOrder] = useState(loadRelay);
  const latest = useRef(order);
  const [round, setRound] = useState<Round | null>(null);
  const [recipient, setRecipient] = useState<AnimalSlug>();
  const [finished, setFinished] = useState(false);
  const area = round?.area ?? "pond";
  const court: Court | null = !round ? null : round.show ? "all" : area;
  const group = friends[area];
  const missing = group.filter(id => !order.includes(id));
  const next = nextCourt(area, order);
  const ready = order.length > 1;
  const complete = order.length === team.length;
  function play(area: Region, first?: AnimalSlug) {
    clear();
    setRecipient(undefined);
    setFinished(false);
    setRound({ area, first });
    if (!first && !round?.show) say([voice(round ? "relayLine" : "relayHello")]);
  }
  function show() {
    clear();
    setRecipient(undefined);
    setFinished(false);
    setRound({ area, show: true, take: (round?.take ?? 0) + 1 });
    say([voice("relayShow")]);
  }
  function back() {
    if (round?.show) return play(area);
    clear();
    setRound(null);
  }
  function receive(id: AnimalSlug, last: boolean) {
    setRecipient(id);
    if (round?.show) return last;
    const current = latest.current;
    const fresh = !current.includes(id);
    const order = fresh ? [...current, id] : current;
    if (fresh) {
      latest.current = order;
      saveRelay(order);
      setOrder(order);
    }
    const groupDone = fresh && friends[homeTeam(id)].every(slug => order.includes(slug));
    const allDone = groupDone && order.length === team.length;
    const name = items.find(item => item.name === names.get(id))?.audio;
    if (last) {
      if (groupDone) say([voice(allDone ? "relayAll" : "relayTeam")]);
      else if (name) say([{ src: name }]);
    }
    return groupDone;
  }
  function onFinish() {
    setFinished(true);
    say([voice("relayBravo")]);
  }
  function send(id: AnimalSlug) { pitchRef.current?.send(id); }
  return {
    stage, pitchRef, court, area, order, group, missing, complete, ready, next, round, recipient, finished,
    play, show, send, receive, back, onFinish,
    start: (area: Region, first?: AnimalSlug) => play(first ? homeTeam(first) : area, first),
    close: () => { clear(); setRound(null); },
  };
}

type Relay = ReturnType<typeof useRelay>;

export function RelayDoor({ open, complete }: { open: () => void; complete: boolean }) {
  return <button type="button" className="island-relay" aria-label="玩彩球接力" onClick={open}>
    <BallArt/><span>传彩球</span>{complete && <i aria-hidden="true">★</i>}
  </button>;
}

export function RelayNav({ relay, guide }: { relay: Relay; guide: boolean }) {
  const { area, next, group, missing, ready, order, court, recipient, finished, complete } = relay;
  if (court === "all") {
    const count = recipient ? order.indexOf(recipient) + 1 : 0;
    return <div className="relay-score" role="status">
      <BallArt/><strong>{finished ? "接力成功" : recipient ? names.get(recipient) : "彩球接力"}</strong>
      <span>{count}/{order.length}</span>
    </div>;
  }
  const title = ready ? complete ? "全岛接力" : "看接力" : "帮我传";
  return <>
    <button type="button" className="relay-replay" data-guide={guide && complete || undefined}
      aria-label={title + "，已有" + order.length + "位朋友接过球"}
      onClick={ready ? relay.show : () => relay.send(missing[0])}>
      <BallArt court={area}/><span>{title}<small>{order.length} / {team.length}</small></span>
    </button>
    <button type="button" className="relay-next" aria-label={"去" + places[next].title + "传球"}
      data-guide={guide && !missing.length && !complete || undefined} onClick={() => relay.play(next)}>
      <span><small>{places[area].title} {group.length - missing.length}/{group.length}</small>去{places[next].title}</span>
      <Icon name="right"/>
    </button>
  </>;
}

function TeamBadges({ relay }: { relay: Relay }) {
  return <div className="relay-teams" role="group" aria-label="各地接球的朋友">
    {regions.map(area => {
      const group = friends[area];
      const n = group.filter(id => relay.order.includes(id)).length;
      const title = places[area].title;
      return <button type="button" key={area} onClick={() => relay.play(area)} data-team={area}
        data-done={n === group.length} aria-label={`去${title}传球，${group.length}位朋友中有${n}位接到球`}>
        <BallArt court={area}/><span>{title}</span>
        <i aria-hidden="true">{n === group.length ? "★" : n + "/" + group.length}</i>
      </button>;
    })}
  </div>;
}

type Props = {
  relay: Relay; paused: boolean; audible: boolean; dialog: boolean; baby: boolean; onPlay: () => void;
};

export function RelayField({ relay, paused, audible, dialog, baby, onPlay }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const { court, round, order, pitchRef, stage, receive, onFinish, recipient, missing, finished } = relay;
  const show = court === "all";
  const guide = baby && !dialog && !paused;
  const options = { court: court!, order, first: round?.first, paused, audible, dialog, receive, onPlay, onFinish };
  // The parent keys this surface by court and replay number. Refresh the
  // callbacks in place as each catch updates the portraits.
  useLayoutEffect(() => {
    if (!pitchRef.current) {
      pitchRef.current = createPitch(root.current!, stage.current!, options);
      root.current?.focus({ preventScroll: true });
    } else pitchRef.current.configure(options);
  });
  useLayoutEffect(() => () => {
    pitchRef.current?.dispose();
    pitchRef.current = null;
  }, [pitchRef]);
  return <>
    <div ref={root} className="relay-field" role="group" tabIndex={-1}
      aria-label={show ? "按第一次接球的顺序，看看朋友们传彩球。" : "点动物传球，或一笔划过几只动物。点球或按空格帮你传给下一位。"}>
      <canvas aria-hidden="true"/>
      <div className="relay-sprite" data-holder={recipient} aria-hidden="true"><BallArt court={court!}/></div>
      {show && <div className="relay-medal" aria-hidden="true">
        <Medal done={finished}/>
        {!finished && <span key={recipient}>{recipient ? <PortraitIcon slug={recipient}/> : <BallArt/>}</span>}
      </div>}
    </div>
    <footer className="relay-controls">
      {show ? <>
        <button type="button" className="relay-again" onClick={relay.show}><BallArt/>再看一次</button>
        <TeamBadges relay={relay}/>
        <button type="button" className="relay-return" data-guide={finished && guide || undefined}
          onClick={relay.back}>继续传<Icon name="right"/></button>
      </> : <>
        <span className="sr-only" role="status">{recipient && names.get(recipient) + "接到球啦"}</span>
        {relay.group.map(slug => <button type="button" key={slug} className="relay-friend" data-friend={slug}
          data-caught={order.includes(slug)} data-guide={guide && missing[0] === slug || undefined}
          aria-current={recipient === slug} aria-label={"传给" + names.get(slug) + (order.includes(slug) ? "，接过球啦" : "")}
          onClick={() => relay.send(slug)}>
          <PortraitIcon slug={slug}/>{names.get(slug)}
          {order.includes(slug) && <svg aria-hidden="true" className="relay-check" viewBox="0 0 28 28">
            <circle cx="14" cy="14" r="12" stroke="white" strokeWidth="2" fill="#13956a"/>
            <path d="M8 14L12 18L20 10" stroke="white" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>}
        </button>)}
      </>}
    </footer>
  </>;
}
