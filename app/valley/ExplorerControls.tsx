"use client";

import { useEffect, useRef, type Dispatch, type SetStateAction, type ReactNode } from "react";
import type { ExplorerProps } from "./Explorer";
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

type ControlsProps = Omit<ExplorerProps, "player" | "onPlay"> & {
  species: "动物" | "恐龙" | "车辆" | "水果";
  title: string;
  navigation?: ReactNode;
  thumbnail: (name: string) => ReactNode;
  open: boolean;
  setOpen: (open: boolean) => void;
  paused: boolean;
  setPaused: Dispatch<SetStateAction<boolean>>;
  callLabel: string;
  caption: string;
  hint: string;
  onCall: () => void;
  onDemonstrate?: () => void;
  children: ReactNode;
};

export default function ExplorerControls({
  species,
  title,
  navigation,
  thumbnail,
  open,
  setOpen,
  paused,
  setPaused,
  callLabel,
  caption,
  hint,
  onCall,
  onDemonstrate,
  children,
  items,
  index,
  speakerOn,
  lessonOn,
  playStage,
  onStop,
  onSelect,
  onExit,
  onSound,
  onLesson,
}: ControlsProps) {
  const catalog = useRef<HTMLDialogElement>(null);
  const vehicle = species === "车辆";
  const unit = vehicle || species === "水果" ? "种" : "只";
  const noun = unit + (vehicle ? "交通工具" : species);
  const autoLabel = species === "水果" ? "示范" : "探索";
  const autoText = (paused ? "继续" : onDemonstrate ? "看" : "暂停") + autoLabel;
  const item = items[index];
  const next = (amount: number) => onSelect((index + amount + items.length) % items.length);

  useEffect(() => {
    const dialog = catalog.current!;
    if (open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    } else dialog.close();
  }, [open]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (
        open ||
        (event.target instanceof Element && event.target.closest("dialog")) ||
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
  }, [open, index, items.length, onSelect, onExit, onStop]);

  return (
    <>
      <header className="valley-header">
        <div>
          {onExit && (
            <button type="button" aria-label="返回学习卡片" onClick={onExit}>
              <Icon name="back" />
            </button>
          )}
          <button
            type="button"
            className="valley-index"
            aria-label={`${species}图鉴，第 ${index + 1} ${unit}，共 ${items.length} ${unit}`}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => {
              onStop();
              setOpen(true);
            }}
          >
            <Icon name="grid" />
            <span>图鉴</span>
            <small>
              {String(index + 1).padStart(2, "0")} / {items.length}
            </small>
          </button>
        </div>
        {navigation}
        <div>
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
          <button type="button" aria-label={speakerOn ? "关闭声音" : "打开声音"} onClick={onSound}>
            <Icon name={speakerOn ? "volume" : "mute"} />
          </button>
        </div>
      </header>

      <footer className="valley-footer">
        <button type="button" className="valley-prev" aria-label={"上一" + noun} onClick={() => next(-1)}>
          <Icon name="left" />
        </button>
        {children}
        <button type="button" className="valley-call" aria-label={callLabel + "，" + item.pinyin} onClick={onCall}>
          <span className="valley-word" aria-live="polite">
            {playStage === "sound" && <span className="sr-only">{hint}</span>}
            <strong>{item.name}</strong>
            <small>{caption}</small>
          </span>
          <span className="valley-play">
            <Icon name={playStage ? "audio" : "play"} />
          </span>
        </button>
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
        <button type="button" className="valley-next" aria-label={"下一" + noun} onClick={() => next(1)}>
          <Icon name="right" />
        </button>
      </footer>

      <dialog className="valley-catalog" aria-label={species + "图鉴"} ref={catalog} onCancel={() => setOpen(false)}>
        <div className="valley-title">
          <strong>{species}图鉴</strong>
          {species !== "恐龙" && (
            <a href="/credits" target="_blank" rel="noreferrer">
              内容来源与许可说明
            </a>
          )}
          <button type="button" aria-label={"返回" + title} onClick={() => setOpen(false)}>
            <Icon name="close" />
          </button>
        </div>
        {open && (
          <div className="valley-choices">
            {items.map((entry, n) => (
              <button
                type="button"
                key={entry.name}
                aria-current={n === index}
                onClick={() => {
                  onSelect(n);
                  setOpen(false);
                }}
              >
                {thumbnail(entry.name)}
                {entry.name}
              </button>
            ))}
          </div>
        )}
      </dialog>
    </>
  );
}
