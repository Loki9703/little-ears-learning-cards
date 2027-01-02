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
const { default: Park } = await vite.ssrLoadModule("/app/shangfangshan/Shangfangshan.tsx");
const { Friend } = await vite.ssrLoadModule("/app/shangfangshan/Friends.tsx");
const { animalAt, animals, ground, zones, readVisits, portrait, views, stops, circuit, shortcuts } =
  await vite.ssrLoadModule("/app/shangfangshan/park.ts");
const { activityAt, discoveries } = await vite.ssrLoadModule("/app/shangfangshan/Discoveries.tsx");
const { LakeFish, school, swimFrame, fishFrame } = await vite.ssrLoadModule("/app/shangfangshan/LakeFish.tsx");
const { toWorld } = await vite.ssrLoadModule("/app/island/world.ts");
const { default: prompts } = await vite.ssrLoadModule("/app/play/prompts.json");
const { greetingClips } = await vite.ssrLoadModule("/app/shangfangshan/sounds.ts");
const { createClipPlayer } = await vite.ssrLoadModule("/app/play/useClips.ts");
const { spoken } = await vite.ssrLoadModule("/app/play/games.ts");
const { behaviour, start, locate, within, journey, travel, lift, greet, poseStep } =
  await vite.ssrLoadModule("/app/shangfangshan/movement.ts");
const { zooPose } = await vite.ssrLoadModule("/app/zoo/motion.ts");

test("every park resident has a unique portrait, matching caption and narrated button", () => {
  const html = renderToStaticMarkup(createElement(Park, { speakerOn: true }));
  const art = animals.map(a => renderToStaticMarkup(createElement(Friend, { id: a.cue })));
  assert.equal(animals.length, 29);
  assert.equal(new Set(animals.map(a => a.name)).size, animals.length);
  assert.equal(new Set(art).size, animals.length);
  assert.equal(html.match(/data-species=/g).length, animals.length);
  for (const a of animals) {
    assert.ok(zones.includes(a.zone));
    assert.ok(html.includes(`aria-label="${a.name}，${a.zone}"`));
    assert.ok(prompts[a.cue].startsWith(a.name + "。" + a.line));
    assert.ok(a.line.length > 5);
  }
  for (const label of ["查看全园", "返回动物园", "放大地图", "缩小地图", "动物图鉴"]) assert.ok(html.includes(label));
});

test("every animal has its own short audible call before its Mandarin introduction", async () => {
  const cues = [...animals.map(a => a.cue), "shanFish", "shanBloom"];
  const calls = new Set();
  for (const cue of cues) {
    const [call, narration] = greetingClips(cue);
    assert.deepEqual(narration, spoken(cue));
    assert.ok(call.volume > 0 && call.volume <= 1);
    const bytes = await readFile(new URL("../public" + call.src, import.meta.url));
    assert.equal(bytes.toString("ascii", 8, 12), "WAVE", cue);
    assert.equal(bytes.readUInt16LE(22), 1);
    assert.equal(bytes.readUInt16LE(34), 16);
    const pcm = bytes.subarray(bytes.indexOf("data") + 8);
    const duration = pcm.length / bytes.readUInt32LE(28);
    assert.ok(duration >= .35 && duration < 2, cue);
    let peak = 0;
    for (let i = 0; i < pcm.length; i += 2) peak = Math.max(peak, Math.abs(pcm.readInt16LE(i)));
    assert.ok(peak > 1000 && peak < 30000, cue);
    calls.add(pcm.toString("base64"));
  }
  assert.equal(calls.size, cues.length);
  assert.deepEqual(greetingClips("shanCarousel"), [spoken("shanCarousel")]);
});

test("a new tap or mute cancels pending speech and a failed call still plays the right line", t => {
  const history = [];
  const audio = { pause() {}, async play() { history.push(this.src); } };
  const player = createClipPlayer(() => {});
  t.after(player.stop);
  player.attach(audio);
  player.setEnabled(true);
  const lion = greetingClips("shanLion"), zebra = greetingClips("shanZebra");
  player.say(lion);
  const lateEnd = audio.onended;
  player.say(zebra);
  lateEnd();
  assert.deepEqual(history, [lion[0].src, zebra[0].src]);
  audio.onended();
  assert.equal(history.at(-1), zebra[1].src);
  player.say(lion);
  audio.onerror();
  assert.equal(history.at(-1), lion[1].src);
  player.say(zebra);
  const mutedEnd = audio.onended;
  player.setEnabled(false);
  mutedEnd();
  player.say(lion);
  assert.equal(history.length, 6);
});

test("the kangaroo carries a visible joey and the zebra uses the turning horse profile", () => {
  const picture = id => renderToStaticMarkup(createElement(Friend, { id }));
  const kangaroo = picture("shanKangaroo");
  assert.match(prompts.shanKangaroo, /育儿袋/);
  assert.match(kangaroo, /data-pouch=""[\s\S]+data-joey=""[\s\S]+data-joint="lid"/);
  assert.equal(kangaroo.match(/data-joint="lid"/g).length, 4);
  const zebra = picture("shanZebra");
  assert.match(zebra, /data-view="side"/);
  for (const joint of ["zebraNeck", "horseBridge", "horseEye", "farEye", "horseMuzzle"]) {
    assert.ok(zebra.includes(`data-joint="${joint}"`));
  }
  assert.doesNotMatch(zebra, /data-neck/);
  assert.equal(zebra.match(/data-walk-leg=/g).length, 4);
});

test("greetings keep the alligator's head extended and lift the kangaroo without covering the joey", () => {
  const pose = (cue, progress) => {
    const animal = animals.find(a => a.cue === cue);
    const step = greet(animal, start(animal), progress);
    const frame = zooPose(behaviour[cue].gait, 1, poseStep(animal, step), 0);
    assert.equal(step.action, progress);
    return frame;
  };
  for (let i=0; i<=40; i++) {
    assert.equal(pose("shanAlligator", i/40).crouch, 0);
    assert.ok(pose("shanKangaroo", i/40).headLift >= -.03);
  }
  assert.ok(pose("shanKangaroo", .25).travelY < -.12);
  assert.ok(pose("shanKangaroo", .75).travelY < -.12);
});

test("east gate, wetland, two grazing areas, monkey island and northern exhibits follow the visitor map", () => {
  const find = name => animals.find(a => a.name === name);
  const [gate,wetland,meadow,island,west,cats,hall,north,cafe] = stops;
  assert.ok(gate.x > wetland.x && wetland.x > meadow.x && meadow.x > island.x && island.x > west.x);
  assert.ok(west.x < cats.x && cats.x < hall.x && hall.x < north.x && north.x < cafe.x);
  assert.ok(wetland.y > gate.y && hall.y < meadow.y && north.y < gate.y && cafe.y < gate.y);
  assert.ok(find("斑马").x < find("袋鼠").x);
  assert.ok(find("金丝猴").x < find("长颈鹿").x && find("华南虎").y < find("金丝猴").y);
  assert.ok(find("火烈鸟").x > find("亚洲象").x && find("天鹅").y < find("火烈鸟").y);
  for (const [i, s] of stops.entries()) {
    const next = stops[(i + 1) % stops.length];
    assert.ok(s.road.endsWith(next.x + " " + next.y));
    assert.ok(circuit.includes(s.road) && prompts[s.cue].length > 3);
  }
});

test("overview, touch targets, close-ups and anchored pinch stay usable on phones and tablets", () => {
  for (const [width,height] of [[320,480],[390,844],[812,375],[568,320],[820,1180],[1366,768],[1920,1080]]) {
    const screen = { width, height }, fit = views.overview(screen);
    const overview = views.constrain(screen,{x:0,y:0,scale:0});
    assert.deepEqual(overview,{ ...views.center,scale:fit });
    for (const a of animals) {
      const zoom = views.constrain(screen,portrait(a)(screen));
      assert.equal(animalAt(a, fit), a);
      assert.equal(animalAt({x:a.x+18/zoom.scale,y:a.y},zoom.scale),a);
      assert.ok(Math.abs(a.x-overview.x)*fit < width/2 && Math.abs(a.y-overview.y)*fit < height/2);
      const x = width/2+(a.x-zoom.x)*zoom.scale, y = height/2+(a.y-zoom.y)*zoom.scale;
      assert.ok(x > 62 && x < width-62 && y > 66 && y < height-76, a.name + " " + width);
    }
    const gesture = { x:width*.46, y:height*.47 };
    const start = { ...views.center, scale:views.detail(screen) };
    const world = toWorld(screen,start,gesture);
    const moved = views.moveCamera(screen,world,gesture,start.scale*1.3);
    const end = toWorld(screen,moved,gesture);
    assert.ok(Math.hypot(world.x-end.x,world.y-end.y) < 1e-6);
  }
});

test("the local book discards damaged, stale and duplicate entries", () => {
  for (const data of ["",null,"{}","[", "null"]) assert.deepEqual(readVisits(data),[]);
  assert.deepEqual(readVisits('["shanTiger","shanTiger","panda",42]'),["shanTiger"]);
});

test("phone shortcuts reach all seven areas and the three play spots leave every animal reachable", () => {
  const targets = shortcuts.flat().map(id => animals.find(a => a.cue === id).zone);
  assert.deepEqual(targets.sort(), [...zones].sort());
  const html = renderToStaticMarkup(createElement(Park, { speakerOn: false }));
  for (const [id, spot] of Object.entries(discoveries)) {
    assert.equal(activityAt(spot.x,spot.y),id);
    assert.ok(html.includes(`aria-label="${spot.name}"`) && prompts[id]);
  }
  for (const a of animals) assert.equal(activityAt(a.x,a.y),undefined);
});

test("each lake fish has the full goldfish drawing and stays tappable throughout both turns", () => {
  const html = renderToStaticMarkup(createElement(LakeFish));
  assert.equal(new Set(school.map(f => f.color)).size, 3);
  for (const part of ["fishBody", "fishUpperTail", "fishLowerTail", "fishDorsal", "fishScales", "smile"]) {
    assert.equal(html.split(`data-joint="${part}"`).length - 1, school.length);
  }
  for (const fish of school) {
    assert.equal(swimFrame(fish, 0, 0).turn, 1);
    assert.equal(swimFrame(fish, 0, 2.7).turn, 0);
    assert.deepEqual(swimFrame(fish, 0, 6), {...swimFrame(fish, 0, 0), t:1});
    for (let frame=0; frame<=110; frame++) {
      const {x,y} = swimFrame(fish, frame/10, frame/20);
      for (const [dx,dy] of [[-.5,0],[.5,0],[0,-.38],[0,.38]]) {
        const p = ground(x+dx*fish.size,y+dy*fish.size);
        assert.equal(activityAt(p.x,p.y),"shanFish",fish.color);
      }
    }
  }
});

test("fish and flamingo stay clear of the park controls on entry and the school fits its close-up", () => {
  for (const [width,height] of [[320,480],[390,844],[844,390],[1280,800],[1440,900],[820,1180]]) {
    const screen={width,height};
    const entry=views.constrain(screen,views.startCamera(screen));
    const close=views.constrain(screen,fishFrame(screen));
    const flamingo=animals.find(a=>a.cue==="shanFlamingo");
    assert.ok(height/2+(flamingo.y-entry.y)*entry.scale < height-65);
    for (const camera of [entry,close]) for (const fish of school) {
      const p=ground(fish.x,fish.y-fish.size*.38);
      assert.ok(height/2+(p.y-camera.y)*camera.scale > (height<540 ? 54 : 64), fish.color+" "+width);
      assert.ok(Math.abs(p.x-camera.x)*camera.scale < width/2-45);
    }
  }
});

test("every animal has space to travel, land and turn back without losing its moving hit target", () => {
  for (const a of animals) {
    const origin = start(a);
    assert.deepEqual(locate(a,origin),{x:a.x,y:a.y});
    assert.ok(a.dx*2 > a.size*.39 && a.dy>0, a.name);
    assert.equal(within(a,a),true);
    assert.equal(within(a,stops[0]),false);
    const left = journey(a,origin,{x:-1000,y:-1000});
    const right = journey(a,left.to,{x:10000,y:10000});
    assert.equal(left.to.direction,-1);
    assert.equal(right.to.direction,1);
    for(const trip of [left, right, journey(a,right.to)]) {
      let last=trip.from.x;
      for(let i=0;i<=60;i++) {
        const step=travel(a,trip,trip.duration*i/60), p=locate(a,step.point);
        assert.ok(Math.abs(p.x-a.x)<=a.dx+.001 && Math.abs(p.y-a.y)<=a.dy+.001,a.name);
        assert.ok((step.point.x-last)*trip.to.direction>=-.00001,a.name);
        last=step.point.x;
        const actual={x:p.x,y:p.y-lift(a,step)*a.size};
        assert.equal(animalAt(actual,.63,b=>b===a?actual:b),a);
        if(i===60) {
          assert.ok(Math.abs(step.point.x-trip.to.x)<.00001 && Math.abs(step.point.depth-trip.to.depth)<.00001);
          assert.ok(lift(a,step)<.0001);
          for(const foot of step.footfalls?.feet??[]) assert.ok(Math.abs(foot.x)+Math.abs(foot.y)<.001);
        }
      }
    }
  }
});

test("the wetland opens close up and movement stays framed in portrait, landscape and desktop", () => {
  for(const [width,height] of [[320,480],[390,844],[844,390],[1280,800],[1920,1080]]) {
    const screen={width,height};
    assert.ok(views.startCamera(screen).scale>=views.overview(screen)*2);
    for(const a of animals) {
      const eye=views.constrain(screen,portrait(a)(screen));
      for (const side of [-1,1]) {
        assert.ok(Math.abs(a.x+side*a.dx-eye.x)*eye.scale+a.size*eye.scale*.46<width/2,a.name);
        assert.ok(Math.abs(a.y+side*a.dy-eye.y)*eye.scale<height/2-58,a.name);
      }
    }
  }
});

test("shared joint models distinguish swimming, flight, hopping and walking", () => {
  const find=id=>animals.find(a=>a.cue===id);
  const parrot=find("shanParrot"), tiger=find("shanTiger"), swan=find("shanSwan");
  const step=a=>{const trip=journey(a,start(a));return travel(a,trip,trip.duration/2);};
  assert.equal(step(tiger).footfalls.feet.length,4);
  assert.equal(step(find("shanCrane")).footfalls.feet.length,2);
  assert.ok(lift(parrot,step(parrot))>.3);
  assert.equal(lift(swan,step(swan)),0);
  assert.ok(lift(tiger,greet(tiger,start(tiger),.47))>.22);
  assert.equal(behaviour.shanElephant.gait,"elephant");
  assert.equal(behaviour.shanKangaroo.label,"跳一跳");
  assert.equal(behaviour.shanSwan.label,"游一游");
});
