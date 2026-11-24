import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

async function checkVehicleViews(vehicle, minimumWidth) {
  const path = fileURLToPath(new URL(`../public/illustrations/${vehicle}-turntable.webp`, import.meta.url));
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const columns = 12;
  const width = info.width / columns;
  const height = info.height / columns;
  assert.ok(Number.isInteger(width) && Number.isInteger(height));
  const widths = [];
  for (let frame = 0; frame < columns ** 2; frame++) {
    const x0 = (frame % columns) * width;
    const y0 = Math.floor(frame / columns) * height;
    let left = width, right = -1;
    let opaque = 0, green = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const pixel = ((y0 + y) * info.width + x0 + x) * info.channels;
        if (data[pixel + 3] < 128) continue;
        opaque++;
        if (data[pixel + 1] > data[pixel] * 1.2 && data[pixel + 1] > data[pixel + 2] * 1.15) green++;
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
    }
    widths.push((right - left + 1) / width);
    if (vehicle === "bus") assert.ok(green > opaque * .35, `bus livery lost at view ${frame}`);
  }
  for (const [frame, span] of widths.entries()) {
    assert.ok(span > minimumWidth, `view ${frame} is edge-on or missing`);
    assert.ok(Math.abs(span - widths[(frame + 1) % widths.length]) < .04, `outline jumps at view ${frame}`);
  }
  assert.ok(widths[0] > widths[36] * 1.5);
  assert.ok(widths[72] > widths[108] * 1.5);
}

test("the car retains its width and a continuous silhouette through both bends", () => checkVehicleViews("car", .4));
test("the green bus retains its livery and volume through both bends", () => checkVehicleViews("bus", .33));
test("the ambulance remains visible through both bends", () => checkVehicleViews("ambulance", .34));
test("the police car remains visible through both bends", () => checkVehicleViews("policecar", .4));
test("the fire engine retains its volume through both bends", () => checkVehicleViews("firetruck", .33));
