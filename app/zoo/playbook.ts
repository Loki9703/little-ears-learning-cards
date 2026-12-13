import type { AnimalSlug } from "../animalMotion";
import { choices, cubActions, isCub, type CubAction } from "./cubs";
import { zooActs } from "./motion";

export type PlayAnimal = Exclude<AnimalSlug, "goose">;

// One row per card. The dedicated footer action remains available immediately.
// Four scene-only responses have a different ending from the regular trick.
export const tricks = {
  sit: ["坐下歪头", 3.1], shake: ["抬爪握手", 3], fetch: ["叼球送回", 4.8],
  stretch: ["伸懒腰", 3.4], groom: ["舔爪洗脸", 3.5], box: ["钻纸箱", 4.1],
  croak: ["鼓腮呱呱叫", 3], tongue: ["伸舌捉虫", 2.8], plunge: ["扑通入水", 3.2],
  fan: ["扇大耳朵", 3], fruit: ["卷起水果", 3.6], water: ["给花浇水", 4.4],
  circle: ["摆尾转圈", 3.6], arch: ["穿过石洞", 4.2], weeds: ["躲进水草", 3.6],
  swat: ["甩尾赶小虫", 3.2], chew: ["慢慢嚼草", 3.6], lick: ["舔鼻尖", 2.8],
  wool: ["抖抖羊毛", 2.9], graze: ["低头吃草", 3.4], rub: ["蹭蹭树干", 3.4],
  scratch: ["爪子刨土", 3.2], peck: ["低头啄米", 3.6], fluff: ["抖抖羽毛", 2.8],
  apple: ["闻苹果", 3.1], mud: ["踩泥坑", 3.4], tumble: ["打个滚", 3.5],
  hoof: ["抬蹄刨地", 3.2], drink: ["低头喝水", 3.6], hurdle: ["跨过小木桩", 3.4],
  sing: ["落枝唱歌", 3.8], nest: ["衔草筑巢", 3.8], listen: ["歪头听声", 2.8],
  hill: ["爬过小坡", 5], sun: ["伸腿晒太阳", 3.7], nibble: ["啃菜叶", 3.5],
  fold: ["落花合翅", 3.6], glide: ["随风滑翔", 4], flutter: ["轻扇翅膀", 3],
  pollen: ["搓花粉", 3.2], eight: ["飞个小八字", 4.5], hive: ["飞回蜂巢", 3.2],
  ears: ["竖耳听声", 2.8], wash: ["前爪洗脸", 3.3], hedge: ["躲进草丛", 3.7],
  mane: ["抖鬃毛", 3], bow: ["伸懒腰", 3.4], yawn: ["趴下打哈欠", 4.3],
  swing: ["荡树藤", 4.1], peel: ["剥香蕉", 3.6], hello: ["坐在树枝上招手", 3.4],
  pad: ["跳到荷叶上", 1.2], bubbles: ["补一串泡泡", 2.5], bite: ["咬一口草", 2.8], flag: ["跑到旗下", 1.6],
} as const;
export type Trick = keyof typeof tricks;
export const duckGames = { line: "排队游泳", forage: "低头找水草", dive: "潜水抓鱼", splash: "拍翅戏水" };
export type DuckGame = keyof typeof duckGames;
export type Action = Trick | DuckGame | CubAction | "main";
type Card = { taps: readonly Action[]; prop: string; response: Action };
function row(a: Trick, b: Trick, c: Trick, prop: string, response: Trick = c): Card {
  return { taps: [a, b, c, "main"], prop, response };
}

export const playbook: Record<PlayAnimal, Card> = {
  dog: row("sit", "shake", "fetch", "彩球"),
  cat: row("stretch", "groom", "box", "纸箱"),
  frog: row("croak", "tongue", "plunge", "荷叶", "pad"),
  elephant: row("fan", "fruit", "water", "花苞"),
  fish: row("circle", "arch", "weeds", "泡泡", "bubbles"),
  cow: row("swat", "chew", "lick", "草丛", "bite"),
  sheep: row("wool", "graze", "rub", "树干"),
  rooster: row("scratch", "peck", "fluff", "谷粒", "peck"),
  pig: row("apple", "mud", "tumble", "泥坑", "mud"),
  horse: row("hoof", "drink", "hurdle", "小旗", "flag"),
  duck: { taps: ["line", "forage", "dive", "splash"], prop: "荷花", response: "line" },
  bird: row("sing", "nest", "listen", "鸟巢", "nest"),
  turtle: row("hill", "sun", "nibble", "菜叶"),
  butterfly: row("fold", "glide", "flutter", "花朵", "fold"),
  bee: row("pollen", "eight", "hive", "蜂巢"),
  rabbit: row("ears", "wash", "hedge", "草丛"),
  lion: row("mane", "bow", "yawn", "树荫"),
  monkey: row("swing", "peel", "hello", "树藤", "swing"),
  bear: { taps: choices.bear, prop: "花丛", response: "sniff" },
  panda: { taps: choices.panda, prop: "竹叶", response: "roll" },
};

export const isTrick = (action: Action): action is Trick => Object.hasOwn(tricks, action);
export function actionLabel(slug: PlayAnimal, action: Action) {
  if (action === "main") return zooActs[slug].label;
  if (isTrick(action)) return tricks[action][0];
  if (action in duckGames) return duckGames[action as DuckGame];
  return cubActions[action as CubAction].label;
}

// Roaming has its own cursor so that a pause between taps doesn't skip a trick.
export function animalPlaylist(slug: PlayAnimal) {
  const { taps } = playbook[slug];
  let tap = 0, idle = isCub(slug) ? 0 : taps.length - 1, last: Action | undefined;
  return (input: "tap" | "auto" | Action): Action => {
    if (input === "tap") {
      if (taps[tap % taps.length] === last) tap++;
      last = taps[tap++ % taps.length];
    } else if (input === "auto") {
      if (taps[idle % taps.length] === last) idle++;
      last = taps[idle++ % taps.length];
    } else last = input;
    return last;
  };
}
