import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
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
const load = (file) => vite.ssrLoadModule("/app/orchard/" + file);
const { gardens, orchardLayout, slots, grapeSites, grapeRise } = await load("garden.ts");
const { gesture, grapeAt, strokeAt } = await load("gestures.ts");
const { actionText, duration, fresh, interact, progress, running, tick, drop, resume } = await load("harvest.ts");
const { default: Picnic } = await load("Picnic.tsx");
const { Whole } = await load("FruitArt.tsx");
const { Treat, Bite } = await load("Treats.tsx");
const { default: FruitOrchard } = await load("FruitOrchard.tsx");
const all = Object.entries(gardens);
const phone = (g) => orchardLayout(g, 390, 844, 117, 692);
const done = (s, g, paused = false, reduced = false) => tick(s, g, duration(s, g), paused, reduced);
const draw = (View, props) => renderToStaticMarkup(createElement("svg", null, createElement(View, props)));

test("every fruit in the card list has its own illustrated scene, food preparation and local speech", async () => {
  const source = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const list = source.split("  fruits: {")[1].split("  dinosaurs: {")[0];
  const names = Array.from(list.matchAll(/name: "([^"]+)"/g), (m) => m[1]);
  assert.equal(names.length, 16);
  assert.deepEqual(Object.keys(gardens), names);
  for (const field of ["audio", "effect", "lesson"]) {
    const files = Array.from(list.matchAll(new RegExp(field + ': "(/audio/[^"]+)"', "g")), (m) => m[1]);
    assert.equal(files.length, names.length);
    await Promise.all(files.map((path) => access(new URL("../public" + path, import.meta.url))));
  }
  for (const key of ["id", "scene", "action"]) assert.equal(new Set(all.map(([, g]) => g[key])).size, 16);
  for (const view of [Whole, Treat]) {
    const images = new Set(all.map(([, g]) => draw(view, { id: g.id, t: 1 })));
    assert.equal(images.size, 16);
  }
});

test("the orchard opens with three accessible fruits, the basket, the rabbit and the shared controls", () => {
  const items = all.map(([name]) => ({ name, pinyin: "pīnyīn", sound: "特征", prompt: "讲解" }));
  for (const [index, item] of items.entries()) {
    const html = renderToStaticMarkup(
      createElement(FruitOrchard, { items, index, playStage: null, lessonOn: true, speakerOn: true }),
    );
    assert.match(html, /aria-label="互动果园"/);
    assert.match(html, /水果图鉴，第 \d+ 种，共 16 种/);
    assert.match(html, /下一种水果/);
    assert.match(html, /暂停示范/);
    for (const pos of ["高处", "左边", "右边"]) assert.ok(html.includes("摘" + pos + "的" + item.name));
    assert.ok(html.includes(item.name + "篮"));
    assert.ok(html.includes("听" + item.name + "的名字和特征，再听小知识"));
    assert.ok(html.includes("请小兔帮忙摆盘"));
    assert.doesNotMatch(html, /分给小兔|小兔尝到/);
    assert.doesNotMatch(html, /NaN|Infinity|undefined/);
  }
});

test("manual harvest always waits for the next tap, including while the demo is paused", () => {
  for (const [name, g] of all)
    for (const slot of slots) {
      let s = interact(fresh(), slot);
      assert.equal(s.slot, slot);
      assert.equal(s.phase, "pick");
      s = done(s, g, true);
      {
        assert.equal(s.phase, "whole");
        assert.equal(actionText(s, g, name), g.action);
        assert.equal(tick(s, g, 120, false, false), s);
        s = interact(s, "next");
      }
      assert.equal(s.phase, "prepare");
      for (const t of [0.1, 0.48, 0.92, 1]) {
        const html = draw(Treat, { id: g.id, t });
        assert.doesNotMatch(html, /NaN|Infinity|undefined/);
      }
      s = done(s, g, true);
      assert.equal(s.phase, "ready");
      assert.equal(actionText(s, g, name), "去摆盘");
      assert.equal(tick(s, g, 120, false, false), s);
      s = interact(s, "share");
      assert.equal(s.phase, "serve");
      assert.doesNotMatch(draw(Bite, { id: g.id }), /NaN|Infinity|undefined/);
      s = done(s, g, true);
      assert.equal(s.phase, "happy");
      assert.equal(done(s, g, true).phase, "idle");
    }
});

test("automatic demonstrations are silent, pausable and can be taken over at either station", () => {
  for (const [, g] of all) {
    let s = fresh();
    assert.equal(tick(s, g, 10, true, false), s);
    assert.equal(tick(s, g, 10, false, true), s);
    s = done(s, g);
    const phases = [];
    for (let i = 0; i < 7 && s.phase !== "idle"; i++) {
      assert.equal(s.demo, true);
      assert.equal(tick(s, g, 5, true, false), s);
      assert.equal(interact(s, 1).demo, false);
      assert.equal(interact(s, "next").demo, false);
      phases.push(s.phase);
      const html = renderToStaticMarkup(
        createElement(Picnic, {
          l: phone(g),
          g,
          game: { ...s, elapsed: duration(s, g) * 0.5 },
          drag: null,
          reduced: false,
        }),
      );
      assert.doesNotMatch(html, /NaN|Infinity|undefined/);
      s = done(s, g);
    }
    assert.equal(s.phase, "idle");
    assert.deepEqual(
      phases.filter((p) => p !== "whole"),
      ["pick", "prepare", "ready", "serve", "happy"],
    );
  }
});

test("early taps, a changed selection, direct sharing and reduced motion all finish cleanly", () => {
  for (const [, g] of all) {
    const first = interact(fresh(), 0);
    const second = interact(tick(first, g, 0.15, false, false), 1);
    assert.equal(second.slot, 1);
    assert.equal(progress(second, g), 0);
    const queued = interact(second, "next");
    assert.equal(done(queued, g).phase, "prepare");
    assert.equal(done(done(queued, g), g).phase, "ready");
    for (let s of [interact(fresh(), "share"), interact(second, "share"), interact(done(queued, g), "share")]) {
      let served = false;
      for (let i = 0; i < 10; i++) {
        s = tick(s, g, 0.1, true, true);
        if (s.phase === "serve") served = true;
      }
      assert.equal(served, true);
      assert.equal(s.phase, "idle");
      assert.equal(running(s, true, true), false);
    }
  }
});

test("dropping outside the picnic does not replace work or queue an accidental serving", () => {
  for (const [, g] of all) {
    for (const l of [phone(g), orchardLayout(g, 667, 375, 62, 295)]) {
      const work = { ...fresh(1), phase: "whole", work: .41 };
      const empty = { x: l.w * .05, y: l.top + 12 };
      assert.equal(drop(work, 0, empty, l, false), work);
      assert.equal(drop(work, 0, l.basket, l, false).phase, "pick");
      const ready = { ...work, phase: "ready", work: 1, share: true };
      const returned = drop(ready, 1, empty, l, true);
      assert.equal(returned.phase, "ready");
      assert.equal(running(returned, false, false), false);
    }
  }
});

test("only visible grapes can be plucked, in the order touched, including after the bunch lifts", () => {
  const picked = [];
  for (const i of [8, 0, 2, 1, 7, 3, 5, 4, 6]) {
    const [x, y] = grapeSites[i];
    const at = { x, y: y - grapeRise(picked.length / grapeSites.length) };
    assert.equal(grapeAt({ x: -76, y: -16 }, picked), -1);
    assert.equal(grapeAt(at, picked), i);
    picked.push(i);
    assert.equal(grapeAt(at, picked), -1);
  }
  assert.equal(grapeAt({ x: 19, y: 15 - grapeRise(1) }, picked), -1);
  // Leave the bottom berry for last, directly above the top row of the pile.
  const last = [0, 1, 2, 3, 4, 5, 6, 7];
  assert.equal(grapeAt({ x: 0, y: -30 }, last), -1);
  assert.equal(grapeAt({ x: 0, y: 34 - grapeRise(8 / 9) }, last), 8);
});

test("dragging inward or crossing the centre cannot open a fruit or stir a bowl", () => {
  const start = { x: 40, y: 0 };
  const stroke = { start, last: start, work: .35, distance: 0 };
  assert.equal(strokeAt("orange", stroke, { x: 0, y: 0 }, 500), .35);
  const turn = { start, last: start, work: 0, distance: 0 };
  for (const x of [-40, 40, -40, 40]) assert.equal(strokeAt("blueberry", turn, { x, y: 0 }, 800), 0);
  assert.equal(strokeAt("grape", turn, { x: 150, y: 90 }, 700), 1 / grapeSites.length);
});

test("whole fruit delivered to the helper still gets prepared and served on the plate", async () => {
  for (const [, g] of all) {
    const l = phone(g);
    const toBasket = drop(fresh(), 0, l.bowl, l, false);
    assert.equal(toBasket.phase, "pick");
    assert.equal(done(toBasket, g).from, undefined);
    const raw = drop(fresh(), 1, l.plate, l, false);
    assert.equal(raw.phase, "pick");
    const prep = done(raw, g);
    assert.equal(prep.phase, "prepare");
    const ready = done(prep, g);
    assert.equal(ready.phase, "ready");
    assert.equal(done(ready, g).phase, "serve");
    const placed = drop(ready, 1, l.plate, l, true);
    assert.equal(placed.phase, "serve");
    const happy = done(placed, g);
    assert.equal(happy.phase, "happy");
    assert.equal(done(happy, g).plated, true);
    assert.equal(drop(ready, 1, l.spots[0], l, true).phase, "ready");
    const clip = await readFile(new URL("../public/audio/discoveries/" + g.id + ".wav", import.meta.url));
    assert.equal(clip.toString("ascii", 0, 4), "RIFF");
    assert.ok(clip.length > 16000);
  }
});
test("each fruit has a completable gesture sequence and partial work survives resuming the demo", () => {
  const moves = {
    down: [0, 190],
    up: [0, -190],
    across: [190, 0],
    open: [190, 0],
    rub: [210, 0],
    hold: [0, 0],
    berries: [0, 0],
  };
  for (const [, g] of all) {
    let work = 0;
    const stages = [];
    for (let step = 0; step < 12 && work < 0.999; step++) {
      const [motion] = gesture(g.id, work);
      stages.push(motion);
      const start = { x: 40, y: 0 },
        stroke = { start, last: start, work, distance: 0 };
      if (motion === "turn") {
        for (let i = 1; i <= 26; i++)
          work = strokeAt(g.id, stroke, { x: 40 * Math.cos(i * 0.3), y: 40 * Math.sin(i * 0.3) }, 0);
      } else {
        const [dx, dy] = moves[motion];
        work = strokeAt(g.id, stroke, { x: start.x + dx, y: dy }, 1800);
      }
    }
    assert.equal(work, 1, g.id);
    if (g.id === "banana") assert.deepEqual(stages, ["down", "down", "down"]);
    if (g.id === "grape") assert.equal(stages.length, 9);
    if (g.id === "mango") assert.deepEqual(stages, ["down", "across", "up"]);
    let s = { ...done(interact(fresh(), "next"), g), work: 0.4 };
    assert.equal(running(s, false, false), false);
    s = resume(s);
    assert.equal(running(s, true, false), false);
    s = done(s, g);
    assert.equal(s.phase, "prepare");
    assert.equal(progress(s, g), 0.4);
    assert.equal(done(done(s, g), g).phase, "serve");
    const manual = done(interact(s, "next"), g);
    assert.equal(resume(manual).demo, true);
  }
});
test("a sideways stroke cannot peel a banana and a quick tap does not squeeze a whole lemon", () => {
  const start = { x: 0, y: 0 },
    stroke = { start, last: start, work: 0, distance: 0 };
  assert.equal(strokeAt("banana", stroke, { x: 90, y: 0 }, 300), 0);
  assert.equal(strokeAt("lemon", stroke, start, 45), 0);
  assert.ok(strokeAt("lemon", stroke, start, 600) > 0);
});

test("portrait picking leaves gaps between fruit while keeping the basket and helper easy to tap", () => {
  for (const [name, g] of all) {
    for (const screen of [[320, 568, 115, 491], [390, 844, 115, 767], [430, 932, 115, 855], [718, 1021, 117, 918]]) {
      const l = orchardLayout(g, ...screen);
      const diameter = 98 * l.fs * l.scale;
      assert.ok(diameter >= 44 && diameter < screen[0] * .18, name);
      for (const a of l.spots) for (const b of l.spots) {
        if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) * l.scale > diameter, name);
      }
      const bunnyWidth = l.bunny.s * 113 * l.scale;
      assert.ok(l.basket.s * 180 * l.scale >= 100, name);
      assert.ok(bunnyWidth >= screen[0] * .25 && bunnyWidth <= screen[0] * .27, name);
      assert.ok(l.bunny.y - 155 * l.bunny.s > l.spots[2].y + l.fs * 45, name);
    }
  }
});

test("touch centres remain distinct and in bounds across narrow, square and wide viewports", () => {
  for (const [name, g] of all)
    for (const screen of [
      [320, 568, 116, 430],
      [390, 844, 117, 690],
      [768, 1024, 86, 913],
      [800, 800, 76, 688],
      [844, 390, 62, 318],
      [1366, 768, 86, 664],
      [1920, 1080, 86, 962],
    ]) {
      const l = orchardLayout(g, ...screen);
      const { basket, bunny, scale } = l;
      for (const pt of l.spots) {
        const radius = 45 * l.fs;
        assert.ok(pt.x >= radius && pt.x + radius <= l.w, name);
        assert.ok(pt.y - radius >= l.top && pt.y + radius <= l.bottom, name);
        assert.ok(Math.abs(pt.x - basket.x) > 90 * basket.s || pt.y < basket.y - 134 * basket.s, name);
        assert.ok(Math.abs(pt.x - bunny.x) > 52 * bunny.s || pt.y < bunny.y - 155 * bunny.s, name);
        assert.ok(98 * l.fs * scale >= 44, name);
      }
      assert.ok(basket.x > 90 * basket.s && bunny.x + 52 * bunny.s < l.w);
      assert.ok(basket.x + 90 * basket.s < bunny.x - 52 * bunny.s);
      assert.ok(basket.y < l.bottom && bunny.y < l.bottom);
    }
});
test("every preparation moves and leaves its own food on the plate", () => {
  const plated = new Set();
  for (const [, g] of all) {
    const prep = (t) => draw(Treat, { id: g.id, t });
    assert.notEqual(prep(0.23), prep(0.77), g.id);
    plated.add(draw(Bite, { id: g.id }));
  }
  assert.equal(plated.size, 16);
  assert.match(draw(Bite, { id: "blueberry" }), /f19ab4/);
  assert.notEqual(
    draw(Treat, { id: "grape", t: 1 / 9, picked: [0] }),
    draw(Treat, { id: "grape", t: 1 / 9, picked: [8] }),
  );
});
