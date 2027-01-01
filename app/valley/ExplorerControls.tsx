"use client";

import { useEffect, useRef, type Dispatch, type SetStateAction, type ReactNode } from "react";
import type { ExplorerProps } from "./Explorer";
import { useFamily } from "../play/useFamily";
import "./valley.css";

const icons = {
  back: "M20 12H4m7-7-7 7 7 7",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  bulb: "M9 17v-1C9 13 5 13 5 8a7 7 0 0 1 14 0c0 5-4 5-4 8v1zM10 21h4",
  volume: "M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14",
  mute: "M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  close: "M5 5l14 14M19 5 5 19",
  audio: "M3 10v4M7.5 6v12M12 3v18M16.5 6v12M21 10v4",
  play: "M6 4L19 12 6 20Z",
  pause: "M8 5v14m8-14v14",
  sparkle: "M10 4Q9 12 2 13q7 1 8 8 1-7 8-8-7-1-8-9ZM19 2v6m-3-3h6",
  fish: "M2 12Q9 1 17 11L22 7V17L17 13Q9 23 2 12ZM7 11h.1M11 6l-1-3",
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={name === "pause" ? 3.5 : 2.35}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={name === "play" ? "currentColor" : "none"}
    >
      <path d={icons[name]} />
    </svg>
  );
}

export type Panel = "parents" | "catalog" | "actions" | null;

type ControlsProps = Omit<ExplorerProps, "player" | "onPlay"> & {
  species: "动物" | "恐龙" | "车辆" | "水果";
  title: string;
  navigation?: ReactNode;
  catalogPage?: { tabs: ReactNode; entries?: ReactNode; footer?: ReactNode };
  thumbnail: (name: string) => ReactNode;
  panel: Panel;
  setPanel: (panel: Panel) => void;
  paused: boolean;
  setPaused: Dispatch<SetStateAction<boolean>>;
  onDemonstrate?: () => void;
  children?: ReactNode;
} & (
  | { start: ReactNode; footer: ReactNode }
  | { callLabel: string; caption: string; hint: string; onCall: () => void }
);

export default function ExplorerControls(props: ControlsProps) {
  const {
    species, title, navigation, thumbnail, panel, setPanel, paused, setPaused, onDemonstrate, children,
    items, index, speakerOn, lessonOn, playStage, onStop, onSelect, onExit, onSound, onLesson,
  } = props;
  const catalog = useRef<HTMLDialogElement>(null);
  const parents = useRef<HTMLDialogElement>(null);
  const { baby, hints, update, weather, sky, play } = useFamily();
  const vehicle = species === "车辆";
  const unit = vehicle || species === "水果" ? "种" : "只";
  const noun = unit + (vehicle ? "交通工具" : species);
  const autoLabel = species === "水果" ? "示范" : "探索";
  const autoText = (paused ? "继续" : onDemonstrate ? "看" : "暂停") + autoLabel;
  const item = items[index];
  const next = (amount: number) => onSelect((index + amount + items.length) % items.length);

  useEffect(() => {
    const dialog = panel === "catalog" ? catalog.current : panel === "parents" ? parents.current : null;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    return () => dialog.close();
  }, [panel]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (
        panel || event.defaultPrevented ||
        // WebKit can send the next key to the closed dialog while focus
        // returns to its opener. Only an open dialog owns that key.
        (event.target instanceof Element && event.target.closest("dialog[open]")) ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      )
        return;
      if (event.key === "Escape" && onExit) onExit();
      else if (event.key === "ArrowRight") onSelect((index + 1) % items.length);
      else if (event.key === "ArrowLeft") onSelect((index + items.length - 1) % items.length);
      else return;
      event.preventDefault();
    };
    const hide = () => {
      if (document.hidden) onStop();
    };
    window.addEventListener("keydown", handleKey);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [panel, index, items.length, onSelect, onExit, onStop]);

  return (
    <>
      <header className="valley-header family-header" data-speaking={!!playStage}>
        {"start" in props ? props.start : <button className="play-door" type="button" aria-label="玩一玩" onClick={play}>
          <svg width="31" height="29" aria-hidden="true" viewBox="0 0 36 32">
            <path
              d="M5 9Q8 4 14 6H22Q29 4 31 10L34 23Q34 31 28 28L22 22H14L8 28Q1 30 2 23Z"
              fill="#fffbee"
              stroke="#674225"
              strokeWidth="2.4"
            />
            <path d="M7 15H15M11 11V19" stroke="#31867d" strokeWidth="3" strokeLinecap="round" />
            <circle cx="23" cy="16" r="2.5" fill="#ef6355" />
            <circle cx="28" cy="12" r="2.5" fill="#f9ad2e" />
          </svg>
          <span>玩一玩</span>
        </button>}
        {navigation}
        <button
          type="button"
          className="parent-door"
          aria-label="家长菜单"
          aria-haspopup="dialog"
          onClick={() => {
            onStop();
            setPanel("parents");
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            stroke="currentColor"
            fill="none"
            strokeLinecap="round"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <path d="M4 6H20M4 12H20M4 18H20" />
            <path strokeWidth="4.5" d="M9 5V7M15 11V13M8 17V19" />
          </svg>
        </button>
      </header>
      <dialog className="family-panel" ref={parents} aria-label="家长菜单" onCancel={() => setPanel(null)}>
        <div className="valley-title">
          <strong>家长菜单</strong>
          <button type="button" aria-label="返回探索" onClick={() => setPanel(null)}>
            <Icon name="close" />
          </button>
        </div>
        <div className="family-grid">
          <button type="button" aria-pressed={baby} onClick={() => update({ baby: !baby })}>
            宝宝模式 {baby ? "开" : "关"}
          </button>
          <button type="button" aria-pressed={hints} onClick={() => update({ hints: !hints })}>
            空闲语音 {hints ? "开" : "关"}
          </button>
          <button type="button" aria-label={speakerOn ? "关闭声音" : "打开声音"} onClick={onSound}>
            <Icon name={speakerOn ? "volume" : "mute"} />
            声音{speakerOn ? "开" : "关"}
          </button>
          {onExit && (
            <button
              type="button"
              aria-label="返回学习卡片"
              onClick={() => {
                setPanel(null);
                onExit();
              }}
            >
              <Icon name="back" />
              返回
            </button>
          )}
          <button
            type="button"
            className="valley-index"
            aria-label={`${species}图鉴，第 ${index + 1} ${unit}，共 ${items.length} ${unit}`}
            aria-haspopup="dialog"
            aria-expanded={panel === "catalog"}
            onClick={() => {
              onStop();
              setPanel("catalog");
            }}
          >
            <Icon name="grid" />
            <span>图鉴</span>
            <small>
              {String(index + 1).padStart(2, "0")} / {items.length}
            </small>
          </button>
          <button
            type="button"
            className="valley-lesson"
            aria-label={lessonOn ? "关闭小知识讲解" : "打开小知识讲解"}
            aria-pressed={lessonOn}
            onClick={onLesson}
          >
            <Icon name="bulb" />
            <span>讲解</span>
          </button>
          <button
            type="button"
            aria-label={autoText}
            onClick={() => {
              if (onDemonstrate) onDemonstrate();
              else setPaused((v) => !v);
              setPanel(null);
            }}
          >
            <Icon name={paused || onDemonstrate ? "play" : "pause"} />
            {autoText}
          </button>
        </div>
        {(baby || "footer" in props) && children && (
          <div
            className="family-actions"
            onClickCapture={(event) => {
              if ((event.target as Element).closest("button")) setPanel(null);
            }}
          >
            {children}
          </div>
        )}
        <div className="family-options" role="group" aria-label="昼夜">
          {(["auto", "day", "night"] as const).map((key, i) => (
            <button key={key} type="button" aria-pressed={key === sky} onClick={() => update({ sky: key })}>
              {["跟随系统", "白天", "夜晚"][i]}
            </button>
          ))}
        </div>
        <div className="family-options" role="group" aria-label="天气">
          {(["clear", "rain", "snow"] as const).map((key, i) => (
            <button key={key} type="button" aria-pressed={key === weather} onClick={() => update({ weather: key })}>
              {["晴天", "小雨", "飘雪"][i]}
            </button>
          ))}
        </div>
      </dialog>

      {"footer" in props ? props.footer : <footer className="valley-footer">
        <button type="button" className="valley-prev" aria-label={"上一" + noun} onClick={() => next(-1)}>
          <Icon name="left" />
        </button>
        {!baby && children}
        <button type="button" className="valley-call" aria-label={props.callLabel + "，" + item.pinyin} onClick={props.onCall}>
          <span className="valley-word" aria-live="polite">
            {playStage === "sound" && <span className="sr-only">{props.hint}</span>}
            <strong>{item.name}</strong>
            <small>{props.caption}</small>
          </span>
          <span className="valley-play">
            <Icon name={playStage ? "audio" : "play"} />
          </span>
        </button>
        {!baby && (
          <button
            type="button"
            className="valley-auto"
            aria-label={autoText}
            title={autoText}
            aria-pressed={!paused && !onDemonstrate}
            onClick={onDemonstrate ?? (() => setPaused((value) => !value))}
          >
            <Icon name={paused || onDemonstrate ? "play" : "pause"} />
            <span>{autoText}</span>
          </button>
        )}
        <button type="button" className="valley-next" aria-label={"下一" + noun} onClick={() => next(1)}>
          <Icon name="right" />
        </button>
      </footer>}

      <dialog className="valley-catalog" aria-label={species + "图鉴"} ref={catalog} onCancel={() => setPanel(null)}>
        <div className="valley-title">
          {props.catalogPage?.tabs ?? <strong>{species}图鉴</strong>}
          {species !== "恐龙" && (
            <a href="/credits" target="_blank" rel="noreferrer">
              内容来源与许可说明
            </a>
          )}
          <button type="button" aria-label={"返回" + title} onClick={() => setPanel(null)}>
            <Icon name="close" />
          </button>
        </div>
        {panel === "catalog" && (props.catalogPage?.entries ?? (
          <div className="valley-choices">
            {items.map((entry, n) => (
              <button
                type="button"
                key={entry.name}
                aria-current={n === index}
                onClick={() => {
                  onSelect(n);
                  setPanel(null);
                }}
              >
                {thumbnail(entry.name)}
                {entry.name}
              </button>
            ))}
          </div>
        ))}
        {panel === "catalog" && props.catalogPage?.footer}
      </dialog>
    </>
  );
}
