import {
  actProgress,
  arc,
  clamp,
  doorOffset,
  doorstep,
  mix,
  moveProgress,
  passenger,
  project,
  smooth,
  trainGeometry,
  type Layout,
  type Ride,
} from "./motion";
import type { Route } from "./routes";
import type { Pose } from "./Fleet";

export const jumpHeight = (side: Ride["stop"]) => (side === 0 ? 94 : 64);

export function frame(route: Route, l: Layout, r: Ride) {
  const id = route.id,
    at = r.stop,
    moving = r.phase === "move";
  const { x, y: base } = project(route, l, r.pos);
  const t = actProgress(r),
    u = moveProgress(r);
  const pulse = arc(t),
    speed = arc(u);
  // Fit the engine and all coaches in the same span as an airplane. The engine's
  // nose is 133 drawing units from its origin, the tail is 247 or 370 behind it.
  const rail = route.surface === "rail";
  const shortTrain = rail && l.compact;
  const train = trainGeometry(l);
  const width = rail ? train.width : id === "rocket" ? 116 : id === "airplane" || id === "helicopter" ? 268 : 238;
  const dir = r.dir,
    s = rail ? train.scale : l.size,
    tap = arc(1 - r.flash);
  let tilt = 0,
    lift = 0;
  if (!r.reduced) {
    if (route.surface === "sea") {
      tilt = 2.5 * Math.sin(r.clock * 2.1) - speed * (id === "sailboat" ? 4 : 2.5);
      lift = 3.5 * Math.sin(r.clock * 2.6) + 5;
    } else if (id === "skateboard") {
      lift = speed * 6 + 4 * t * (1 - t) * jumpHeight(at);
      tilt = -11 * tap + 17 * Math.sin(t * 2 * Math.PI) - 8 * speed;
    } else if (id === "motorcycle" && at === 1) {
      tilt = -12 * speed - pulse * 7;
      lift = 21 * speed;
    } else if (id === "helicopter") {
      lift = 6 * Math.sin(2.7 * r.clock);
      tilt = 6 * speed + 3 * tap;
    } else if (id === "airplane") {
      const landing = r.from.y < r.target.y;
      tilt =
        (landing ? 8 * arc(clamp(u / 0.57)) - 4 * arc(clamp((u - 0.55) / 0.26)) : -13 * arc(clamp((u - 0.22) / 0.72))) -
        tap * 4;
      lift = speed * clamp((0.9 - r.pos.y) * 4) * 5;
    } else if (id === "rocket") {
      tilt = (r.from.y < r.target.y ? -8 : 14) * speed;
      lift = r.phase === "prepare" ? Math.sin(r.clock * 62) * 2 : 0;
    } else if (route.surface !== "rail") {
      const grade = Math.atan2(r.target.y - r.from.y, Math.abs(r.target.x - r.from.x) + 0.3);
      const brake = -Math.sin(u * 2 * Math.PI);
      tilt = speed * grade * 5 + brake * (id === "racecar" ? 3 : 1.6);
      lift = speed * (1 + Math.cos(r.wheel / 11)) * (route.surface === "trail" ? 1.5 : 0.85);
    }
  }
  // One full pass between the two tunnel portals, with a connected carriage.
  const through = id === "train" && at === 1 && !r.reduced ? smooth(t) : 0;
  const railX = (x + through * l.w) % l.w;
  const y = base - lift * s;
  const exchange = passenger(id) && r.phase === "act" && (r.aboard || r.source === at);
  // Open fully, let the passenger reach the step, then close before driving off.
  const boarding = exchange ? clamp(((r.aboard ? 1 - t : t) - 0.16) / 0.68) : 0;
  const rider = exchange ? boarding === 1 : passenger(id) && r.aboard;
  const door = exchange || (id === "train" && at === 0) ? smooth(t / 0.15) * smooth((1 - t) / 0.15) : 0;
  const transfer =
    id === "forklift" ? (at ? 0.55 : 0.25) : id === "excavator" || id === "helicopter" ? 0.5 : at ? 0.38 : 0.58;
  const loaded = r.phase === "act" && t >= transfer ? !at : r.aboard;
  const pose: Pose = {
    reduced: r.reduced,
    mirrored: dir === -1,
    grounded: r.pos.y > 0.78,
    travel: r.wheel * (l.size / s),
    shortTrain,
    time: r.clock,
    speed,
    tap,
    action: t,
    side: at,
    loaded,
    door,
    rider,
    fired: id === "rocket" && (moving || (r.phase === "prepare" && r.elapsed > 1.84)),
  };
  // Keep the actor's bounds and effects in the same coordinate system as its hit area.
  const tall = ["bicycle", "motorcycle", "skateboard", "sailboat", "rocket"].includes(id);
  const height = tall ? 176 : id === "racecar" ? 116 : 146;
  const center = through ? railX : x;
  const artX = rail ? center + train.engine * dir : center;
  return { x: center, artX, through, y, base, s, tilt, dir, pose, t, u, pulse, exchange, boarding, height, width };
}
export type Frame = ReturnType<typeof frame>;

// The door faces the viewer. Follow the pavement, round the nearer bumper
// and take the last step into the doorway. Alighting retraces the same path.
export function passengerPath(route: Route, l: Layout, r: Ride, f: Frame) {
  const stop = f.exchange ? r.stop : r.source;
  if (stop === null || f.pose.rider) return null;
  const { boarding: p, dir, s } = f;
  const wait = doorstep(route, l, stop);
  const edge = f.x + dir * (route.id === "bus" ? 158 : -158) * s;
  const door = f.x + dir * doorOffset(route.id) * s;
  const step = smooth((p - 0.84) / 0.16);
  const x = mix(mix(wait.x, edge, smooth(p / 0.29)), door, smooth((p - 0.52) / 0.35));
  const ground = mix(wait.y, f.y + 7 * s, smooth((p - 0.21) / 0.4));
  const stride = r.reduced || route.id === "ambulance" ? 0 : Math.abs(Math.sin(8 * Math.PI * p));
  const y = ground - s * (3 * stride + 39 * step);
  return { x, y, ground, wait, stop, scale: s * mix(0.71, 0.36, step), opacity: 1 - smooth((step - 0.68) / 0.32) };
}
export function tunnelOpacity(route: Route, r: Ride) {
  if (route.id !== "motorcycle" || r.stop !== 0) return 1;
  const t = actProgress(r);
  return 1 - smooth(clamp((arc(t) - 0.4) * 2)) * 0.94;
}
