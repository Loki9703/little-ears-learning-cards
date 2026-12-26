// A stop is both a visible landmark and a single-tap activity.
export type Surface = "street" | "rail" | "work" | "air" | "sea" | "orbit" | "trail" | "track";
type Stop = readonly [place: string, action: string];
type RouteInfo = {
  id: string;
  scene: string;
  surface: Surface;
  stops: readonly [Stop, Stop];
  speed: number;
  tap: string;
  first?: 1;
};

export const townRoutes = {
  小汽车: {
    id: "car",
    scene: "彩虹大街",
    surface: "street",
    stops: [
      ["红绿灯", "等绿灯"],
      ["洗车房", "泡泡洗车"],
    ],
    speed: 1,
    tap: "亮灯鸣笛",
  },
  公交车: {
    id: "bus",
    scene: "欢乐公交线",
    surface: "street",
    stops: [
      ["小兔家", "接小兔"],
      ["游乐园", "去游乐园"],
    ],
    speed: 0.89,
    tap: "嘟嘟鸣笛",
  },
  消防车: {
    id: "firetruck",
    scene: "小镇消防站",
    surface: "street",
    stops: [
      ["消防栓", "接水加满"],
      ["小木屋", "喷水灭火"],
    ],
    speed: 1.12,
    tap: "亮起警灯",
  },
  火车: {
    id: "train",
    scene: "青山铁路",
    surface: "rail",
    stops: [
      ["火车站", "进站开门"],
      ["山洞", "穿山洞"],
    ],
    speed: 1.3,
    tap: "鸣笛出发",
    first: 1,
  },
  挖掘机: {
    id: "excavator",
    scene: "沙土工地",
    surface: "work",
    stops: [
      ["沙堆", "挖沙子"],
      ["翻斗车", "装沙子"],
    ],
    speed: 0.7,
    tap: "挥动铲斗",
  },
  叉车: {
    id: "forklift",
    scene: "积木仓库",
    surface: "work",
    stops: [
      ["木箱", "叉起箱子"],
      ["货架", "放上货架"],
    ],
    speed: 0.77,
    tap: "抬起货叉",
  },
  飞机: {
    id: "airplane",
    scene: "蓝天机场",
    surface: "air",
    stops: [
      ["跑道", "平稳降落"],
      ["云朵", "起飞穿云"],
    ],
    speed: 1.26,
    tap: "机翼轻摆",
    first: 1,
  },
  救护车: {
    id: "ambulance",
    scene: "爱心医院",
    surface: "street",
    stops: [
      ["小公园", "救助小兔"],
      ["医院", "送去医院"],
    ],
    speed: 1.1,
    tap: "急救警笛",
  },
  警车: {
    id: "policecar",
    scene: "平安学校",
    surface: "street",
    stops: [
      ["学校", "护送过街"],
      ["路障", "疏通道路"],
    ],
    speed: 1.08,
    tap: "巡逻警灯",
  },
  摩托车: {
    id: "motorcycle",
    scene: "山谷公路",
    surface: "street",
    stops: [
      ["隧道", "穿隧道"],
      ["山顶", "冲上山坡"],
    ],
    speed: 1.32,
    tap: "轰响引擎",
  },
  自行车: {
    id: "bicycle",
    scene: "风车花径",
    surface: "trail",
    stops: [
      ["花田", "采鲜花"],
      ["风车", "送花引蝶"],
    ],
    speed: 0.82,
    tap: "摇响车铃",
  },
  轮船: {
    id: "ship",
    scene: "灯塔港湾",
    surface: "sea",
    stops: [
      ["码头", "靠岸抛锚"],
      ["灯塔", "呼唤鲸鱼"],
    ],
    speed: 0.78,
    tap: "汽笛长鸣",
    first: 1,
  },
  直升机: {
    id: "helicopter",
    scene: "雪山救援",
    surface: "air",
    stops: [
      ["雪峰", "吊起物资"],
      ["停机坪", "空投物资"],
    ],
    speed: 0.95,
    tap: "旋翼加速",
  },
  出租车: {
    id: "taxi",
    scene: "甜点街",
    surface: "street",
    stops: [
      ["蛋糕店", "接小熊"],
      ["车站", "送去车站"],
    ],
    speed: 1.05,
    tap: "亮起顶灯",
  },
  货车: {
    id: "truck",
    scene: "苹果集市",
    surface: "street",
    stops: [
      ["果园", "装苹果"],
      ["水果铺", "送苹果"],
    ],
    speed: 0.85,
    tap: "货车鸣笛",
  },
  火箭: {
    id: "rocket",
    scene: "星际发射场",
    surface: "orbit",
    stops: [
      ["发射台", "返回基地"],
      ["月球", "倒数发射"],
    ],
    speed: 0.82,
    tap: "点火喷焰",
    first: 1,
  },
  滑板: {
    id: "skateboard",
    scene: "彩色滑板场",
    surface: "track",
    stops: [
      ["跳台", "腾空跳跃"],
      ["弧形坡", "转板落地"],
    ],
    speed: 1.15,
    tap: "翘起滑板",
  },
  蒸汽火车: {
    id: "locomotive",
    scene: "松林铁路桥",
    surface: "rail",
    stops: [
      ["水塔", "水塔加水"],
      ["大桥", "喷出蒸汽"],
    ],
    speed: 0.91,
    tap: "冒白烟",
  },
  拖拉机: {
    id: "tractor",
    scene: "太阳花农场",
    surface: "trail",
    stops: [
      ["谷仓", "耕地播种"],
      ["田地", "浇水开花"],
    ],
    speed: 0.74,
    tap: "转动犁耙",
  },
  赛车: {
    id: "racecar",
    scene: "冠军赛道",
    surface: "track",
    stops: [
      ["起点", "准备发车"],
      ["终点", "加速冲线"],
    ],
    speed: 1.62,
    tap: "涡轮加速",
    first: 1,
  },
  帆船: {
    id: "sailboat",
    scene: "海豚小岛",
    surface: "sea",
    stops: [
      ["风向标", "迎风扬帆"],
      ["小岛", "海豚伴游"],
    ],
    speed: 0.8,
    tap: "鼓起风帆",
  },
} as const satisfies Record<string, RouteInfo>;

export type Route = (typeof townRoutes)[keyof typeof townRoutes];
export type Vehicle = Route["id"];
export type Side = 0 | 1;
export function routeFor(name: string): Route {
  return townRoutes[name as keyof typeof townRoutes];
}
export function nextAction(route: Route, next: Side, aboard: boolean) {
  if (route.id === "bus" && (next === 0 || !aboard)) return aboard ? "回小兔家" : "接小兔";
  if (route.id === "taxi" && (next === 0 || !aboard)) return aboard ? "回蛋糕店" : "接小熊";
  if (route.id === "ambulance" && !aboard && next === 1) return "接小兔";
  if (route.id === "ambulance" && aboard && next === 0) return "送回公园";
  return route.stops[next][1];
}
