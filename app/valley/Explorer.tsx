"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import type { AnimalSlug } from "../animalMotion";
import type { DinosaurSlug } from "../dinosaurMotion";
import { choices, cubActions, isCub } from "../zoo/cubs";
import { gooseActions, type GooseVisitor } from "../zoo/goose";
import { createValleyStage, type StageOptions } from "./stage";
import { actionLabel, playbook, type PlayAnimal } from "../zoo/playbook";
import type { PropHit } from "../zoo/play";
import ExplorerControls, { Icon, type Panel } from "./ExplorerControls";
import { pageSwipe } from "../play/touch";
import { useFamily } from "../play/useFamily";

type Card = { name: string; pinyin: string; sound: string; feature?: string; prompt: string };
type Press = { id: number; x: number; y: number; hit: boolean | GooseVisitor | PropHit; landmark: boolean };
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

type SceneProps = ExplorerProps & {
  species: "动物" | "恐龙";
  slug: AnimalSlug | DinosaurSlug;
  navigation?: ReactNode;
  onGreet?: () => void;
  action: string;
  audio: { description: string; caption: string; hint: string };
  children: ReactNode;
  thumbnail: (name: string) => ReactNode;
};

export function Explorer({ species, slug, navigation, onGreet, action, audio, children, thumbnail,
  items, index, speakerOn, lessonOn, playStage, player, onPlay, onStop, onSelect, onExit, onSound, onLesson }: SceneProps) {
  const zoo = species === "动物";
  const { sky } = useFamily();
  const flock = slug === "duck";
  const animal = zoo && slug !== "goose" ? slug as PlayAnimal : null;
  const title = zoo ? "动物园" : "恐龙谷";

  const root = useRef<HTMLElement>(null);
  const actions = useRef<HTMLDialogElement>(null);
  const stage = useRef<ReturnType<typeof createValleyStage> | null>(null);
  const gesture = useRef<Press | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const open = panel !== null;
  const [paused, setPaused] = useState(false);
  const item = items[index];
  const next = (amount: number) => onSelect((index + amount + items.length) % items.length);

  useEffect(() => {
    const scene = createValleyStage(root.current!, player);
    stage.current = scene;
    return () => { scene.dispose(); stage.current = null; };
  }, [player]);

  useEffect(() => { gesture.current = null; stage.current?.select(slug); }, [slug]);
  useEffect(() => { stage.current?.setSky(sky); }, [sky]);
  useEffect(() => { stage.current?.options({ paused, catalog: open, playStage }); }, [paused, open, playStage]);
  useEffect(() => {
    const dialog = actions.current;
    if (panel !== "actions" || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [panel]);

  const call = (point?: { x: number; y: number }) => {
    stage.current?.call(point);
    onPlay();
  };
  const tapActor = (point?: Press) => {
    // A dinosaur can answer without abandoning its current destination.
    // The name button still recalls it, including when sound is muted.
    if (!zoo) return speakerOn ? onPlay() : call(point);
    const hit = typeof point?.hit === "object" ? point.hit : undefined;
    // Props use the same action playlist but shouldn't speak for the animal.
    if (hit) onStop();
    else onGreet?.();
    if (slug === "goose") stage.current?.tapGoose(hit && !("index" in hit) ? hit : undefined);
    else stage.current?.tapAnimal(hit && "index" in hit ? hit : undefined);
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    const { clientX: x, clientY: y } = event;
    gesture.current = { id: event.pointerId, x, y, hit: stage.current?.hit(x, y) ?? false, landmark: !!stage.current?.landmark(x, y) };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const up = (event: PointerEvent<HTMLDivElement>) => {
    const point = gesture.current;
    if (!point || point.id !== event.pointerId) return;
    gesture.current = null;
    const dx = event.clientX - point.x;
    if (pageSwipe(dx, event.clientY - point.y, !!point.hit || point.landmark)) {
      next(dx < 0 ? 1 : -1);
    } else if (point.hit) {
      tapActor(point);
    } else {
      stage.current?.walk(point.landmark ? point.x : event.clientX, point.landmark ? point.y : event.clientY);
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
      data-frozen={paused || open}
      data-dinosaur={zoo ? undefined : slug} data-animal={zoo ? slug : undefined} data-reading={zoo && playStage ? true : undefined}>
      <div className="valley-field" onPointerDown={down} onPointerUp={up} onPointerCancel={event => {
        if (gesture.current?.id === event.pointerId) gesture.current = null;
      }}>
        <canvas className="valley-plane" aria-hidden="true" />
        {zoo && <canvas className="valley-plane zoo-landmarks" aria-hidden="true" />}
        <canvas className="valley-plane" aria-hidden="true" />
        <span className="valley-target" aria-hidden="true" />
        {zoo && <span className="zoo-guide" aria-hidden="true" hidden />}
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
        {zoo && <span id="zoo-play-hint" className="sr-only">{speakerOn && `点${item.name}听它打招呼。`}{animal
          ? (animal === "bee" ? "点大花让小蜜蜂采花蜜，" : "") +
            `点${playbook[animal].prop}让${item.name}${actionLabel(animal, playbook[animal].response)}，点下方的名字听声音`
          : "点蝴蝶让它飞回鹅嘴上，点下方的大白鹅名字听声音"}</span>}
        <canvas className="valley-effects" aria-hidden="true" />
        <canvas className="valley-plane" aria-hidden="true" />
      </div>

      <ExplorerControls {...{ species, title, navigation, thumbnail, panel, setPanel, paused, setPaused,
        callLabel, caption, items, index, speakerOn, lessonOn, playStage, onStop, onSelect, onExit, onSound, onLesson }}
        hint={audio.hint} onCall={() => call()}>
        {isCub(slug) ? <div className="valley-action cub-actions">
          {primary}
          <button type="button" aria-label={item.name + "的更多动作"} aria-haspopup="dialog"
            onClick={() => setPanel("actions")}><Icon name="right" /></button>
        </div> : primary}
        {flock && <button type="button" className="valley-action duck-dive" aria-label="小鸭的专属动作，潜水抓鱼"
          onClick={() => { onStop(); stage.current?.perform("dive"); }}>
          <Icon name="fish" />潜水抓鱼
        </button>}
      </ExplorerControls>

      {isCub(slug) && <dialog ref={actions} className="cub-choices" aria-label={item.name + "的动作"}
        onCancel={() => setPanel(null)}
        onClick={e => { if (e.target === e.currentTarget) setPanel(null); }}>
        <div>
          <div className="valley-title"><strong>{item.name}的动作</strong>
            <button type="button" aria-label="关闭动作选择" onClick={() => setPanel(null)}><Icon name="close" /></button>
          </div>
          <div className="cub-options">
            {choices[slug].map(key => <button type="button" key={key} onClick={() => {
              setPanel(null);
              onStop();
              stage.current?.perform(key);
            }}><span aria-hidden="true">{cubActions[key].icon}</span>{cubActions[key].label}</button>)}
          </div>
        </div>
      </dialog>}
    </main>
  );
}
