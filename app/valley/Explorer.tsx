"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import type { AnimalSlug } from "../animalMotion";
import type { DinosaurSlug } from "../dinosaurMotion";
import { choices, cubActions, isCub } from "../zoo/cubs";
import { gooseActions, type GooseVisitor } from "../zoo/goose";
import { createValleyStage, type StageOptions } from "./stage";
import { actionLabel, playbook, type PlayAnimal } from "../zoo/playbook";
import type { PropHit } from "../zoo/play";
import "./valley.css";

type Card = { name: string; pinyin: string; sound: string; feature?: string; prompt: string };
type Press = { x: number; y: number; hit: boolean | GooseVisitor | PropHit };
export type ExplorerProps = {
  items: Card[];
  index: number;
  speakerOn: boolean;
  lessonOn: boolean;
  playStage: StageOptions["playStage"];
  player: RefObject<HTMLAudioElement | null>;
  onPlay: () => void;
  onStop: () => void;
  onSelect: (index: number) => void;
  onExit?: () => void;
  onSound: () => void;
  onLesson: () => void;
};

const icons = {
  back: "M20 12H4m7-7-7 7 7 7",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  bulb: "M9 17v-1C9 13 5 13 5 8a7 7 0 0 1 14 0c0 5-4 5-4 8v1zM10 21h4",
  volume: "M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14",
  mute: "M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6",
  left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", close: "M5 5l14 14M19 5 5 19",
  audio: "M3 10v4M7.5 6v12M12 3v18M16.5 6v12M21 10v4",
  play: "M6 4L19 12 6 20Z", pause: "M8 5v14m8-14v14",
  sparkle: "M10 4Q9 12 2 13q7 1 8 8 1-7 8-8-7-1-8-9ZM19 2v6m-3-3h6",
  fish: "M2 12Q9 1 17 11L22 7V17L17 13Q9 23 2 12ZM7 11h.1M11 6l-1-3",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={name === "pause" ? 3.5 : 2.35} strokeLinecap="round" strokeLinejoin="round" fill={name === "play" ? "currentColor" : "none"}>
    <path d={icons[name]} />
  </svg>;
}

type SceneProps = ExplorerProps & {
  species: "动物" | "恐龙";
  slug: AnimalSlug | DinosaurSlug;
  navigation?: ReactNode;
  action: string;
  audio: { description: string; caption: string; hint: string };
  children: ReactNode;
  thumbnail: (name: string) => ReactNode;
};

export function Explorer({ species, slug, navigation, action, audio, children, thumbnail,
  items, index, speakerOn, lessonOn, playStage, player, onPlay, onStop, onSelect, onExit, onSound, onLesson }: SceneProps) {
  const zoo = species === "动物";
  const flock = slug === "duck";
  const animal = zoo && slug !== "goose" ? slug as PlayAnimal : null;
  const title = zoo ? "动物园" : "恐龙谷";

  const root = useRef<HTMLElement>(null);
  const catalog = useRef<HTMLDialogElement>(null);
  const actions = useRef<HTMLDialogElement>(null);
  const stage = useRef<ReturnType<typeof createValleyStage> | null>(null);
  const gesture = useRef<Press | null>(null);
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const item = items[index];
  const next = (amount: number) => onSelect((index + amount + items.length) % items.length);

  useEffect(() => {
    const scene = createValleyStage(root.current!, player);
    stage.current = scene;
    return () => { scene.dispose(); stage.current = null; };
  }, [player]);

  useEffect(() => { gesture.current = null; stage.current?.select(slug); }, [slug]);
  useEffect(() => { stage.current?.options({ paused, catalog: open, playStage }); }, [paused, open, playStage]);

  useEffect(() => {
    const dialog = catalog.current!;
    if (open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    } else dialog.close();
  }, [open]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (open || actions.current?.open || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape" && onExit) onExit();
      else if (event.key === "ArrowRight") onSelect((index + 1) % items.length);
      else if (event.key === "ArrowLeft") onSelect((index + items.length - 1) % items.length);
      else return;
      event.preventDefault();
    };
    const hide = () => { if (document.hidden) onStop(); };
    window.addEventListener("keydown", handleKey);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [open, index, items.length, onSelect, onExit, onStop]);

  const call = (point?: { x: number; y: number }) => {
    stage.current?.call(point);
    onPlay();
  };
  const tapActor = (point?: Press) => {
    if (!zoo) return call(point);
    onStop();
    const hit = typeof point?.hit === "object" ? point.hit : undefined;
    if (slug === "goose") stage.current?.tapGoose(hit && !("index" in hit) ? hit : undefined);
    else stage.current?.tapAnimal(hit && "index" in hit ? hit : undefined);
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    const { clientX: x, clientY: y } = event;
    gesture.current = { x, y, hit: stage.current?.hit(x, y) ?? false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const up = (event: PointerEvent<HTMLDivElement>) => {
    const point = gesture.current;
    if (!point || !event.isPrimary) return;
    gesture.current = null;
    const dx = event.clientX - point.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(event.clientY - point.y)) {
      next(dx < 0 ? 1 : -1);
    } else if (point.hit) {
      tapActor(point);
    } else {
      stage.current?.walk(event.clientX, event.clientY);
    }
  };

  const callLabel = speakerOn ? `听${item.name}的名字和${audio.description}${lessonOn ? (zoo ? "，再听小知识" : "，再听小故事") : ""}` : flock ? "让小鸭集合" : `让${item.name}靠近`;
  const caption = playStage === "sound" ? audio.caption + item.sound
    : playStage === "lesson" ? item.feature ?? item.prompt : item.pinyin;

  const primary = <button type="button" className={isCub(slug) ? "cub-main" : "valley-action"}
    aria-label={`${item.name}的专属动作，${action}`}
    aria-description={slug === "monkey" ? "点树让小猴子爬上去，点地面让它爬下来走过去"
      : slug === "panda" ? "点竹竿爬上去" : slug === "bear" ? "点大树爬树，点蜂蜜罐尝蜂蜜" : undefined}
    onClick={() => { onStop(); stage.current?.perform(); }}>
    <Icon name="sparkle" />{action}
  </button>;

  return (
    <main className={zoo ? "dino-valley zoo-world" : "dino-valley"} ref={root} aria-label={title}
      data-dinosaur={zoo ? undefined : slug} data-animal={zoo ? slug : undefined} data-reading={zoo && playStage ? true : undefined}>
      <div className="valley-field" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { gesture.current = null; }}>
        <canvas className="valley-plane" aria-hidden="true" />
        {zoo && <canvas className="valley-plane zoo-landmarks" aria-hidden="true" />}
        <canvas className="valley-plane" aria-hidden="true" />
        <span className="valley-target" aria-hidden="true" />
        <span className="valley-shadow" aria-hidden="true" />
        {zoo && <canvas className="zoo-props" aria-hidden="true" />}
        <button type="button" className="valley-actor"
          aria-label={slug === "goose" ? "点大白鹅，依次播放" + Object.values(gooseActions).map(a => a.label).join("、")
            : animal ? `点${item.name}，依次播放${playbook[animal].taps.map(a => actionLabel(animal, a)).join("、")}` : callLabel}
          aria-describedby={zoo ? "zoo-play-hint" : undefined}
          onClick={event => { if (event.detail === 0) tapActor(); }}>
          {children}
        </button>
        {flock && ["sky", "berry"].map(color => (
          <span key={color} className="valley-actor" data-scarf={color} aria-hidden="true">{children}</span>
        ))}
        {zoo && <span id="zoo-play-hint" className="sr-only">{animal
          ? `点${playbook[animal].prop}让${item.name}${actionLabel(animal, playbook[animal].response)}，点下方的名字听声音`
          : "点蝴蝶让它飞回鹅嘴上，点下方的大白鹅名字听声音"}</span>}
        <canvas className="valley-effects" aria-hidden="true" />
        <canvas className="valley-plane" aria-hidden="true" />
      </div>

      <header className="valley-header">
        <div>
          {onExit && <button type="button" aria-label="返回学习卡片" onClick={onExit}><Icon name="back" /></button>}
          <button type="button" className="valley-index" aria-label={`${species}图鉴，第 ${index + 1} 只，共 ${items.length} 只`} aria-haspopup="dialog" aria-expanded={open} onClick={() => { onStop(); setOpen(true); }}>
            <Icon name="grid" /><span>图鉴</span><small>{String(index + 1).padStart(2, "0")} / {items.length}</small>
          </button>
        </div>
        {navigation}
        <div>
          <button type="button" className="valley-lesson" aria-label={lessonOn ? "关闭小知识讲解" : "打开小知识讲解"} aria-pressed={lessonOn} onClick={onLesson}>
            <Icon name="bulb" /><span>讲解</span>
          </button>
          <button type="button" aria-label={speakerOn ? "关闭声音" : "打开声音"} onClick={onSound}><Icon name={speakerOn ? "volume" : "mute"} /></button>
        </div>
      </header>

      <footer className="valley-footer">
        <button type="button" className="valley-prev" aria-label={"上一只" + species} onClick={() => next(-1)}><Icon name="left" /></button>
        {isCub(slug) ? <div className="valley-action cub-actions">
          {primary}
          <button type="button" aria-label={item.name + "的更多动作"} aria-haspopup="dialog"
            onClick={() => actions.current?.showModal()}><Icon name="right" /></button>
        </div> : primary}
        {flock && <button type="button" className="valley-action duck-dive" aria-label="小鸭的专属动作，潜水抓鱼"
          onClick={() => { onStop(); stage.current?.perform("dive"); }}>
          <Icon name="fish" />潜水抓鱼
        </button>}
        <button type="button" className="valley-call" aria-label={callLabel + "，" + item.pinyin} onClick={() => call()}>
          <span className="valley-word" aria-live="polite">{playStage === "sound" && <span className="sr-only">{audio.hint}</span>}<strong>{item.name}</strong><small>{caption}</small></span>
          <span className="valley-play"><Icon name={playStage ? "audio" : "play"} /></span>
        </button>
        <button type="button" className="valley-auto" aria-pressed={!paused} onClick={() => setPaused(value => !value)}>
          <Icon name={paused ? "play" : "pause"} />{paused ? "继续探索" : "暂停探索"}
        </button>
        <button type="button" className="valley-next" aria-label={"下一只" + species} onClick={() => next(1)}><Icon name="right" /></button>
      </footer>

      {isCub(slug) && <dialog ref={actions} className="cub-choices" aria-label={item.name + "的动作"}
        onClick={e => { if (e.target === e.currentTarget) actions.current?.close(); }}>
        <div>
          <div className="valley-title"><strong>{item.name}的动作</strong>
            <button type="button" aria-label="关闭动作选择" onClick={() => actions.current?.close()}><Icon name="close" /></button>
          </div>
          <div className="cub-options">
            {choices[slug].map(key => <button type="button" key={key} onClick={() => {
              actions.current?.close();
              onStop();
              stage.current?.perform(key);
            }}><span aria-hidden="true">{cubActions[key].icon}</span>{cubActions[key].label}</button>)}
          </div>
        </div>
      </dialog>}
      <dialog className="valley-catalog" aria-label={species + "图鉴"} ref={catalog} onCancel={() => setOpen(false)}>
        <div className="valley-title"><strong>{species}图鉴</strong>
          {zoo && <a href="/credits" target="_blank" rel="noreferrer">内容来源与许可说明</a>}
          <button type="button" aria-label={"返回" + title} onClick={() => setOpen(false)}><Icon name="close" /></button>
        </div>
        {open && <div className="valley-choices">
          {items.map((entry, n) => (
            <button type="button" key={entry.name} aria-current={n === index} onClick={() => { onSelect(n); setOpen(false); }}>
              {thumbnail(entry.name)}{entry.name}
            </button>
          ))}
        </div>}
      </dialog>
    </main>
  );
}
