import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test, { after } from "node:test";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const vite = await createServer({
  configFile: false,
  appType: "custom",
  esbuild: { jsx: "automatic" },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = (file) => vite.ssrLoadModule("/app/" + file);
const { planRound, nextTargets, mixture, titles, themes, catalogue, question, spoken } = await load("play/games.ts");
const { pageSwipe, releasedOnToy } = await load("play/touch.ts");
const { createClipPlayer } = await load("play/useClips.ts");
const { loadAudioPreferences } = await load("play/audioPreferences.ts");
const { cardAudio } = await load("cards/audio.ts");
const { tapStep, gesture } = await load("orchard/gestures.ts");
const { gardens, grapeSites } = await load("orchard/garden.ts");
const { Activities } = await load("play/Activities.tsx");
const { PicnicStory } = await load("play/PicnicStory.tsx");
const prompts = JSON.parse(await readFile(new URL("../app/play/prompts.json", import.meta.url), "utf8"));
const home = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

test("restoring mute and lessons tolerates independent storage restrictions", () => {
  const saved = key => ({ getItem: name => name === key ? "on" : null });
  const sessionStorage = saved("little-ears-muted");
  const localStorage = saved("little-ears-lesson-audio");
  const blocked = () => { throw new DOMException("Storage denied", "SecurityError"); };
  assert.deepEqual(loadAudioPreferences({ get localStorage() { return blocked(); }, sessionStorage }),
    { lessonOn: false, speakerOn: false });
  assert.deepEqual(loadAudioPreferences({ localStorage, sessionStorage: { getItem: blocked } }),
    { lessonOn: true, speakerOn: true });
  assert.deepEqual(loadAudioPreferences({ localStorage, sessionStorage }), { lessonOn: true, speakerOn: false });
  const off = { getItem: () => "off" };
  assert.deepEqual(loadAudioPreferences({ localStorage: off, sessionStorage: off }),
    { lessonOn: false, speakerOn: true });
});

test("turn pages only with deliberate horizontal strokes that start outside toys", () => {
  assert.equal(pageSwipe(80, 17, true), false);
  assert.equal(pageSwipe(-155, 1, true), false);
  assert.equal(pageSwipe(-150, 131, false), false);
  assert.equal(pageSwipe(49, 0, false), false);
  assert.equal(pageSwipe(96, 16, false), true);
  assert.equal(pageSwipe(-86, 8, false), true);
});
test("small slips still tap the toy, dragging to a different toy cancels the choice", () => {
  const box = { left: 20, right: 88, top: 140, bottom: 210 };
  assert.equal(releasedOnToy(92, 139, box), true);
  assert.equal(releasedOnToy(12, 219, box), true);
  assert.equal(releasedOnToy(55, 180, box), true);
  assert.equal(releasedOnToy(165, 180, box), false);
  assert.equal(releasedOnToy(55, 90, box), false);
});

function makeSpeaker() {
  const heard = [];
  const blocked = [];
  const audio = {
    currentTime: 0,
    paused: true,
    pause() {
      this.paused = true;
    },
    async play() {
      heard.push(this.src);
      this.paused = false;
    },
  };
  const player = createClipPlayer((value) => blocked.push(value));
  player.attach(audio);
  player.setEnabled(true);
  return { ...player, audio, heard, blocked };
}

test("muting silences queued rescue and story callbacks as well as current audio", () => {
  const { say, setEnabled, audio, heard } = makeSpeaker();
  say([{ src: "spray.wav" }, { src: "next.wav" }]);
  const endedBeforeMute = audio.onended;
  const finishRescue = () => say([{ src: "safe.wav" }]);
  setEnabled(false);
  endedBeforeMute();
  finishRescue();
  assert.equal(audio.paused, true);
  assert.deepEqual(heard, ["spray.wav"]);
  setEnabled(true);
  finishRescue();
  audio.onended();
  assert.deepEqual(heard, ["spray.wav", "safe.wav"]);
});

test("rapid taps do not restart a prompt and late events cannot advance a different game", () => {
  const { say, stop, audio, heard } = makeSpeaker();
  const question = [{ src: "who.wav" }, { src: "bark.mp3" }];
  say(question);
  say(question);
  const firstEnd = audio.onended;
  const firstError = audio.onerror;
  stop();
  say([{ src: "pick.wav" }]);
  firstEnd();
  firstError();
  assert.equal(audio.paused, false);
  assert.deepEqual(heard, ["who.wav", "pick.wav"]);
  audio.onended();
  say(question);
  audio.onended();
  audio.onended();
  assert.deepEqual(heard, ["who.wav", "pick.wav", "who.wav", "bark.mp3"]);
});

test("a listening clip gets its full playback time after buffering, with a fallback if loading fails", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { say, audio, heard, blocked } = makeSpeaker();
  say([{ src: "sound.wav", limit: 1200 }, { src: "again.wav" }]);
  t.mock.timers.tick(2400);
  assert.deepEqual(heard, ["sound.wav"]);
  audio.onplaying();
  t.mock.timers.tick(500);
  audio.currentTime = 0.5;
  audio.onwaiting();
  t.mock.timers.tick(2000);
  assert.deepEqual(heard, ["sound.wav"]);
  audio.onplaying();
  t.mock.timers.tick(699);
  assert.equal(audio.paused, false);
  t.mock.timers.tick(1);
  assert.deepEqual(heard, ["sound.wav", "again.wav"]);
  assert.equal(blocked.at(-1), false);
  t.mock.timers.tick(8000);
  assert.equal(blocked.at(-1), true);
  assert.equal(audio.paused, true);
  say([{ src: "again.wav" }]);
  assert.equal(blocked.at(-1), false);
  audio.onended();
});
test("all sixteen fruit boards can be finished by taps without skipping tool changes", () => {
  for (const { id } of Object.values(gardens)) {
    let state = { work: 0 };
    for (let n = 0; state.work < 1; n++) {
      assert.ok(n < 12, id);
      const next = tapStep(id, state.work, { x: 0, y: 0 }, state.picked);
      assert.ok(next.work > state.work && next.work <= 1, id);
      if (id === "grape") assert.equal(new Set(next.picked).size, n + 1);
      else assert.equal(next.work, gesture(id, state.work)[2]);
      state = next;
    }
    if (id === "grape") assert.equal(state.picked.length, grapeSites.length);
  }
  assert.equal(tapStep("banana", 0.12, { x: 0, y: 0 }).work, 1 / 3);
  assert.equal(tapStep("pineapple", 0.42, { x: 0, y: 0 }).work, 0.58);
  assert.equal(tapStep("lemon", 0, { x: 0, y: 0 }).work, 1);
});
test("all play activities have a reachable ending; no duplicate choice and no forced guess", () => {
  assert.deepEqual([...themes.flatMap((t) => catalogue[t]), "picnic"].sort(), Object.keys(titles).sort());
  for (const theme of themes)
    for (const game of catalogue[theme]) {
      for (let turn = 0; turn < 26; turn++) {
        const round = planRound(game, turn);
        const answers = [];
        assert.equal(new Set(round.options).size, round.options.length);
        for (const cue of round.cues) {
          assert.ok(prompts[cue]);
          const targets = nextTargets(round, answers);
          assert.ok(targets.length > 0 && targets.every((t) => round.options.includes(t)));
          answers.push(targets[0]);
        }
        assert.ok(prompts[round.result]);
        assert.deepEqual(nextTargets(round, answers), []);
        if (game === "ducks") assert.equal(new Set(answers).size, 3);
        if (round.quiz) {
          assert.equal(round.options.length, turn < 2 ? 2 : 3);
          assert.equal(answers[0], round.answer);
          for (const name of round.options) assert.ok(home.includes('name: "' + name + '"'));
        }
      }
    }
});
test("the juice color reflects both fruits, independently of order", () => {
  assert.equal(mixture(["草莓", "蓝莓"]), mixture(["蓝莓", "草莓"]));
  assert.notEqual(mixture(["草莓", "蓝莓"]), mixture(["蓝莓", "蓝莓"]));
});
test("every card, fruit feature and discovery uses its recording's current content hash", async () => {
  const scripts = JSON.parse(await readFile(new URL("../app/cards/lines.json", import.meta.url), "utf8"));
  const versions = JSON.parse(await readFile(new URL("../app/cards/voiceVersions.json", import.meta.url), "utf8"));
  const paths = new Set();
  const cards = [...home.matchAll(/\{ name: "([^"]+)".*?audio: "(\/audio\/[^"]+)".*?effect: "([^"]+)".*?(?:lesson|storyAudio): "([^"]+)"/g)];
  assert.equal(cards.length, 78);
  assert.equal(Object.keys(scripts).length, cards.length);
  for (const [line, name, audio, effect, lesson] of cards) {
    const slug = audio.split("/").at(-1).replace(/(-name)?\.(wav|mp3)$/, "");
    const script = scripts[slug];
    assert.ok(script?.name.includes(name), name + " " + audio);
    assert.ok((script.story ?? script.lesson).length > 12, slug);
    paths.add(audio);
    paths.add(lesson);
    if (gardens[name]) {
      assert.equal(slug, gardens[name].id);
      assert.ok(script.feature && gardens[name].discovery);
      assert.equal(effect, "/audio/features/" + slug + ".mp3");
      assert.doesNotMatch(line, /effectDuration/);
      paths.add(effect);
      paths.add("/audio/discoveries/" + slug + ".wav");
    } else {
      assert.equal(cardAudio(effect), effect);
    }
  }
  assert.equal(paths.size, 188);
  assert.deepEqual(new Set(Object.keys(versions)), paths);
  for (const path of paths) {
    const bytes = await readFile(new URL("../public" + path, import.meta.url));
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
    assert.equal(cardAudio(path), path + "?v=" + hash);
    assert.equal(cardAudio(cardAudio(path)), cardAudio(path));
  }
});
test("dinosaur titles are short clips separate from the full story text", async () => {
  const scripts = JSON.parse(await readFile(new URL("../app/cards/lines.json", import.meta.url), "utf8"));
  const cards = [...home.matchAll(/audio: "(\/audio\/dinosaurs\/names\/(\w+)-name.wav)"[^\n]+storyAudio: "([^"]+)"/g)];
  assert.equal(cards.length, 20);
  for (const [, path, slug, story] of cards) {
    const script = scripts[slug];
    assert.equal(story, "/audio/dinosaurs/" + slug + "-story.mp3");
    assert.ok(script.story && !script.story.startsWith(script.name), slug);
    const wav = await readFile(new URL("../public" + path, import.meta.url));
    assert.equal(wav.toString("ascii", 8, 12), "WAVE");
    const bytesPerSecond = wav.readUInt32LE(28);
    const duration = wav.readUInt32LE(wav.indexOf("data", 36) + 4) / bytesPerSecond;
    assert.ok(duration > .42 && duration < 2.5, path);
  }
});
test("every spoken direction is a distinct, non-silent local PCM file", async () => {
  const recordings = [];
  for (const name of Object.keys(prompts)) {
    const data = await readFile(new URL("../public/audio/play/" + name + ".wav", import.meta.url));
    assert.equal(data.toString("ascii", 0, 4), "RIFF");
    assert.equal(data.toString("ascii", 8, 12), "WAVE");
    assert.equal(data.readUInt16LE(20), 1);
    assert.equal(data.readUInt16LE(22), 1);
    assert.equal(data.readUInt32LE(24), 22050);
    assert.equal(data.readUInt16LE(34), 16);
    const offset = data.indexOf("data", 36);
    assert.ok(offset >= 36, name);
    const size = data.readUInt32LE(offset + 4);
    assert.ok(size > 15000 && size < 300000 && size % 2 === 0, name);
    const pcm = data.subarray(offset + 8, offset + 8 + size);
    assert.equal(pcm.length, size, name);
    let peak = 0;
    for (let i = 0; i < pcm.length; i += 2) peak = Math.max(peak, Math.abs(pcm.readInt16LE(i)));
    assert.ok(peak > 256 && peak < 30000, name);
    const stamp = createHash("sha256").update(data).digest("hex").slice(0, 12);
    assert.equal(spoken(name).src, "/audio/play/" + name + ".wav?v=" + stamp, name);
    const duplicate = recordings.find((clip) => clip.pcm.equals(pcm));
    assert.ok(!duplicate, name + " duplicates " + duplicate?.name);
    recordings.push({ name, pcm });
  }
});
test("listening plays a question then the selected sound, without revealing its name", () => {
  for (const key of ["animal", "vehicle"]) {
    const round = planRound(key, 3);
    const library = {
      [round.quiz]: { items: [{ name: round.answer, effect: "cry.wav", audio: "name.wav" }] },
    };
    const playlist = question(key, round, library);
    assert.deepEqual(
      playlist.map((clip) => clip.src),
      [spoken(key).src, "cry.wav"],
    );
  }
});
test("a finished feeding round names the animal, including when replaying the result", () => {
  for (let turn = 0; turn < 3; turn++) {
    const round = planRound("feed", turn);
    const animal = { name: round.subject, audio: "animal-name.wav" };
    const library = { animals: { items: [animal] }, dinosaurs: { items: [] } };
    assert.deepEqual(
      question(round.result, round, library).map((clip) => clip.src),
      [spoken("yummy").src, animal.audio],
    );
    assert.equal(question(round.cues[0], round, library).length, 1);
  }
});
test("each opening board has artwork and a large accessible target even when muted", () => {
  const props = { say: () => {}, audible: false, again: () => {}, library: {} };
  for (const theme of themes)
    for (const game of catalogue[theme]) {
      const html = renderToStaticMarkup(createElement(Activities, { ...props, round: planRound(game, 2) }));
      assert.match(html, /data-guide="true"/);
      assert.match(html, /aria-label="再看提示/);
      assert.doesNotMatch(html, /NaN|undefined|Infinity/);
    }
  const html = renderToStaticMarkup(createElement(PicnicStory, props));
  assert.match(html, /摘苹果/);
  assert.match(html, /摘橙子/);
  assert.doesNotMatch(html, /NaN|undefined|Infinity/);
});
