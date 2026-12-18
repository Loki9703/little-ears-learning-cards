// Regenerate a turntable with: node scripts/render-car-views.mjs <vehicle>
// Model coordinates are nose-forward X, height Y and axle direction Z.
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const vehicle = process.argv[2] ?? "car";
const columns = 12, frames = columns ** 2;
const cellWidth = 448, cellHeight = 336;
const pitch = .32; // sine of the camera elevation above the road
const cameraY = Math.sqrt(1 - pitch ** 2);
const tau = 2 * Math.PI;
const triangles = [];
const length = (v) => Math.hypot(...v);
const unit = (v) => v.map(n => n / length(v));
const red = [229, 51, 46], glass = [141, 201, 219], rubber = [56, 55, 58];
const graphite = [61, 77, 84], silver = [202, 207, 205];
const vertex = (p, n) => ({ p, n: unit(n) });
const quad = (a, b, c, d, color) => {
  triangles.push([a, b, c, color], [a, c, d, color]);
};

// Each horizontal section is a rounded rectangle. Its sloping sides form the
// hood, pillars and both windshields, all sharing the same depth buffer.
function shell(sections, cabin = false, bodyColor = red) {
  const segments = 6;
  const rings = sections.map(([y, rear, front, halfWidth, corner]) => {
    const ring = [];
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const cx = quadrant === 0 || quadrant === 3 ? front - corner : rear + corner;
      const cz = quadrant < 2 ? halfWidth - corner : -halfWidth + corner;
      for (let j = 0; j <= segments; j++) {
        const a = (quadrant + j / segments) * Math.PI / 2;
        const nx = Math.cos(a), nz = Math.sin(a);
        ring.push({ p: [cx + corner * nx, y, cz + corner * nz], nx, nz });
      }
    }
    return ring;
  });
  const mesh = rings.map((ring, row) => ring.map(({ p, nx, nz }, i) => {
    const lo = rings[Math.max(0, row - 1)][i].p;
    const hi = rings[Math.min(rings.length - 1, row + 1)][i].p;
    const slope = ((hi[0] - lo[0]) * nx + (hi[2] - lo[2]) * nz) / (hi[1] - lo[1]);
    return vertex(p, [nx, -slope, nz]);
  }));
  for (let row = 1; row < mesh.length; row++) {
    for (let i = 0; i < mesh[row].length; i++) {
      const j = (i + 1) % mesh[row].length;
      const straight = i % (segments + 1) === segments;
      const pane = cabin && straight && row >= 3 && row <= 5;
      const color = pane ? (row === 3 || row === 5 ? graphite : glass) : bodyColor;
      quad(mesh[row - 1][i], mesh[row - 1][j], mesh[row][j], mesh[row][i], color);
    }
  }
  const lid = mesh.at(-1).map(v => vertex(v.p, [0, 1, 0]));
  const center = vertex([(sections.at(-1)[1] + sections.at(-1)[2]) / 2, sections.at(-1)[0], 0], [0, 1, 0]);
  lid.forEach((v, i) => triangles.push([center, v, lid[(i + 1) % lid.length], bodyColor]));
}

function oval(center, radii, color) {
  const rows = 8, slices = 20;
  const point = (r, s) => {
    const lat = Math.PI * (r / rows - .5), lon = tau * s / slices;
    const sphere = [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
    return vertex(center.map((n, k) => n + sphere[k] * radii[k]), sphere.map((n, k) => n / radii[k]));
  };
  for (let r = 0; r < rows; r++) for (let s = 0; s < slices; s++) {
    quad(point(r, s), point(r, s + 1), point(r + 1, s + 1), point(r + 1, s), color);
  }
}

function buildCar(bodyColor = red) {
  shell([
    [8, -46, 49, 20, 7], [10, -52, 54, 23, 8], [14, -55, 56, 25, 9],
    [22, -55, 56, 25.5, 10], [27, -53, 53, 25, 11], [30, -49, 45, 23, 10],
    [31, -45, 37, 21.5, 9],
  ], false, bodyColor);
  shell([
    [29, -47, 34, 23, 6], [31, -46, 33, 23, 6], [32.5, -45, 32, 22.8, 5.5],
    [34, -44.5, 30.5, 22.5, 5.5], [48, -37, 17, 19.4, 5.5],
    [49.3, -36, 15.7, 19.1, 5.6], [52.3, -33, 13, 18.4, 6],
    [54.2, -29, 9, 16.4, 6], [54.8, -26, 6, 13.5, 5.5],
  ], true, bodyColor);
  for (const side of [-1, 1]) {
    oval([53.9, 22.7, 16.7 * side], [2.5, 3.1, 5.2], [255, 238, 187]);
    oval([-53.5, 22.5, 16.5 * side], [2.5, 3.1, 4.6], [186, 38, 41]);
    oval([-55, 23.2, 16.7 * side], [1.2, 1.2, 3.5], [255, 163, 108]);
    oval([22, 32, 23 * side], [3.2, 1.2, 3.7], graphite);
    oval([22.5, 33.5, 26 * side], [4.8, 2.8, 3.5], bodyColor);
    oval([-13, 27, 24.8 * side], [3.9, .8, 1], bodyColor === red ? [143, 48, 46] : graphite);
  }
  oval([55.8, 16, 0], [1.1, 2.4, 8.8], graphite);
  oval([-55, 16.6, 0], [1, 2.1, 5.6], [253, 226, 163]);
}

const green = [45, 163, 103], deepGreen = [28, 109, 76], mint = [195, 230, 190];
const busRoof = [150, 211, 167], amber = [255, 207, 103];
function buildBus() {
  shell([
    [5, -56, 56, 17.2, 4], [7, -58.4, 59, 19.5, 4], [11, -59, 59.4, 20.3, 4.2],
    [22, -59, 59.4, 20.3, 4.2], [39, -58.8, 58.4, 20, 4.4],
    [43, -58, 57.5, 19.6, 5], [46, -56.5, 56, 18.7, 5.5], [47.2, -54, 53.5, 17, 6],
  ], false, green);
  // Roof-mounted ventilation unit and curbside mirrors.
  shell([[47, -23, 10, 9, 2.4], [49, -22, 9, 8.8, 2.4], [49.6, -20, 7, 7.5, 2.4]], false, mint);
  for (const side of [-1, 1]) {
    oval([56, 34, 20.3 * side], [2.7, .85, 3.1], graphite);
    oval([56.5, 32, 22.7 * side], [1.8, 3.2, 1.6], deepGreen);
    oval([58.8, 14, 13.8 * side], [1.3, 1.8, 4], [255, 244, 200]);
    oval([-58.6, 17, 14.4 * side], [1, 3.3, 2], [225, 72, 58]);
  }
}

// Window mullions, double doors and route display wrap with the body surface.
function busPaint(x, y, z) {
  const side = Math.abs(z);
  if (y > 45) return busRoof;
  if (side > 17 && Math.abs(x) < 55) {
    const door = z > 0 && (Math.abs(x - 47) < 6.8 || Math.abs(x + 4) < 7.4);
    if (door && y > 6.5 && y < 39.5) {
      const center = x > 20 ? 47 : -4;
      const edge = Math.abs(x - center);
      if (edge < .65 || edge > (x > 20 ? 5.8 : 6.4) || y < 7.5 || y > 38.5) return graphite;
      return y > 14 ? glass : deepGreen;
    }
    if (y > 22.5 && y < 40.5) {
      const divider = (x + 55) % 15.8;
      return y < 23.8 || y > 39 || divider < 1.7 || Math.abs(x) > 53.5 ? graphite : glass;
    }
  }
  if (side < 16.5 && Math.abs(x) > 54) {
    const lower = x > 0 ? 19.8 : 25.5;
    if (y > lower && y < 38) return side > 15.1 || y < lower + 1 || y > 37 ? graphite : glass;
    if (x > 0 && side < 12 && y >= 38 && y < 43) {
      // A small amber route number 11 on the front destination panel.
      return Math.abs(side - 2) < .65 && y > 39 && y < 42 ? amber : graphite;
    }
    if (side < 4.5 && y > 9 && y < 11.5) return amber;
    if (x < 0 && side < 10 && y > 14 && y < 21 && y % 2 < .7) return deepGreen;
  }
  if (y > 19 && y < 21.4) return mint;
  return y < 9 ? deepGreen : green;
}

const engineRed = [219, 48, 48], reflective = [252, 237, 190];
const shutter = [176, 187, 192], shutterGroove = [127, 141, 146];

function buildFiretruck() {
  shell([[7,-55,55,18,4], [9,-58,58,21,4], [15,-58.4,58.4,21.4,4], [19,-56,56,20,4]], false, engineRed);
  shell([[15,15,58,20,3], [38,15,57,20.6,3.4], [43,16,55.7,20.2,4], [45,18,53.5,18.7,4]], false, engineRed);
  shell([[15,-57,14,20.3,2], [33,-57,14,20.3,2], [36,-54,12,19,2.5]], false, engineRed);

  // The ladder is open on all sides so its rungs remain visible in a turn.
  for (const side of [-1, 1]) {
    const z = side * 8.5;
    bar([-49,38,z], [20,38,z], 1.35, shutterGroove);
    bar([-49,45,z], [20,45,z], 1.35, silver);
    for (let x = -49; x < 18; x += 11.5) bar([x,38,z], [x+11.5,45,z], .95, silver);
    oval([44,46,13 * side], [4.3,2.4,4], side === 1 ? [255,85,75] : [100,160,214]);
    oval([57.7,18.4,15.4 * side], [1.4,2.2,3.9], reflective);
    oval([-57.5,14,17 * side], [1.2,2.6,2.2], [255,117,73]);
  }
  for (let x = -46; x <= 18; x += 9) bar([x,40,-8.5], [x,40,8.5], .95, silver);
  oval([36,45,0], [5.5,1.3,14], graphite);
  // The rescue stream starts at this nozzle tip when the truck is parked.
  bar([-36,35,13], [-36,41,13], 2, graphite);
  bar([-36,41,13], [-42,48,13], 2.1, shutterGroove);
  bar([-40.8,46.6,13], [-42,48,13], 2.6, silver);
}

function bar(from, to, radius, color) {
  const direction = unit(to.map((v, i) => v - from[i]));
  const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
  const u = unit(cross(direction, Math.abs(direction[1]) < .9 ? [0,1,0] : [1,0,0]));
  const v = cross(direction, u);
  const ends = [from, to].map(p => Array.from({ length: 8 }, (_, i) => {
    const angle = tau * i / 8;
    const n = u.map((value, k) => value * Math.cos(angle) + v[k] * Math.sin(angle));
    return vertex(p.map((value, k) => value + n[k] * radius), n);
  }));
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    quad(ends[0][i], ends[0][j], ends[1][j], ends[1][i], color);
    triangles.push([ends[1][i], ends[1][j], vertex(to, direction), color]);
  }
}

function firetruckPaint(x, y, z) {
  const side = Math.abs(z);
  if (x > 18 && y > 25 && y < 40 && (side > 18.5 || x > 54)) {
    return y < 26.2 || y > 38.6 || (x > 49 && side > 17) || (Math.abs(x-32) < 1 && side > 18) ? graphite : glass;
  }
  if (side > 18.8 && x < 11 && x > -53 && y > 19.5 && y < 32.5) {
    if (Math.abs(x + 30) < 1.4 || Math.abs(x + 9) < 1.4) return engineRed;
    return y % 3 < .65 ? shutterGroove : shutter;
  }
  if (y > 15.4 && y < 18.2) return reflective;
  if (Math.abs(x) > 54 && y < 12) return shutterGroove;
  return engineRed;
}

const ambulanceWhite = [242, 242, 232], policeWhite = [239, 241, 238];
const beaconRed = [242, 56, 55], beaconBlue = [58, 136, 219];

function lightbar(isPolice) {
  bar([0, 56, -11], [0, 56, 11], 2.6, graphite);
  for (const side of [-1, 1]) {
    oval([0, 58.5, 9 * side], [4.4, 2.7, 5.6], isPolice && side > 0 ? beaconBlue : beaconRed);
  }
}

function buildAmbulance() {
  shell([
    [8, -56, 55, 19, 4], [12, -58, 58, 21, 5], [22, -58, 58, 21, 5],
    [26, -58, 54, 21, 5], [35, -58, 44, 20.8, 5], [48, -57, 31, 20.2, 5],
    [53, -55, 27, 19.5, 5.5], [55, -51, 23, 17.5, 6],
  ], false, ambulanceWhite);
  for (const side of [-1, 1]) {
    oval([56.5, 20, 15.7 * side], [2.1, 2.4, 3.8], reflective);
    oval([-57.5, 19, 16.4 * side], [1.6, 3, 2.1], beaconRed);
  }
  lightbar(false);
}

function ambulancePaint(x, y, z) {
  const side = Math.abs(z);
  if (y < 13) return graphite;
  if (y > 18 && y < 22) return beaconRed;
  if (y > 30 && y < 47 && (side > 17 && x > 12 && x < 65 - y * .66 || x > 51 - (y - 26) && side < 16)) return glass;
  if (side > 18 && x < 0) {
    // Three intersecting blue bars form the medical star on either side.
    const dx = x + 23, dy = y - 36;
    if (Math.hypot(dx, dy) < 9 && (Math.abs(dx) < 2 || Math.abs(dx * .5 + dy * .866) < 2 || Math.abs(dx * .5 - dy * .866) < 2)) return beaconBlue;
  }
  return ambulanceWhite;
}

function policePaint(x, y, z) {
  if (y < 15 || (y < 32 && (x > 18 || x < -30))) return graphite;
  if (Math.abs(z) > 23 && y < 27 && y > 17) {
    const badgeWidth = Math.min(5.5, (y - 17) * .85);
    if (Math.abs(x + 3) < badgeWidth) return [235, 180, 69];
  }
  return policeWhite;
}

const vehicles = {
  car: [buildCar, 1, 26, 34],
  bus: [buildBus, .68, 20.9, 35.5],
  firetruck: [buildFiretruck, .85, 21.8, 35],
  ambulance: [buildAmbulance, .84, 21.5, 36],
  policecar: [() => { buildCar(policeWhite); lightbar(true); }, 1, 26, 34],
};
if (!Object.hasOwn(vehicles, vehicle)) throw new Error(`Choose one of: ${Object.keys(vehicles).join(", ")}.`);
const [buildVehicle, wheelScale, wheelTrack, axleDistance] = vehicles[vehicle];
function wheel(axle, side) {
  const profile = [[20.8, 8.7], [21.4, 10.7], [23.4, 11.8], [26.3, 11.8],
    [28, 10.7], [28.7, 8.1], [28.7, 6.6], [29.1, 5.8], [29.6, 4.7], [29.8, 0]];
  const slices = 36;
  const rings = profile.map(([z, radius], row) => {
    const lo = profile[Math.max(0, row - 1)], hi = profile[Math.min(profile.length - 1, row + 1)];
    return Array.from({ length: slices }, (_, i) => {
      const x = Math.cos(i * tau / slices), y = Math.sin(i * tau / slices);
      return vertex([axle + radius * x * wheelScale, (11.8 + radius * y) * wheelScale,
        (wheelTrack + (z - 26) * wheelScale) * side],
        [(hi[0] - lo[0]) * x, (hi[0] - lo[0]) * y, (lo[1] - hi[1]) * side]);
    });
  });
  for (let r = 1; r < rings.length; r++) for (let i = 0; i < slices; i++) {
    const j = (i + 1) % slices;
    quad(rings[r - 1][i], rings[r - 1][j], rings[r][j], rings[r][i], r < 7 ? rubber : silver);
  }
}
buildVehicle();
for (const axle of [-axleDistance, axleDistance]) for (const side of [-1, 1]) wheel(axle, side);

// Orthographic projection and a Z buffer keep wheels, mirrors and lights on
// the correct side of the body through a full turn, including the end views.
const scale = cellWidth / 128, ground = cellHeight * .70;
const lamp = unit([-.46, .78, .43]);
const halfLight = unit([lamp[0], lamp[1] + pitch, lamp[2] + cameraY]);
const atlas = Buffer.alloc(cellWidth * columns * cellHeight * columns * 4);
for (let frame = 0; frame < frames; frame++) {
  const yaw = frame * tau / frames, cs = Math.cos(yaw), sn = Math.sin(yaw);
  const project = ([x, h, z]) => [-x * cs - z * sn, h, -x * sn + z * cs];
  const depth = new Float32Array(cellWidth * cellHeight).fill(-Infinity);
  const offsetX = (frame % columns) * cellWidth, offsetY = Math.floor(frame / columns) * cellHeight;
  for (const [a, b, c, color] of triangles) {
    const [p, q, r] = [a, b, c].map(v => {
      const [x, h, z] = project(v.p), n = project(v.n);
      const diffuse = Math.max(0, n[0] * lamp[0] + n[1] * lamp[1] + n[2] * lamp[2]);
      const specular = Math.max(0, n[0] * halfLight[0] + n[1] * halfLight[1] + n[2] * halfLight[2]) ** 19;
      return { x: cellWidth / 2 + scale * x, y: ground + scale * (pitch * z - cameraY * h),
        depth: z * cameraY + h * pitch, shade: .79 + diffuse * .24 + n[1] * .055,
        shine: specular * (color === rubber ? 8 : 27), model: v.p };
    });
    const area = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    if (Math.abs(area) < .0001) continue;
    const x0 = Math.max(0, Math.floor(Math.min(p.x, q.x, r.x)));
    const x1 = Math.min(cellWidth - 1, Math.ceil(Math.max(p.x, q.x, r.x)));
    const y0 = Math.max(0, Math.floor(Math.min(p.y, q.y, r.y)));
    const y1 = Math.min(cellHeight - 1, Math.ceil(Math.max(p.y, q.y, r.y)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const u = ((x + .5 - p.x) * (r.y - p.y) - (y + .5 - p.y) * (r.x - p.x)) / area;
      const v = ((q.x - p.x) * (y + .5 - p.y) - (q.y - p.y) * (x + .5 - p.x)) / area;
      const w = 1 - u - v;
      if (Math.min(u, v, w) < -.00001) continue;
      const z = w * p.depth + u * q.depth + v * r.depth, at = y * cellWidth + x;
      if (z <= depth[at]) continue;
      depth[at] = z;
      const modelX = w * p.model[0] + u * q.model[0] + v * r.model[0];
      const modelY = w * p.model[1] + u * q.model[1] + v * r.model[1];
      const modelZ = w * p.model[2] + u * q.model[2] + v * r.model[2];
      let paint = color === green ? busPaint(modelX, modelY, modelZ) : color;
      if (color === engineRed) paint = firetruckPaint(modelX, modelY, modelZ);
      if (color === ambulanceWhite) paint = ambulancePaint(modelX, modelY, modelZ);
      if (color === policeWhite) paint = policePaint(modelX, modelY, modelZ);
      if (color === glass && Math.abs(modelX + 8) < 1.35) paint = graphite;
      if (color === silver) {
        const dx = (modelX - (modelX > 0 ? axleDistance : -axleDistance)) / wheelScale;
        const dy = modelY / wheelScale - 11.8;
        if (Math.abs(Math.hypot(dx, dy) - 3.5) < .95 && Math.cos(3 * (Math.atan2(dy, dx) - yaw * 6)) > .5) paint = graphite;
      }
      const shade = w * p.shade + u * q.shade + v * r.shade;
      let shine = w * p.shine + u * q.shine + v * r.shine;
      if (paint === glass) {
        const height = (modelY - 34) / 14;
        const across = Math.abs(modelZ) > 19 ? modelX : modelZ;
        const reflection = (across + height * 8 - 3) / 3;
        shine += 3 + 11 * height + 14 * Math.exp(-reflection * reflection);
      }
      const pixel = 4 * ((offsetY + y) * cellWidth * columns + offsetX + x);
      for (let k = 0; k < 3; k++) atlas[pixel + k] = Math.min(255, Math.round(paint[k] * shade + shine));
      atlas[pixel + 3] = 255;
    }
  }
}
const outfile = fileURLToPath(new URL(`../public/illustrations/${vehicle}-turntable.webp`, import.meta.url));
await sharp(atlas, { raw: { width: columns * cellWidth, height: columns * cellHeight, channels: 4 } })
  .resize(columns * cellWidth / 2, columns * cellHeight / 2)
  .webp({ quality: 91, alphaQuality: 100, effort: 5 }).toFile(outfile);
