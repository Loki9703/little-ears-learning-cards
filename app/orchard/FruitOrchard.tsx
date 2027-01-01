"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useChime } from "../valley/useChime";
import type { ExplorerProps } from "../valley/Explorer";
import ExplorerControls, { Icon, type Panel } from "../valley/ExplorerControls";
import PlaySymbols from "../town/Symbols";
import { FruitColors, Whole } from "./FruitArt";
import { gardenFor, orchardLayout, slots, type Point, type Slot } from "./garden";
import {
  actionText,
  drop,
  fresh,
  interact,
  nearPlate,
  running,
  tick,
  duration,
  resume,
  type Command,
  type Harvest,
} from "./harvest";
import Picnic, { type Drag } from "./Picnic";
import { gesture, grapeAt, strokeAt, tapStep, type Stroke } from "./gestures";
import { pageSwipe, tapSlop } from "../play/touch";
import { useFamily } from "../play/useFamily";
import { cardAudio } from "../cards/audio";
import "./orchard.css";

type Props = Omit<ExplorerProps, "player" | "onExit"> & { navigation: ReactNode };
type Press = Point & {
  id: number;
  hit?: string;
  moved: boolean;
  stroke?: Stroke;
  value: number;
  stamp: number;
  drag?: Drag;
};
const tunes: Partial<Record<Harvest["phase"], number[]>> = {
  pick: [740, 988],
  prepare: [659, 880],
  serve: [659, 784],
  happy: [523, 659, 784, 1047],
};

export default function FruitOrchard(props: Props) {
  const [paused, setPaused] = useState(false);
  return <Orchard key={props.items[props.index].name} {...props} paused={paused} setPaused={setPaused} />;
}

function Orchard(props: Props & { paused: boolean; setPaused: React.Dispatch<React.SetStateAction<boolean>> }) {
  const { items, index, paused, onSelect, onPlay, lessonOn, playStage, speakerOn } = props;
  const { baby, playing } = useFamily();
  const item = items[index],
    g = gardenFor(item.name);
  const [panel, setPanel] = useState<Panel>(null);
  const open = panel !== null;
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [game, setGame] = useState(() => fresh());
  const [drag, setDrag] = useState<Drag | null>(null);
  const [scrub, setScrub] = useState<number | null>(null);
  const [layout, setLayout] = useState(() => orchardLayout(g, 900, 600, 80, 500));
  const root = useRef<HTMLElement>(null);
  const press = useRef<Press | null>(null);
  const l = layout;
  const quiet = open || hidden || !!playStage;
  const enableAudio = useChime(speakerOn && !quiet, game.demo ? undefined : tunes[game.phase]);
  const discovering = game.phase === "ready" || game.phase === "serve" || game.plated;
  const narrated = useRef(false);
  const discovery = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (!discovering) {
      narrated.current = false;
      return;
    }
    if (game.demo) narrated.current = true;
    if (quiet || !speakerOn || narrated.current) return;
    const clip = discovery.current!;
    clip.volume = 0.83;
    const timer = window.setTimeout(() => {
      narrated.current = true;
      clip.currentTime = 0;
      void clip.play().catch(() => {});
    }, 170);
    return () => {
      clearTimeout(timer);
      clip.pause();
    };
  }, [discovering, game.demo, g.id, speakerOn, quiet]);

  useLayoutEffect(() => {
    const main = root.current!,
      header = main.querySelector("header")!,
      footer = main.querySelector("footer")!;
    const resize = () => {
      const box = main.getBoundingClientRect();
      setLayout(
        orchardLayout(
          g,
          box.width,
          box.height,
          header.getBoundingClientRect().bottom - box.top + 4,
          footer.getBoundingClientRect().top - box.top - 4,
        ),
      );
    };
    resize();
    const observer = new ResizeObserver(resize);
    for (const node of [main, header, footer]) observer.observe(node);
    return () => observer.disconnect();
  }, [g]);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduced(mq.matches);
    const visibility = () => setHidden(document.hidden);
    preference();
    visibility();
    mq.addEventListener("change", preference);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      mq.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  const frozen = open || hidden || !!drag || scrub !== null;
  const autoOff = paused || !!playStage || (baby && game.phase === "idle");
  const run = !frozen && running(game, autoOff, reduced);
  const idle = game.phase === "idle";
  useEffect(() => {
    if (!run) return;
    if (idle) {
      const timer = window.setTimeout(
        () => {
          setGame((prev) => (prev.phase === "idle" ? tick(prev, g, duration(prev, g), autoOff, reduced) : prev));
        },
        duration(fresh(), g) * 1000,
      );
      return () => window.clearTimeout(timer);
    }
    let frame = 0,
      last = performance.now();
    const play = (now: number) => {
      const dt = Math.min(0.075, (now - last) / 1000);
      if (dt >= 0.015) {
        last = now;
        setGame((prev) => (prev.phase === "idle" ? prev : tick(prev, g, dt, autoOff, reduced)));
      }
      frame = requestAnimationFrame(play);
    };
    frame = requestAnimationFrame(play);
    return () => cancelAnimationFrame(frame);
  }, [g, run, idle, autoOff, reduced]);

  const act = (cmd: Command) => {
    enableAudio();
    setGame((prev) => interact(prev, cmd));
  };
  const holdFrame = useRef(0);
  const cancel = () => {
    cancelAnimationFrame(holdFrame.current);
    press.current = null;
    setDrag(null);
    setScrub(null);
  };
  useEffect(() => () => cancelAnimationFrame(holdFrame.current), []);
  function localPoint(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - box.left) / l.scale, y: (event.clientY - box.top) / l.scale };
  }
  const relative = (pt: Point) => ({ x: (pt.x - l.bowl.x) / l.basket.s, y: (pt.y - l.bowl.y) / l.basket.s });
  function down(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    const point = localPoint(e);
    const hit = (e.target as Element).closest("button")?.dataset.hit ?? (nearPlate(point, l) ? "share" : undefined);
    const start = relative(point);
    const p: Press = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      hit,
      moved: false,
      stamp: e.timeStamp,
      value: game.work,
      stroke:
        hit === "next" && game.phase === "whole" ? { start, last: start, work: game.work, distance: 0 } : undefined,
    };
    press.current = p;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!p.stroke) return;
    enableAudio();
    setScrub(game.work);
    if (g.id === "lemon") {
      const squeeze = (now: number) => {
        if (!p.stroke || press.current !== p) return;
        p.value = strokeAt(g.id, p.stroke, start, now - p.stamp);
        setScrub(p.value);
        if (p.value < 1) holdFrame.current = requestAnimationFrame(squeeze);
      };
      holdFrame.current = requestAnimationFrame(squeeze);
    }
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    if (Math.hypot(p.x - e.clientX, p.y - e.clientY) < tapSlop && !p.moved) return;
    p.moved = true;
    const point = localPoint(e);
    if (p.stroke) {
      if (g.id === "grape") return;
      if (g.id === "lemon" && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 36) {
        finishStroke(p.value);
        cancel();
        return;
      }
      p.value = Math.max(p.value, strokeAt(g.id, p.stroke, relative(point), e.timeStamp - p.stamp));
      setScrub(p.value);
    } else if (p.hit && p.hit !== "share" && (p.hit !== "next" || game.phase === "ready")) {
      p.drag = {
        bite: p.hit === "next",
        slot: p.hit === "next" ? game.slot : (Number(p.hit) as Slot),
        point,
      };
      setDrag(p.drag);
    }
  }
  function finishStroke(amount: number, picked = game.picked) {
    setGame({
      ...game,
      phase: amount >= 0.999 ? "ready" : "whole",
      picked,
      work: amount,
      elapsed: 0,
      demo: false,
    });
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    if (Math.hypot(dx, dy) >= tapSlop) move(e);
    if (!press.current) return;
    cancel();
    if (!p.hit) {
      if (pageSwipe(dx, dy, false)) onSelect((index + items.length + (dx > 0 ? -1 : 1)) % items.length);
      return;
    }
    if (p.drag) {
      enableAudio();
      const { slot, point, bite } = p.drag;
      setGame((prev) => drop(prev, slot, point, l, bite));
    } else if (p.stroke) {
      if (baby && !p.moved && (g.id !== "lemon" || p.value === game.work || e.timeStamp - p.stamp < 350)) {
        const next = tapStep(g.id, game.work, p.stroke.start, game.picked);
        finishStroke(next.work, next.picked);
        return;
      }
      let picked = game.picked;
      if (g.id === "grape") {
        const i = grapeAt(p.stroke.start, picked);
        if (i < 0) return;
        picked = [...(picked ?? []), i];
        p.value = strokeAt(g.id, p.stroke, p.stroke.start, 0);
      }
      finishStroke(p.value, picked);
    } else if (!p.moved) act(p.hit === "next" || p.hit === "share" ? p.hit : (Number(p.hit) as Slot));
  }
  function hit(cmd: Command, label: string, pos: Point, w: number, h: number) {
    const style: CSSProperties = {
      left: pos.x * l.scale,
      top: pos.y * l.scale,
      width: w * l.scale + (typeof cmd === "number" ? 14 : 0),
      height: h * l.scale + (typeof cmd === "number" ? 14 : 0),
    };
    return (
      <button
        key={cmd}
        className="valley-actor is-loaded orchard-hit"
        style={style}
        type="button"
        data-hit={cmd}
        data-guide={
          (baby &&
            !game.demo &&
            !drag &&
            scrub === null &&
            ((idle && cmd === game.slot) ||
              (game.phase === "whole" && cmd === "next") ||
              (game.phase === "ready" && cmd === "share"))) ||
          undefined
        }
        aria-label={label}
        onClick={(e) => {
          if (e.detail) return;
          if (baby && game.phase === "whole" && cmd === "next") {
            const next = tapStep(g.id, game.work, { x: 0, y: 0 }, game.picked);
            finishStroke(next.work, next.picked);
          } else act(cmd);
        }}
      />
    );
  }
  const b = l.basket,
    r = l.bunny;
  const action = actionText(game, g, item.name);
  const caption = playStage === "sound" ? item.sound : playStage === "lesson" ? item.prompt : item.pinyin;
  const state: Harvest = scrub === null ? game : { ...game, work: scrub };
  const manualWait = !game.demo && !game.share && (game.phase === "whole" || game.phase === "ready");
  const playDemo = () => {
    props.setPaused(false);
    setGame((prev) => {
      if (reduced) return interact(prev, "share");
      return prev.phase === "idle" ? { ...interact(prev, "next"), demo: true } : resume(prev);
    });
  };
  const showFact = state.phase === "ready" || state.phase === "serve" || state.phase === "happy";
  const tallAction = game.phase === "whole" && game.work > 0 && ["pear", "lemon", "grape", "blueberry"].includes(g.id);
  const instruction = state.phase === "whole" ? gesture(g.id, state.work) : null;
  const signs = {
    up: "↑",
    down: "↓",
    across: "↔",
    open: "↔",
    turn: "↻",
    rub: "⇆",
    berries: "●",
    hold: "◉",
  };
  const noteBottom = l.h - Math.min(l.bottom - 4 / l.scale, b.y + 38 * b.s);
  return (
    <main
      className="dino-valley zoo-world orchard"
      aria-label="互动果园"
      data-fruit={g.id}
      data-frozen={paused || open || hidden}
      ref={root}
    >
      <h1 className="sr-only">小耳朵点点乐 · 互动果园 · {g.scene}</h1>
      <audio ref={discovery} src={cardAudio("/audio/discoveries/" + g.id + ".wav")} preload="none" hidden />
      <span className="sr-only">
        点水果或拖到篮子里，按提示动手做，点小兔一起摆盘。点名字听点读，左右滑动空地换水果。
      </span>
      <div
        className={"orchard-note" + (showFact ? " is-fact" : "")}
        role="status"
        style={{ left: showFact ? "50%" : b.x * l.scale, bottom: noteBottom * l.scale }}
      >
        {showFact
          ? g.discovery
          : instruction && (
              <>
                <span aria-hidden="true" className="orchard-direction">
                  {baby ? "👆" : signs[instruction[0]]}
                </span>
                {baby ? "点点" + item.name : instruction[1]}
              </>
            )}
      </div>
      {!playing && <PlaySymbols />}
      {!playing && <FruitColors />}
      <div
        className="valley-field orchard-field"
        aria-label={g.scene}
        data-phase={state.phase}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={(e) => {
          if (press.current?.id === e.pointerId) cancel();
        }}
      >
        <Picnic l={l} g={g} game={state} drag={drag} reduced={reduced} />
        {slots.map((i) =>
          game.phase !== "idle" && game.slot === i
            ? null
            : hit(i, "摘" + ["左边", "高处", "右边"][i] + "的" + item.name, l.spots[i], 98 * l.fs, 98 * l.fs),
        )}
        {hit(
          "next",
          item.name + "篮，" + action,
          { x: b.x, y: b.y - (tallAction ? 112 : 78) * b.s },
          180 * b.s,
          (tallAction ? 224 : 157) * b.s,
        )}
        {hit("share", "请小兔帮忙摆盘", { x: r.x - 6 * b.s, y: r.y - 64 * r.s }, 113 * r.s, 188 * r.s)}
      </div>
      <ExplorerControls
        {...props}
        species="水果"
        title="互动果园"
        panel={panel}
        setPanel={setPanel}
        onDemonstrate={(baby && idle) || manualWait || (paused && !game.demo && !idle) ? playDemo : undefined}
        hint="正在认识外形特征"
        caption={caption}
        onCall={() => (speakerOn ? onPlay() : act("next"))}
        callLabel={speakerOn ? `听${item.name}的名字和特征${lessonOn ? "，再听小知识" : ""}` : action}
        thumbnail={(name) => (
          <svg className="orchard-thumb" viewBox="-58 -59 116 111" aria-hidden="true">
            <Whole id={gardenFor(name).id} />
          </svg>
        )}
      >
        <button
          type="button"
          className="valley-action"
          aria-label={item.name + "的专属动作，" + action}
          disabled={game.phase === "serve" || game.phase === "happy"}
          onClick={() => act("next")}
        >
          <Icon name="sparkle" />
          {action}
        </button>
      </ExplorerControls>
    </main>
  );
}
