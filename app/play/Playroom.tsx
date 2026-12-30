"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Icon } from "../valley/ExplorerControls";
import { FruitColors } from "../orchard/FruitArt";
import TownSymbols from "../town/Symbols";
import { Art, picture } from "./Art";
import { Scenery } from "./Scenery";
import { Activities } from "./Activities";
import { PicnicStory } from "./PicnicStory";
import { useClips } from "./useClips";
import {
  catalogue,
  planRound,
  question,
  spoken,
  themes,
  titles,
  type Game,
  type Library,
  type Theme,
} from "./games";
import "./play.css";

type Props = { library: Library; initial: Theme; speakerOn: boolean; onSound: () => void; close: () => void };
export default function Playroom({ library, initial, speakerOn, onSound, close }: Props) {
  const [theme, setTheme] = useState(initial);
  const [game, setGame] = useState<Game | null>(null);
  const [turn, setTurn] = useState(0);
  const { say, stop, blocked, speaker } = useClips(speakerOn);
  function start(id: Game, n = 0) {
    setGame(id);
    setTurn(n);
    stop();
    if (id === "picnic") say([spoken("pick")]);
    else {
      const round = planRound(id, n);
      say(question(round.cues[0], round, library));
    }
  }
  const back = useCallback(() => {
    stop();
    if (game) setGame(null);
    else close();
  }, [close, stop, game]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") back();
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [back]);

  const tile = (id: Game, extra?: ReactNode) => (
    <button
      key={id}
      type="button"
      className="game-tile"
      data-game={id}
      onClick={() => start(id)}
      aria-label={titles[id]}
    >
      <span className="cover-art">
        <Art name={picture[id]} />
        {extra}
      </span>
      <span>{titles[id]}</span>
    </button>
  );
  return (
    <main
      className="playroom"
      data-theme={theme}
      data-activity={game ?? "menu"}
      aria-label={game ? titles[game] : "玩一玩"}
    >
      <TownSymbols />
      <FruitColors />
      <audio ref={speaker} hidden />
      <Scenery game={game} />
      <header className="play-header">
        <button
          className="play-round"
          type="button"
          onClick={back}
          aria-label={game ? "返回玩一玩" : "返回自由探索"}
        >
          <Icon name="back" />
        </button>
        <h1>{game ? titles[game] : "玩一玩"}</h1>
        <button
          className="play-round"
          type="button"
          aria-label={speakerOn ? "关闭声音" : "打开声音"}
          onClick={onSound}
        >
          <Icon name={speakerOn ? "volume" : "mute"} />
        </button>
      </header>
      {!game ? (
        <section className="shelf">
          <nav aria-label="选择游戏主题" className="play-tabs">
            {themes.map((t) => (
              <button key={t} type="button" aria-pressed={t === theme} onClick={() => setTheme(t)}>
                <span aria-hidden="true">{library[t].icon}</span>
                {library[t].label}
              </button>
            ))}
          </nav>
          <div className="game-list">
            {catalogue[theme].map((id) =>
              tile(id, id === "hide" ? <span className="peek-leaves" /> : undefined),
            )}
            {tile(
              "picnic",
              <>
                <i>
                  <Art name="苹果" />
                </i>
                <i>
                  <Art name="公交车" />
                </i>
              </>,
            )}
          </div>
        </section>
      ) : game === "picnic" ? (
        <PicnicStory say={say} audible={speakerOn && !blocked} />
      ) : (
        <Activities
          key={game + turn}
          library={library}
          round={planRound(game, turn)}
          say={say}
          audible={speakerOn && !blocked}
          again={() => start(game, turn + 1)}
        />
      )}
    </main>
  );
}
