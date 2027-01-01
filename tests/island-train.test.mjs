import assert from "node:assert/strict";
import test, { after } from "node:test";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false, appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { regions } = await vite.ssrLoadModule("/app/island/places.ts");
const {
  emptyTicket, albumSize, names, readRailway, loadRailway, saveRailway, takePhoto,
  seats, carriages, seatFriend, trackLayout, createTrain, resizeTrain, distance, passed,
} = await vite.ssrLoadModule("/app/island/railway.ts");
const sizes = [[320, 179], [320, 331], [390, 671], [568, 187], [844, 257], [820, 1007], [1366, 595], [1920, 907]];
const ticket = { crew: ["duck", "frog", "elephant"], stars: [...regions], riding: true, round: 2 };
const photo = { crew: ticket.crew, stars: ticket.stars, weather: "rain", night: true };
const read = (ticket, photos = []) => readRailway(JSON.stringify({ ticket, photos }));

test("an interrupted train trip resumes with its passengers and collected stops", () => {
  assert.equal(names.size, 21);
  for (const slug of names.keys()) {
    for (const riding of [false, true]) {
      const part = { ...ticket, crew: [slug], riding, stars: ["farm", "woods"] };
      assert.deepEqual(read(part, [photo]), { ticket: part, photos: [photo] });
    }
  }
  for (const patch of [
    { crew: [] }, { crew: ["dragon"] }, { crew: ["duck", "duck"] }, { crew: [...ticket.crew, "bee"] },
    { stars: ["pond", "pond"] }, { stars: ["missing"] }, { riding: 1 }, { round: -4 }, { round: .73 },
  ]) {
    assert.deepEqual(read({ ...ticket, ...patch }, [photo]), { ticket: emptyTicket(), photos: [photo] });
  }
  assert.deepEqual(readRailway("{broken"), { ticket: emptyTicket(), photos: [] });
  assert.deepEqual(read(ticket, [null, {}, { ...photo, crew: [] }, { ...photo, stars: ["pond"] },
    { ...photo, weather: "unknown" }, { ...photo, night: "night" }]), { ticket, photos: [] });
  assert.deepEqual(read(ticket, [{ ...photo, src: "no external photos" }]).photos, [photo]);
  assert.doesNotThrow(() => saveRailway(loadRailway()));
});

test("a friend sits in the chosen carriage and keeps that colour through changes and photos", () => {
  const last = seatFriend(emptyTicket(), "duck", 2);
  assert.deepEqual(carriages(last), [undefined, undefined, "duck"]);
  assert.equal(seatFriend(last, "duck", 1), last);
  assert.equal(seatFriend(last, "rabbit", 2), last);
  const full = seatFriend(seatFriend(last, "frog"), "bee");
  assert.deepEqual(carriages(full), ["frog", "bee", "duck"]);
  const changed = seatFriend(full, undefined, 1);
  const saved = read({ ...ticket, ...changed });
  const expected = ["frog", undefined, "duck"];
  assert.deepEqual(carriages(saved.ticket), expected);
  assert.deepEqual(carriages(takePhoto(saved, true, "rain").photos[0]), expected);
  for (const slots of [[0, 0, 2], [3, 5, 6], [0, 1], null, "oops"]) {
    assert.deepEqual(carriages(read({ ...ticket, slots }).ticket), ticket.crew);
  }
});

test("photos unlock after all five stops and only retain the latest six local drawings", () => {
  let data = read({ ...ticket, stars: ["pond"] });
  assert.equal(takePhoto(data, false, "clear"), data);
  for (let round = 0; round < 9; round++) {
    const crew = [[...names.keys()][round]];
    data = takePhoto({ ...data, ticket: { ...ticket, crew, round } }, round % 2 === 0, "snow");
    assert.deepEqual(data.ticket, emptyTicket(round + 1));
    assert.deepEqual(data.photos[0], { crew, stars: regions, night: round % 2 === 0, weather: "snow" });
    assert.equal(takePhoto(data, false, "clear"), data, "a second press cannot save a duplicate");
  }
  assert.equal(albumSize, 6);
  assert.deepEqual(data.photos.map(p => p.crew[0]), [...names.keys()].slice(3, 9).reverse());
  assert.deepEqual(readRailway(JSON.stringify(data)), data);
  assert.ok(JSON.stringify(data).length < 1600);
});

test("stars are large, separated and clear of every starting carriage in both orientations", () => {
  for (const [width, height] of sizes) for (let round = 0; round < 7; round++) {
    const layout = trackLayout({ width, height }, round);
    const { targets, unit, radius } = layout;
    assert.ok(radius >= 25);
    for (let n = 1; n <= seats; n++) {
      const train = createTrain(layout, n, []);
      for (const id of regions) {
        const p = targets[id];
        assert.ok(Math.min(p.x, p.y, width - p.x, height - p.y) >= radius);
        for (const other of regions) if (other !== id) assert.ok(distance(p, targets[other]) > 2 * radius);
        for (const car of train.cars) assert.ok(distance(car, p) > radius + .32 * unit, id + " " + width + " x " + height);
      }
    }
  }
});

function parked(train, layout) {
  const { width, height, unit } = layout;
  for (const [i, car] of train.cars.entries()) {
    assert.ok(Math.min(car.x, width - car.x, car.y, height - car.y) >= .46 * unit);
    assert.ok(Number.isFinite(car.roll) && Number.isFinite(car.tilt));
    if (i) assert.ok(distance(car, train.cars[i - 1]) < 1.12 * unit);
    for (const other of train.cars.slice(i + 1)) assert.ok(distance(car, other) > .88 * unit);
  }
}

test("quick taps visit every requested stop once, with or without animation", () => {
  for (const [width, height] of sizes) for (const instant of [true, false]) {
    const layout = trackLayout({ width, height }, 1);
    const train = createTrain(layout, seats, []);
    const tour = ["woods", "plain", "farm", "garden", "pond"];
    for (const id of tour) for (let i = 0; i < 3; i++) train.route(layout.targets[id], true);
    assert.deepEqual(train.queue.map(q => q.stop), tour);
    assert.equal(train.nearest(train.engine), undefined);
    const caught = [];
    let ticks = 0;
    while (train.queue.length || train.settling) {
      caught.push(...train.advance(instant ? 0 : .032, instant));
      assert.ok(++ticks < 400);
    }
    assert.equal(caught.length, regions.length);
    assert.deepEqual(new Set(caught), new Set(regions));
    assert.equal(train.nearest(train.engine), undefined);
    parked(train, layout);
  }
});

test("hairpins at a screen edge leave the tail visible when the engine parks", () => {
  const routes = [
    ["pond", "garden", "woods", "plain", "farm"],
    ["plain", "pond", "farm", "garden", "woods"],
    ["garden", "woods", "pond", "plain", "farm"],
  ];
  for (const [width, height] of sizes.slice(0, 5)) for (let round = 0; round < 7; round++) {
    const layout = trackLayout({ width, height }, round);
    for (const route of routes) {
      const train = createTrain(layout, seats, []);
      for (const id of route) {
        train.route(layout.targets[id], true, id);
        train.advance(0, true);
        assert.ok(train.collected.has(id));
        parked(train, layout);
      }
    }
  }
});

test("screen rotation retains the route in flight, including a partially collected crossing", () => {
  const a = trackLayout({ width: 390, height: 671 }, 2);
  const b = trackLayout({ width: 844, height: 257 }, 2);
  const source = createTrain(a, seats, ["garden"]);
  for (const id of ["farm", "woods", "plain", "pond"]) source.route(a.targets[id], true, id);
  for (let i = 0; i < 18; i++) source.advance(.032, false);
  const train = resizeTrain(source, a, b);
  assert.deepEqual(train.collected, source.collected);
  assert.deepEqual(train.queue.map(q => q.stop), source.queue.map(q => q.stop));
  assert.ok(train.path.length);
  const seen = train.advance(0, true);
  assert.equal(seen.length + source.collected.size, regions.length);
  assert.equal(train.collected.size, regions.length);
  parked(train, b);
});

test("swept pickup, nearest assistance and a bounded trail tolerate fast scribbling", () => {
  const layout = trackLayout({ width: 390, height: 671 }, 0);
  const train = createTrain(layout, 2, ["farm", "garden"]);
  const p = layout.targets.pond;
  assert.ok(passed(p, { x: p.x - 160, y: p.y }, { x: p.x + 160, y: p.y }, 18));
  assert.equal(passed(p, { x: 0, y: 0 }, { x: 0, y: 0 }, 15), false);
  const first = train.nearest(train.engine);
  train.route(layout.targets[first], true, first);
  for (let i = 0; i < 1000; i++) {
    train.route({ x: -20 + i % 440, y: (i * 11) % 720 }, false);
    assert.ok(train.queue.length <= 88);
  }
  assert.equal(train.queue[0].stop, first);
  train.advance(0, true);
  assert.ok(train.collected.has(first));
  assert.ok(train.path.length <= 78);
  train.route({ x: -10000, y: 8000 }, true);
  train.advance(0, true);
  parked(train, layout);
});
