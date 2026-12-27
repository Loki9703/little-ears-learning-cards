import { type Garden, type Layout, type Point, type Slot, unit } from "./garden";

export type Command = Slot | "next" | "share";
type Phase = "idle" | "pick" | "whole" | "prepare" | "ready" | "serve" | "happy";
export type Harvest = {
  phase: Phase;
  slot: Slot;
  elapsed: number;
  demo: boolean;
  share: boolean;
  advance: boolean;
  work: number;
  plated: boolean;
  picked?: number[];
  from?: Point;
};
export const fresh = (slot: Slot = 2): Harvest => ({
  phase: "idle",
  slot,
  elapsed: 0,
  demo: false,
  share: false,
  advance: false,
  work: 0,
  plated: false,
});
export function duration(state: Harvest, garden: Garden) {
  switch (state.phase) {
    case "idle":
      return 8;
    case "pick":
      return state.from ? 0.45 : 0.68;
    case "whole":
      return 1.55;
    case "prepare":
      return ["avocado", "pineapple", "banana", "grape", "melon", "mango"].includes(garden.id) ? 2.35 : 1.7;
    case "ready":
      return state.demo ? 3 : 1.8;
    case "serve":
      return 0.65;
    case "happy":
      return 1.45;
  }
}
export const progress = (state: Harvest, garden: Garden) =>
  unit((state.phase === "prepare" ? state.work : 0) + state.elapsed / duration(state, garden));
function pluck(slot: Slot, from?: Point, share = false): Harvest {
  return { ...fresh(slot), phase: "pick", from, share };
}
function step(state: Harvest, phase: Phase): Harvest {
  return { ...state, phase, elapsed: 0, advance: false, from: undefined };
}
export function nearPlate({ x, y }: Point, l: Layout) {
  const r = l.bunny;
  return (
    (Math.abs(x - r.x) < r.s * 65 && y > r.y - 160 * r.s && y < r.y + 24 * r.s) ||
    (Math.abs(x - l.plate.x) < 80 * l.plate.s && Math.abs(y - l.plate.y) < 60 * l.plate.s)
  );
}
export function nearBasket({ x, y }: Point, { basket: b }: Layout) {
  return Math.abs(x - b.x) <= 105 * b.s && y >= b.y - 157 * b.s && y <= b.y + 12 * b.s;
}
export function drop(state: Harvest, slot: Slot, point: Point, l: Layout, prepared: boolean): Harvest {
  const from = { x: unit(point.x / l.w), y: unit(point.y / l.h) };
  const share = nearPlate(point, l);
  if (prepared) {
    if (state.phase !== "ready") return state;
    return share ? { ...step(state, "serve"), demo: false, from } : { ...state, demo: false, share: false };
  }
  // A whole fruit delivered to the helper still has to be processed.
  return share || nearBasket(point, l) ? pluck(slot, from, share) : state;
}
export function interact(state: Harvest, c: Command): Harvest {
  if (typeof c === "number") return pluck(c);
  const share = c === "share" || state.share;
  const manual = { ...state, demo: false, share };
  switch (state.phase) {
    case "idle":
      return pluck(state.slot, undefined, share);
    case "whole":
      return step(manual, "prepare");
    case "ready":
      return step(manual, "serve");
    case "pick":
    case "prepare":
      return { ...manual, advance: true };
    case "serve":
    case "happy":
      return { ...state, demo: false };
  }
}
export function resume(state: Harvest): Harvest {
  if (state.phase === "idle" || state.demo) return state;
  return { ...state, demo: true };
}
export function running(state: Harvest, paused: boolean, reduced: boolean) {
  if (state.demo || state.phase === "idle") return !paused && !reduced;
  return (state.phase !== "ready" && state.phase !== "whole") || (state.phase === "ready" && state.share);
}
export function tick(state: Harvest, garden: Garden, dt: number, paused: boolean, reduced: boolean): Harvest {
  if (!running(state, paused, reduced)) return state;
  const elapsed = state.elapsed + dt;
  if (elapsed < (reduced ? 0.1 : duration(state, garden) * (state.phase === "prepare" ? 1 - state.work : 1)))
    return { ...state, elapsed };
  switch (state.phase) {
    case "idle":
      return { ...pluck(state.slot), demo: true };
    case "pick":
      return step(state, state.share || state.advance ? "prepare" : "whole");
    case "whole":
      return step(state, "prepare");
    case "prepare":
      return step({ ...state, share: state.share || state.advance, work: 1 }, "ready");
    case "ready":
      return step(state, "serve");
    case "serve":
      return step({ ...state, plated: true }, "happy");
    case "happy":
      return { ...fresh(((state.slot + 1) % 3) as Slot), plated: true };
  }
}
export function actionText(s: Harvest, g: Garden, name: string) {
  if (s.phase === "idle") return "摘" + name;
  if (s.phase === "happy" || s.phase === "serve") return "摆好啦";
  if (s.phase === "ready" || s.phase === "prepare" || s.share) return "去摆盘";
  return g.action;
}
