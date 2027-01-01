export type Crop = "tree" | "palm" | "patch" | "berry" | "vine" | "rosette";
type Variety = {
  id: string;
  scene: string;
  crop: Crop;
  action: string;
  discovery: string;
  leaves: string;
  shade: string;
  flower: string;
};

// The card name is also the key used by the audio player and the catalogue.
export const gardens = {
  苹果: {
    id: "apple",
    scene: "苹果树下的野餐",
    crop: "tree",
    action: "切开苹果",
    discovery: "看，苹果中间藏着小小的种子",
    leaves: "#55bb55",
    shade: "#248555",
    flower: "#fff6d1",
  },
  香蕉: {
    id: "banana",
    scene: "海湾香蕉林",
    crop: "palm",
    action: "剥香蕉皮",
    discovery: "脱掉黄外衣，香蕉还是弯弯的",
    leaves: "#63c746",
    shade: "#168356",
    flower: "#ff87ac",
  },
  橙子: {
    id: "orange",
    scene: "风车橙园",
    crop: "tree",
    action: "掰开橙瓣",
    discovery: "橙子一瓣一瓣，围成圆圈",
    leaves: "#49b269",
    shade: "#147a57",
    flower: "#fffcdf",
  },
  西瓜: {
    id: "watermelon",
    scene: "海边西瓜田",
    crop: "patch",
    action: "切西瓜",
    discovery: "绿皮里面是红红的瓜瓤",
    leaves: "#80c747",
    shade: "#298455",
    flower: "#ffe15d",
  },
  草莓: {
    id: "strawberry",
    scene: "阳光草莓棚",
    crop: "berry",
    action: "洗草莓",
    discovery: "草莓身上有好多小点点",
    leaves: "#6dbe49",
    shade: "#2d814b",
    flower: "#fffaf3",
  },
  葡萄: {
    id: "grape",
    scene: "梯田葡萄架",
    crop: "vine",
    action: "摘葡萄粒",
    discovery: "一串葡萄有好多小圆球",
    leaves: "#77bf4a",
    shade: "#307e51",
    flower: "#fcf1ad",
  },
  梨: {
    id: "pear",
    scene: "细雨梨花园",
    crop: "tree",
    action: "榨梨汁",
    discovery: "梨子水分多，果汁清清甜甜",
    leaves: "#4caf73",
    shade: "#177955",
    flower: "#fffefd",
  },
  桃子: {
    id: "peach",
    scene: "桃花溪畔",
    crop: "tree",
    action: "取出桃核",
    discovery: "桃子中间，有一颗硬硬的果核",
    leaves: "#84bf63",
    shade: "#478959",
    flower: "#ff9cb2",
  },
  菠萝: {
    id: "pineapple",
    scene: "灯塔菠萝岛",
    crop: "rosette",
    action: "切菠萝圈",
    discovery: "菠萝切开啦，金黄的圆圈真漂亮",
    leaves: "#45ad74",
    shade: "#197d65",
    flower: "#ffb58b",
  },
  芒果: {
    id: "mango",
    scene: "落日芒果村",
    crop: "tree",
    action: "翻芒果花",
    discovery: "翻一翻，芒果肉变成小方块",
    leaves: "#53b579",
    shade: "#247c58",
    flower: "#fff19a",
  },
  猕猴桃: {
    id: "kiwi",
    scene: "山谷猕猴桃架",
    crop: "vine",
    action: "找小黑籽",
    discovery: "绿色果肉里有一圈小黑籽",
    leaves: "#62b959",
    shade: "#33834d",
    flower: "#fffecd",
  },
  樱桃: {
    id: "cherry",
    scene: "帆影樱桃湖",
    crop: "tree",
    action: "分开樱桃",
    discovery: "两颗樱桃，里面各有一颗果核",
    leaves: "#67b959",
    shade: "#278657",
    flower: "#ffe2ee",
  },
  蓝莓: {
    id: "blueberry",
    scene: "松林蓝莓营地",
    crop: "berry",
    action: "拌入酸奶",
    discovery: "一颗颗蓝莓，像蓝色的小宝石",
    leaves: "#4fab86",
    shade: "#237367",
    flower: "#ecd6ff",
  },
  柠檬: {
    id: "lemon",
    scene: "白屋柠檬湾",
    crop: "tree",
    action: "挤柠檬汁",
    discovery: "轻轻一挤，柠檬汁滴下来啦",
    leaves: "#4cbb66",
    shade: "#148557",
    flower: "#fffbef",
  },
  甜瓜: {
    id: "melon",
    scene: "麦田边的甜瓜地",
    crop: "patch",
    action: "挖甜瓜球",
    discovery: "挖出甜甜的瓜肉，瓜籽藏在中间",
    leaves: "#88bf49",
    shade: "#508237",
    flower: "#ffcf29",
  },
  牛油果: {
    id: "avocado",
    scene: "山坡牛油果园",
    crop: "tree",
    action: "抹果泥",
    discovery: "取出大果核，把果泥抹在面包上",
    leaves: "#479f64",
    shade: "#1c7857",
    flower: "#f4ffae",
  },
} as const satisfies Record<string, Variety>;

export type Garden = (typeof gardens)[keyof typeof gardens];
export type Fruit = Garden["id"];
export const gardenFor = (name: string): Garden => gardens[name as keyof typeof gardens];
export type Point = { x: number; y: number };
export const slots = [0, 1, 2] as const;
export type Slot = (typeof slots)[number];
export const blend = (a: number, b: number, t: number) => a + (b - a) * t;
export const unit = (n: number) => Math.min(1, Math.max(0, n));
export function ease(n: number) {
  const t = unit(n);
  return t * t * (3 - 2 * t);
}
export const wave = (t: number) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI));

// Coordinates relative to the plant. On phones the picnic moves below the canopy.
const sites = {
  tree: [
    [81, 184],
    [194, 126],
    [318, 173],
  ],
  palm: [
    [75, 196],
    [193, 140],
    [322, 182],
  ],
  patch: [
    [61, 260],
    [174, 182],
    [252, 293],
  ],
  berry: [
    [64, 233],
    [173, 145],
    [262, 257],
  ],
  vine: [
    [67, 193],
    [195, 149],
    [317, 172],
  ],
  rosette: [
    [59, 258],
    [171, 149],
    [259, 249],
  ],
} as const;
export function orchardLayout(g: Garden, width: number, height: number, header: number, footer: number) {
  const available = Math.max(1, footer - header);
  const stacked = width / available < 1.38;
  const scale = Math.max(
    0.01,
    stacked ? Math.min(width / 512, available / 610) : Math.min(width / 720, available / 354),
  );
  const w = width / scale,
    h = height / scale,
    top = header / scale,
    bottom = footer / scale,
    gap = bottom - top;
  const low = g.crop === "patch" || g.crop === "berry" || g.crop === "rosette";
  const ps = stacked ? Math.min(w / 426, 1.46, (gap - 210) / 335) : 1;
  const ground = top + gap * 0.5 + 155;
  const ox = stacked ? w * 0.48 - (low ? 161 : 196) * ps : w * 0.269 - 196;
  const oy = stacked ? top - ps * (low ? 50 : 22) + Math.max(0, gap - 365 * ps - 210) * 0.37 : ground - 376;
  // Leave the plant and picking positions spread out. Match the helpers,
  // preparation gestures and drop targets to the smaller picnic artwork.
  const fs = ps * (low ? 1.11 : 1.16) * (stacked ? .66 : .8);
  const spots = sites[g.crop].map(([x, y]) => ({ x: ox + x * ps, y: oy + y * ps }));
  const basket = {
    x: w * (stacked ? 0.277 : 0.526),
    y: stacked ? bottom - 47 : ground - 5,
    s: stacked ? Math.min(1.47, w / 424) * .75 : .85,
  };
  const bunny = {
    x: w * (stacked ? 0.74 : 0.782),
    y: stacked ? bottom - 56 : ground - 13,
    // Low crops may already limit the bunny's height on short phones.
    s: stacked ? Math.min(Math.min(1.95, w / 270) * .64, (bottom - 81 - spots[2].y - 45 * fs) / 155) : 1.3,
  };
  const bowl = { x: basket.x, y: basket.y - 92 * basket.s };
  // The plate sits on the picnic mat, in front of the helper's paws.
  const plate = { x: bunny.x - 24 * basket.s, y: basket.y + 6 * basket.s, s: basket.s };
  return {
    w,
    h,
    scale,
    top,
    bottom,
    gap,
    stacked,
    ox,
    oy,
    ps,
    fs,
    spots,
    basket,
    bunny,
    bowl,
    plate,
    horizon: stacked ? oy + ps * 220 : top + gap * 0.49,
  };
}
export type Layout = ReturnType<typeof orchardLayout>;

// Local coordinates on the work board, shared by the drawing and touch tests.
export const grapeSites = [
  [-26, -13],
  [1, -20],
  [25, -12],
  [-13, -3],
  [14, 1],
  [-20, 12],
  [19, 15],
  [1, 18],
  [0, 34],
];
// Leave a full berry diameter between the tip and the top row on the board.
export const grapeRise = (work: number) => 96 * ease(work * grapeSites.length);
