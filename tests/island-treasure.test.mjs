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
const load = file => vite.ssrLoadModule("/app/island/" + file);
const { regions, toys, narration, regionAt, hitToy, regionCamera } = await load("places.ts");
const { friends, postCamera } = await load("post.ts");
const { homes, initialPosition, locate } = await load("world.ts");
const { clues, chests, landmark, kites, clueVoice, nextHunt, progress, readCollection,
  saveCollection, loadCollection } = await load("treasure.ts");
const { KiteArt } = await load("KiteArt.tsx");
const { skyLayout, createFlight } = await load("wind.ts");
const { default: prompts } = await vite.ssrLoadModule("/app/play/prompts.json");
const { zooBounds } = await vite.ssrLoadModule("/app/zoo/framing.ts");
const screens = [[320,480], [320,568], [375,667], [390,844], [546,610], [568,320],
  [667,375], [844,390], [768,1024], [1024,768], [1366,768], [1920,1080], [2560,1440]];

test("treasure routes stay local and rotate through all animals and illustrated activities", async () => {
  const seen = new Set(), images = new Set();
  for (const area of regions) {
    assert.equal(regionAt(chests[area]), area);
    assert.equal(hitToy(chests[area], .52, 26), undefined);
    images.add(renderToStaticMarkup(createElement(KiteArt, { id: area })));
    const first = [];
    for (let round = 0; round < 12; round++) {
      const route = clues(area, round);
      assert.deepEqual(route, clues(area, round), "reopening a clue must not reroll the answer");
      assert.equal(new Set(route).size, 3);
      assert.equal(route.filter(landmark).length, 1);
      for (const id of route) {
        if (landmark(id)) assert.equal(toys[id].region, area);
        else {
          assert.ok(friends[area].includes(id), id);
          first.push(id);
        }
        seen.add(id);
      }
    }
    assert.equal(new Set(first.slice(0, friends[area].length)).size, friends[area].length);
  }
  assert.equal(images.size, 5);
  assert.deepEqual(seen, new Set([...Object.keys(homes), ...Object.keys(narration)]));
  const cues = [...seen].map(clueVoice);
  assert.equal(new Set(cues).size, seen.size);
  for (const cue of [...new Set([...cues, ...Object.keys(prompts).filter(id => id.startsWith("kite"))])]) {
    assert.ok(prompts[cue]?.length, cue);
    const b = await readFile(new URL("../public/audio/play/" + cue + ".wav", import.meta.url));
    assert.equal(b.toString("ascii",0,4), "RIFF");
    assert.ok(b.length > 10000 && b.readUInt32LE(4) === b.length-8);
  }
  assert.equal(new Set(Object.values(kites).map(k => k.cue)).size, 5);
});

test("three saved finds keep the unopened chest and other regions keep their own kites", t => {
  for (const raw of ["0", "[1]", null, "{", '{"woods":-1,"pond":1.5,"garden":"3"}']) {
    assert.deepEqual(Object.values(readCollection(raw)), [0,0,0,0,0]);
  }
  const old = readCollection('{"farm":2,"pond":4,"woods":7,"plain":4,"garden":9,"future":100}');
  assert.deepEqual(progress(old.woods), { round:1, gems:3 });
  assert.deepEqual(progress(old.pond), { round:1, gems:0 });
  assert.equal(nextHunt(old,"pond"), "woods");
  assert.equal(nextHunt({...old, pond:0}, "pond"), "woods");
  assert.equal(nextHunt({...old, woods:8}, "pond"), "farm");
  const completed = {...old, woods:8, farm:4, garden:12};
  assert.equal(nextHunt(completed, "garden"), "garden");
  const storage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (storage) Object.defineProperty(globalThis, "localStorage", storage);
    else delete globalThis.localStorage;
  });
  let value;
  Object.defineProperty(globalThis, "localStorage", { configurable:true, value: {
    setItem(k,v) { assert.equal(k,"little-ears-island-kites-v1"); value = v; },
    getItem() { return value; },
  }});
  saveCollection(old);
  assert.deepEqual(loadCollection(), old);
  Object.defineProperty(globalThis, "localStorage", { configurable:true, get() { throw Error("storage blocked"); } });
  assert.doesNotThrow(() => saveCollection(completed));
  assert.deepEqual(loadCollection(), readCollection(null));
});

test("all clues fit between the hunt controls on small phones, tablets and desktop", () => {
  for (const [width,height] of screens) {
    const screen = {width,height};
    for (const area of regions) {
      for (const id of new Set(Array.from({length:10},(_,i)=>clues(area,i)).flat())) {
        const p = landmark(id) ? toys[id] : locate(id, initialPosition(id));
        if (!landmark(id)) p.y -= (zooBounds(id).bottom - .5) * homes[id].size;
        const camera = landmark(id) ? regionCamera(screen,area,id) : postCamera(screen,{area,slug:id},p);
        const x = width/2 + (p.x-camera.x)*camera.scale;
        const y = height/2 + (p.y-camera.y)*camera.scale;
        const title = [width,height,id,x,y].join(" ");
        assert.ok(x > 20 && x < width-20, title);
        assert.ok(y > 61 && y < height-70, title);
      }
    }
  }
});

test("clouds stay separated and a fast swipe can pass through all three in one frame", () => {
  for (const [width,h] of screens) for (let wave=0;wave<6;wave++) {
    const height = h - (h<=480 ? 146 : 187);
    const layout = skyLayout({width:width-10,height}, wave);
    const {clouds, radius} = layout;
    for (const [i,p] of clouds.entries()) {
      assert.ok(radius >= 26);
      assert.ok(p.x >= radius && p.x <= layout.width-radius && p.y >= radius && p.y <= layout.height-radius);
      for (const q of clouds.slice(i+1)) assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>radius*2);
    }
    for (const still of [true,false]) {
      const kite = createFlight(layout);
      assert.deepEqual(kite.advance(.016,still,0),[]);
      const caught = [];
      for (const [i,p] of clouds.entries()) kite.steer(p, !i);
      for (let i=0;i<300 && kite.moving;i++) {
        caught.push(...kite.advance(.016,still,i*.016));
        assert.ok(Number.isFinite(kite.kite.tilt));
        for (let j=1;j<kite.tail.length;j++) {
          const a = kite.tail[j-1], b = kite.tail[j];
          assert.ok(Math.abs(Math.hypot(a.x-b.x,a.y-b.y)-layout.unit*.092)<.0001);
        }
      }
      assert.equal(kite.moving,false);
      assert.deepEqual(caught.sort(), [0,1,2]);
      assert.equal(kite.next(),-1);
    }
  }
});

test("a cloud crossed between moves counts once, survives rotation and remains optional on the next flight", () => {
  const layout = skyLayout({width:380,height:650},0);
  const flight = createFlight(layout);
  const p = layout.clouds[2];
  flight.steer({x:p.x-85,y:p.y});
  flight.steer({x:p.x+86,y:p.y},false);
  assert.ok(flight.advance(0,true,0).includes(2));
  flight.steer(p);
  assert.deepEqual(flight.advance(0,true,0), []);
  const wide = skyLayout({width:812,height:215},0);
  const rotated = createFlight(wide, [...flight.found]);
  assert.ok(rotated.found.has(2));
  for (let i=0;i<2;i++) {
    const next = rotated.next();
    if (next >= 0) rotated.steer(wide.clouds[next]);
  }
  rotated.advance(0,true,0);
  assert.equal(rotated.found.size,3);
  assert.equal(createFlight(wide).found.size,0);
});
