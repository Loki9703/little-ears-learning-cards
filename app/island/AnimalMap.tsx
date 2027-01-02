"use client";

import { memo, useLayoutEffect, useRef, useState } from "react";
import { animalProfiles } from "../animalMotion";
import { spoken } from "../play/games";
import { useFamily } from "../play/useFamily";
import { useClips } from "../play/useClips";
import type { ExplorerProps } from "../valley/Explorer";
import ExplorerControls, { Icon, type Panel } from "../valley/ExplorerControls";
import { Animal } from "../zoo/AnimalZoo";
import { RelayDoor, RelayField, RelayNav, useRelay } from "./BallRelay";
import { GiftArt } from "./GiftArt";
import { BookArt, BookTabs, IslandBook, PlayIcon, PortraitIcon, StampCount, capturePortraits, useStickers, type Portraits } from "./IslandBook";
import { Letter, PostDoor, PostRoute, PostTray, usePostOffice } from "./PostOffice";
import { Platform, Progress, TrainDoor, TrainRide, useTrain } from "./RainbowTrain";
import { SnapshotIcon } from "./TrainArt";
import { TrainAlbum } from "./TrainAlbum";
import { HuntDoor, HuntProgress, HuntTray, KiteShelf, MapChest, useTreasure } from "./TreasureHunt";
import { KiteSky } from "./KiteSky";
import { FireworkDoor, GlowDoor, GlowField, GlowProgress, PathLamp, useStarWalk } from "./StarWalk";
import { wearables } from "./post";
import { createIsland } from "./stage";
import { riverWindow } from "./river";
import { island } from "./scenery";
import { homes } from "./world";
import { places, regions, toyIds, toys, type Region, type Toy } from "./places";
import type { Discovery } from "./discovery";
import "./island.css";
import "./post.css";
import "./train.css";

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
  fireworksOnly: boolean;
  onListen: (index: number) => void;
  onExit: () => void;
};

// Audio progress and menus should not reconcile thousands of moving SVG parts.
const Residents = memo(function Residents({ items }: Pick<Props, "items">) {
  return items.map(({ name }, index) => {
    const { slug } = animalProfiles[name];
    return (
      <button key={slug} type="button" className="island-animal" data-resident={slug} data-index={index}
        data-cue={slug === "duck" ? "islandDuck" : slug === "frog" ? "islandFrog" : undefined}
        aria-label={name + "，" + homes[slug].area}>
        <span className="island-art"><Animal slug={slug} /></span>
        {wearables.has(slug) && <span className="post-worn" hidden aria-hidden="true"><GiftArt slug={slug}/></span>}
      </button>
    );
  });
});

const Landmarks = memo(function Landmarks() {
  return toyIds.map(id => {
    const { x, y, w, h, label, cue } = toys[id];
    return <button type="button" key={id} className="island-toy" data-toy={id} data-cue={cue}
      aria-label={label} style={{ left: x - w / 2, top: y - h / 2, width: w, height: h }} />;
  });
});

const Portrait = memo(function Portrait({ region }: { region: Region }) {
  return <span className="island-portrait"><PortraitIcon slug={places[region].face}/></span>;
});

// Keep the sky behind the residents, including when a reward spans the pond.
const Rainbow = memo(function Rainbow() {
  return (
    <svg className="island-rainbow" width="240" height="128" viewBox="0 0 240 128" aria-hidden="true" fill="none">
      {["#ff7273", "#ffb357", "#fff477", "#72df9a", "#70cffa", "#b99bff"].map((color, i) => {
        const r = 100 - i * 6;
        return <path key={color} d={`M${120 - r} 108a${r} ${r} 0 0 1 ${2 * r} 0`} stroke={color} strokeWidth="6.3"/>;
      })}
      {[33, 207].map(x => <g key={x} transform={`translate(${x} 106)`}>
        <path d="M-18 12a11 11 0 1 1 1-22A16 16 0 0 1 13-8a10 10 0 1 1 4 20Z" fill="#e2faff"/>
        <path d="M-26 5Q-30-10-17-10A16 16 0 0 1 13-8Q27-10 27 4Q6 13-26 5" fill="white"/>
      </g>)}
    </svg>
  );
});

export default function AnimalMap({ items, onListen, player, onExit, fireworksOnly, ...controls }: Props) {
  const { baby, sky, weather } = useFamily();
  const { speakerOn, onStop, playStage } = controls;
  const field = useRef<HTMLDivElement>(null);
  const stage = useRef<ReturnType<typeof createIsland> | null>(null);
  const pictures = useRef<Portraits>(undefined);
  const [panel, openPanel] = useState<Panel>(null);
  const [activities, showActivities] = useState(false);
  const { stamps, discover, fresh } = useStickers();
  const setPanel = (next: Panel) => {
    showActivities(false);
    openPanel(next);
  };
  const { say, stop: stopStory, speaker } = useClips(speakerOn);
  useLayoutEffect(() => {
    // Stop the old scene on opening a menu. A passenger chosen from the
    // catalog needs to speak during the tap that also closes the dialog.
    if (panel) stopStory();
  }, [panel, stopStory]);
  const [paused, setPaused] = useState(false);
  const [{ full, art }, setView] = useState<{ full: boolean; art?: Portraits }>({ full: false });
  const [region, setRegion] = useState<Region>("pond");
  const [prompt, setPrompt] = useState<{ id: Discovery; text: string; drawing: boolean }>({
    id: "lotus", text: toys.lotus.label, drawing: false,
  });
  const [index, setIndex] = useState<number | null>(null);
  const clear = () => {
    setIndex(null);
    stopStory();
    onStop();
  };
  const post = usePostOffice(region, say, clear);
  const train = useTrain(stage, items, say, clear);
  const hunt = useTreasure(stage, items, say, clear);
  const relay = useRelay(stage, items, say, clear);
  const glow = useStarWalk(stage, items, say, clear, fireworksOnly);
  const court = relay.court ?? glow.court;
  const exploring = !post.active && !train.active && !hunt.active && !court;
  const boarding = train.mode === "boarding";
  const riding = train.mode === "riding";
  const address = post.address;
  const letter = post.phase === "letter";
  const dialog = panel !== null || letter || !!train.photo;
  const place = places[region];
  const next = place.next;
  const item = index == null ? null : items[index];
  const caption = item && (playStage === "sound" ? item.sound : playStage === "lesson" ? item.prompt : item.pinyin);

  useLayoutEffect(() => {
    pictures.current ??= capturePortraits(field.current!);
    const scene = createIsland(field.current!, {
      overview: full => setView({ full, art: pictures.current }),
      region: setRegion, prompt: (id, text, drawing) => setPrompt({ id, text, drawing }),
    });
    stage.current = scene;
    // Chromium can swallow the next tap as a fling cancellation even with
    // touch-action: none. Only intercept drags handled by our pointer controls.
    const map = field.current!.parentElement!;
    const preventFling = (event: TouchEvent) => {
      if (event.cancelable && event.target instanceof Element &&
        event.target.closest(".island-field, .glow-field, .relay-field, .kite-sky, .rail-field, .post-tray")) {
        event.preventDefault();
      }
    };
    map.addEventListener("touchmove", preventFling, { passive: false });
    return () => {
      map.removeEventListener("touchmove", preventFling);
      scene.dispose();
      stage.current = null;
    };
  }, []);
  useLayoutEffect(() => {
    stage.current?.configure({
      baby, paused, sky, weather, audible: speakerOn, speaking: !!playStage, dialog,
      court, onLight: glow.start,
      train: train.mode, crew: train.crew, onBoard: train.invite,
      hunt: hunt.session, onSeek: hunt.seek, onEncounter: hunt.encounter,
      address, onReceived: post.receive, onAssist: post.assist, onClear: clear,
      onDiscover: discover,
      onNarrate(cue) {
        say([spoken(cue)]);
      },
      onPick(next, replay) {
        stopStory();
        setIndex(next);
        if (replay || !playStage || next !== index) onListen(next);
      },
      soundTime: () => playStage === "sound" ? player.current?.currentTime : undefined,
    });
  });
  useLayoutEffect(() => {
    if (!letter && !riding && !train.photo && !hunt.flying && !court) field.current?.focus({ preventScroll: true });
  }, [address?.slug, letter, riding, boarding, train.photo, hunt.active, hunt.flying, hunt.session?.target, court]);

  const visit = (next: number) => {
    if (post.active) post.close();
    if (riding) train.close();
    if (hunt.active) hunt.close();
    if (relay.court) relay.close();
    if (glow.court) glow.close();
    stage.current?.selectFromCatalog(next);
  };
  const endDrawing = () => stage.current?.goRegion(region);
  const backToZoo = fireworksOnly || (exploring && !prompt.drawing);
  const back = backToZoo ? onExit : post.active ? post.close : train.active ? train.close : hunt.active ? hunt.close :
    relay.court ? relay.back : glow.court ? glow.back : prompt.drawing ? endDrawing : onExit;
  const go = (to: Region) => {
    field.current?.focus({ preventScroll: true });
    stage.current?.goRegion(to);
  };
  const find = () => {
    onStop();
    setPanel("catalog");
  };
  const backButton = <button type="button" className="island-back"
    aria-label={backToZoo ? "返回动物园" : relay.court === "all" ? "回到传彩球" :
      glow.fromWalk ? "回到点亮小岛" : "回到大地图"} onClick={back}>
    <Icon name="back" /><span>{backToZoo ? "返回" : relay.court === "all" ? "继续传" :
      glow.fromWalk ? "去点灯" : "自由玩"}</span>
  </button>;
  return (
    <main className="dino-valley zoo-world animal-map" aria-label="动物大地图"
      data-frozen={paused || dialog} data-full={full} data-area={address?.area ?? hunt.session?.area ?? relay.round?.area ?? (glow.court ? glow.area : region)}
      data-relay={relay.court ?? undefined} data-glow={glow.court ?? undefined}
      data-hunt={hunt.flying ? "flying" : hunt.active ? "seeking" : undefined}
      data-post={post.active ? post.phase : undefined} data-train={train.mode ?? undefined}>
      <div ref={field} className="island-field" role="group" tabIndex={-1} inert={riding || hunt.flying || !!court}
        aria-label={hunt.active ? "根据下方的图案找朋友和玩具，找到三颗宝石就能开宝箱。" :
          boarding ? "点动物上车，点车厢下车。点车头出发。" : address ? "点动物送礼物，或者把礼物拖到动物身上。" :
          `拖动地图，点动物${speakerOn ? "听声音" : "打招呼"}。按住空地画一画。双指或滚轮缩放，方向键移动。`}
        onFocus={e => {
          const target = e.target;
          if (target instanceof HTMLButtonElement && target.matches(":focus-visible")) {
            if (target.hasAttribute("data-lamp")) stage.current?.focusLamp();
            else if (target.dataset.chest) stage.current?.focusChest(target.dataset.chest as Region);
            else if (target.dataset.toy) stage.current?.focusToy(target.dataset.toy as Toy);
            else if (target.dataset.index) stage.current?.focus(Number(target.dataset.index));
          }
        }}
        onClick={e => {
          if (e.detail !== 0 || !(e.target instanceof Element)) return;
          const button = e.target.closest<HTMLElement>("[data-resident],[data-toy],[data-chest],[data-lamp]");
          if (button?.hasAttribute("data-lamp")) glow.start("pond");
          else if (button?.dataset.chest) hunt.seek(button.dataset.chest as Region);
          else if (button?.dataset.toy) stage.current?.play(button.dataset.toy as Toy);
          else if (button) stage.current?.greet(Number(button.dataset.index), true);
        }}>
        <div className="island-world" style={island}>
          <canvas aria-hidden="true" />
          <Rainbow />
          <canvas className="island-rotor" aria-hidden="true" style={{
            left: toys.mill.x - 110, top: toys.mill.y - 110, width: 220, height: 220, transformOrigin: "center",
          }}/>
          {exploring && !full && regions.map(id => <MapChest key={id} area={id} count={hunt.collection[id]}/>)}
          {exploring && !full && <PathLamp/>}
          <Residents items={items} />
          <div className="island-landmarks" inert={post.active || train.active}><Landmarks /></div>
          <canvas className="island-river" style={riverWindow} aria-hidden="true" />
        </div>
        <canvas className="island-effects" aria-hidden="true" />
        <span className="island-hold" aria-hidden="true" hidden>
          <svg viewBox="0 0 60 60" fill="none">
            <circle cx="30" cy="30" r="25" stroke="#17655755" strokeWidth="7" />
            <circle cx="30" cy="30" r="25" stroke="#fffbd4" strokeWidth="4.5"
              pathLength="1" strokeDasharray="1" strokeLinecap="round" />
          </svg>
        </span>
        {address && <span className="post-flying" hidden aria-hidden="true"><GiftArt slug={address.slug} /></span>}
      </div>
      <audio ref={speaker} preload="none" hidden />
      <BookArt value={art}>
      {full && (exploring || boarding) && <nav className="island-places" aria-label="选择区域">
        {regions.map(id => <button type="button" key={id} data-region={id} data-cue="islandChoose"
          aria-label={"去" + places[id].title} aria-current={region === id ? "location" : undefined} onClick={() => go(id)}>
          <Portrait region={id} />{places[id].title}
        </button>)}
        {exploring && <GlowDoor game={glow} region={region}/>}
      </nav>}
      <ExplorerControls {...controls} {...{ items, panel, setPanel, paused, setPaused }}
        onExit={panel === "parents" ? onExit : back}
        catalogPage={panel === "catalog" && exploring ? {
          tabs: <><BookTabs activities={activities} choose={showActivities} count={stamps.size}/>
            <GlowDoor game={glow} region={region} close={() => setPanel(null)}/></>,
          footer: <KiteShelf hunt={hunt} region={region} close={() => setPanel(null)}/>,
          entries: activities ? <IslandBook stamps={stamps} play={id => {
            stage.current?.discover(id);
            setPanel(null);
          }}/> : undefined,
        } : undefined}
        species="动物" title="动物大地图" index={index ?? items.findIndex(a => a.name === "小鸭")}
        thumbnail={name => <PortraitIcon slug={animalProfiles[name].slug} />} onSelect={visit}
        start={exploring ? <div className="island-home">
          {backButton}
          <RelayDoor complete={relay.complete} open={() => relay.start(region, item ? animalProfiles[item.name].slug : undefined)}/>
        </div> : backButton}
        navigation={glow.court ? <GlowProgress game={glow}/> :
          relay.court ? <RelayNav relay={relay} guide={baby && !paused && !dialog}/> :
          hunt.active ? <HuntProgress hunt={hunt}/> : post.active ? <PostRoute post={post} /> : riding ? <Progress train={train}/> : <>
          {full ? <h1><MapIcon /><span>动物大地图</span></h1> :
            <div className="island-route">
              <h1>{place.title}</h1>
              <button type="button" className="island-next" onClick={() => go(next)} aria-label={"去" + places[next].title}>
                <Portrait region={next} />
                <span><small>{place.title}</small>去{places[next].title}</span>
                <Icon name="right" />
              </button>
            </div>}
          {boarding ? <div className="rail-nav">
            {train.photos.length > 0 && <button type="button" aria-label="打开火车相册" className="rail-album-door"
              onClick={() => train.browse(0)}><SnapshotIcon/></button>}
            <button type="button" className="rail-catalog" aria-label="选乘客" onClick={find}><Icon name="grid" /></button>
          </div> : <div className="island-zoom" role="group" aria-label="地图缩放">
            <button type="button" aria-label="放大地图" onClick={() => stage.current?.zoom(1.5)}>
              <svg width="24" height="24" aria-hidden="true"><path d="M4 12H20M12 4V20" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
            </button>
            <button type="button" aria-label="缩小地图" disabled={full} onClick={() => stage.current?.zoom(1 / 1.5)}>
              <svg width="24" height="24" aria-hidden="true"><path d="M4 12H20" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /></svg>
            </button>
          </div>}
        </>}
        footer={glow.court ? <GlowField key={glow.court} game={glow} dialog={dialog} baby={baby} paused={paused} audible={speakerOn} onPlay={stopStory}/> :
          relay.court ? <RelayField key={relay.court + (relay.round?.take ?? 0)}
          relay={relay} baby={baby} paused={paused} audible={speakerOn} dialog={dialog} onPlay={stopStory}/> :
          hunt.flying ? <KiteSky area={hunt.area} paused={paused} audible={speakerOn} dialog={dialog}
          next={hunt.next} celebrate={hunt.celebrate}/> :
          hunt.active ? <HuntTray hunt={hunt} guide={baby && !paused && !dialog}/> :
          post.active ? <PostTray post={post} stage={stage} /> :
          boarding ? <Platform train={train} showGuide={!paused && !dialog}/> :
          riding ? <TrainRide train={train} paused={paused} dialog={dialog}/> :
          <footer className="island-footer">
          {prompt.drawing ? <button type="button" className="island-fit" onClick={endDrawing}>
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <path d="M4 13L10 19L21 5"/>
            </svg>画好了
          </button> : <button type="button" className="island-fit" onClick={() => stage.current?.toggle()}>
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {full ? <><circle cx="10" cy="10" r="7"/><path d="M15 15L21 21M7 10H13M10 7V13"/></>
                : <path d="M3 8V3H8M16 3H21V8M3 16V21H8M16 21H21V16M8 12H16M12 8V16"/>}
            </svg>{full ? "近看" : "全图"}
          </button>}
          <PostDoor post={post} />
          {full ? <HuntDoor hunt={hunt} region={region}/> : item && index !== null ?
            <button type="button" className="island-word" aria-label={(speakerOn ? "再听" : "去找") + item.name}
              onClick={() => {
                if (!speakerOn) return visit(index);
                stopStory();
                onListen(index);
              }}>
              <span className="valley-word" aria-live="polite">
                <strong>{item.name}</strong>
                <small>{caption}</small>
              </span>
              <span className="valley-play"><Icon name={speakerOn ? (playStage ? "audio" : "volume") : "sparkle"} /></span>
            </button> :
              <button type="button" className="island-tip island-play" aria-live="polite"
                data-activity={prompt.id} onClick={() => stage.current?.replay()}>
                <PlayIcon id={prompt.id} /><span>{prompt.text}</span>
              </button>}
          <FireworkDoor open={() => glow.show(region)}/>
          <TrainDoor train={train} selected={item ? animalProfiles[item.name].slug : undefined}/>
          <button type="button" className="island-find" onClick={find} aria-haspopup="dialog" aria-label="找一找，找动物、找玩法、寻宝">
            <Icon name="grid" />找一找
            {fresh && !dialog && !full && <StampCount count={stamps.size}/>}
          </button>
        </footer>}
      >
        <p className="island-family-tip">{glow.court === "all"
          ? "点天空放烟花，点下方的图案换形状。也可以自己画，松手就能看到画好的烟花。"
          : glow.court
          ? "点亮动物旁的星星，或一笔划过几个朋友。随时可以点「放烟花」。"
          : relay.court
          ? "点动物或头像传球，划过几只动物可以连传。点彩球让它自己找朋友，点空地让球弹跳。传给两位朋友后，点「看接力」重放第一次接球的顺序。"
          : hunt.flying
          ? "点云朵或划动手指，带风筝穿过三朵云，变出彩虹。找一找里可以再放收藏的风筝。"
          : hunt.active
          ? "跟着图案找动物和玩具。点图案再听一次，点提示让它发光，再点帮我找。三颗宝石能打开宝箱。"
          : train.active
          ? "点动物上车，点车厢下车。点车头出发。点星星或画出轨道，集齐五颗星星就能拍合照。"
          : post.active
          ? "把礼物拖给朋友，或直接点动物。点礼物看提示，再点「帮我送」就能送达。"
          : "点「放烟花」就能画烟花。点彩球玩接力，点宝箱寻宝，点红灯笼去点灯。点「找一找」翻图鉴、放风筝。按住空地能画花路，夜里有萤火虫。"}</p>
      </ExplorerControls>
      </BookArt>
      {letter && <Letter post={post} />}
      {train.photo && <TrainAlbum train={train} />}
    </main>
  );
}
