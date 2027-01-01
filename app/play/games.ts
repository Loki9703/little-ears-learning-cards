import type prompts from "./prompts.json";
import voiceVersions from "./voiceVersions.json";

export const themes = ["animals", "vehicles", "fruits", "dinosaurs"] as const;
export type Theme = (typeof themes)[number];
export type Cue = keyof typeof prompts;
export type Entry = {
  name: string;
  audio?: string;
  effect?: string;
  effectDuration?: number;
  effectVolume?: number;
};
export type Library = Record<Theme, { label: string; icon: string; items: Entry[] }>;
export const catalogue = {
  animals: ["hide", "feed", "ducks", "animal"],
  vehicles: ["fire", "build", "vehicle"],
  fruits: ["juice", "cake", "colors"],
  dinosaurs: ["hatch", "tracks", "features"],
} as const;
export const titles = {
  picnic: "小兔的野餐",
  hide: "躲猫猫",
  feed: "喂小动物",
  ducks: "小鸭找妈妈",
  animal: "谁在叫",
  fire: "消防救援",
  build: "盖房子",
  vehicle: "什么车来了",
  juice: "榨果汁",
  cake: "装饰蛋糕",
  colors: "找颜色",
  hatch: "孵恐龙蛋",
  tracks: "跟着脚印走",
  features: "猜猜是哪只",
};
export type Game = keyof typeof titles;
export type Activity = Exclude<Game, "picnic">;
export const food = [
  ["大熊猫", "竹子", "bamboo"],
  ["小猴子", "香蕉", "banana"],
  ["小兔子", "胡萝卜", "carrot"],
] as const;
export const flavors: Record<string, string> = { 草莓: "#eb4953", 橙子: "#ffaf28", 蓝莓: "#7651b9" };
export const colors = [
  ["苹果", "red", "#ef4140"],
  ["香蕉", "yellow", "#ffda39"],
  ["蓝莓", "blue", "#446bd7"],
  ["西瓜", "green", "#49ab56"],
  ["葡萄", "purple", "#8649b8"],
] as const;
export const features = [
  ["三角龙", "horns"],
  ["腕龙", "neck"],
  ["剑龙", "plates"],
  ["无齿翼龙", "wings"],
  ["甲龙", "club"],
] as const;
// Restrict listening rounds to short, distinguishable calls and street sounds.
const animalSounds = [
  "小狗",
  "小猫",
  "小鸭",
  "小牛",
  "小羊",
  "大公鸡",
  "小猪",
  "小马",
  "小青蛙",
  "大象",
  "狮子",
  "小鸟",
];
const vehicles = ["消防车", "火车", "自行车", "摩托车", "小汽车", "挖掘机", "救护车"];
const reveals = ["小兔子", "小猫", "小狗", "小猴子", "大熊猫", "小熊", "小猪"];
export type Round = {
  game: Activity;
  cues: Cue[];
  result: Cue;
  options: string[];
  answer?: string;
  subject?: string;
  quiz?: Theme;
  swatch?: string;
};

export function planRound(game: Activity, turn: number): Round {
  const basic = (cues: Cue[], result: Cue, options: string[] = []): Round => ({
    game,
    cues,
    result,
    options,
  });
  const quiz = (theme: Theme, pool: string[], cue: Cue): Round => {
    const count = turn < 2 ? 2 : 3;
    const answer = pool[turn % pool.length];
    const options = Array.from({ length: count }, (_, i) => pool[(turn + i) % pool.length]);
    const slot = (turn + Math.floor(turn / 3)) % count;
    [options[slot], options[0]] = [options[0], options[slot]];
    return { ...basic([cue], "found", options), quiz: theme, subject: answer, answer };
  };
  switch (game) {
    case "hide":
      return {
        ...basic(["hide"], "found", ["左边", "中间", "右边"]),
        answer: ["中间", "右边", "左边"][turn % 3],
        subject: reveals[turn % reveals.length],
      };
    case "feed": {
      const [subject, answer, cue] = food[turn % food.length];
      return {
        ...basic(
          [cue],
          "yummy",
          food.map(([, item]) => item),
        ),
        answer,
        subject,
      };
    }
    case "ducks":
      return basic(["duck", "duckAgain", "duckAgain"], "together", ["黄围巾", "蓝围巾", "红围巾"]);
    case "build":
      return basic(["dig", "truck", "roof"], "home", ["挖掘机", "货车", "小房子"]);
    case "fire":
      return basic(["water", "spray"], "safe", ["消防栓", "小木屋"]);
    case "juice":
      return basic(["juice", "mix"], "juiceDone", Object.keys(flavors));
    case "cake":
      return basic(["cake", "more", "more"], "cakeDone", Object.keys(flavors));
    case "tracks":
    case "hatch": {
      const subject = ["三角龙", "腕龙", "霸王龙", "无齿翼龙", "剑龙", "甲龙"][turn % 6];
      const route =
        game === "tracks"
          ? basic(["tracks", "nextTrack", "nextTrack"], "dino", ["第一串脚印", "第二串脚印", "第三串脚印"])
          : basic(["hatch", "crack", "peek"], "dino", ["恐龙蛋"]);
      return { ...route, subject };
    }
    case "animal":
      return quiz("animals", animalSounds, "animal");
    case "vehicle":
      return quiz("vehicles", vehicles, "vehicle");
    case "colors":
      return {
        ...quiz(
          "fruits",
          colors.map(([name]) => name),
          colors[turn % colors.length][1],
        ),
        swatch: colors[turn % colors.length][2],
      };
    case "features":
      return quiz(
        "dinosaurs",
        features.map(([name]) => name),
        features[turn % features.length][1],
      );
  }
}

export function nextTargets(round: Round, steps: string[]) {
  if (steps.length >= round.cues.length) return [];
  if (round.answer) return [round.answer];
  switch (round.game) {
    case "ducks":
      return round.options.filter((option) => !steps.includes(option));
    case "cake":
    case "juice":
    case "hatch":
      return round.options;
    default:
      return [round.options[steps.length]];
  }
}

export function mixture(names: string[]) {
  if (!names.length) return "transparent";
  const rgb = names.map((name) => parseInt(flavors[name].slice(1), 16));
  return (
    "rgb(" +
    [16, 8, 0]
      .map((shift) => Math.round(rgb.reduce((n, v) => n + ((v >> shift) & 255), 0) / names.length))
      .join(",") +
    ")"
  );
}

export function spoken(cue: Cue) {
  // The CDN and browser may keep an immutable WAV for a week. Only refetch
  // a prompt when the recording itself has changed.
  return { src: "/audio/play/" + cue + ".wav?v=" + voiceVersions[cue] };
}
export function question(cue: Cue, round: Round, library: Library) {
  const clip = spoken(cue);
  if (cue === round.result && round.subject) {
    const theme = round.quiz ?? (round.game === "hide" || round.game === "feed" ? "animals" : "dinosaurs");
    const card = library[theme].items.find((c) => c.name === round.subject);
    return card?.audio ? [clip, { src: card.audio }] : [clip];
  }
  if (!round.quiz || (cue !== "animal" && cue !== "vehicle")) return [clip];
  const card = library[round.quiz].items.find((c) => c.name === round.answer);
  return card?.effect ? [clip, effect(card)] : [clip];
}
export function effect(card: Entry) {
  return {
    src: card.effect ?? "",
    volume: card.effectVolume ?? 0.6,
    limit: Math.min(2550, card.effectDuration ?? 2200),
  };
}
