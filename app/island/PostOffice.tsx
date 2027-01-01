"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { animalProfiles, type AnimalSlug } from "../animalMotion";
import type { Cue } from "../play/games";
import prompts from "../play/prompts.json";
import { tapSlop } from "../play/touch";
import type { Say } from "../play/useClips";
import { Icon } from "../valley/ExplorerControls";
import { Animal } from "../zoo/AnimalZoo";
import { GiftArt } from "./GiftArt";
import { places, regions, type Region } from "./places";
import { loadJourney, presents, route, saveJourney, type Journey } from "./post";
import type { createIsland } from "./stage";

const names = new Map(Object.entries(animalProfiles).map(([name, data]) => [data.slug, name]));
const voice = (id: Cue) => [{ src: "/audio/play/" + id + ".wav" }];
type Phase = "away" | "carrying" | "delivered" | "letter";

export function usePostOffice(region: Region, say: Say, clear: () => void) {
  const [journey, setJourney] = useState(() => loadJourney("pond"));
  const [phase, setPhase] = useState<Phase>("away");
  const [help, setHelp] = useState(false);
  const stops = route(journey);
  const address = phase === "carrying" ? stops[journey.sent]
    : phase === "delivered" ? stops[journey.sent - 1] : null;
  const last = journey.sent === regions.length;
  const following = (): Journey => ({ start: journey.start, round: journey.round + 1, sent: 0 });
  function begin(next: Journey) {
    clear();
    setHelp(false);
    setJourney(next);
    const stop = route(next)[next.sent];
    setPhase(stop ? "carrying" : "letter");
    say(voice(stop ? presents[stop.slug].invite : "postLetter"));
  }
  function close() {
    if (phase === "letter") {
      const next = following();
      saveJourney(next);
      setJourney(next);
    }
    setPhase("away");
    clear();
  }
  function receive() {
    if (!address || phase !== "carrying") return;
    const next = { ...journey, sent: journey.sent + 1 };
    // Record the handoff itself, so closing the map during a reply is safe.
    saveJourney(next);
    setJourney(next);
    setPhase("delivered");
    say(voice(presents[address.slug].reply));
  }
  function assist() {
    if (phase !== "carrying" || !address) return;
    setHelp(true);
    say(voice(presents[address.slug].invite));
  }
  return {
    journey, stops, phase, last, address, help, receive, assist, close,
    active: phase !== "away",
    open: () => begin(journey.sent ? journey : { ...journey, start: region }),
    next: () => begin(journey),
    again() {
      const next = following();
      saveJourney(next);
      begin(next);
    },
    listen: (slug: AnimalSlug) => say(voice(presents[slug].reply)),
  };
}
type Post = ReturnType<typeof usePostOffice>;
type Stage = RefObject<ReturnType<typeof createIsland> | null>;

export function PostDoor({ post }: { post: Post }) {
  const label = post.last ? "看回信" : post.journey.sent ? "继续送" : "送礼物";
  return <button type="button" className="island-post" aria-label={label} onClick={post.open}>
    <GiftArt slug="box" /><span>{label}</span>
  </button>;
}

export function PostRoute({ post }: { post: Post }) {
  return <div className="post-route" role="group" aria-label={"小岛送礼，已送出" + post.journey.sent + "份礼物"}>
    {post.stops.map(({ area, slug }, i) => {
      const filled = post.journey.sent > i;
      return <span key={area} aria-current={slug === post.address?.slug ? "step" : undefined}
        className={filled ? "post-stamp filled" : "post-stamp"} aria-label={places[area].title}>
        {filled ? <Animal slug={slug} /> : slug === post.address?.slug ? <GiftArt slug={slug} /> :
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27C-9 9 9 0 16 10C23 0 41 9 16 27" fill="currentColor"/></svg>}
      </span>;
    })}
  </div>;
}

export function PostTray({ post, stage }: { post: Post; stage: Stage }) {
  const hold = useRef<{ id: number; x: number; y: number; button: HTMLButtonElement } | null>(null);
  const moved = useRef(false);
  const lastTap = useRef(-Infinity);
  useLayoutEffect(() => {
    function cancel() {
      if (!hold.current) return;
      delete hold.current.button.dataset.drag;
      hold.current = null;
      moved.current = true;
      stage.current?.dragGift();
    }
    function contact(e: globalThis.PointerEvent) {
      if (hold.current && hold.current.id !== e.pointerId) cancel();
      if (!(e.target instanceof Element && e.target.closest(".post-tray"))) lastTap.current = -Infinity;
    }
    window.addEventListener("pointerdown", contact, true);
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      window.removeEventListener("pointerdown", contact, true);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
      document.removeEventListener("visibilitychange", cancel);
    };
  }, [stage]);
  if (!post.address) return null;
  const { slug } = post.address;
  const name = names.get(slug);
  const sent = post.phase === "delivered";
  function down(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    moved.current = false;
    if (sent) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    hold.current = { id: e.pointerId, x: e.clientX, y: e.clientY, button: e.currentTarget };
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const p = hold.current;
    if (!p || p.id !== e.pointerId) return;
    if (!moved.current && Math.hypot(e.clientX - p.x, e.clientY - p.y) < tapSlop) return;
    moved.current = true;
    e.currentTarget.dataset.drag = "true";
    stage.current?.dragGift({ x: e.clientX, y: e.clientY });
  }
  function up(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerId !== hold.current?.id) return;
    if (e.type === "pointerup") move(e);
    hold.current = null;
    delete e.currentTarget.dataset.drag;
    if (!moved.current) return;
    if (e.type === "pointerup") stage.current?.dropGift({ x: e.clientX, y: e.clientY });
    else stage.current?.dragGift();
  }
  const label = sent ? post.last ? "收回信" : "下一份" : post.help ? "帮我送" : "送给" + name;
  return <footer className="post-footer">
    <button className="post-tray" type="button" data-sent={sent} aria-live="polite"
      aria-label={sent ? label : post.help ? "帮我送给" + name : presents[slug].name + "送给" + name + "，点这里看提示，也可以直接点动物"}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
      onKeyDown={e => { if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault(); }}
      onClick={e => {
        if (e.detail && moved.current) {
          moved.current = false;
          return;
        }
        // The same button changes meaning after a hint or a handoff. Treat
        // a burst of taps in that spot as a single request, never five gifts.
        if (e.detail) {
          const elapsed = e.timeStamp - lastTap.current;
          lastTap.current = e.timeStamp;
          if (elapsed < 360) return;
        }
        if (sent) post.next();
        else if (post.help) stage.current?.receive();
        else stage.current?.assist();
      }}>
      {sent ? <span className="post-tray-art"><Animal slug={slug} /></span> :
        <span className="post-tray-art"><GiftArt slug={slug} /></span>}
      <span className="post-instruction">
        <small>{sent ? name + "收到啦" : post.help ? "送给" + name : presents[slug].name + " · 点一点或拖一拖"}</small>
        <strong>{label}</strong>
      </span>
      {sent ? <Icon name="right" /> : <span className="post-friend"><Animal slug={slug} /></span>}
    </button>
  </footer>;
}

export function Letter({ post }: { post: Post }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reading, setReading] = useState<AnimalSlug>();
  useLayoutEffect(() => {
    const card = dialog.current!;
    card.showModal();
    return () => card.close();
  }, []);
  return <dialog ref={dialog} className="post-letter" aria-labelledby="island-letter-heading"
    onCancel={post.close}>
    <div className="post-paper">
      <button type="button" className="post-close" aria-label="收好回信，回到大地图" onClick={post.close}><Icon name="close" /></button>
      <div className="post-seal" aria-hidden="true">
        <svg viewBox="0 0 76 55" width="76" height="55" fill="none" stroke="#298478" strokeWidth="3" strokeLinecap="round">
          <path d="M4 14q9-5 18 0t18 0M4 24q9-5 18 0t18 0M4 34q9-5 18 0t18 0"/>
          <circle cx="50" cy="27" r="23"/><circle cx="50" cy="27" r="18" strokeDasharray="2 4"/>
          <path d="M49 38C29 21 43 14 49 22C58 14 69 24 49 38" fill="#ff7565" stroke="none"/>
        </svg>
      </div>
      <h2 id="island-letter-heading">动物岛的回信</h2>
      <p aria-live="polite">{reading ? prompts[presents[reading].reply] : "谢谢你的礼物！点点邮票看看吧"}</p>
      <div className="post-friends" role="group" aria-label="点朋友听回信">
        {post.stops.map(({slug}) => <button key={slug} type="button" className="post-souvenir"
          aria-current={reading === slug} aria-label={"听" + names.get(slug) + "的回信"}
          onClick={() => { setReading(slug); post.listen(slug); }}>
          <span><Animal slug={slug}/><GiftArt slug={slug} /></span>
          {names.get(slug)}
        </button>)}
      </div>
      <div className="post-replay">
        <button type="button" onClick={post.close}><Icon name="back"/>自由玩</button>
        <button type="button" onClick={post.again}><GiftArt slug="box" />再送一圈</button>
      </div>
    </div>
  </dialog>;
}
