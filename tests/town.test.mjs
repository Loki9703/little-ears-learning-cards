import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false,
  appType: "custom",
  esbuild: { jsx: "automatic" },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = (file) => vite.ssrLoadModule("/app/town/" + file);
const { townRoutes, routeFor } = await load("routes.ts");
const {
  advance, cloudTime, crosswalk, curb, depart, doorstep, endpoint, landmark, mountainRoad, newRide,
  project, railway, ramp, rampHeight, roadHeight, roadPoint, tapVehicle, townLayout,
} = await load("motion.ts");
const { frame, passengerPath } = await load("frame.ts");
const { VehicleArt, forkLift } = await load("Fleet.tsx");
const { StationEffects, Trails } = await load("Interactions.tsx");
const { Scenery } = await load("Scenery.tsx");
const routes = Object.values(townRoutes);
const portrait = townLayout(390, 844, 119, 694);
const desktop = townLayout(1366, 860, 82, 745);
const landscape = townLayout(844, 390, 62, 311);
const layouts = [portrait, landscape, desktop, townLayout(320, 568, 115, 491), townLayout(716, 1009, 117, 908)];
const closeTo = (actual, expected) => assert.ok(Math.abs(actual - expected) < .001, `${actual} != ${expected}`);
const render = (component, props) => renderToStaticMarkup(createElement("svg", null, createElement(component, props)));

test("portrait routes keep the whole vehicle and its touch target together at both edges", () => {
  for (const l of [portrait, townLayout(320, 568, 115, 491), townLayout(718, 1021, 117, 918)]) {
    for (const route of routes) {
      const r = newRide(route, l);
      const left = roadPoint(route, l, 0, l.h);
      const right = roadPoint(route, l, l.w, 0);
      if (route.id === "train") {
        closeTo(right.x, railway(l).approach);
        assert.ok(right.x * l.w + 134 * l.size < railway(l).portal);
      } else assert.ok(right.x - left.x > .71);
      for (const dir of [-1, 1]) {
        const f = frame(route, l, { ...r, dir, pos: dir < 0 ? left : right });
        const width = f.width * f.s;
        assert.ok(f.x >= width / 2 && f.x + width / 2 <= l.w, route.id);
        assert.ok(width / l.w <= .269 && (route.id === "rocket" || width / l.w >= .237), route.id);
        if (route.surface === "rail") {
          assert.ok(Math.abs(f.artX - dir * 247 * f.s - (f.x - dir * width / 2)) < .001);
          const art = render(VehicleArt, { id: route.id, pose: f.pose });
          assert.match(art, /translate\(-190 0\)/);
          assert.doesNotMatch(art, /translate\(-313 0\)/);
        }
      }
    }
  }
  assert.equal(desktop.compact, false);
  assert.equal(landscape.compact, false);
});

test("the second coach on wider screens stays inside the train's touch target", () => {
  for (const l of [desktop, landscape]) for (const route of routes.filter(r => r.surface === "rail")) {
    for (const dir of [-1, 1]) {
      const pos = roadPoint(route, l, dir < 0 ? 0 : l.w, l.h);
      const f = frame(route, l, { ...newRide(route, l), dir, pos });
      const half = f.width * f.s / 2;
      assert.ok(half * 2 <= l.w * .269 && f.x >= half && f.x + half <= l.w);
      assert.ok(Math.abs(f.artX - dir * 370 * f.s - (f.x - dir * half)) < .001);
      assert.match(render(VehicleArt, { id: route.id, pose: f.pose }), /translate\(-313 0\)/);
    }
  }
});

test("the town has one illustrated vehicle, scene and two named activities per existing audio card", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const section = page.split("  vehicles: {")[1].split("  fruits: {")[0];
  const names = Array.from(section.matchAll(/\{ name: "([^"]+)"/g), (m) => m[1]);
  assert.equal(names.length, 21);
  assert.deepEqual(names, Object.keys(townRoutes));
  for (const key of ["id", "scene"]) assert.equal(new Set(routes.map((r) => r[key])).size, 21);
  assert.equal(new Set(routes.flatMap((r) => r.stops.map((s) => s[1]))).size, 42);
  const art = new Set();
  for (const route of routes) {
    const html = render(VehicleArt, { id: route.id });
    assert.ok(html.length > 150, route.id);
    art.add(html);
    const view = render(Scenery, { route, l: portrait });
    assert.doesNotMatch(view, /NaN|Infinity|undefined/);
    assert.match(view, /town-stop-0/);
    assert.match(view, /town-stop-1/);
  }
  assert.equal(art.size, 21);
});

test("every autonomous route visits both landmarks and draws the moving parts at both stops", () => {
  for (const route of routes) {
    const r = newRide(route, portrait),
      visited = new Set();
    const movements = new Set();
    for (let i = 0; i < 750; i++) {
      advance(r, route, portrait, 0.05, false, false);
      if (r.phase === "move") movements.add(Math.round(r.pos.x * 100));
      if (r.phase !== "act" || visited.has(r.stop) || r.elapsed < 1) continue;
      visited.add(r.stop);
      const f = frame(route, portrait, r);
      const scene = { route, l: portrait, r, f };
      const html =
        render(VehicleArt, { id: route.id, pose: f.pose }) + render(Trails, scene) + render(StationEffects, scene);
      assert.doesNotMatch(html, /NaN|Infinity|undefined/, route.id);
      if (route.id === "tractor") assert.ok(r.pos.x > .174 && r.pos.x < .826);
      else if (route.id === "train" && r.stop === 1) {
        assert.ok(r.pos.x > railway(portrait).approach);
        closeTo(f.y, railway(portrait).upper);
      } else assert.deepEqual(r.pos, endpoint(route, portrait, r.stop));
    }
    assert.equal(visited.size, 2, route.id);
    assert.ok(movements.size > 8, route.id);
  }
});

test("road taps supersede the old destination, rail stays on track, aircraft and boats change altitude or depth", () => {
  for (const route of routes) {
    for (const l of [portrait, landscape, desktop]) {
      const r = newRide(route, l);
      const near = roadPoint(route, l, 0, l.h),
        far = roadPoint(route, l, l.w, 0);
      depart(r, route, l, near);
      advance(r, route, l, 0.12, true, false);
      depart(r, route, l, far);
      for (let i = 0; i < 100; i++) advance(r, route, l, 0.05, true, false);
      assert.deepEqual(r.pos, far, route.id);
      assert.equal(r.phase, "rest");
      const a = project(route, l, near),
        b = project(route, l, far);
      assert.ok(a.x < b.x);
      if (route.surface === "rail") assert.equal(a.y, b.y);
      else assert.ok(a.y > b.y, route.id);
      assert.ok(a.y <= l.bottom && b.y > l.top);
      const f = frame(route, l, r);
      assert.ok(f.x + (f.width * f.s) / 2 <= l.w, route.id);
    }
  }
});

test("pause and reduced motion block roaming but keep manual tasks available", () => {
  for (const route of routes) {
    const r = newRide(route, desktop);
    const start = r.pos;
    for (let n = 0; n < 100; n++) advance(r, route, desktop, 0.1, true, false);
    for (let n = 0; n < 100; n++) advance(r, route, desktop, 0.1, false, true);
    assert.deepEqual(r.pos, start);
    depart(r, route, desktop, r.next);
    for (let n = 0; n < 12; n++) advance(r, route, desktop, 0.1, true, true);
    assert.equal(r.visits, 1, route.id);
  }
});

test("the car waits before the crosswalk and rolls forward only on green", () => {
  const route = routeFor("小汽车");
  for (const l of [portrait, desktop, landscape]) {
    const r = newRide(route, l);
    depart(r, route, l, 0);
    advance(r, route, l, r.duration, true, false);
    assert.equal(r.phase, "act");
    const front = () => r.pos.x * l.w - 119 * l.size;
    const { x, half } = crosswalk(route, l);
    assert.ok(front() > x + half);
    assert.ok(r.pos.x * l.w + 119 * l.size < l.w);
    const stopped = r.pos.x;
    advance(r, route, l, r.duration * 0.65, true, false);
    assert.equal(r.pos.x, stopped);
    advance(r, route, l, r.duration * 0.35 + 0.01, true, false);
    assert.ok(r.pos.x * l.w + 119 * l.size < x - half);
    assert.ok(front() > 0);
    assert.equal(r.phase, "rest");
    assert.equal(r.next, 1);
  }
});

test("tapping the racer starts a sprint and boosts an ongoing ride without changing its goal", () => {
  const route = routeFor("赛车");
  const r = newRide(route, portrait);
  const start = endpoint(route, portrait, 0);
  assert.deepEqual(r.pos, start);
  tapVehicle(r, route, portrait);
  assert.equal(r.phase, "move");
  advance(r, route, portrait, 0.1, true, false);
  assert.ok(r.pos.x > start.x);
  const goal = r.target;
  const normal = { ...r, flash: 0 };
  tapVehicle(r, route, portrait);
  for (const car of [r, normal]) advance(car, route, portrait, 0.1, true, false);
  assert.ok(r.pos.x > normal.pos.x);
  assert.equal(r.target, goal);
  advance(r, route, portrait, r.duration, true, false);
  assert.deepEqual(r.pos, goal);
});

test("both directions use the doorstep and the actual door after parking at the curb", () => {
  for (const [name, door] of [["公交车", 30], ["出租车", -31], ["救护车", -9]]) {
    const route = routeFor(name);
    for (const l of layouts) {
      const r = newRide(route, l);
      for (const side of [0, 1, 1, 0]) {
        const waiting = doorstep(route, l, side);
        const pin = landmark(route, l, side);
        const aboard = r.aboard;
        depart(r, route, l, side);
        advance(r, route, l, r.duration * .8, true, false);
        const approach = frame(route, l, r);
        assert.equal(approach.pose.door, 0);
        assert.equal(approach.pose.rider, aboard);
        if (!aboard) {
          const person = passengerPath(route, l, r, approach);
          closeTo(person.x, pin.x);
          closeTo(person.y, waiting.y);
        }
        advance(r, route, l, r.duration, true, false);
        assert.equal(r.phase, "act");
        const parked = frame(route, l, r);
        closeTo(parked.x + parked.dir * door * parked.s, pin.x);
        assert.ok(pin.y < waiting.y && waiting.y < parked.y - 125 * parked.s);
        assert.ok(parked.y < curb(route, l) + 155 * parked.s);
        for (const phase of [0, .12, .5, .72, .8, .91, 1]) {
          const current = frame(route, l, { ...r, elapsed: r.duration * (aboard ? 1 - phase : phase) });
          const person = passengerPath(route, l, r, current);
          assert.equal(Boolean(person), !current.pose.rider);
          if (phase >= .91) assert.ok(current.pose.rider);
          if (phase <= .12) closeTo(person.x, waiting.x);
          if (phase === .5) {
            assert.equal(current.pose.door, 1);
            assert.ok(Math.abs(person.x - current.x) > 150 * current.s);
            assert.ok(person.x > 35 * current.s && person.x < l.w - 35 * current.s);
          }
          if (phase === .8) closeTo(person.x, pin.x);
        }
        advance(r, route, l, r.duration, true, false);
        assert.equal(r.aboard, !aboard);
      }
    }
  }
});

test("forks start under the crate and release it at shelf height, with no snap on handoff", () => {
  const route = routeFor("叉车");
  for (const l of layouts) {
    const r = newRide(route, l);
    for (const side of [0, 1]) {
      depart(r, route, l, side);
      advance(r, route, l, r.duration, true, false);
      const pin = landmark(route, l, side);
      for (const delta of [-.001, .001]) {
        const f = frame(route, l, { ...r, elapsed: r.duration * ((side ? .55 : .25) + delta) });
        closeTo(f.x + f.dir * 82 * f.s, pin.x + (side ? -35 : 31) * pin.scale);
        closeTo(f.y - (13 + forkLift(f.pose)) * f.s, pin.y - (side ? 51 : 13) * pin.scale);
        assert.equal(f.pose.loaded, side ? delta < 0 : delta > 0);
      }
      advance(r, route, l, r.duration, true, false);
    }
  }
});

test("the car fits the wash bay, the sling clears the cargo and rail services line up with their fixtures", () => {
  for (const l of layouts) {
    for (const name of ["小汽车", "直升机", "火车", "蒸汽火车"]) {
      const route = routeFor(name);
      for (const side of [0, 1]) {
        const pin = landmark(route, l, side);
        const pos = endpoint(route, l, side);
        const f = frame(route, l, { ...newRide(route, l), pos, dir: side ? 1 : -1 });
        if (route.id === "car" && side) {
          closeTo(f.x, pin.x);
          closeTo(f.y, pin.y);
        }
        if (route.id === "helicopter") {
          closeTo(f.x, pin.x);
          assert.ok(f.y + 110 * f.s < pin.y && f.y - 146 * f.s >= l.top - .001);
        }
        if (route.surface === "rail" && !side)
          closeTo(f.artX - f.dir * (route.id === "train" ? 57.5 : 67) * f.s, pin.x);
      }
    }
  }
});

test("after free steering, launching and racing start at the runway, pad or start line", () => {
  for (const name of ["飞机", "火箭", "赛车"]) {
    const route = routeFor(name), r = newRide(route, portrait);
    depart(r, route, portrait, { x: .47, y: .42 });
    advance(r, route, portrait, r.duration, true, false);
    depart(r, route, portrait, 1);
    assert.equal(r.stop, 0);
    assert.equal(r.pending, 1);
    advance(r, route, portrait, r.duration, true, false);
    advance(r, route, portrait, r.duration, true, false);
    assert.equal(r.stop, 1);
    assert.deepEqual(r.from, endpoint(route, portrait, 0));
  }
});

test("the passenger or cargo stays on board while moving and transfers on arrival", () => {
  for (const name of ["公交车", "出租车", "救护车", "挖掘机", "货车", "叉车", "直升机", "自行车"]) {
    const route = routeFor(name),
      r = newRide(route, portrait);
    depart(r, route, portrait, 0);
    for (let i = 0; i < 150; i++) advance(r, route, portrait, 0.05, true, false);
    assert.equal(r.aboard, true, name);
    depart(r, route, portrait, 1);
    advance(r, route, portrait, 0.25, true, false);
    assert.equal(r.aboard, true);
    for (let i = 0; i < 150; i++) advance(r, route, portrait, 0.05, true, false);
    assert.equal(r.aboard, false, name);
    assert.equal(r.visits, 2);
  }
});

test("pointing directly at a drop-off makes an empty vehicle fetch the passenger or cargo first", () => {
  for (const name of ["公交车", "出租车", "救护车", "挖掘机", "货车", "叉车", "直升机", "自行车"]) {
    const route = routeFor(name),
      r = newRide(route, portrait);
    depart(r, route, portrait, 1);
    assert.equal(r.stop, 0);
    assert.equal(r.pending, 1);
    let boarded = false;
    for (let i = 0; i < 250; i++) {
      advance(r, route, portrait, 0.05, true, false);
      if (r.aboard) boarded = true;
    }
    assert.ok(boarded);
    assert.equal(r.last, 1);
    assert.equal(r.aboard, false);
    assert.equal(r.pending, null);
  }
});
const runManual = (ride, route, seconds = 10) => {
  for (let n = 0; n < seconds * 20; n++) advance(ride, route, portrait, 0.05, true, false);
};
test("repeating a stop while boarding cannot undo boarding or replace the requested drop-off", () => {
  for (const name of ["公交车", "出租车", "救护车"]) {
    const route = routeFor(name);
    for (const goal of [0, 1]) {
      const r = newRide(route, portrait);
      depart(r, route, portrait, goal);
      advance(r, route, portrait, r.duration, true, false);
      for (let i = 0; i < 4; i++) depart(r, route, portrait, r.next);
      runManual(r, route);
      assert.equal(r.visits, goal + 1);
      assert.equal(r.aboard, goal === 0);
      assert.equal(r.last, goal);
      if (!goal) {
        depart(r, route, portrait, 0);
        assert.equal(r.phase, "rest");
        assert.equal(r.aboard, true);
      }
    }
  }
});
test("putting out the fire or growing flowers requires supplies and survives a free drive", () => {
  for (const name of ["消防车", "拖拉机", "蒸汽火车"]) {
    const route = routeFor(name),
      r = newRide(route, portrait);
    assert.equal(r.next, 0);
    depart(r, route, portrait, 1);
    assert.equal(r.stop, 0);
    assert.equal(r.pending, 1);
    runManual(r, route, 13);
    assert.equal(r.completed, 1);
    depart(r, route, portrait, { x: 0.5, y: 0.5 });
    runManual(r, route);
    assert.equal(r.completed, 1);
    assert.equal(r.last, null);
  }
});
test("cars cross both ways facing the direction of travel and wait for the light", () => {
  const route = routeFor("小汽车"),
    r = newRide(route, portrait);
  for (const dir of [-1, 1]) {
    depart(r, route, portrait, 0);
    advance(r, route, portrait, r.duration, true, false);
    const x = r.pos.x;
    assert.equal(r.dir, dir);
    advance(r, route, portrait, r.duration * 0.6, true, false);
    assert.equal(r.pos.x, x);
    advance(r, route, portrait, r.duration * 0.33, true, false);
    assert.equal(Math.sign(r.pos.x - x), dir);
    runManual(r, route);
  }
  depart(r, route, portrait, { x: 0.25, y: 0.8 });
  runManual(r, route);
  assert.deepEqual(r.pos, { x: 0.25, y: 0.8 });
});
test("manual train departure, airplane rollout and direct steering work with roaming paused", () => {
  const train = routeFor("火车"),
    r = newRide(train, portrait);
  tapVehicle(r, train, portrait);
  assert.equal(r.phase, "move");
  advance(r, train, portrait, r.duration, true, false);
  advance(r, train, portrait, r.duration * 0.42, true, false);
  assert.ok(frame(train, portrait, r).through > 0);
  const plane = routeFor("飞机"),
    p = newRide(plane, portrait);
  assert.deepEqual(p.pos, endpoint(plane, portrait, 0));
  depart(p, plane, portrait, 1);
  const start = p.pos;
  advance(p, plane, portrait, p.duration * 0.23, true, false);
  assert.ok(p.pos.x > start.x);
  assert.equal(p.pos.y, start.y);
  runManual(p, plane);
  assert.deepEqual(p.pos, endpoint(plane, portrait, 1));
  for (const route of routes) {
    const r = newRide(route, portrait),
      goal = roadPoint(route, portrait, portrait.w * .61, portrait.top + .6 * portrait.span),
      x = r.pos.x;
    depart(r, route, portrait, goal);
    advance(r, route, portrait, 0.03, true, false, goal);
    assert.ok(Math.abs(r.pos.x - x) < Math.abs(goal.x - x));
    depart(r, route, portrait, goal);
    runManual(r, route);
    assert.deepEqual(r.pos, goal);
  }
});

test("the whole train enters the upper portal before the nose comes out on the lower line", () => {
  const route = routeFor("火车");
  for (const l of layouts) {
    const r = newRide(route, l);
    const { upper, lower, half, edge, exit } = railway(l);
    const view = render(Scenery, { route, l });
    assert.equal(view.match(/fill="url\(#town-sleepers\)"/g).length, 2);
    assert.ok(upper < lower && lower + 25 * l.size < l.bottom);
    depart(r, route, l, 1);
    advance(r, route, l, r.duration, true, false);
    const cross = (entering) => {
      const start = entering ? upper : lower;
      const end = entering ? lower : upper;
      const dt = r.duration / 180;
      let previous = frame(route, l, r), hidden = false, emerged = false;
      for (let i = 0; i < 180; i++) {
        advance(r, route, l, dt, true, false);
        const f = frame(route, l, r);
        assert.ok(f.y === start || f.y === end);
        assert.equal(f.dir, f.y === upper ? 1 : -1);
        assert.ok((f.x - previous.x) * f.dir >= -0.001 || f.hit.width < 1);
        closeTo(f.hit.width, Math.max(0, Math.min(edge, f.x + half) - Math.max(0, f.x - half)));
        if (f.hit.width < .001) hidden = true;
        if (f.y === end && f.hit.width > 1) {
          assert.ok(hidden);
          emerged = true;
        }
        if (emerged) assert.equal(f.y, end);
        previous = f;
      }
      assert.ok(hidden && emerged);
      closeTo(previous.hit.width, 2 * half);
      if (r.phase === (entering ? "act" : "move")) advance(r, route, l, .001, true, false);
    };
    cross(true);
    assert.deepEqual(r.pos, exit);
    assert.equal(r.phase, "rest");
    depart(r, route, l, roadPoint(route, l, l.w * .4, upper));
    advance(r, route, l, r.duration, true, false);
    closeTo(frame(route, l, r).y, lower);
    depart(r, route, l, 0);
    advance(r, route, l, r.duration, true, false);
    advance(r, route, l, r.duration / 2, true, false);
    const parked = frame(route, l, r);
    closeTo(parked.artX - 57.5 * parked.dir * parked.s, landmark(route, l, 0).x);
    assert.equal(parked.pose.door, 1);
    closeTo(parked.y, lower);
    advance(r, route, l, r.duration, true, false);
    depart(r, route, l, 1);
    cross(false);
    assert.equal(r.phase, "act");
    assert.deepEqual(r.pos, endpoint(route, l, 1));
  }
});

test("a queued station visit follows the exit even with reduced motion or repeated taps", () => {
  const route = routeFor("火车");
  for (const l of layouts) for (const reduced of [false, true]) {
    const r = newRide(route, l);
    depart(r, route, l, 1);
    advance(r, route, l, r.duration, true, reduced);
    advance(r, route, l, r.duration * .43, true, reduced);
    depart(r, route, l, 0);
    depart(r, route, l, 1);
    advance(r, route, l, r.duration, true, reduced);
    assert.deepEqual(r.from, railway(l).exit);
    assert.equal(r.stop, 0);
    advance(r, route, l, r.duration, true, reduced);
    advance(r, route, l, r.duration, true, reduced);
    assert.equal(r.visits, 2);
    assert.deepEqual(r.pos, endpoint(route, l, 0));
  }
});

test("the motorcycle crosses the hill in both directions, with both wheels following the road", () => {
  const route = routeFor("摩托车");
  for (const l of layouts) {
    const r = newRide(route, l);
    const { left, right, low, high } = mountainRoad(l);
    const view = render(Scenery, { route, l });
    assert.match(view, /town-road-window/);
    for (const side of [0, 1]) {
      depart(r, route, l, side);
      const dt = r.duration / 200;
      let hidden = false;
      for (let i = 0; i < 200; i++) {
        advance(r, route, l, dt, true, false);
        const f = frame(route, l, r);
        assert.equal(f.dir, side ? 1 : -1);
        if (f.hit.width < .001) hidden = true;
        else assert.ok(f.hit.x + f.hit.width / 2 <= left + .001 || f.hit.x - f.hit.width / 2 >= right - .001);
        for (const dx of [-76, 76]) {
          const axle = f.y + dx * f.s * Math.tan(f.tilt * Math.PI / 180);
          closeTo(axle, roadHeight(l, f.x + dx * f.s * f.dir));
        }
      }
      assert.ok(hidden);
      if (r.phase === "move") advance(r, route, l, .001, true, false);
      advance(r, route, l, r.duration, true, false);
      const parked = frame(route, l, r);
      closeTo(parked.base, side ? high : low);
      closeTo(parked.hit.width, parked.width * parked.s);
    }
  }
});

test("takeoff goes through the fixed cloud and leaves it behind at cruising altitude", () => {
  const route = routeFor("飞机");
  for (const l of layouts) {
    const r = newRide(route, l);
    const cloud = landmark(route, l, 1);
    depart(r, route, l, 1);
    advance(r, route, l, r.duration * cloudTime, true, false);
    const crossing = frame(route, l, r);
    closeTo(crossing.x, cloud.x);
    assert.ok(crossing.y - 55 * crossing.s < cloud.y && crossing.y > cloud.y);
    assert.match(render(StationEffects, { route, l, r, f: crossing }), /#leCloud/);
    advance(r, route, l, r.duration, true, false);
    advance(r, route, l, r.duration / 2, true, false);
    const clear = frame(route, l, r);
    assert.ok(clear.x > cloud.x + clear.width * clear.s / 2 && clear.y < cloud.y);
    assert.doesNotMatch(render(StationEffects, { route, l, r, f: clear }), /#leCloud/);
  }
});

test("the skateboard rolls down and up the ramps before each jump", () => {
  const route = routeFor("滑板");
  for (const l of layouts) {
    const r = newRide(route, l);
    for (const side of [0, 1]) {
      const pin = landmark(route, l, side);
      depart(r, route, l, side);
      const dt = r.duration / 64;
      let tilted = false;
      for (let i = 0; i < 63; i++) {
        advance(r, route, l, dt, true, false);
        const f = frame(route, l, r);
        if (Math.abs(f.tilt) > 1) tilted = true;
        for (const dx of [-ramp.axle, ramp.axle]) {
          const wheel = f.y + dx * f.s * Math.tan(f.tilt * Math.PI / 180);
          closeTo(wheel, pin.y - rampHeight(l, f.x + f.dir * dx * f.s) * f.s);
        }
      }
      assert.ok(tilted);
      advance(r, route, l, dt * 2, true, false);
      const takeoff = frame(route, l, r);
      closeTo(takeoff.y, pin.y - ramp.height * l.size);
      advance(r, route, l, r.duration, true, false);
      closeTo(frame(route, l, r).y, takeoff.y);
    }
  }
});

test("the steam train runs on the bridge deck and the whole racer clears the stripe", () => {
  for (const l of layouts) {
    const steam = routeFor("蒸汽火车");
    const bridge = landmark(steam, l, 1);
    const stop = project(steam, l, endpoint(steam, l, 1));
    closeTo(stop.x, bridge.x);
    closeTo(stop.y, bridge.y);
    assert.equal(render(Scenery, { route: steam, l }).match(/fill="url\(#town-sleepers\)"/g).length, 1);
    const racer = routeFor("赛车");
    const finish = landmark(racer, l, 1);
    const car = project(racer, l, endpoint(racer, l, 1));
    assert.ok(car.x - 132 * l.size > finish.x + 16);
    assert.ok(car.x + 130 * l.size < l.w);
  }
});
