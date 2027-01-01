import type { AnimalSlug } from "../animalMotion";
import { clamp, type Journey, type Position, type Step } from "../valley/motion";
import { blend, hold } from "../zoo/playPose";
import type { MonkeyStep } from "../zoo/monkey";
import type { Region, Toy } from "./places";
import { islandStep, locate, planRoam, type Point } from "./world";

export type StoryId = Exclude<Toy, "bridge" | "crossing"> | "parade" | "visit" | "race" | "river" | "echo" | "trail";
type Role = {
  slug: AnimalSlug; delay: number; seconds: number; goal?: Point; walk?: number; face?: 1 | -1;
};
function act(slug: AnimalSlug, delay: number, seconds: number, face?: 1 | -1): Role {
  return { slug, delay, seconds, face };
}
function approach(slug: AnimalSlug, delay: number, walk: number, x: number, y: number, seconds = 0): Role {
  return { slug, delay, walk, goal: { x, y }, seconds };
}

// Every participant and prop samples the same time. Nothing queues a delayed
// callback that could wake a hidden map or interrupt the next animal's turn.
type Script = { duration: number; still: number; lines: [number, string][]; roles: Role[] };
export const scripts: Record<StoryId, Script> = {
  lotus: { duration: 3.4, still: 2.38, lines: [[0, "小鸭游过来啦"], [1.45, "青蛙跳上荷叶"]],
    roles: [approach("duck", 0, 1.12, 956, 680, 1.9), approach("frog", 1.45, .9, 0, 0)] },
  mill: { duration: 4.2, still: 1.7, lines: [[0, "风车转起来啦"], [1, "小鸟展翅飞"]],
    roles: [act("bird", .15, 3.9)] },
  fall: { duration: 9.4, still: 4.1, lines: [[0, "纸船出发啦"], [1.2, "钻过小桥"], [3.1, "小鱼打招呼"],
    [5.4, "还有一座桥"], [7, "游到大海啦"]], roles: [act("fish", 2.85, 2.7)] },
  shade: { duration: 5.8, still: 1.88, lines: [[0, "花伞转呀转"], [1, "小螃蟹来啦"], [3.6, "挥挥小钳子"]],
    roles: [approach("turtle", .14, 1.4, 904, 983, 3.5)] },
  bell: { duration: 4.8, still: 2.1, lines: [[0, "叮铃铃"], [.48, "公鸡打鸣啦"], [2, "小牛吃青草"]],
    roles: [act("rooster", .35, 2.5), act("cow", 1.38, 3), act("sheep", 2.4, 1.8)] },
  sail: { duration: 6.4, still: 2.22, lines: [[0, "小船出海啦"], [1.4, "海豚跳一跳"], [4.55, "小船回来啦"]],
    roles: [act("rooster", .11, 2.5)] },
  ocean: { duration: 6.4, still: 2.22, lines: [[0, "海风吹呀吹"], [1.4, "海豚来啦"], [4.55, "挥挥小尾巴"]],
    roles: [act("lion", .18, 2.4, 1)] },
  ball: { duration: 4.35, still: 2.6, lines: [[0, "小狗追彩球"], [1.65, "小猫也来玩"]],
    roles: [approach("dog", 0, 1.45, 361, 762, 2.6), approach("cat", .75, 1.52, 491, 820, 2)] },
  apple: { duration: 4.65, still: 2.5, lines: [[0, "苹果掉下来啦"], [1.1, "小兔吃苹果"], [2.55, "蝴蝶飞来啦"]],
    roles: [approach("rabbit", .35, 1.12, 712, 974, 2.5), act("butterfly", 1.4, 3.25)] },
  bloom: { duration: 4, still: 1.7, lines: [[0, "小花开啦"], [1.1, "蝴蝶来跳舞"]],
    roles: [act("butterfly", .1, 3.8), act("bee", .75, 3.25)] },
  trail: { duration: 5.8, still: 2.68, lines: [[0, "花儿开啦"], [1.04, "蝴蝶来啦"], [4.25, "蝴蝶飞回家"]],
    roles: [act("butterfly", 0, 5.8)] },
  bamboo: { duration: 4.25, still: 2, lines: [[0, "竹叶飘下来"], [.95, "熊猫吃竹子"]],
    roles: [act("panda", .43, 3.6), act("bear", 1.45, 2.7)] },
  banana: { duration: 5, still: 2.58, lines: [[0, "小猴爬树啦"], [2.25, "摘到香蕉啦"]],
    roles: [{ ...approach("monkey", 0, 1.5, 1725, 636, 3.45), face: 1 }] },
  bud: { duration: 5.35, still: 3, lines: [[0, "大象浇花啦"], [1.65, "花儿开啦"], [2.6, "蜜蜂来采蜜"]],
    roles: [act("elephant", 0, 3, -1), act("bee", 1, 4.35)] },
  parade: { duration: 5.1, still: 2.5, lines: [[0, "小鸭排队游"], [2.7, "白鹅拍拍翅膀"]],
    roles: [approach("duck", 0, 4.3, 858, 712, .75), act("goose", 2.25, 2.7)] },
  visit: { duration: 6.5, still: 3.2, lines: [[0, "小鸟去串门"], [2.7, "小熊打招呼"]],
    roles: [act("bird", 0, 6.5), act("bear", 2.5, 2.7)] },
  race: { duration: 4.3, still: 2.2, lines: [[0, "小马跑起来啦"], [1.4, "小羊跳一跳"]],
    roles: [approach("horse", 0, 1.25, 600, 596, 2), act("sheep", 1.05, 1.98), act("pig", 1.5, 2.75)] },
  river: { duration: 4.6, still: 2.35, lines: [[0, "小乌龟探头"], [1.2, "小鱼吐泡泡"]],
    roles: [act("turtle", 0, 1.94), act("fish", 1.02, 3.43), act("goose", 2.18, 2.42)] },
  echo: { duration: 4.1, still: 1.94, lines: [[0, "狮子吼一吼"], [1.5, "大象扇耳朵"]],
    roles: [act("lion", 0, 2.38, -1), act("elephant", 1.34, 2.73, 1)] },
};

export const surprises: Record<Region, StoryId[]> = {
  pond: ["parade", "lotus", "mill", "visit", "river"], farm: ["bell", "race"], garden: ["apple", "ball", "bloom"],
  woods: ["banana", "bamboo", "visit"], plain: ["bud", "echo"],
};
export const linked: Partial<Record<AnimalSlug, StoryId>> = {
  duck: "parade", dog: "ball", elephant: "bud", monkey: "banana", panda: "bamboo",
  rabbit: "apple", butterfly: "bloom", rooster: "bell", horse: "race", lion: "echo", turtle: "river",
};

export function greeting(slug: AnimalSlug, point: Position, t: number): Step {
  const phase = t * 2;
  return { action: t, point, progress: t, phase, stride: 0,
    walking: slug === "rabbit" ? Math.sin(phase * Math.PI) ** 2 : 0 };
}

export function startStory(id: StoryId, auto: boolean, position: (slug: AnimalSlug) => Position,
  still = false, flowers?: Point[]) {
  const script = scripts[id];
  const actors = new Map<AnimalSlug, { role: Role; trip?: Journey; from: Position }>();
  for (const role of script.roles) {
    const from = { ...position(role.slug) };
    if (role.slug === "frog") from.x = Math.round(from.x);
    const trip = role.goal && planRoam(role.slug, from, role.goal);
    if (trip && role.walk) trip.duration = role.walk;
    actors.set(role.slug, { role, trip, from });
  }
  return { id, auto, actors, script, flowers, elapsed: still ? script.still : 0, nudged: -1, taps: 0 };
}
export type Story = ReturnType<typeof startStory>;

// The painter and the touch surface both sample this path. A second tap
// gives the moving ball a little extra bounce without replaying the voice.
export function ballPose(story: Story | null) {
  const t = story?.id === "ball" ? story.elapsed : 0;
  const roll = -62 * blend(t, 0, .59) + 125 * blend(t, .59, 2.3) - 63 * blend(t, 2.48, 4.22);
  const bounce = Math.abs(Math.sin(Math.min(t, 3) * Math.PI * 2)) * hold(t, 0, .42, 1.9, 3);
  const base = 812 - 42 * hold(t, 0, .6, 1.1, 2.4);
  const kick = story?.id === "ball" ? Math.sin(Math.PI * clamp((t - story.nudged) / .59)) : 0;
  return { x: 399 + roll, y: base - bounce * 23 - 53 * kick, base, turn: roll / 24 + kick };
}

export function applePose(story: Story | null) {
  const t = story?.id === "apple" ? story.elapsed : 0;
  const fall = blend(t, .05, .98), bite = blend(t, 1.53, 2.87);
  return { x: 684 - 10 * fall + 26 * bite, y: 765 + 188 * fall - 34 * bite, bite };
}

export function storyCaption({ script, elapsed }: Story) {
  let text = "";
  for (const [time, line] of script.lines) if (elapsed >= time) text = line;
  return text;
}

export function storyStep(story: Story, slug: AnimalSlug): MonkeyStep | null {
  const actor = story.actors.get(slug);
  if (!actor) return null;
  const { role, from, trip } = actor;
  const local = story.elapsed - role.delay;
  if (trip && local < trip.duration) return islandStep(slug, trip, Math.max(0, local));
  const point = { ...(trip?.to ?? from) };
  if (role.face) point.direction = role.face;
  if (story.id === "lotus" && slug === "duck") point.direction = -1;
  const t = role.seconds ? clamp((local - (trip?.duration ?? 0)) / role.seconds) : 0;
  const step: MonkeyStep = greeting(slug, point, t);
  if (slug === "rabbit") step.walking = 0; // Stay by the apple after landing.
  if (slug === "monkey") {
    const lift = 62 * hold(t, .08, .36, .55, .84);
    step.phase = lift / 32;
    step.tree = { lift, grip: hold(t, 0, .1, .82, .92), fruit: blend(t, .33, .45) * (1 - blend(t, .91, 1)) };
  }
  return step;
}

// Visitors leave their normal route for a single flight and rejoin it at
// the same position. Their tap target follows the drawing, even mid-flight.
export function storyFoot(story: Story | null, slug: AnimalSlug, point: Position): Point {
  const home = locate(slug, point);
  const actor = story?.actors.get(slug);
  if (!actor || !story || !actor.role.seconds) return home;
  const f = clamp((story.elapsed - actor.role.delay) / actor.role.seconds);
  if (story.id === "trail" && story.flowers && story.flowers.length >= 3) {
    // Visit every turn instead of cutting across a child's loop. Allow the
    // same time for approaching and leaving even on a short flower path.
    const flowers = story.flowers;
    const hop = 2.4 / (flowers.length - 1);
    const i = Math.floor((story.elapsed - 1.48) / hop);
    const entering = story.elapsed < 1.48, leaving = story.elapsed >= 3.88;
    const a = entering ? home : leaving ? flowers.at(-1)! : flowers[i];
    const b = entering ? flowers[0] : leaving ? home : flowers[i + 1];
    const k = entering ? blend(story.elapsed, 0, 1.48) : leaving ? blend(story.elapsed, 3.88, story.script.duration)
      : blend(story.elapsed, 1.48 + i * hop, 1.48 + (i + 1) * hop);
    const arc = Math.min(92, 17 + Math.hypot(b.x - a.x, b.y - a.y) * .16);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - 4 * k * (1 - k) * arc };
  }
  const visit = (x: number, y: number, lift: number) => {
    const k = hold(f, 0, .43, .57, 1);
    const wave = Math.sin(f * Math.PI * 4);
    return { x: home.x + (x - home.x + wave * 20) * k,
      y: home.y + (y - home.y) * k - k * (1 - k) * lift * 4 + wave * k * 18 };
  };
  if (slug === "bee") return story.id === "bud" ? visit(1441, 962, 180) : visit(313, 994, 42);
  if (slug === "butterfly") return story.id === "apple" ? visit(615, 946, 56) : visit(418, 991, 82);
  if (slug === "bird") return story.id === "visit" ? visit(1430, 239, 94) : visit(940, 343, 80);
  return home;
}

export const bedtime: Partial<Record<AnimalSlug, Point>> = {
  dog: { x: 254, y: 727 }, cat: { x: 574, y: 817 }, cow: { x: 622, y: 395 },
  sheep: { x: 410, y: 552 }, pig: { x: 282, y: 470 }, rooster: { x: 449, y: 327 },
  panda: { x: 1848, y: 433 }, bear: { x: 1543, y: 382 }, rabbit: { x: 711, y: 984 },
  lion: { x: 1825, y: 965 }, monkey: { x: 1713, y: 620 }, turtle: { x: 893, y: 1015 },
};
