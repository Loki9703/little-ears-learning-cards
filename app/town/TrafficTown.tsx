"use client";

import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { useChime } from "../valley/useChime";
import { pageSwipe, tapSlop } from "../play/touch";
import { useFamily } from "../play/useFamily";
import type { ExplorerProps } from "../valley/Explorer";
import ExplorerControls, { Icon, type Panel } from "../valley/ExplorerControls";
import { VehicleArt } from "./Fleet";
import { StationEffects, Trails } from "./Interactions";
import { Scenery } from "./Scenery";
import { PortalFront } from "./Railway";
import TownSymbols from "./Symbols";
import { frame, jumpHeight } from "./frame";
import {
  actProgress,
  advance,
  airborne,
  atStop,
  crosswalk,
  doorstep,
  passenger,
  type Point,
  depart,
  endpoint,
  landmark,
  mountainRoad,
  newRide,
  project,
  railway,
  roadPoint,
  smooth,
  tapVehicle,
  townLayout,
} from "./motion";
import { nextAction, routeFor, type Route, type Side } from "./routes";
import "./town.css";

type Props = Omit<ExplorerProps, "player" | "onExit"> & { navigation: ReactNode; onEffect: () => void };
type FieldProps = {
  route: Route;
  name: string;
  paused: boolean;
  open: boolean;
  sound: boolean;
  control: Ref<() => void>;
  onAction: (text: string) => void;
  onSwipe: (direction: number) => void;
  onEffect: () => void;
};
const initial = townLayout(900, 600, 80, 500);

const sounds = {
  count: [440],
  second: [494],
  last: [554],
  start: [880, 1175],
  doors: [784, 587],
  load: [392, 523],
  done: [659, 784, 988],
  water: [554, 830, 988, 1245],
  bell: [988, 1175],
};
function Field({ route, name, paused, open, sound, control, onAction, onSwipe, onEffect }: FieldProps) {
  const field = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number; id: number; command?: string; offset: Point; aim?: Point } | null>(null);
  const [layout, setLayout] = useState(initial);
  const [ride, setRide] = useState(() => newRide(route, initial));
  const current = useRef(ride);
  const l = layout,
    r = ride,
    f = frame(route, l, r),
    { x, y, base, s, dir, tilt, pose } = f;
  const target = project(route, l, r.target);
  const id = route.id;
  const exchanging = passenger(id) && r.phase === "act";
  const launchCount = r.phase === "prepare" ? Math.floor((3 * r.elapsed) / r.duration) : -1;
  function taskSound() {
    if (!r.manual) return;
    if (launchCount >= 0) return [sounds.count, sounds.second, sounds.last][launchCount];
    if (exchanging && f.t < 0.2) return sounds.doors;
    if (id === "car" && r.stop === 0 && f.t >= 2 / 3) return sounds.start;
    if (f.t <= 0.77) return;
    if (id === "bicycle") return sounds.bell;
    if (id === "firetruck" || id === "tractor") return sounds.water;
    return r.stop === 0 ? sounds.load : sounds.done;
  }
  const unlock = useChime(sound, taskSound());
  const hint = exchanging ? (r.aboard ? "下车中" : "上车中") : nextAction(route, r.next, r.aboard);
  useEffect(() => onAction(hint), [hint, onAction]);

  useLayoutEffect(() => {
    const element = field.current!,
      root = element.parentElement!;
    const header = root.querySelector("header")!,
      footer = root.querySelector("footer")!;
    const measure = () => {
      const box = element.getBoundingClientRect();
      const next = townLayout(
        box.width,
        box.height,
        header.getBoundingClientRect().bottom - box.top + 4,
        footer.getBoundingClientRect().top - box.top - 5,
      );
      const state = { ...current.current };
      const dock = state.stop ?? state.last;
      if (dock !== null) {
        const previous = state.target;
        state.target = endpoint(route, next, dock);
        if (route.id === "train" && dock === 0) state.target.y = previous.y;
        if (route.id === "motorcycle" && dock === 0 && previous.x > 0.4) state.target.x = mountainRoad(next).after;
        if (route.id === "car" && dock === 0 && previous.x < 0.5) state.target.x = crosswalk(route, next).after;
        if (state.phase === "rest" || state.phase === "act") {
          state.pos = atStop(
            route,
            next,
            dock,
            state.target,
            state.phase === "rest" || state.reduced ? 1 : actProgress(state),
          );
          if (route.id === "train" && dock === 1) state.dir = state.pos.y === 1 ? -1 : 1;
        } else if (state.phase === "prepare") {
          state.pos = state.from = endpoint(route, next, 0);
        }
      } else if (state.phase === "rest" && !state.clock && !state.wheel) {
        state.pos = state.from = state.target = newRide(route, next).pos;
      } else {
        const pad = (140 * next.size) / next.w;
        for (const key of ["pos", "from", "target"] as const) {
          const p = state[key];
          const right = route.id === "train" ? railway(next).approach : 1 - pad;
          state[key] = { ...p, x: Math.max(pad, Math.min(right, p.x)) };
          if (route.id === "motorcycle" && (state.phase === "rest" || key === "target"))
            state[key] = roadPoint(route, next, state[key].x * next.w, 0);
        }
      }
      current.current = state;
      setRide(state);
      setLayout(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const node of [element, header, footer]) observer.observe(node);
    return () => observer.disconnect();
  }, [route]);

  useEffect(() => {
    if (open) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let last = performance.now(),
      animation = 0;
    const tick = (now: number) => {
      const state = current.current;
      const dt = Math.min(0.065, (now - last) / 1000);
      if (dt >= 0.015) {
        last = now;
        if (
          !document.hidden &&
          (state.manual || state.flash > 0 || state.reduced !== preference.matches || (!paused && !preference.matches))
        ) {
          const updated = { ...state };
          advance(updated, route, layout, dt, paused, preference.matches, press.current?.aim);
          current.current = updated;
          setRide(updated);
        }
      }
      animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animation);
  }, [layout, route, paused, open]);

  function command(dest: Side | "actor" | { x: number; y: number }) {
    const state = { ...current.current };
    if (dest === "actor") {
      tapVehicle(state, route, l);
      onEffect();
    } else {
      unlock();
      depart(state, route, l, dest);
    }
    current.current = state;
    setRide(state);
  }
  useImperativeHandle(control, () => () => command(current.current.next));
  function down(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const button = (event.target as Element).closest("button");
    const box = event.currentTarget.getBoundingClientRect();
    press.current = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
      command: button?.dataset.command,
      offset: { x: x * l.scale + box.left - event.clientX, y: base * l.scale + box.top - event.clientY },
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function steer(event: PointerEvent<HTMLDivElement>) {
    const p = press.current;
    if (!p || event.pointerId !== p.id || p.command !== "actor") return;
    if (!p.aim && Math.hypot(p.x - event.clientX, p.y - event.clientY) < tapSlop) return;
    const box = event.currentTarget.getBoundingClientRect();
    const aim = roadPoint(
      route,
      l,
      (event.clientX - box.left + p.offset.x) / l.scale,
      (event.clientY - box.top + p.offset.y) / l.scale,
    );
    const state = current.current;
    if (!p.aim || state.phase !== "move" || state.stop !== null || id === "car") command(aim);
    p.aim = aim;
  }
  function up(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || !press.current || event.pointerId !== press.current.id) return;
    steer(event);
    const start = press.current;
    press.current = null;
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y;
    if (start.aim) {
      // A drop on the sign works exactly like a drop on the building beneath it.
      for (const stop of event.currentTarget.querySelectorAll<HTMLButtonElement>(".town-stop")) {
        for (const part of [stop, stop.querySelector("span")!]) {
          const rect = part.getBoundingClientRect();
          if (
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom
          )
            return command(stop.dataset.command === "0" ? 0 : 1);
        }
      }
      return command(start.aim);
    }
    if (pageSwipe(dx, dy, start.command !== undefined))
      return onSwipe(dx < 0 ? 1 : -1);
    if (start.command === "actor") return command("actor");
    if (start.command !== undefined) return command(start.command === "0" ? 0 : 1);
    const box = event.currentTarget.getBoundingClientRect();
    command(roadPoint(route, l, (event.clientX - box.left) / l.scale, (event.clientY - box.top) / l.scale));
  }

  const onLeft = r.phase === "act" && r.stop === 0;
  const green = (onLeft && f.t >= 2 / 3) || (r.last === 0 && !onLeft) || (r.phase === "move" && r.stop !== 0);
  const yellow = onLeft && f.t >= 1 / 3 && !green;
  const starting = launchCount >= 0 ? 1 + launchCount : 3;
  const racing = (r.stop === 1 && r.phase !== "prepare") || (r.phase === "move" && r.flash > 0);
  const startLight = (i: number) => (racing ? "#63e789" : starting >= i ? "#ff6157" : "#704c53");
  const variables = {
    "--signal-red": green || yellow ? "#8c5553" : "#ff6157",
    "--signal-yellow": yellow ? "#ffcf3f" : "#8d704b",
    "--signal-green": green ? "#63e789" : "#2f7463",
    "--start-1": startLight(1),
    "--start-2": startLight(2),
    "--start-3": startLight(3),
    "--barrier": r.completed === 1 ? 1 : r.stop === 1 ? smooth(f.t * 1.4) : 0,
  } as CSSProperties;
  const boat = route.surface === "sea";
  const track = id === "train" ? railway(l) : null;
  return (
    <div
      className="valley-field town-field"
      ref={field}
      onPointerDown={down}
      onPointerMove={steer}
      onPointerUp={up}
      onPointerCancel={(event) => {
        if (press.current?.id !== event.pointerId) return;
        const aim = press.current?.aim;
        press.current = null;
        if (aim) command(aim);
      }}
      data-phase={r.phase}
      data-aboard={r.aboard}
      data-destination={r.stop}
      style={variables}
      aria-label={route.scene}
    >
      <svg className="town-view" viewBox={`0 0 ${l.w} ${l.h}`} aria-hidden="true">
        <Scenery route={route} l={l} />
        {r.manual && r.phase === "move" && (
          <g transform={`translate(${target.x} ${target.y})`} fill="none" stroke="#fff5b6" strokeWidth="5">
            <ellipse rx="33" ry={airborne(route) ? 31 : 13} />
            <ellipse rx="16" ry={airborne(route) ? 16 : 6} fill="#ffc457" />
          </g>
        )}
        <g clipPath={track ? "url(#town-rail-window)" : id === "motorcycle" ? "url(#town-road-window)" : undefined}>
          {!boat && (
            <ellipse
              cx={x}
              cy={id === "airplane" ? project(route, l, endpoint(route, l, 0)).y + 2 : base + 3}
              rx={f.width * s * 0.49}
              ry={11 * s}
              fill="#253243"
              opacity={
                id === "airplane"
                  ? 0.24 * Math.max(0, (r.pos.y - 0.48) / 0.5)
                  : airborne(route)
                    ? 0
                    : 0.25 - f.pulse * 0.08
              }
            />
          )}
          <Trails route={route} r={r} l={l} f={f} />
          <g
            transform={`translate(${f.artX} ${y}) scale(${dir * s} ${s}) rotate(${tilt} 0 ${id === "motorcycle" || id === "skateboard" ? 0 : -75})`}
          >
            <VehicleArt id={id} pose={pose} />
          </g>
        </g>
        {track && <PortalFront l={l} />}
        <StationEffects route={route} r={r} l={l} f={f} />
      </svg>
      {([0, 1] as const).map((side) => {
        const pin = landmark(route, l, side);
        const [place, task] = route.stops[side];
        const activity = passenger(id)
          ? r.aboard && side === r.source
            ? "乘客已上车"
            : nextAction(route, side, r.aboard || side !== r.source)
          : task;
        const cloud = id === "airplane" && side === 1;
        const landmarkHeight = cloud ? 106 : id === "motorcycle" ? (side ? 230 : 263) : 178;
        const fieldTop = Math.max(l.top, pin.y - landmarkHeight * pin.scale);
        const fieldBottom = track
          ? track.lower + 15 * l.size
          : passenger(id)
            ? doorstep(route, l, side).y + 10
            : pin.y + 14 * pin.scale;
        const fieldY = (fieldTop + fieldBottom) / 2;
        // Keep the sign clear of the windows as a vehicle pulls up. The landmark
        // retains its full hit area even when the sign moves above the roof.
        // Clear the whole jump before takeoff so the sign never trails the rider's face.
        const jumping = id === "skateboard" && r.stop === side;
        const actorTop = jumping ? target.y - (f.height + jumpHeight(side)) * s : y - f.height * s;
        let offset = 0;
        if (id === "car" && !side) offset = Math.max(80, 55 / l.scale);
        if (track && fieldTop - l.top < 49 / l.scale)
          offset = (side ? -132 : 100) * pin.scale + (side ? -50 : 60) / l.scale;
        if (jumping && actorTop - l.top < 65 / l.scale) offset = (side ? -1 : 1) * (137 * s + 42 / l.scale);
        const near = Math.abs(x - pin.x - offset) < (f.width * s) / 2 + (cloud ? 28 : 65) / l.scale;
        const above =
          passenger(id) ||
          route.surface === "work" ||
          route.surface === "rail" ||
          cloud ||
          (id === "car" && side) ||
          ["truck", "bicycle", "firetruck", "motorcycle", "skateboard", "policecar"].includes(id);
        const labelY = above
          ? Math.max(l.top + 27 / l.scale, fieldTop - 23 / l.scale)
          : id === "helicopter"
            ? Math.min(l.bottom - 24 / l.scale, pin.y + 42 * l.size + 20 / l.scale)
            : pin.y;
        const signY =
          (near || jumping) && actorTop < labelY + 25 / l.scale && y > labelY - 24 / l.scale
            ? Math.max(l.top + 34 / l.scale, actorTop - 27 / l.scale)
            : labelY;
        return (
          <button
            type="button"
            key={place}
            data-command={side}
            className="valley-actor town-stop"
            aria-label={`${place}，${activity}`}
            data-suggested={r.next === side}
            style={{
              left: pin.x * l.scale,
              top: fieldY * l.scale,
              height: (fieldBottom - fieldTop) * l.scale,
            }}
            onClick={(event) => {
              if (!event.detail) command(side);
            }}
          >
            <span data-guide={r.phase === "rest" && r.next === side || undefined}
              style={{ left: offset * l.scale, top: (signY - fieldY) * l.scale }}>{place}</span>
          </button>
        );
      })}
      <button
        type="button"
        className="valley-actor town-vehicle"
        data-command="actor"
        aria-label={`点${name}，${route.tap}`}
        style={{
          width: f.hit.width * l.scale + (f.hit.width < f.width * s - 0.01 ? 0 : 16),
          height: f.height * s * l.scale + 10,
          left: f.hit.x * l.scale,
          top: y * l.scale,
          ...(f.hit.width < f.width * s - 0.01
            ? { minWidth: 0, visibility: f.hit.width < 1 ? "hidden" : "visible" }
            : {}),
        }}
        onClick={(e) => {
          if (!e.detail) command("actor");
        }}
      />
    </div>
  );
}

export default function TrafficTown({ navigation, onEffect, ...props }: Props) {
  const { items, index, speakerOn, lessonOn, playStage, onPlay, onSelect } = props;
  const { playing } = useFamily();
  const [panel, setPanel] = useState<Panel>(null);
  const open = panel !== null;
  const [paused, setPaused] = useState(false);
  const [action, setAction] = useState("");
  const control = useRef<() => void>(null);
  const item = items[index],
    route = routeFor(item.name);
  const caption = playStage === "sound" ? item.sound : playStage === "lesson" ? item.prompt : item.pinyin;
  return (
    <main
      className="dino-valley zoo-world traffic-town"
      aria-label="交通小镇"
      data-vehicle={route.id}
      data-surface={route.surface}
      data-frozen={paused || open || !!playStage}
    >
      <h1 className="sr-only">小耳朵点点乐 · 交通小镇 · {route.scene}</h1>
      <span className="sr-only">点场景移动，拖车身驾驶，点车身听声音，点两边的地点互动。左右滑动空地换车。</span>
      {!playing && <TownSymbols />}
      <Field
        key={route.id}
        name={item.name}
        sound={speakerOn && !playStage && !open}
        {...{ route, paused: paused || !!playStage, open, control, onEffect }}
        onAction={setAction}
        onSwipe={(amount) => onSelect((index + items.length + amount) % items.length)}
      />
      <ExplorerControls
        {...props}
        {...{ navigation, panel, setPanel, paused, setPaused, caption }}
        species="车辆"
        title="交通小镇"
        hint="正在听交通工具的声音"
        callLabel={speakerOn ? `听${item.name}的名字和声音${lessonOn ? "，再听小知识" : ""}` : `让${item.name}做动作`}
        onCall={() => (speakerOn ? onPlay() : control.current?.())}
        thumbnail={(name) => (
          <svg className="town-thumb" viewBox="-146 -188 292 203" aria-hidden="true">
            <VehicleArt id={routeFor(name).id} />
          </svg>
        )}
      >
        <button
          type="button"
          className="valley-action"
          aria-label={`${item.name}的专属动作，${action}`}
          onClick={() => control.current?.()}
        >
          <Icon name="sparkle" />
          {action}
        </button>
      </ExplorerControls>
    </main>
  );
}
