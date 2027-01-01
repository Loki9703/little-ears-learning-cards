import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false, appType: "custom", esbuild: { jsx: "automatic" },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = name => vite.ssrLoadModule("/app/island/" + name);
const { team, homeTeam, courtCamera, crossed, pitchBounds, landing, createRelay, tossPose, readRelay, nextCourt,
  loadRelay, saveRelay } = await load("relay.ts");
const { friends } = await load("post.ts");
const { places, regions } = await load("places.ts");
const { homes, locate } = await load("world.ts");
const { zooBounds } = await vite.ssrLoadModule("/app/zoo/framing.ts");
const { BallArt } = await load("RelayArt.tsx");
const { default: prompts } = await vite.ssrLoadModule("/app/play/prompts.json");

const phone = { width: 390, height: 844 };
const players = [
  { slug: "frog", x: 93, y: 395, size: 60 },
  { slug: "duck", x: 285, y: 260, size: 70 },
  { slug: "goose", x: 185, y: 328, size: 70 },
  { slug: "turtle", x: 155, y: 560, size: 62 },
];

test("all five courts have distinct balls and every resident can join exactly one home team", () => {
  assert.equal(team.length, 21);
  assert.deepEqual(new Set(team), new Set(Object.keys(homes)));
  const patterns = new Set();
  for (const area of regions) {
    for (const id of friends[area]) assert.equal(homeTeam(id), area);
    const art = renderToStaticMarkup(createElement(BallArt, { court: area }));
    assert.match(art, /viewBox="0 0 100 100"/);
    patterns.add(art);
    assert.equal(nextCourt(area, team), places[area].next);
    for (const other of regions.filter(r => r !== area)) {
      assert.equal(nextCourt(area, team.filter(id => id !== friends[other][0])), other);
    }
  }
  assert.equal(patterns.size, 5);
});

test("moving targets and catches stay in reach on short phones, tablets and widescreen displays", () => {
  for (const [width, height] of [[320,480],[375,667],[390,844],[480,320],[568,320],[844,390],[768,1024],[1366,768],[1920,1080]]) {
    const screen = { width, height };
    const game = createRelay(screen, false);
    for (const area of regions) {
      const frame = courtCamera(screen, area);
      for (const id of friends[area]) {
        const offset = homes[id].size * (zooBounds(id).bottom - .5);
        for (const u of [0, 1]) for (const v of [0, .5, 1]) {
          const p = locate(id, { x: u, depth: v, direction: 1 });
          const x = width / 2 + (p.x - frame.x) * frame.scale;
          const y = height / 2 + (p.y - offset - frame.y) * frame.scale;
          const tag = JSON.stringify({ width, height, id, x, y });
          assert.ok(x >= 18 && x <= width - 18 && y >= 61 && y < height - 62, tag);
          const at = pitchBounds(screen, game.radius)({ x, y });
          assert.ok(at.y - game.radius >= 64 && at.y + game.radius <= height - 72, tag);
        }
      }
    }
  }
});

test("a fast stroke finds each crossing in finger order and a tap picks just the closest face", () => {
  assert.deepEqual(crossed(players, players[0], players[1]), ["frog", "goose", "duck"]);
  assert.deepEqual(crossed(players, players[1], players[0]), ["duck", "goose", "frog"]);
  const close = [...players, { ...players[1], x: 275, slug: "bird" }];
  assert.deepEqual(crossed(close, players[1], players[1]), ["duck"]);
  assert.deepEqual(crossed(players, players[0], players[0]), ["frog"]);
  assert.deepEqual(crossed(players, { x: 1, y: 50 }, { x: 377, y: 50 }), []);
});

test("the ball arcs up, lands exactly on a moving target and makes two smaller rebounds", () => {
  for (const [from, to] of [[players[0], players[0]], [players[1], players[2]], [players[3], players[1]]]) {
    const pose = elapsed => tossPose(from, to, elapsed, .58, 88);
    assert.equal(pose(0).x, from.x);
    assert.equal(pose(0).y, from.y);
    assert.equal(pose(.58).x, to.x);
    assert.equal(pose(.58).y, to.y);
    assert.ok(pose(.29).height > pose(.7).height);
    assert.ok(pose(.7).height > pose(.88).height);
    assert.ok(pose(.88).height > pose(1).height);
    assert.equal(pose(1).height, 0);
    assert.ok(pose(.58).squash > .2);
    for (let i = 0; i < 60; i++) {
      const p = tossPose(from, { x: 255, y: 89 }, i / 60, .5, 88);
      assert.ok(p.y >= 88);
    }
  }
});

test("a held ball clears the face and moves continuously across the centre of the court", () => {
  const radius = 24;
  let last;
  for (let x = 130; x <= 260; x += .5) {
    const target = { ...players[1], x };
    const p = landing(target, radius, phone);
    assert.ok(Math.hypot(p.x - x, p.y - target.y) >= target.size * .44 + radius);
    if (last) assert.ok(Math.hypot(p.x - last.x, p.y - last.y) < 1);
    last = p;
  }
});

test("a mid-throw rotation keeps the queue and arrival fires only once for each friend", () => {
  const game = createRelay(phone, false);
  const moving = players.map(p => ({ ...p }));
  game.send(["frog", "goose", "duck", "duck"]);
  const arrivals = [];
  for (let i = 0; i < 190; i++) {
    if (i === 16) {
      game.resize({ width: 844, height: 390 });
      for (const p of moving) {
        p.x *= 844 / 390;
        p.y *= 390 / 844;
      }
      game.send(["goose", "turtle"]);
    }
    moving[1].x += Math.sin(i / 14) * 2;
    arrivals.push(...game.step(moving, 1/45, false));
    assert.ok(Number.isFinite(game.ball.x + game.ball.y));
  }
  assert.equal(game.moving, false);
  assert.deepEqual(arrivals, ["frog", "goose", "duck", "turtle"]);
  const x = game.ball.x;
  moving[3].x += 10;
  game.step(moving, .025, false);
  assert.ok(Math.abs(game.ball.x - x - 10) < .001);
});

test("loose balls stay in play after rotating a tall phone to landscape", () => {
  const wide = { width: 844, height: 390 };
  for (const y of [0, 844]) {
    const game = createRelay(phone, false);
    game.send([{ x: 195, y }]);
    game.step(players, 0, true);
    game.resize(wide);
    game.step(players, 0, true);
    const { x, y: height } = game.ball;
    assert.equal(x, wide.width / 2);
    assert.ok(height >= 65 + game.radius && height <= wide.height - 73 - game.radius);
  }
});

test("tapping the ball helps every waiting friend, even with fast taps, then cycles around again", () => {
  for (const area of regions) {
    const group = friends[area], order = [group.at(-1)];
    const game = createRelay(phone, false);
    const cast = group.map((slug, i) => ({ ...players[i % players.length], slug }));
    game.passAlong(area, order);
    game.step(cast, .05, false);
    for (let i = 1; i < group.length - 1; i++) game.passAlong(area, order);
    assert.deepEqual(game.aiming, group.slice(0, -1));
    assert.deepEqual(game.step(cast, 0, true), group.slice(0, -1));
    game.passAlong(area, group);
    assert.deepEqual(game.step(cast, 0, true), [group.at(-1)]);
    game.passAlong(area, group);
    assert.deepEqual(game.step(cast, 0, true), [group[0]]);
  }
});

test("a new stroke takes over from queued taps, free splashes never count as animals", () => {
  const game = createRelay(phone, false);
  game.send(["frog", "goose", "turtle"]);
  game.step(players, .1, false);
  game.send(["duck", "duck", "frog"], true);
  assert.deepEqual(game.aiming, ["duck", "frog"]);
  assert.deepEqual(game.step(players, 0, true), ["duck", "frog"]);
  const target = { x: 150, y: 700 };
  game.send([{ x: 250, y: 600 }, target]);
  assert.deepEqual(game.step(players, 0, true), [target]);
  assert.deepEqual(game.step(players, 0, true), []);
  assert.equal(game.ball.x, target.x);
});

test("motion reduction keeps the replay readable one portrait at a time without moving the ball in between", () => {
  const game = createRelay(phone, true);
  const order = ["turtle", "duck", "frog", "goose"];
  game.send(order);
  for (const slug of order) {
    assert.deepEqual(game.step(players, .01, true), [slug]);
    const before = { ...game.ball };
    for (let j = 0; j < 10; j++) assert.deepEqual(game.step(players, .1, true), []);
    assert.deepEqual(game.ball, before);
  }
  assert.equal(game.moving, false);
});

test("a replay keeps first-catch order and ignores unknown, duplicate and malformed entries", t => {
  assert.deepEqual(readRelay('["duck","shark","frog",0,"duck","constructor","__proto__","bee"]'), ["duck","frog","bee"]);
  for (const invalid of ["{", "{}", "123", null]) assert.deepEqual(readRelay(invalid), []);
  assert.deepEqual(readRelay(JSON.stringify(team)), team);
  const old = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw Error("private"); } });
  t.after(() => old ? Object.defineProperty(globalThis, "localStorage", old) : delete globalThis.localStorage);
  assert.deepEqual(loadRelay(), []);
  assert.doesNotThrow(() => saveRelay(team));
});

test("every relay prompt has a local Mandarin audio clip", async () => {
  for (const id of ["Hello", "Line", "Team", "All", "Show", "Bravo"]) {
    const cue = "relay" + id;
    assert.ok(prompts[cue]?.length);
    const bytes = await readFile(new URL("../public/audio/play/" + cue + ".wav", import.meta.url));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.readUInt32LE(24), 22050);
    assert.ok(bytes.length > 10000);
  }
});
