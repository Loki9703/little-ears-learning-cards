import { grapeRise, grapeSites, unit, type Fruit, type Point } from "./garden";

export function grapeAt({ x, y }: Point, picked: number[] = []) {
  const rise = grapeRise(picked.length / grapeSites.length);
  // Include empty sites in the nearest-point search so a repeat tap in a
  // gap cannot pluck the neighbouring berry behind it.
  let index = -1, radius = 18;
  grapeSites.forEach(([gx, gy], i) => {
    const d = Math.hypot(x - gx, y + rise - gy);
    if (d < radius) {
      index = i;
      radius = d;
    }
  });
  return picked.includes(index) ? -1 : index;
}

type Motion = "down" | "up" | "across" | "open" | "rub" | "turn" | "hold" | "berries";
type Gesture = readonly [Motion, string, number, number];
// A stroke never skips over a change of tool. Units are local to the work surface.
export function gesture(id: Fruit, work: number): Gesture {
  switch (id) {
    case "apple":
      return ["down", "往下划开", 1, 74];
    case "banana":
      return ["down", "向下剥一片", Math.min(1, (Math.floor(work * 3) + 1) / 3), 62];
    case "orange":
      return work < 0.35 ? ["down", "往下剥皮", 0.35, 54] : ["open", "向外掰开", 1, 60];
    case "watermelon":
      return ["across", "横着划开", 1, 84];
    case "strawberry":
      return ["rub", "来回洗一洗", 1, 190];
    case "grape":
      return ["berries", "点一点摘葡萄", 1, grapeSites.length];
    case "pear":
      return ["down", "往下压榨汁", Math.min(1, (Math.floor(work * 2) + 1) / 2), 53];
    case "peach":
      return work < 0.45 ? ["open", "左右掰开", 0.45, 54] : ["up", "向上取核", 1, 65];
    case "pineapple":
      return work < 0.32
        ? ["up", "摘掉叶冠", 0.32, 50]
        : work < 0.58
          ? ["down", "往下去皮", 0.58, 60]
          : ["across", "横切成圈", 1, 88];
    case "mango":
      return work < 0.3
        ? ["down", "先竖着划", 0.3, 55]
        : work < 0.6
          ? ["across", "再横着划", 0.6, 54]
          : ["up", "向上翻花", 1, 46];
    case "kiwi":
      return ["turn", "转动小勺", 1, Math.PI * 1.6];
    case "cherry":
      return work < 0.45 ? ["across", "拉开樱桃", 0.45, 72] : ["up", "向上去核", 1, 44];
    case "blueberry":
      return ["turn", "画圈拌酸奶", 1, Math.PI * 2];
    case "lemon":
      return ["hold", "按住挤汁", 1, 1250];
    case "melon":
      return ["up", "向上挖一勺", Math.min(1, (Math.floor(work * 3) + 1) / 3), 48];
    case "avocado":
      return work < 0.56 ? ["up", "向上取核", 0.56, 60] : ["rub", "来回涂果泥", 1, 148];
  }
}
export type Stroke = { start: Point; last: Point; work: number; distance: number };

// Use the same boundaries as a manual gesture, including a partially peeled fruit.
export function tapStep(id: Fruit, work: number, point: Point, picked: number[] = []) {
  if (id !== "grape") return { work: gesture(id, work)[2] };
  let berry = grapeAt(point, picked);
  if (berry < 0) {
    const rise = grapeRise(picked.length / grapeSites.length);
    let nearest = Infinity;
    grapeSites.forEach(([x, y], i) => {
      const distance = Math.hypot(point.x - x, point.y + rise - y);
      if (!picked.includes(i) && distance < nearest) {
        berry = i;
        nearest = distance;
      }
    });
  }
  const next = berry < 0 ? picked : [...picked, berry];
  return { work: next.length / grapeSites.length, picked: next };
}
export function strokeAt(id: Fruit, trace: Stroke, pt: Point, ms: number) {
  const { start, last, work } = trace;
  const [motion, , limit, length] = gesture(id, work);
  const dx = pt.x - start.x,
    dy = pt.y - start.y;
  const lengthMoved = Math.hypot(pt.x - last.x, pt.y - last.y);
  let n = 0;
  switch (motion) {
    case "across":
      n = Math.abs(dx);
      break;
    case "open":
      n = Math.abs(start.x) < 8 ? Math.abs(dx) : dx * Math.sign(start.x);
      break;
    case "down":
      n = dy;
      break;
    case "up":
      n = -dy;
      break;
    case "rub":
      n = trace.distance + lengthMoved;
      break;
    case "turn": {
      const cross = last.x * pt.y - last.y * pt.x,
        dot = last.x * pt.x + last.y * pt.y;
      // Crossing the centre along a straight line is not a half turn.
      n = trace.distance;
      if (dot >= 0 && Math.min(Math.hypot(last.x, last.y), Math.hypot(pt.x, pt.y)) > 8)
        n += Math.min(Math.abs(Math.atan2(cross, dot)), lengthMoved / 16);
      break;
    }
    case "hold":
      n = Math.max(0, ms - 140);
      break;
    case "berries":
      n = 1;
      break;
  }
  trace.distance = n;
  trace.last = pt;
  const next =
    motion === "berries"
      ? unit((Math.round(work * length) + n) / length)
      : Math.min(limit, work + Math.max(limit - work, 0.32) * unit(n / length));
  return limit - next < 0.018 ? limit : Math.max(work, next);
}
