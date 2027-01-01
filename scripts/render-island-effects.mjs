// Run with node --experimental-strip-types scripts/render-island-effects.mjs.
// Fallback for browsers with HTML media playback but no Web Audio.
import { writeFile } from "node:fs/promises";
import { touchSamples } from "../app/island/touchAudio.ts";

function touchWave(kind) {
  const rate = 22050;
  const samples = touchSamples(kind, rate);
  const data = new DataView(new ArrayBuffer(44 + samples.length * 2));
  data.setUint32(0, 0x52494646); // RIFF
  data.setUint32(4, data.byteLength - 8, true);
  data.setUint32(8, 0x57415645); // WAVE
  data.setUint32(12, 0x666d7420); // fmt
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 1, true);
  data.setUint32(24, rate, true);
  data.setUint32(28, rate * 2, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  data.setUint32(36, 0x64617461); // data
  data.setUint32(40, samples.length * 2, true);
  samples.forEach((value, i) => data.setInt16(44 + i * 2, Math.round(value * 32767), true));
  return new Uint8Array(data.buffer);
}

for (const kind of ["flower", "bubble", "pop", "firefly", "snow"]) {
  await writeFile(new URL("../public/audio/effects/island-" + kind + ".wav", import.meta.url), touchWave(kind));
}
