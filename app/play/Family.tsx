"use client";

import {
  Activity,
  startTransition,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { spoken, type Cue, type Library, type Theme } from "./games";
import { defaults, FamilyContext, useFamily, type Settings } from "./useFamily";
import Playroom from "./Playroom";
import "./family.css";

const key = "little-ears-family-v1";

function loadPreferences(): Settings {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    return {
      baby: saved.baby !== false,
      hints: saved.hints !== false,
      sky: ["day", "night"].includes(saved.sky) ? saved.sky : "auto",
      weather: ["rain", "snow"].includes(saved.weather) ? saved.weather : "clear",
    };
  } catch {
    return defaults;
  }
}

export function Family({
  children,
  library,
  theme,
  player,
  speakerOn,
  onSound,
  onStop,
}: {
  children: ReactNode;
  library: Library;
  theme: Theme;
  player: RefObject<HTMLAudioElement | null>;
  speakerOn: boolean;
  onSound: () => void;
  onStop: () => void;
}) {
  const [settings, setSettings] = useState(defaults);
  const [playing, setPlaying] = useState(false);
  const guide = useRef<() => void>(null);
  useEffect(() => {
    const saved = loadPreferences();
    startTransition(() => setSettings(saved));
  }, []);
  function update(changes: Partial<Settings>) {
    const next = { ...settings, ...changes };
    setSettings(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* per-visit preferences */
    }
  }
  return (
    <FamilyContext.Provider
      value={{
        ...settings,
        update,
        playing,
        showHint: () => guide.current?.(),
        play: () => {
          onStop();
          setPlaying(true);
        },
      }}
    >
      <div
        className="little-ears"
        data-baby={settings.baby}
        data-sky={settings.sky}
        data-weather={settings.weather}
      >
        {/* Keep the card's progress and pause preference, suspending its effects while away. */}
        <Activity mode={playing ? "hidden" : "visible"}>{children}</Activity>
        {playing && (
          <Playroom
            library={library}
            initial={theme}
            speakerOn={speakerOn}
            onSound={onSound}
            close={() => setPlaying(false)}
          />
        )}
        <Weather weather={settings.weather} />
        {(playing || settings.baby) && (
          <Guide ref={guide} player={player} speak={!playing && speakerOn && settings.hints} />
        )}
      </div>
    </FamilyContext.Provider>
  );
}

// Track just the current target after a quiet interval, even when a character moves.
function Guide({
  speak,
  ref,
  player,
}: {
  speak: boolean;
  ref: Ref<() => void>;
  player: RefObject<HTMLAudioElement | null>;
}) {
  const { playing } = useFamily();
  const hand = useRef<HTMLDivElement>(null);
  const hintAt = useRef(0);
  useImperativeHandle(
    ref,
    () => () => {
      hintAt.current = 0;
    },
    [],
  );
  useEffect(() => {
    const node = hand.current!;
    const root = node.parentElement!;
    let interacted = false;
    let holding = false;
    let voice: HTMLAudioElement | undefined;
    let lastPrompt = "";
    let pointAt = 0;
    const hide = () => {
      voice?.pause();
      node.hidden = true;
      pointAt = 0;
      root.querySelector("[data-pointing]")?.removeAttribute("data-pointing");
      hintAt.current = performance.now() + 4500;
    };
    const press = () => {
      interacted = true;
      holding = true;
      hide();
    };
    const release = () => {
      holding = false;
      hide();
    };
    hide();
    const poll = setInterval(() => {
      if (
        holding ||
        document.hidden ||
        performance.now() < hintAt.current ||
        root.querySelector("dialog[open]")
      ) {
        node.hidden = true;
        return;
      }
      const main = root.querySelector<HTMLElement>(playing ? ".playroom" : "main.dino-valley");
      const target =
        main?.querySelector('[data-guide="true"],.zoo-guide:not([hidden])') ??
        main?.querySelector(":scope:not(.traffic-town):not(.orchard) .valley-actor.is-loaded");
      if (!target) {
        node.hidden = true;
        return;
      }
      // Let the child hear the question and the actual call before pointing
      // to the answer. A muted or failed clip already shows a visual clue.
      const island = main?.classList.contains("animal-map");
      const narrating = main?.querySelector("audio")?.paused === false;
      if (narrating && (island || (target.closest(".compare") && !target.classList.contains("lit")))) {
        node.hidden = true;
        hintAt.current = performance.now() + 1800;
        return;
      }
      const { left, top, width, height } = target.getBoundingClientRect();
      if (!width || !height) {
        node.hidden = true;
        return;
      }
      node.style.left = Math.max(0, Math.min(innerWidth - 48, left + width * 0.5)) + "px";
      node.style.top = Math.min(innerHeight - 48, top + height * 0.5) + "px";
      const placeCue = island ? (target.getAttribute("data-cue") as Cue | null) : null;
      node.hidden = performance.now() < pointAt;
      if (island && !node.hidden && !target.hasAttribute("data-pointing")) {
        root.querySelector("[data-pointing]")?.removeAttribute("data-pointing");
        target.setAttribute("data-pointing", "");
      }
      if (
        !main ||
        main.dataset.post || main.dataset.train || main.dataset.hunt || main.dataset.relay || main.dataset.glow ||
        !speak ||
        (!interacted && !navigator.userActivation?.hasBeenActive) ||
        player.current?.paused === false ||
        narrating ||
        main.querySelector('[data-speaking="true"]') ||
        main.dataset.frozen === "true"
      )
        return;
      const phase = main.querySelector<HTMLElement>(".orchard-field")?.dataset.phase;
      const cue: Cue = placeCue ?? (phase
        ? phase === "whole"
          ? "prepare"
          : phase === "ready"
            ? "plate"
            : "fruit"
        : main.dataset.vehicle
          ? "town"
          : target.classList.contains("zoo-guide")
            ? "toy"
            : "hello");
      const id =
        main.getAttribute("aria-label") +
        ":" +
        main.querySelector(".valley-word strong")?.textContent +
        ":" +
        (phase ?? "") + (island ? ":" + cue : "");
      if (id === lastPrompt) return;
      if (island && performance.now() < pointAt + 12500 && pointAt) return;
      lastPrompt = id;
      if (island) {
        pointAt = performance.now() + 2100;
        node.hidden = true;
        target.removeAttribute("data-pointing");
      }
      voice ??= new Audio();
      voice.volume = 0.74;
      voice.src = spoken(cue).src;
      void voice.play().catch(() => {});
    }, 200);
    window.addEventListener("pointerdown", press, true);
    window.addEventListener("pointerup", release, true);
    window.addEventListener("pointercancel", release, true);
    window.addEventListener("keydown", hide);
    window.addEventListener("wheel", hide, { passive: true });
    document.addEventListener("visibilitychange", release);
    return () => {
      clearInterval(poll);
      voice?.pause();
      root.querySelector("[data-pointing]")?.removeAttribute("data-pointing");
      document.removeEventListener("visibilitychange", release);
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", release, true);
      window.removeEventListener("keydown", hide);
      window.removeEventListener("wheel", hide);
    };
  }, [speak, playing, player]);
  return (
    <div ref={hand} className="little-hand" aria-hidden="true" hidden>
      👆
    </div>
  );
}

function Weather({ weather }: Pick<Settings, "weather">) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const surface = layer.current!;
    let count = 0;
    const touch = (event: PointerEvent) => {
      const target = event.target;
      if (
        !event.isPrimary ||
        !(target instanceof Element) ||
        !target.matches(".valley-field,.play-stage,.play-field")
      )
        return;
      const wave = target.closest(
        '[data-animal="duck"],[data-animal="fish"],[data-animal="goose"],[data-surface="sea"]',
      );
      const item = document.createElement("i");
      item.textContent =
        ++count % 5 === 0 ? "🌈" : wave || weather === "rain" ? "💦" : weather === "snow" ? "❄️" : "🍃";
      item.style.left = event.clientX + "px";
      item.style.top = event.clientY + "px";
      surface.appendChild(item);
      item.addEventListener("animationend", () => item.remove(), { once: true });
      if (surface.childElementCount > 6) surface.firstElementChild?.remove();
    };
    window.addEventListener("pointerdown", touch);
    return () => window.removeEventListener("pointerdown", touch);
  }, [weather]);
  return (
    <div className="weather" aria-hidden="true">
      {weather !== "clear" &&
        Array.from({ length: 32 }, (_, i) => (
          <b
            key={i}
            style={{
              left: ((i * 31.71) % 100) + "%",
              animationDelay: -i * 0.594 + "s",
              animationDuration: (weather === "rain" ? 1.1 : 5) * (1 + (i % 5) / 6) + "s",
            }}
          />
        ))}
      <div ref={layer} />
    </div>
  );
}
