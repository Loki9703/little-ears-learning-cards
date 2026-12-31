"use client";

import { memo, useLayoutEffect, useRef, useState } from "react";
import { animalProfiles } from "../animalMotion";
import { useFamily } from "../play/useFamily";
import type { ExplorerProps } from "../valley/Explorer";
import ExplorerControls, { Icon, type Panel } from "../valley/ExplorerControls";
import { Animal } from "../zoo/AnimalZoo";
import { createIsland } from "./stage";
import { riverWindow } from "./river";
import { island } from "./scenery";
import { homes } from "./world";
import "./island.css";

export function MapIcon() {
  return (
    <svg viewBox="0 0 40 36" width="36" height="32" fill="none" aria-hidden="true" strokeLinejoin="round">
      <path d="M3 12L14 8L25 12L36 8L38 29L26 33L14 29L2 33Z" fill="#9ad85b" stroke="#216956" strokeWidth="2.3" />
      <path d="M14 9L25 13L26 32L14 28Z" fill="#ffdd78" />
      <path d="M4 22L14 18L25 24L36 20" stroke="#fffcec" strokeWidth="6" />
      <path d="M4 22L14 18L25 24L36 20" stroke="#4cc2d9" strokeWidth="3" />
      <path d="M22 20Q14 11 14 8A8 8 0 1 1 30 8Q30 12 22 20Z" fill="#ff6248" stroke="#aa392a" strokeWidth="1.5" />
      <circle cx="22" cy="8" r="3.5" fill="#fff9df" />
    </svg>
  );
}

type Props = Omit<ExplorerProps, "onPlay" | "index" | "onSelect"> & {
  onListen: (index: number) => void;
  onExit: () => void;
};

// Audio progress and menus should not reconcile thousands of moving SVG parts.
const Residents = memo(function Residents({ items }: Pick<Props, "items">) {
  return items.map(({ name }, index) => {
    const { slug } = animalProfiles[name];
    return (
      <button key={slug} type="button" className="island-animal" data-resident={slug} data-index={index}
        aria-label={name + "，" + homes[slug].area}>
        <span className="island-art"><Animal slug={slug} /></span>
      </button>
    );
  });
});

export default function AnimalMap({ items, onListen, player, onExit, ...controls }: Props) {
  const { baby } = useFamily();
  const { speakerOn, onStop, playStage } = controls;
  const field = useRef<HTMLDivElement>(null);
  const stage = useRef<ReturnType<typeof createIsland> | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [paused, setPaused] = useState(false);
  const [full, setFull] = useState(false);
  const [index, setIndex] = useState<number | null>(null);
  const item = index == null ? null : items[index];
  const caption = item && (playStage === "sound" ? item.sound : playStage === "lesson" ? item.prompt : item.pinyin);

  useLayoutEffect(() => {
    const scene = createIsland(field.current!, setFull);
    stage.current = scene;
    field.current!.focus({ preventScroll: true });
    return () => {
      scene.dispose();
      stage.current = null;
    };
  }, []);
  useLayoutEffect(() => {
    stage.current?.configure({
      baby, paused, speaking: !!playStage, dialog: panel !== null,
      onPick(next) {
        setIndex(next);
        if (!playStage || next !== index) onListen(next);
      },
      soundTime: () => playStage === "sound" ? player.current?.currentTime : undefined,
    });
  });

  const visit = (next: number) => stage.current?.greet(next, true);
  const find = () => {
    onStop();
    setPanel("catalog");
  };
  return (
    <main className="dino-valley zoo-world animal-map" aria-label="动物大地图"
      data-frozen={paused || panel !== null} data-full={full}>
      <div ref={field} className="island-field" role="group" tabIndex={-1}
        aria-label={`拖动地图，点动物${speakerOn ? "听声音" : "打招呼"}。双指或滚轮缩放，方向键移动。`}
        onFocus={e => {
          const target = e.target;
          if (target instanceof HTMLButtonElement && target.matches(":focus-visible")) {
            stage.current?.focus(Number(target.dataset.index));
          }
        }}
        onClick={e => {
          if (e.detail !== 0 || !(e.target instanceof Element)) return;
          const button = e.target.closest<HTMLElement>("[data-resident]");
          if (button) visit(Number(button.dataset.index));
        }}>
        <div className="island-world" style={island}>
          <canvas aria-hidden="true" />
          <Residents items={items} />
          <canvas className="island-river" style={riverWindow} aria-hidden="true" />
        </div>
      </div>
      <ExplorerControls {...controls} {...{ items, panel, setPanel, paused, setPaused, onExit }}
        species="动物" title="动物大地图" index={index ?? items.findIndex(a => a.name === "小鸭")}
        thumbnail={name => <Animal slug={animalProfiles[name].slug} />} onSelect={visit}
        start={<button type="button" className="island-back" aria-label="返回动物园" onClick={onExit}>
          <Icon name="back" /><span>返回</span>
        </button>}
        navigation={<>
          <h1><MapIcon />动物大地图</h1>
          <div className="island-zoom" role="group" aria-label="地图缩放">
            <button type="button" aria-label="放大地图" onClick={() => stage.current?.zoom(1.5)}>
              <svg width="24" height="24" aria-hidden="true"><path d="M4 12H20M12 4V20" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
            </button>
            <button type="button" aria-label="缩小地图" disabled={full} onClick={() => stage.current?.zoom(1 / 1.5)}>
              <svg width="24" height="24" aria-hidden="true"><path d="M4 12H20" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
            </button>
          </div>
        </>}
        footer={<footer className="island-footer">
          <button type="button" className="island-fit" onClick={() => stage.current?.toggle()}>
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {full ? <><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21M7 10H13M10 7V13"/></>
                : <path d="M3 8V3H8M16 3H21V8M3 16V21H8M16 21H21V16M8 12H16M12 8V16"/>}
            </svg>{full ? "近看" : "全图"}
          </button>
          {item && index !== null ?
            <button type="button" className="island-word" aria-label={(speakerOn ? "再听" : "去找") + item.name}
              onClick={() => visit(index)}>
              <span className="valley-word" aria-live="polite">
                <strong>{item.name}</strong>
                <small>{caption}</small>
              </span>
              <span className="valley-play"><Icon name={speakerOn ? (playStage ? "audio" : "volume") : "sparkle"} /></span>
            </button> :
            <span className="island-tip">{full ? (speakerOn ? "点点动物，听声音" : "点点动物，打招呼") : "拖动地图，点点动物"}</span>}
          <button type="button" className="island-find" onClick={find} aria-haspopup="dialog">
            <Icon name="grid" />找动物
          </button>
        </footer>}
      />
    </main>
  );
}
